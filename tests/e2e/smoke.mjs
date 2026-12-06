import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUTPUT_DIR = path.join(ROOT, 'tests', 'e2e', 'output');
const PREVIEW_TIMEOUT = 30000;
const STEP_TIMEOUT = 12000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function fail(message) {
  throw new Error(message);
}

function assert(condition, message) {
  if (!condition) fail(message);
}

async function getFreePort() {
  return await new Promise((resolve, reject) => {
    const server = createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const port = typeof address === 'object' && address ? address.port : 0;
      server.close(() => (port ? resolve(port) : reject(new Error('Could not reserve a port.'))));
    });
  });
}

async function fetchOk(url, timeout = 1000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { signal: controller.signal });
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function waitForHttp(url, timeout = PREVIEW_TIMEOUT) {
  const deadline = Date.now() + timeout;
  while (Date.now() < deadline) {
    if (await fetchOk(url)) return;
    await sleep(150);
  }
  fail(`Timed out waiting for ${url}`);
}

function killProcess(child) {
  if (!child || child.exitCode !== null || child.killed) return;
  if (process.platform === 'win32') {
    spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    child.kill('SIGTERM');
  }
}

function findBrowser() {
  const candidates = [process.env.VCWF_BROWSER];
  if (process.platform === 'win32') {
    candidates.push(
      'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe'
    );
  } else if (process.platform === 'darwin') {
    candidates.push(
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
    );
  } else {
    candidates.push('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge');
  }
  const found = candidates.find((candidate) => candidate && existsSync(candidate));
  if (!found) {
    fail('No Edge or Chrome installation found. Set VCWF_BROWSER to a Chromium browser executable.');
  }
  return found;
}

class CDP {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.ws = null;
    this.nextId = 1;
    this.pending = new Map();
    this.consoleErrors = [];
    this.pageErrors = [];
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      const onOpen = () => {
        this.ws.removeEventListener('error', onError);
        resolve();
      };
      const onError = () => {
        this.ws.removeEventListener('open', onOpen);
        reject(new Error('Could not connect to the browser devtools websocket.'));
      };
      this.ws.addEventListener('open', onOpen, { once: true });
      this.ws.addEventListener('error', onError, { once: true });
    });
    this.ws.addEventListener('message', (event) => this.onMessage(event));
    this.ws.addEventListener('close', () => {
      for (const { reject } of this.pending.values()) reject(new Error('Browser devtools connection closed.'));
      this.pending.clear();
    });
  }

  onMessage(event) {
    let message;
    try {
      message = JSON.parse(typeof event.data === 'string' ? event.data : String(event.data));
    } catch {
      return;
    }
    if (message.id) {
      const entry = this.pending.get(message.id);
      if (!entry) return;
      this.pending.delete(message.id);
      if (message.error) entry.reject(new Error(`${entry.method}: ${message.error.message}`));
      else entry.resolve(message.result);
      return;
    }
    if (message.method === 'Runtime.exceptionThrown') {
      const details = message.params?.exceptionDetails;
      const text =
        details?.exception?.description ??
        details?.text ??
        details?.exception?.value ??
        'Uncaught exception in the page.';
      this.pageErrors.push(text);
    }
    if (message.method === 'Runtime.consoleAPICalled' && message.params?.type === 'error') {
      const text = (message.params.args ?? [])
        .map((arg) => arg.value ?? arg.description ?? '')
        .filter(Boolean)
        .join(' ');
      if (text) this.consoleErrors.push(text);
    }
  }

  send(method, params = {}, timeout = 15000) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`Timed out waiting for ${method}.`));
      }, timeout);
      this.pending.set(id, {
        method,
        resolve: (value) => {
          clearTimeout(timer);
          resolve(value);
        },
        reject: (error) => {
          clearTimeout(timer);
          reject(error);
        }
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const result = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
      userGesture: true
    });
    if (result.exceptionDetails) {
      fail(result.exceptionDetails.text ?? 'Page evaluation failed.');
    }
    return result.result?.value;
  }

  async waitFor(expression, label, timeout = STEP_TIMEOUT) {
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) {
      if (await this.evaluate(expression)) return;
      await sleep(75);
    }
    fail(`Timed out waiting for ${label}.`);
  }

  async click(expression, label) {
    const clicked = await this.evaluate(`(() => {
      const target = ${expression};
      if (!target) return false;
      target.click();
      return true;
    })()`);
    assert(clicked, `Could not find ${label}.`);
  }

  async press(key, options = {}) {
    const payload = JSON.stringify({ key, ...options });
    await this.evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', ${payload}))`);
  }

  async close() {
    try {
      this.ws?.close();
    } catch {
      /* ignore */
    }
  }
}

