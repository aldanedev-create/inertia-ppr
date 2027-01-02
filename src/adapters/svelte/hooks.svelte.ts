import { usePage } from '@inertiajs/svelte';
import { getPprContext } from './context.svelte.js';
import type { PprSvelteConfig } from './config.svelte.js';
import type { PprBoundaryStatus } from './types.js';

export interface PprApi {
  readonly enabled: boolean;
  readonly boundaries: string[];
  readonly config: PprSvelteConfig;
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
  };
}

export function usePprBoundary<T = unknown>(name: string): PprBoundaryState<T> {
  const page = usePage();
  const data = $derived((page.props as Record<string, unknown>)[name] as T | undefined);
  const rescuedProps = $derived(
    ((page as { rescuedProps?: string[] }).rescuedProps ?? []) as string[]
  );

  return {
    name,
    get status(): PprBoundaryStatus {
      if (rescuedProps.includes(name)) return 'rescued';
      return data !== undefined ? 'resolved' : 'pending';
    },
    get data() {
      return data;
    },
  };
}
