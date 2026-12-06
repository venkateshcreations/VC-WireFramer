# Building and Packaging

This document covers development, testing and producing the Windows installer and portable executable for VC-WireFramer.

## Prerequisites

- Windows 10 or Windows 11, x64
- Node.js 20 or newer. Node 24 was used for the current development and packaging setup.
- npm 10 or newer, included with current Node releases
- A local checkout or extracted copy of this repository
- Enough free disk space for `node_modules`, the renderer build and unpacked Electron output

Internet access is not required to run the app. It is needed the first time dependencies, Electron binaries or electron-builder helper archives are downloaded, unless those are already available in the local npm and Electron caches.

## Install

From the repository root:

```powershell
npm ci
```

Use `npm ci` for a reproducible install from `package-lock.json`. Use `npm install` only when intentionally changing dependencies.

## Development

```powershell
npm run dev
```

This starts Vite on `http://localhost:5173` with a fixed port and launches Electron against that server. The Electron window uses the Vite URL when `VITE_DEV_SERVER_URL` is set. Closing Electron stops the Vite process through `concurrently`.

Do not open `http://localhost:5173` in a normal browser for desktop integration testing. The browser fallback supports basic editing and downloads, but native dialogs, recovery, file associations and the secure preload bridge require Electron.

## Quality checks

```powershell
npm run typecheck
npm test
```

`npm run typecheck` runs `tsc --noEmit`. `npm test` runs the Vitest unit suite once. Use `npm run test:watch` during development.

End-to-end smoke test:

```powershell
npm run test:e2e
```

The E2E script builds the renderer, starts Vite preview, launches a locally installed Edge or Chrome in headless mode, drives the app over the Chrome DevTools Protocol and writes a screenshot to `tests/e2e/output/smoke.png`. It does not use Playwright or Puppeteer.

If the browser cannot be found automatically, point the test at an executable:

```powershell
$env:VCWF_BROWSER = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
npm run test:e2e
```

The E2E test depends on Node 24 style global `fetch` and `WebSocket` support. Run it with a current Node release.

## Production build

```powershell
npm run build
```

This runs the TypeScript check and then `vite build`. The renderer is written to `dist/`. Vite uses a relative base so the built app loads correctly from Electron's `file://` URL.

To run the built renderer without packaging:

```powershell
npm start
```

`npm start` launches Electron using `electron/main.cjs` and expects `dist/` to already exist. Run `npm run build` after renderer changes.

## Generated release assets

Two generated files are part of the packaged app:

```powershell
npm run icon
npm run notices
```

- `npm run icon` regenerates `build/icon.png` and the multi-resolution `build/icon.ico`.
- `npm run notices` scans the production dependency tree and Electron license data to regenerate `THIRD-PARTY-NOTICES.md`.

Run both when dependencies or branding change. The packaging configuration includes `build/icon.ico`, `LICENSE` and `THIRD-PARTY-NOTICES.md`.

## Package an unpacked app

```powershell
npm run dist:dir
```

This builds the renderer and runs electron-builder in directory mode for Windows x64. Output goes to `release/win-unpacked/`. Use this first because it is faster and makes it easy to inspect the packaged files before creating installers.

The renderer is fully bundled by Vite, and the main and preload processes use only Electron and Node built-ins. The packaging configuration therefore excludes `node_modules`; the asar contains the renderer, Electron main and preload files, icon, license, notices and `package.json`. If you later add a runtime dependency to the main or preload process, update the `files` list so that dependency is packaged.

Check that the unpacked app contains the renderer, Electron main and preload files, icon, license and notices, and that `VC-WireFramer.exe` starts.

## Build the installer and portable app

```powershell
npm run dist
```

This runs the production build and creates both configured Windows x64 targets.

Expected artifacts:

```text
release/VC-WireFramer-Setup-1.0.0.exe
release/VC-WireFramer-1.0.0-portable.exe
release/win-unpacked/
```

The version in filenames comes from `package.json`.

### Installer behavior

