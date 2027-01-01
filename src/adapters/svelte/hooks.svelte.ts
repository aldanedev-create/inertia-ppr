import { usePage } from '@inertiajs/svelte';
import { getPprContext } from './context.svelte.js';
import type { PprSvelteConfig } from './config.svelte.js';
import type { PprBoundaryStatus } from './types.js';

export interface PprShellState {
  shellCacheHit: boolean;
  cachedAt?: number;
}

export interface PprApi {
  readonly enabled: boolean;
  readonly boundaries: string[];
  readonly config: PprSvelteConfig;
  readonly shellState: PprShellState | undefined;
}

export interface PprBoundaryState<T = unknown> {
  readonly name: string;
  readonly status: PprBoundaryStatus;
  readonly data: T | undefined;
}

export function usePprEnabled(): boolean {
  return getPprContext().enabled;
}

export function usePprBoundaries(): string[] {
  return [...getPprContext().boundaries];
}

export function usePprConfig(): PprSvelteConfig {
  return getPprContext().config;
}

export function usePpr(): PprApi {
  const ctx = getPprContext();
  const page = usePage();

  const shellState = $derived.by<PprShellState | undefined>(() => {
    const meta = (page.props as Record<string, unknown>)['ppr'] as
      | { shellCacheHit?: boolean; cachedAt?: number }
      | undefined;
    if (!meta) return undefined;
    return { shellCacheHit: meta.shellCacheHit ?? false, cachedAt: meta.cachedAt };
  });

  return {
    get enabled() {
      return ctx.enabled;
    },
    get boundaries() {
      return [...ctx.boundaries];
    },
    get config() {
      return ctx.config;
    },
    get shellState() {
      return shellState;
    },
  };
}

export function usePprBoundary<T = unknown>(name: string): PprBoundaryState<T> {
  const page = usePage();
  const data = $derived((page.props as Record<string, unknown>)[name] as T | undefined);

  return {
    name,
    get status(): PprBoundaryStatus {
      return data !== undefined ? 'resolved' : 'pending';
    },
    get data() {
      return data;
    },
  };
}
