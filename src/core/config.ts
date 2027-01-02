export interface PprCacheConfig {
  /**
   * @reserved Backend packages only. The npm package does not apply this —
   * real caching happens in a backend bridge (see backend-integrations.md).
   */
  ttl?: number;
  /** @reserved Backend packages only. */
  driver?: string;
}

export interface PprEligibilityConfig {
  /** @reserved Backend packages only — the bridge is the actual gatekeeper. */
  components?: string[];
}

export interface PprVariationConfig {
  /** @reserved Backend packages only. */
  requireLocale?: boolean;
  /** @reserved Backend packages only. */
  includeTenant?: boolean;
  /** @reserved Backend packages only. */
  includeAuthScope?: boolean;
}

export interface PprBoundaryConfig {
  /** Default fallback for this boundary. 'none' suppresses PprSkeleton. */
  fallback?: 'skeleton' | 'none';
  /** @reserved No timeout logic is implemented yet. */
  timeoutMs?: number;
}

export interface PprConfig {
  /**
   * @reserved Use the `<Ppr enabled>` prop to disable at the subtree level.
   * This field is not read by the npm package's framework components.
   */
  enabled?: boolean;
  /** @reserved Backend packages only. */
  cache?: PprCacheConfig;
  /** @reserved Backend packages only. */
  eligibility?: PprEligibilityConfig;
  /** @reserved Backend packages only. */
  variation?: PprVariationConfig;
  /** Per-boundary overrides — the `fallback` field IS applied in the frontend. */
  boundaries?: Record<string, PprBoundaryConfig>;
  /** @reserved No verbose logging is implemented yet. */
  debug?: boolean;
}
