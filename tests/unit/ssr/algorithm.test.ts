import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { extractShell, composeShell } from '../../../src/ssr/algorithm';
import type { PprCachedShell, PprSsrOutput } from '../../../src/ssr';
import type { PprPageIdentity } from '../../../src/backend';

interface ExtractCase {
  name: string;
  input: PprSsrOutput;
  expected: PprCachedShell | null;
}

interface ComposeCase {
  name: string;
  input: { shell: PprCachedShell; page: PprPageIdentity };
  expected: { head: string; page: PprPageIdentity; markup: string };
}

const extractFixtures: { cases: ExtractCase[] } = JSON.parse(
  readFileSync(resolve(__dirname, '../../../fixtures/extract-shell.json'), 'utf-8')
);

const composeFixtures: { cases: ComposeCase[] } = JSON.parse(
  readFileSync(resolve(__dirname, '../../../fixtures/compose-shell.json'), 'utf-8')
);

describe('extractShell — conformance with fixtures', () => {
  for (const c of extractFixtures.cases) {
    it(c.name, () => {
      expect(extractShell(c.input)).toEqual(c.expected);
    });
  }
});

describe('composeShell — conformance with fixtures', () => {
  for (const c of composeFixtures.cases) {
    it(c.name, () => {
      const output = composeShell(c.input.shell, c.input.page);
      expect(output.head).toBe(c.expected.head);

      // structural comparison for the page JSON — extract the script tag content
      const scriptMatch = output.body.match(
        /^<script data-page="app" type="application\/json">(.*?)<\/script>/
      );
      expect(scriptMatch).not.toBeNull();
      const parsedPage = JSON.parse(scriptMatch![1]!);
      expect(parsedPage).toEqual(c.expected.page);

      // markup suffix must match exactly
      const suffix = output.body.slice(scriptMatch![0].length);
      expect(suffix).toBe(c.expected.markup);
    });
  }
});
