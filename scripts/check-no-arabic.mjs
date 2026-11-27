// Fails when Arabic script appears in source outside the Arabic dictionary.
// Every user-facing string must come from src/shared/i18n/{ar,en}.ts.
// A line can opt out with the marker `i18n-allow-arabic` and a reason.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const SRC_DIR = fileURLToPath(new URL('../src/', import.meta.url));
const ARABIC_SCRIPT =
  /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const ALLOW_MARKER = 'i18n-allow-arabic';
const EXEMPT_FILES = new Set(['shared/i18n/ar.ts']);
const CHECKED_EXTENSIONS = new Set(['.ts', '.tsx', '.css']);

function collectFiles(dir) {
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

const violations = [];

for (const file of collectFiles(SRC_DIR)) {
  const relPath = relative(SRC_DIR, file).split(sep).join('/');
  if (EXEMPT_FILES.has(relPath)) {
    continue;
  }

  const lines = readFileSync(file, 'utf-8').split('\n');
  lines.forEach((line, index) => {
    if (ARABIC_SCRIPT.test(line) && !line.includes(ALLOW_MARKER)) {
      violations.push(`src/${relPath}:${index + 1}: ${line.trim()}`);
    }
  });
}

if (violations.length > 0) {
  console.error(
    'Arabic script found outside src/shared/i18n/ar.ts. Move these strings into the i18n dictionaries:\n',
  );
  for (const violation of violations) {
    console.error(`  ${violation}`);
  }
  process.exit(1);
}

console.log('i18n check: no Arabic script outside src/shared/i18n/ar.ts.');
