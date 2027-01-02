import { describe, it, expect } from 'vitest';
import { MemoryCacheProvider } from '../../../src/cache';
import type { PprCacheEntry } from '../../../src/cache';

function makeEntry(overrides: Partial<PprCacheEntry> = {}): PprCacheEntry {
  return {
    key: 'k',
    head: '<title>Test</title>',
    markup: '<div data-server-rendered="true" id="app">content</div>',
    createdAt: Date.now(),
    buildVersion: '1.0.0',
    metadata: { component: 'Dashboard', cachePolicy: 'ttl' },
    ...overrides,
  };
}

describe('MemoryCacheProvider', () => {
  it('returns null for missing key', async () => {
    const c = new MemoryCacheProvider();
    expect(await c.get('nope')).toBeNull();
  });

  it('stores and retrieves an entry', async () => {
    const c = new MemoryCacheProvider();
    await c.set('k', makeEntry());
    const got = await c.get('k');
    expect(got?.head).toBe('<title>Test</title>');
    expect(got?.markup).toBe('<div data-server-rendered="true" id="app">content</div>');
  });

  it('returns null once expired', async () => {
    const c = new MemoryCacheProvider();
    await c.set('k', makeEntry({ expiresAt: Date.now() - 1000 }));
    expect(await c.get('k')).toBeNull();
  });

  it('still returns entry before expiry', async () => {
    const c = new MemoryCacheProvider();
    await c.set('k', makeEntry({ expiresAt: Date.now() + 60_000 }));
    expect(await c.get('k')).not.toBeNull();
  });

  it('deletes an entry', async () => {
    const c = new MemoryCacheProvider();
    await c.set('k', makeEntry());
    await c.delete('k');
    expect(await c.get('k')).toBeNull();
  });

  it('clears all entries', async () => {
    const c = new MemoryCacheProvider();
    await c.set('a', makeEntry());
    await c.set('b', makeEntry());
    expect(c.size()).toBe(2);
    await c.clear?.();
    expect(c.size()).toBe(0);
  });
});
