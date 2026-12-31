import type { PprCacheVariation } from '../core';
import type { PprBackendCapabilities } from './capabilities';

/**
 * @experimental Proposed contract.
 * Identity of an Inertia page response. Component + url are required
 * because the cache variation cannot be safe without them.
 */
export interface PprPageIdentity {
  component: string;
  url: string;
  version?: string;
}

/**
 * @experimental Proposed contract.
 * Matches Inertia's own response shape: `{ [group]: string[] }`.
 */
export type PprDeferredProps = Record<string, string[]>;

/**
 * @experimental Proposed contract.
 * A backend integration implements this to let inertia-ppr coordinate
 * shell caching safely. Every method has a bypass-default — returning
 * `null`, `false`, or an incomplete variation tells the caller to
 * skip caching and let Inertia render normally.
 */
export interface PprBackendIntegration {
  readonly name: string;
  readonly capabilities: PprBackendCapabilities;

  /**
   * Recognise an Inertia page response and return its identity.
   * Return `null` if this is not an Inertia page response.
   */
  identifyPage(response: unknown): PprPageIdentity | null;

  /**
   * Return the deferred prop groups declared on an Inertia page response.
   */
  identifyDeferredProps(response: unknown): PprDeferredProps;

  /**
   * Decide whether the shell for this page can be cached.
   * `false` (or an error) → bypass caching. Default must be to bypass.
   */
  isShellEligible(input: {
    page: PprPageIdentity;
    props: Record<string, unknown>;
  }): boolean;

  /**
   * Return cache variation for this request. If any required dimension
   * cannot be determined, leave that field undefined — the caller
   * verifies via `hasCompleteVariation` and bypasses when incomplete.
   *
   * `authScope` (when present) must be a safe derived identifier,
   * never a raw session id, access token, or secret.
   */
  cacheVariation(input: {
    request: unknown;
    page: PprPageIdentity;
  }): PprCacheVariation;
}