- NSIS installer, per-user installation by default
- User can choose the installation directory
- Desktop and Start menu shortcuts named `VC-WireFramer`
- `.vcwf` file association registered as `VC-WireFramer Project`
- App data is not deleted on uninstall; projects saved elsewhere are never touched
- Portable executable runs without installation

The app is not code-signed. Windows SmartScreen may show an unknown-publisher warning until a signing certificate is configured.

## Offline and CI notes

Runtime is fully offline. Packaging can require network access for electron-builder helpers such as NSIS and winCodeSign, even when the app itself is not signed. To package without network access, populate the Electron download cache and the electron-builder cache on a connected machine, then reuse those cache folders.

Common Windows cache locations:

```text
%LOCALAPPDATA%\electron\Cache
%LOCALAPPDATA%\electron-builder\Cache
```

For clean CI runs, restore both caches before `npm ci` and `npm run dist`. Without them, a first-time packaging run may fail while downloading tools.

## Troubleshooting

### `npm run dev` stops immediately

Another process may already be using port 5173. Stop it or change the fixed port in the `dev` script. Vite runs with `--strictPort`, so it intentionally fails instead of silently choosing another port.

### Blank window with `npm start`

Run `npm run build` first. `npm start` does not build the renderer. If the window is still blank, open the Electron developer tools and check for a renderer console error or a missing `dist/index.html`.

### Blank or unstyled packaged app

Confirm `vite.config.ts` keeps `base: './'` and that `dist/` was created by the current source. Re-run `npm run build` and `npm run dist:dir`; do not reuse a stale `dist/` or `release/`.

### E2E cannot find a browser

Install Microsoft Edge or Google Chrome, or set `VCWF_BROWSER` to the browser executable. Close leftover headless browser processes if a previous run was interrupted.

### electron-builder cannot download helpers

Run packaging once with network access or seed the electron-builder cache. On Windows, extraction of winCodeSign helper archives can also fail when symlink creation is blocked; enabling Windows Developer Mode or running the packaging step in an environment that permits symlinks can resolve that class of failure.

### Icon rejected during packaging

Run `npm run icon`, confirm `build/icon.ico` exists and contains a 256 x 256 entry, then rebuild. The `.ico` is the Windows packaging icon; `build/icon.png` is a preview and fallback asset.

### Installer does not open `.vcwf` files

File associations are registered by the NSIS installer, not by `win-unpacked` or the portable executable. Install the Setup artifact, then use Windows Settings to confirm the `.vcwf` association if another application claimed it.

### PDF export looks like an image

PDF export is intentionally raster: the board SVG is rendered to a PNG at the selected scale and embedded in a board-sized PDF page. Use SVG export when editable vector output is required.

## Manual QA before release

At minimum, verify:

1. App launches from `win-unpacked` and from the portable executable.
2. Installer completes, creates shortcuts and registers `.vcwf`.
3. New project, template selection, Add Board and board rename/settings.
4. Component insert by click and by drag, move, resize, rotate, snap, group and ungroup.
5. Undo/redo across edits, layer reorder, inline text editing, copy/paste.
6. Save, Save As, reopen, recent projects and unsaved-change prompts.
7. Recovery prompt after force-closing with unsaved work.
8. Prototype preview, board links, URL links, back/forward and flow map.
9. PNG, SVG, PDF and project export for one board and for multiple boards.
10. Light, dark and system themes; keyboard focus; reduced-motion preference.
11. Help guide, About dialog and open-app-data-folder command.
12. Packaging contains `LICENSE`, `THIRD-PARTY-NOTICES.md`, icon and all runtime files.

## Release checklist

1. Update the version in `package.json` using semantic versioning.
2. Run `npm run typecheck`, `npm test` and `npm run test:e2e`.
3. Regenerate notices or icons if dependencies or branding changed.
4. Remove stale `dist/` and `release/` output if you need a clean-room check.
5. Run `npm run dist:dir`, start the unpacked app and complete the manual QA list.
6. Run `npm run dist` and install from the resulting Setup executable.
7. Record checksums for the installer and portable executable if distributing them.
8. Keep `release/` out of source control unless your release process explicitly stores binaries.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the code structure and [FILE-FORMAT.md](FILE-FORMAT.md) for the project schema.
