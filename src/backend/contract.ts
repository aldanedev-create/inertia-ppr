/**
 * @experimental Proposed contract — validated against Inertia Laravel v3
 * via the Gateway container binding (see docs/research/ssr-integration-findings.md).
 */

/**
 * The shape of an Inertia page object as the gateway receives it.
 * Mirrors the Laravel Response.php:209-222 array.
 */
export interface PprPageIdentity {
  /** Component name, e.g. "Dashboard" */
  component: string;
  /** Request URL, e.g. "/dashboard?who=Ada" */
  url: string;
  /** Asset version — md5 of build manifest */
  version?: string;
  /** Resolved page props (deferred props excluded — those are in `deferredProps`) */
  props?: Record<string, unknown>;
  /** Deferred prop group declarations, e.g. { default: ["user", "statistics"] } */
  deferredProps?: Record<string, string[]>;
}

/**
 * @experimental Proposed contract.
 * Capabilities a backend must confirm before its bridge can be considered
 * compatible. These are design requirements — not inferred from package
 * presence.
 */
export interface PprBackendCapabilities {
  /** Backend supports Inertia deferred props */
  deferredProps: boolean;
  /** Backend supports Inertia partial reloads */
  partialReloads: boolean;
  /** Backend exposes a hook before SSR (e.g. Gateway container binding) */
  ssrInsertionPoint: boolean;
  /** Backend exposes response headers control */
  responseHeaders: boolean;
  /** Backend exposes cookies control */
  responseCookies: boolean;
  /** Backend can trigger cache invalidation (e.g. from a controller) */
  invalidationHooks: boolean;
}
