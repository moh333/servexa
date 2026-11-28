// Fails when Arabic script appears in source outside the Arabic dictionary.
// Every user-facing string must come from packages/shared/src/i18n/{ar,en}.ts.
// A line can opt out with the marker `i18n-allow-arabic` and a reason.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = fileURLToPath(new URL('../', import.meta.url));
const ARABIC_SCRIPT =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const ALLOW_MARKER = 'i18n-allow-arabic';
const EXEMPT_FILES = new Set(['packages/shared/src/i18n/ar.ts']);
const CHECKED_EXTENSIONS = new Set(['.ts', '.tsx', '.css']);

function collectFiles(dir) {
  if (!existsSync(dir)) {
    return [];
  }
  const files = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    if (statSync(fullPath).isDirectory()) {
      files.push(...collectFiles(fullPath));
    } else if (CHECKED_EXTENSIONS.has(extname(entry))) {
      files.push(fullPath);
    }
  }
  return files;
}

const scanRoots = [join(ROOT_DIR, 'packages/shared/src')];
const appsDir = join(ROOT_DIR, 'apps');
if (existsSync(appsDir)) {
  for (const appName of readdirSync(appsDir)) {
    const appSrc = join(appsDir, appName, 'src');
    if (existsSync(appSrc) && statSync(appSrc).isDirectory()) {
      scanRoots.push(appSrc);
    }
  }
}

const violations = [];

for (const root of scanRoots) {
  for (const file of collectFiles(root)) {
    const relPath = relative(ROOT_DIR, file).split(sep).join('/');
    if (EXEMPT_FILES.has(relPath)) {
      continue;
    }

    const lines = readFileSync(file, 'utf-8').split('\n');
    lines.forEach((line, index) => {
      if (ARABIC_SCRIPT.test(line) && !line.includes(ALLOW_MARKER)) {
        violations.push(`${relPath}:${index + 1}: ${line.trim()}`);
      }
    });
  }
}

if (violations.length > 0) {
  console.error(
    'Arabic script found outside packages/shared/src/i18n/ar.ts. Move these strings into the i18n dictionaries:\n',
  );
  for (const violation of violations) {
    console.error(`  ${violation}`);
  }
  process.exit(1);
}

console.log(
  'i18n check: no Arabic script outside packages/shared/src/i18n/ar.ts.',
);
