import type { PprCacheVariation } from '../core';

export interface PprCacheKeyInput {
  url: string;
  component: string;
  variation: PprCacheVariation;
  variant: 'html' | 'json';
}

/**
 * Escape a value for inclusion in the PPR cache key.
 * Only `\` and `|` need escaping — `=` and other chars are safe
 * because the format splits on `|` and then on first `=`.
 *
 * IMPORTANT: `\` must be escaped before `|` — otherwise the `\`
 * inserted for `|` would get re-escaped.
 *
 * Backends must mirror this exact escape order:
 *   PHP:    str_replace(['\\', '|'], ['\\\\', '\\|'], $value)
 *   Python: value.replace('\\', '\\\\').replace('|', '\\|')
 *   Ruby:   value.gsub('\\', '\\\\\\\\').gsub('|', '\\|')
 */
export function escapePprCacheKeyValue(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\|/g, '\\|');
}

/**
 * Extract the path part of a URL — drops query string and hash.
 * The cache key intentionally excludes these because they vary per request
 * while the shell stays the same.
 */
function extractUrlPath(url: string): string {
  return url.split('?')[0]!.split('#')[0]!;
}

/**
 * Build the canonical PPR cache key.
 *
 * Format:
 *   ppr|{variant}|{component}|bv={buildVersion}|loc={locale}|tenant={tenant}|auth={authScope}|path={urlPath}
 *
 * All values are escaped with `escapePprCacheKeyValue`.
 * Empty optional fields still emit their field name (e.g. `tenant=`).
 * URL query string and hash are excluded — only the path is in the key.
 *
 * Backends must produce byte-identical keys. Conformance is verified
 * via fixtures/cache-key.json.
 */
export function buildPprCacheKey(input: PprCacheKeyInput): string {
  const { url, component, variation, variant } = input;
  return [
    'ppr',
    variant,
    escapePprCacheKeyValue(component),
    `bv=${escapePprCacheKeyValue(variation.buildVersion ?? '')}`,
    `loc=${escapePprCacheKeyValue(variation.locale ?? '')}`,
    `tenant=${escapePprCacheKeyValue(variation.tenant ?? '')}`,
    `auth=${escapePprCacheKeyValue(variation.authScope ?? '')}`,
    `path=${escapePprCacheKeyValue(extractUrlPath(url))}`,
  ].join('|');
}
