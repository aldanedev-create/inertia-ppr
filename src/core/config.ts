export interface PprCacheConfig {
  ttl?: number;
  driver?: string;
}

export interface PprEligibilityConfig {
  components?: string[];
}

export interface PprVariationConfig {
  requireLocale?: boolean;
  includeTenant?: boolean;
  includeAuthScope?: boolean;
}

export interface PprBoundaryConfig {
  fallback?: 'skeleton' | 'none';
  timeoutMs?: number;
}

export interface PprConfig {
  enabled?: boolean;
  cache?: PprCacheConfig;
  eligibility?: PprEligibilityConfig;
  variation?: PprVariationConfig;
  boundaries?: Record<string, PprBoundaryConfig>;
  debug?: boolean;
}
