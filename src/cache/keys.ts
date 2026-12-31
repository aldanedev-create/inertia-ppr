import type { PprCacheVariation } from '../core';

export interface PprCacheKeyInput {
  url: string;
  component: string;
  variation: PprCacheVariation;
  variant: 'html' | 'json';
}

export function buildPprCacheKey(input: PprCacheKeyInput): string {
  const { url, component, variation, variant } = input;
  return [
    'ppr',
    variant,
    component,
    url,
    `bv=${variation.buildVersion ?? ''}`,
    `loc=${variation.locale ?? ''}`,
    `tenant=${variation.tenant ?? ''}`,
  ].join('|');
}