async function waitForPageTarget(port, timeout = PREVIEW_TIMEOUT) {
  const deadline = Date.now() + timeout;
  let lastError = '';
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/list`);
      const targets = await response.json();
      const page = targets.find((target) => target.type === 'page');
      if (page?.webSocketDebuggerUrl) return page;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }
    await sleep(200);
  }
  fail(`Timed out waiting for the browser page target.${lastError ? ` ${lastError}` : ''}`);
}

async function startPreview() {
  if (!existsSync(path.join(ROOT, 'dist', 'index.html'))) {
    fail('dist/index.html is missing. Run npm run build before the smoke test.');
  }
  const port = await getFreePort();
  const viteBin = path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');
  const child = spawn(process.execPath, [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'], {
    cwd: ROOT,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, NO_COLOR: '1' }
  });
  let output = '';
  child.stdout?.on('data', (chunk) => {
    output += String(chunk);
  });
  child.stderr?.on('data', (chunk) => {
    output += String(chunk);
  });
  const url = `http://127.0.0.1:${port}/`;
  try {
    await waitForHttp(url);
  } catch (error) {
    killProcess(child);
    fail(`${error instanceof Error ? error.message : error}${output ? `\n${output}` : ''}`);
  }
  return { child, url };
}

async function run() {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  const preview = await startPreview();
  const browserPath = findBrowser();
  const profileDir = path.join(tmpdir(), `vcwf-e2e-${Date.now()}`);
  const port = await getFreePort();
  const browser = spawn(
    browserPath,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-extensions',
      '--disable-sync',
      '--disable-background-networking',
      '--disable-component-update',
      '--metrics-recording-only',
      '--mute-audio',
      '--hide-scrollbars',
      `--remote-debugging-port=${port}`,
      '--remote-allow-origins=*',
      `--user-data-dir=${profileDir}`,
      '--window-size=1440,1000',
      preview.url
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] }
  );
  let browserLog = '';
  browser.stderr?.on('data', (chunk) => {
    browserLog += String(chunk);
  });

  let cdp = null;
  let failed = false;
  try {
    const target = await waitForPageTarget(port);
    cdp = new CDP(target.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 1000,
      deviceScaleFactor: 1,
      mobile: false
    });
    await cdp.send('Page.navigate', { url: preview.url });
    await cdp.waitFor(`document.readyState === 'complete'`, 'the page to load');
    await cdp.waitFor(`Boolean(document.querySelector('.app .canvas-board'))`, 'the initial board');

    console.log('VC-WireFramer smoke test');

    const initial = await cdp.evaluate(`(() => ({
      title: document.title,
      board: Boolean(document.querySelector('.canvas-board')),
      boardTitle: document.querySelector('.canvas-board')?.getAttribute('aria-label') ?? '',
      cards: document.querySelectorAll('.library-card').length,
      inspector: document.querySelector('.inspector-head h2')?.textContent?.trim() ?? ''
    }))()`);
    assert(initial.title.includes('VC-WireFramer'), `Unexpected document title: ${initial.title}`);
    assert(initial.board, 'The initial board did not render.');
    assert(initial.boardTitle.includes('Screen 1'), `Expected the first board, got "${initial.boardTitle}".`);
    assert(initial.cards > 50, `Expected the component library to render, found ${initial.cards} cards.`);
    console.log(`  PASS initial workspace (${initial.cards} components, ${initial.boardTitle})`);

    await cdp.click(
      `[...document.querySelectorAll('.library-card')].find((card) => card.querySelector('.library-card-name')?.textContent?.trim() === 'Text')`,
      'the Text component card'
    );
    await cdp.waitFor(
      `document.querySelector('.inspector-head h2')?.textContent?.trim() === 'Text'`,
      'the Text element to be selected'
    );
    const overlayCount = await cdp.evaluate(`document.querySelectorAll('.canvas-overlay rect').length`);
    assert(overlayCount > 0, 'The selected element has no selection overlay.');
    console.log('  PASS add component and select it');

    await cdp.press('z', { code: 'KeyZ', ctrlKey: true, bubbles: true, cancelable: true });
    await cdp.waitFor(
      `document.querySelector('.inspector-head h2')?.textContent?.trim() === 'Screen 1'`,
      'undo to restore the board view'
    );
    console.log('  PASS undo');

    await cdp.press('z', { code: 'KeyZ', ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true });
    await cdp.waitFor(
      `document.querySelector('.inspector-head h2')?.textContent?.trim() === 'Text'`,
      'redo to restore the text selection'
    );
    console.log('  PASS redo');

    await cdp.click(
      `[...document.querySelectorAll('.inspector [role="tab"]')].find((tab) => tab.textContent?.trim().includes('Layers'))`,
      'the Layers inspector tab'
    );
    await cdp.waitFor(`document.querySelectorAll('.layer-row').length > 0`, 'the layers list');
    await cdp.click(
      `[...document.querySelectorAll('.inspector [role="tab"]')].find((tab) => tab.textContent?.trim().includes('Properties'))`,
      'the Properties inspector tab'
    );
    console.log('  PASS layers tab');

    await cdp.press('?', { code: 'Slash', shiftKey: true, bubbles: true, cancelable: true });
    await cdp.waitFor(
      `Boolean(document.querySelector('[role="dialog"][aria-label="Keyboard shortcuts"]'))`,
      'the shortcuts dialog'
    );
    await cdp.press('Escape', { code: 'Escape', bubbles: true, cancelable: true });
    await cdp.waitFor(`!document.querySelector('[role="dialog"]')`, 'the shortcuts dialog to close');
    console.log('  PASS shortcuts dialog');

    await cdp.press('e', { code: 'KeyE', ctrlKey: true, bubbles: true, cancelable: true });
    await cdp.waitFor(`Boolean(document.querySelector('[role="dialog"][aria-label="Export"]'))`, 'the export dialog');
    await cdp.press('Escape', { code: 'Escape', bubbles: true, cancelable: true });
    await cdp.waitFor(`!document.querySelector('[role="dialog"]')`, 'the export dialog to close');
    console.log('  PASS export dialog');

    await cdp.click(
      `[...document.querySelectorAll('.left-sidebar [role="tab"]')].find((tab) => tab.textContent?.trim().includes('Boards'))`,
      'the Boards sidebar tab'
    );
    await cdp.waitFor(`Boolean(document.querySelector('.boards-panel'))`, 'the boards panel');
    await cdp.click(
      `[...document.querySelectorAll('.boards-panel button')].find((button) => button.textContent?.trim() === 'Add')`,
      'the Add board button'
    );
    await cdp.waitFor(
      `Boolean(document.querySelector('[role="dialog"][aria-label="Board settings"]'))`,
      'the board settings dialog'
    );
    await cdp.click(`document.querySelector('.modal-close')`, 'the board settings close button');
    await cdp.waitFor(`!document.querySelector('[role="dialog"]')`, 'the board settings dialog to close');
    const boardCount = await cdp.evaluate(`document.querySelectorAll('.board-card').length`);
    assert(boardCount === 2, `Expected 2 boards after adding one, found ${boardCount}.`);
    console.log('  PASS add board');

    await cdp.click(
      `[...document.querySelectorAll('.titlebar-menu')].find((button) => button.textContent?.trim() === 'Help')`,
      'the Help menu'
    );
    await cdp.waitFor(
      `[...document.querySelectorAll('.menu-item')].some((item) => item.textContent?.includes('About VC-WireFramer'))`,
      'the About menu item'
    );
    await cdp.click(
      `[...document.querySelectorAll('.menu-item')].find((item) => item.textContent?.includes('About VC-WireFramer'))`,
      'the About menu item'
    );
    await cdp.waitFor(`Boolean(document.querySelector('.about-author'))`, 'the About dialog');
    const about = await cdp.evaluate(`(() => ({
      author: document.querySelector('.about-author strong')?.textContent?.trim() ?? '',
      roles: document.querySelector('.about-roles')?.textContent?.trim() ?? '',
      portfolio: document.querySelector('.about-author button')?.getAttribute('aria-label') ?? ''
    }))()`);
    assert(about.author === 'Venkatesh Ammireddy', `Unexpected About author: ${about.author}`);
    assert(
      about.roles === 'Creative UX Director · AI-Native UX Architect · Design Director',
      `Unexpected About roles: ${about.roles}`
    );
    assert(
      about.portfolio.includes("Venkatesh Ammireddy's portfolio"),
      `The About portfolio link is missing: ${about.portfolio}`
    );
    const aboutScreenshot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(path.join(OUTPUT_DIR, 'about.png'), Buffer.from(aboutScreenshot.data, 'base64'));
    await cdp.click(`document.querySelector('.modal-close')`, 'the About close button');
    await cdp.waitFor(`!document.querySelector('.about-author')`, 'the About dialog to close');
    console.log('  PASS about credits');

    const finalState = await cdp.evaluate(`(() => ({
      dialogs: document.querySelectorAll('[role="dialog"]').length,
      board: Boolean(document.querySelector('.canvas-board')),
      boardTitle: document.querySelector('.canvas-board')?.getAttribute('aria-label') ?? ''
    }))()`);
    assert(finalState.dialogs === 0, 'A dialog was left open at the end of the test.');
    assert(finalState.board, 'The canvas is missing at the end of the test.');

    const screenshot = await cdp.send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(path.join(OUTPUT_DIR, 'smoke.png'), Buffer.from(screenshot.data, 'base64'));

    const errors = [...cdp.pageErrors, ...cdp.consoleErrors].filter(Boolean);
    assert(errors.length === 0, `The page reported errors:\n${errors.join('\n')}`);
    console.log(`  PASS no page or console errors`);
    console.log(`Smoke test passed. Screenshot: ${path.relative(ROOT, path.join(OUTPUT_DIR, 'smoke.png'))}`);
  } catch (error) {
    failed = true;
    if (cdp) {
      try {
        const screenshot = await cdp.send('Page.captureScreenshot', { format: 'png' });
        writeFileSync(path.join(OUTPUT_DIR, 'failure.png'), Buffer.from(screenshot.data, 'base64'));
        console.error(`Screenshot: ${path.relative(ROOT, path.join(OUTPUT_DIR, 'failure.png'))}`);
      } catch {
        /* ignore */
      }
      const errors = [...cdp.pageErrors, ...cdp.consoleErrors].filter(Boolean);
      if (errors.length) console.error(`Page errors:\n${errors.join('\n')}`);
    }
    if (browserLog.trim()) console.error(browserLog.trim().split(/\r?\n/).slice(-12).join('\n'));
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  } finally {
    await cdp?.close();
    killProcess(browser);
    killProcess(preview.child);
    await sleep(300);
    if (!failed) {
      try {
        const { rmSync } = await import('node:fs');
        rmSync(profileDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
      } catch {
        /* the OS may briefly keep files open */
      }
    }
  }
}

await run();
