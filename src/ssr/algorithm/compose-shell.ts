import type { PprCachedShell, PprSsrOutput } from '../contract';
import type { PprPageIdentity } from '../../backend';

const SCRIPT_OPEN = '<script data-page="app" type="application/json">';
const SCRIPT_CLOSE = '</script>';

/**
 * Compose a cached public shell with a fresh page object to produce
 * a valid SSR output.
 *
 * This is what a gateway returns on a cache hit: no SSR render is performed.
 *
 * This is the reference implementation that backend packages mirror.
 * Conformance is verified via fixtures/compose-shell.json.
 */
export function composeShell(
  shell: PprCachedShell,
  page: PprPageIdentity
): PprSsrOutput {
  const scriptTag =
    SCRIPT_OPEN + JSON.stringify(page) + SCRIPT_CLOSE;

  return {
    head: shell.head,
    body: scriptTag + shell.markup,
  };
}
