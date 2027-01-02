import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

function readFixture(name) {
  return JSON.parse(readFileSync(join(__dirname, name), 'utf-8'));
}

export const composeShell = readFixture('compose-shell.json');
export const extractShell = readFixture('extract-shell.json');
export const cacheKey = readFixture('cache-key.json');
