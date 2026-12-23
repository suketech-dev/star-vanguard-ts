import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const expected = String(pkg.version ?? '').trim();

if (!/^\d+\.\d+\.\d+$/.test(expected)) {
  console.error(`[check-version] Invalid SemVer in package.json: "${expected}"`);
  process.exit(1);
}

const checks = [
  {
    file: 'public/version.json',
    extract: (txt) => JSON.parse(txt).version,
  },
  {
    file: 'public/sw.js',
    extract: (txt) => {
      const m = txt.match(/star-vanguard-v(\d+\.\d+\.\d+)/) ?? txt.match(/(\d+\.\d+\.\d+)/);
      return m ? m[1] : null;
    },
  },
  {
    file: 'src/systems/UpdateChecker.ts',
    extract: (txt) => {
      const m = txt.match(/APP_VERSION\s*=\s*['"](\d+\.\d+\.\d+)['"]/);
      return m ? m[1] : null;
    },
  },
  {
    file: 'index.html',
    extract: (txt) => {
      const m = txt.match(/class="ver-badge">v(\d+\.\d+\.\d+)</);
      return m ? m[1] : null;
    },
  },
];

let ok = true;
console.log(`[check-version] Expected version: ${expected}`);
for (const c of checks) {
  const full = path.join(root, c.file);
  const txt = fs.readFileSync(full, 'utf8');
  const actual = c.extract(txt);
  if (actual !== expected) {
    console.error(`  FAIL ${c.file}: found "${actual}", expected "${expected}"`);
    ok = false;
  } else {
    console.log(`  OK   ${c.file}: ${actual}`);
  }
}

if (!ok) {
  process.exit(1);
}
console.log('[check-version] All 5 version files are in sync.');
