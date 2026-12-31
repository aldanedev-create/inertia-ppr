import type { PprCacheEntry, PprCacheProvider } from './types';

export class MemoryCacheProvider implements PprCacheProvider {
  private store = new Map<string, PprCacheEntry>();

  async get(key: string): Promise<PprCacheEntry | null> {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt !== undefined && Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry;
  }

  async set(key: string, entry: PprCacheEntry): Promise<void> {
    this.store.set(key, entry);
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }

  async clear(): Promise<void> {
    this.store.clear();
  }

  size(): number {
    return this.store.size;
  }
}
