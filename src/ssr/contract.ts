import type { PprCacheVariation } from '../core';

/**
 * @experimental Proposed contract.
 * Output of an Inertia SSR render — head array plus body string —
 * matching the documented Inertia SSR response shape.
 */
export interface PprSsrOutput {
  head: string[];
  body: string;
}

/**
 * @experimental Proposed contract.
 * Integration-defined cached public shell. The contract requires only
 * that its contents contain no request-specific data and can be
 * composed with a fresh page object via `composeWithPage`.
 *
 * The exact representation is deliberately `unknown` — shape can only
 * be decided after instrumenting a real adapter SSR lifecycle.
 */
export interface PprCachedShell {
  data: unknown;
}

/**
 * @experimental Proposed contract.
 * A server integration implements this to let inertia-ppr use a cached
 * public shell before invoking SSR. All three methods are needed —
 * `lookupSafeShell` may return `null` at any time, in which case the
 * caller falls back to `render`.
 */
export interface PprSsrIntegration {
  readonly name: string;

  /**
   * Look for a safe, request-independent shell for this page.
   * Return `null` if none exists or the integration cannot prove
   * the shell is request-independent.
   */
  lookupSafeShell(input: {
    page: unknown;
    variation: PprCacheVariation;
  }): Promise<PprCachedShell | null>;

  /**
   * Compose a cached public shell with the current request's page
   * object to produce a valid Inertia SSR output. Must produce
   * output equivalent to a fresh SSR render without reusing stale
   * page data.
   */
  composeWithPage(input: {
    shell: PprCachedShell;
    page: unknown;
  }): PprSsrOutput;

  /**
   * Render via the existing Inertia SSR server. Wraps, never replaces,
   * the upstream SSR renderer.
   */
  render(input: { page: unknown }): Promise<PprSsrOutput>;
}
