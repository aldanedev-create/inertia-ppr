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

describe('composeShell — XSS safety (raw body)', () => {
  for (const c of composeFixtures.cases) {
    it(`exactly one </script> in body — ${c.name}`, () => {
      const output = composeShell(c.input.shell, c.input.page);
      // The body must have exactly one </script> — the one we added
      // to close the script tag. No literal </script> may appear inside
      // the serialized page JSON.
      const count = output.body.split('</script>').length - 1;
      expect(count).toBe(1);
    });
  }

  it('hostile string is escaped — raw body has no </script> breakout', () => {
    const c = composeFixtures.cases.find(
      (x) => x.name === 'hostile string in prop does not break out of script tag'
    );
    expect(c).toBeDefined();

    const output = composeShell(c!.input.shell, c!.input.page);

    // The dangerous substring must NOT appear verbatim in the raw body
    expect(output.body).not.toContain('</script><img');
    expect(output.body).not.toContain('<img src=x');

    // The escaped form should appear
    expect(output.body).toContain(String.raw`\u003c/script\u003e`);
    expect(output.body).toContain(String.raw`\u003cimg`);

    // And the JSON still parses correctly — prop value preserved
    const scriptContent = output.body.slice(
      output.body.indexOf('>') + 1,
      output.body.indexOf('</script>')
    );
    const parsed = JSON.parse(scriptContent);
    expect(parsed.props.name).toBe('</script><img src=x onerror=alert(1)>');
  });
});
