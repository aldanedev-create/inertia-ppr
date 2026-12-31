import { describe, it, expect } from 'vitest';
import { buildPprCacheKey } from '../../../src/cache';

const base = {
  url: '/dashboard',
  component: 'Dashboard',
  variation: { buildVersion: '1.0.0', locale: 'en' },
};

describe('buildPprCacheKey', () => {
  it('separates html and json variants (report E-04)', () => {
    const html = buildPprCacheKey({ ...base, variant: 'html' });
    const json = buildPprCacheKey({ ...base, variant: 'json' });
    expect(html).not.toBe(json);
  });

  it('changes with buildVersion (report E-05)', () => {
    const a = buildPprCacheKey({ ...base, variant: 'html' });
    const b = buildPprCacheKey({
      ...base,
      variation: { buildVersion: '2.0.0', locale: 'en' },
      variant: 'html',
    });
    expect(a).not.toBe(b);
  });

  it('changes with locale', () => {
    const en = buildPprCacheKey({ ...base, variant: 'html' });
    const fr = buildPprCacheKey({
      ...base,
      variation: { buildVersion: '1.0.0', locale: 'fr' },
      variant: 'html',
    });
    expect(en).not.toBe(fr);
  });

  it('changes with tenant', () => {
    const t1 = buildPprCacheKey({
      ...base,
      variation: { buildVersion: '1.0.0', locale: 'en', tenant: 't1' },
      variant: 'html',
    });
    const t2 = buildPprCacheKey({
      ...base,
      variation: { buildVersion: '1.0.0', locale: 'en', tenant: 't2' },
      variant: 'html',
    });
    expect(t1).not.toBe(t2);
  });

  it('changes with url or component', () => {
    const a = buildPprCacheKey({ ...base, variant: 'html' });
    const b = buildPprCacheKey({ ...base, url: '/other', variant: 'html' });
    const c = buildPprCacheKey({ ...base, component: 'Other', variant: 'html' });
    expect(a).not.toBe(b);
    expect(a).not.toBe(c);
  });
});
