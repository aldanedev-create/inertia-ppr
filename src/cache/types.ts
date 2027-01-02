export interface PprCacheEntry {
  key: string;
  head: string;
  markup: string;
  createdAt: number;
  expiresAt?: number;
  tags?: string[];
  buildVersion: string;
  metadata: {
    component: string;
    cachePolicy: string;
  };
}

export interface PprCacheProvider {
  get(key: string): Promise<PprCacheEntry | null>;
  set(key: string, entry: PprCacheEntry): Promise<void>;
  delete(key: string): Promise<void>;
  clear?(): Promise<void>;
}
