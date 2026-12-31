export interface PprCacheConfig {
  ttl?: number;
  driver?: string;
}

export interface PprRenderingConfig {
  ssr?: boolean;
}

export interface PprDefaultsConfig {
  fallback?: 'skeleton' | 'none';
}

export interface PprConfig {
  enabled?: boolean;
  cache?: PprCacheConfig;
  rendering?: PprRenderingConfig;
  defaults?: PprDefaultsConfig;
}
