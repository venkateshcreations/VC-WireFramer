import { readFileSync, readdirSync, existsSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lock = JSON.parse(readFileSync(path.join(ROOT, 'package-lock.json'), 'utf8'));

function licenseFile(dir) {
  if (!existsSync(dir)) return null;
  const match = readdirSync(dir).find((name) => /^(licen[cs]e|copying)(\..*)?$/i.test(name));
  return match ? path.join(dir, match) : null;
}

const packages = [];
for (const [key, meta] of Object.entries(lock.packages)) {
  if (!key || meta.dev || meta.link) continue;
  const dir = path.join(ROOT, key);
  const pkgPath = path.join(dir, 'package.json');
  if (!existsSync(pkgPath)) continue;
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  const file = licenseFile(dir);
  packages.push({
    name: pkg.name || key.replace(/^node_modules\//, ''),
    version: pkg.version || meta.version || '',
    license: typeof pkg.license === 'string' ? pkg.license : meta.license || 'See license text',
    text: file ? readFileSync(file, 'utf8').trim() : ''
  });
}
packages.sort((a, b) => a.name.localeCompare(b.name));

const electronDir = path.join(ROOT, 'node_modules', 'electron');
const electronLicense = existsSync(path.join(electronDir, 'LICENSE'))
  ? readFileSync(path.join(electronDir, 'LICENSE'), 'utf8').trim()
  : '';

const sections = packages.map((pkg) =>
  [
    `## ${pkg.name} ${pkg.version}`.trim(),
    '',
    `License: ${pkg.license}`,
    '',
    pkg.text || 'The package does not include a standalone license file. See the package metadata and upstream repository for the full license text.'
  ].join('\n')
);

const parts = [
  '# Third-party notices',
  '',
  'VC-WireFramer is built with open-source software. The packages below are included in or distributed with the application. Their licenses are reproduced here, and the original license files also remain available from each project.',
  '',
  'This list is generated from the production dependency tree by `npm run notices`. Electron and Chromium are distributed with their own license files; Chromium third-party notices ship as `LICENSES.chromium.html` in the Electron distribution.',
  '',
  '## Application license',
  '',
  'VC-WireFramer is released under the MIT License. See `LICENSE`.',
  '',
  '## Electron',
  '',
  'License: MIT',
  '',
  electronLicense || 'See the Electron distribution for the license text.',
  '',
  'Chromium and its third-party components are covered by the notices in `LICENSES.chromium.html`, included in the Electron runtime. Electron also includes a copy of the Chromium license notices in its distribution.',
  '',
  '## JavaScript packages',
  '',
  sections.join('\n\n'),
  ''
];

writeFileSync(path.join(ROOT, 'THIRD-PARTY-NOTICES.md'), parts.join('\n'));
console.log(`Wrote THIRD-PARTY-NOTICES.md with ${packages.length} packages.`);
