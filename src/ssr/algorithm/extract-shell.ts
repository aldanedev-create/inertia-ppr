import type { PprCachedShell, PprSsrOutput } from '../contract';

/**
 * The marker produced by Inertia v3 SSR output.
 *
 * Everything from this marker to the end of the body is the shell markup.
 * The prefix (<script data-page="app">...) is per-request and NOT cached.
 */
const SHELL_MARKER = '<div data-server-rendered="true" id="app">';

/**
 * Extract the public shell from an SSR output.
 *
 * Returns null if the SSR output is not extractable (marker missing).
 *
 * This is the reference implementation that backend packages mirror.
 * Conformance is verified via fixtures/extract-shell.json.
 */
export function extractShell(
  ssrOutput: PprSsrOutput
): PprCachedShell | null {
  const body = ssrOutput.body ?? '';
  const pos = body.indexOf(SHELL_MARKER);

  if (pos === -1) {
    return null;
  }

  return {
    head: ssrOutput.head ?? '',
    markup: body.slice(pos),
  };
}
