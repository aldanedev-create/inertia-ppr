import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  buildPprCacheKey,
  escapePprCacheKeyValue,
} from '../../../src/cache';

interface KeyFixture {
  name: string;
  input: {
    url: string;
    component: string;
    variant: 'html' | 'json';
    variation: {
      buildVersion?: string;
      locale?: string;
      tenant?: string;
      authScope?: string;
    };
  };
  expected: string;
}

const fixtures: { cases: KeyFixture[] } = JSON.parse(
  readFileSync(resolve(__dirname, '../../../fixtures/cache-key.json'), 'utf-8')
);

describe('buildPprCacheKey — fixture conformance', () => {
  for (const c of fixtures.cases) {
    it(c.name, () => {
      expect(buildPprCacheKey(c.input)).toBe(c.expected);
    });
  }
});

describe('escapePprCacheKeyValue', () => {
  it('escapes backslashes', () => {
    expect(escapePprCacheKeyValue('a\\b')).toBe('a\\\\b');
  });

  it('escapes pipes', () => {
    expect(escapePprCacheKeyValue('a|b')).toBe('a\\|b');
  });

  it('escapes backslashes before pipes', () => {
    expect(escapePprCacheKeyValue('a\\|b')).toBe('a\\\\\\|b');
  });

  it('leaves other characters alone', () => {
    expect(escapePprCacheKeyValue('a=b c 日本語')).toBe('a=b c 日本語');
  });
});

describe('buildPprCacheKey — invariant checks', () => {
  const base = {
    url: '/dashboard',
    component: 'Dashboard',
    variation: { buildVersion: 'abc123', locale: 'en' },
  };

  it('html and json variants differ', () => {
    expect(buildPprCacheKey({ ...base, variant: 'html' })).not.toBe(
      buildPprCacheKey({ ...base, variant: 'json' })
    );
  });

  it('query string does not change the key', () => {
    const a = buildPprCacheKey({ ...base, variant: 'html' });
    const b = buildPprCacheKey({
      ...base,
      url: '/dashboard?foo=bar',
      variant: 'html',
    });
    expect(a).toBe(b);
  });

  it('different path gives different key', () => {
    const a = buildPprCacheKey({ ...base, variant: 'html' });
    const b = buildPprCacheKey({ ...base, url: '/other', variant: 'html' });
    expect(a).not.toBe(b);
  });

  it('different buildVersion gives different key', () => {
    const a = buildPprCacheKey({ ...base, variant: 'html' });
    const b = buildPprCacheKey({
      ...base,
      variation: { buildVersion: 'xyz999', locale: 'en' },
      variant: 'html',
    });
    expect(a).not.toBe(b);
  });

  it('different locale gives different key', () => {
    const a = buildPprCacheKey({ ...base, variant: 'html' });
    const b = buildPprCacheKey({
      ...base,
      variation: { buildVersion: 'abc123', locale: 'fr' },
      variant: 'html',
    });
    expect(a).not.toBe(b);
  });
});
