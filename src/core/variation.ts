export interface PprCacheVariation {
  buildVersion?: string;
  locale?: string;
  tenant?: string;
  /**
   * Safe derived identifier for cache partitioning, never a raw
   * session id, access token, or secret.
   */
  authScope?: string;
}

export function hasCompleteVariation(variation: PprCacheVariation): boolean {
  return (
    typeof variation.buildVersion === 'string' &&
    variation.buildVersion.length > 0 &&
    typeof variation.locale === 'string' &&
    variation.locale.length > 0
  );
}
