/**
 * @experimental Proposed contract — validated against Inertia Laravel v3
 * (2026-12-31 experiment, see docs/research/ssr-integration-findings.md).
 * Other backends (Django, Rails, Node) must be verified independently.
 */

/**
 * Output of an Inertia SSR render. Matches the real Inertia v3 shape:
 * `head` is a string (e.g. "<title data-inertia=\"\">Dashboard</title>"),
 * `body` is the SSR body string containing both the serialized page object
 * and the rendered React markup.
 */
export interface PprSsrOutput {
  head: string;
  body: string;
}

/**
 * A cached public shell — the parts of an SSR body that contain no
 * request-specific data. Composed with a fresh page object per request.
 */
export interface PprCachedShell {
  /** SSR head content — string, e.g. "<title data-inertia=\"\">Dashboard</title>" */
  head: string;
  /** SSR body markup — the `<div data-server-rendered="true" id="app">...</div>` part */
  markup: string;
}

/**
 * Contract a backend must satisfy to enable shell-cache composition.
 * Mirrors the proven Inertia Laravel v3 flow:
 * - `dispatch(page)` receives the fully-built page object before SSR POST fires
 * - on miss: render via existing Inertia SSR (parent::dispatch)
 * - on hit: compose a fresh `<script data-page="app">` + cached markup, return without SSR
 *
 * The `page` argument is opaque in the contract — the real shape is the
 * Inertia page object (component, props, url, version, deferredProps, ...).
 */
export interface PprSsrIntegration {
  /**
   * Handle an SSR dispatch. Must:
   * 1. Build a cache key from the page's stable dimensions (component + buildVersion + variation)
   * 2. Check for a cached public shell
   * 3. On hit: compose a fresh page object into the cached shell and return WITHOUT calling SSR
   * 4. On miss: call the upstream SSR renderer, extract the public shell, cache it, return
   *
   * Must return `null` if SSR fails and no shell can be composed.
   */
  dispatch(page: unknown): Promise<PprSsrOutput | null>;
}
