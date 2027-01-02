import type { PprCachedShell, PprSsrOutput } from '../contract';
import type { PprPageIdentity } from '../../backend';

const SCRIPT_OPEN = '<script data-page="app" type="application/json">';
const SCRIPT_CLOSE = '</script>';

/**
 * Escape a JSON string so it can be safely embedded inside an
 * `<script type="application/json">` tag without breaking out of the tag.
 *
 * `JSON.stringify` does NOT escape `<`, `>`, or `&`. A prop value
 * containing `</script>` would close the tag early and let the rest
 * become live HTML. Escaping these characters as `\u003c` etc. is
 * valid JSON — `JSON.parse` decodes them back to the original
 * characters on the client.
 *
 * Matches PHP's `JSON_HEX_TAG | JSON_HEX_AMP` and the standard
 * inline-JSON escaping used by Next.js, React SSR, and OWASP.
 */
export function escapeForInlineScript(json: string): string {
  return json
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

/**
 * Compose a cached public shell with a fresh page object to produce
 * a valid SSR output. This is what a gateway returns on a cache hit —
 * no SSR render is performed.
 *
 * This is the reference implementation backends mirror. Conformance
 * is verified via fixtures/compose-shell.json (including the
 * hostile-string case).
 */
export function composeShell(
  shell: PprCachedShell,
  page: PprPageIdentity
): PprSsrOutput {
  const pageJson = escapeForInlineScript(JSON.stringify(page));
  const scriptTag = SCRIPT_OPEN + pageJson + SCRIPT_CLOSE;
  return {
    head: shell.head,
    body: scriptTag + shell.markup,
  };
}
