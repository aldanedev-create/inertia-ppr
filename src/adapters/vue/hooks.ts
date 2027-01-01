import { computed, type ComputedRef } from 'vue';
import { usePage } from '@inertiajs/vue3';
import { usePprContext } from './context';

export interface PprShellState {
  shellCacheHit: boolean;
  cachedAt?: number;
}

export interface PprApi {
  enabled: ComputedRef<boolean>;
  boundaries: ComputedRef<string[]>;
  shellState: ComputedRef<PprShellState | undefined>;
}

export function usePprEnabled(): ComputedRef<boolean> {
  return usePprContext().enabled;
}

export function usePprBoundaries(): ComputedRef<string[]> {
  const ctx = usePprContext();
  return computed(() => Array.from(ctx.boundaries.value));
}

export function usePpr(): PprApi {
  const ctx = usePprContext();
  const page = usePage();

  const boundaries = computed(() => Array.from(ctx.boundaries.value));

  const shellState = computed<PprShellState | undefined>(() => {
    const pprMeta = (page.props as Record<string, unknown>)['ppr'] as
      | { shellCacheHit?: boolean; cachedAt?: number }
      | undefined;
    if (!pprMeta) return undefined;
    return {
      shellCacheHit: pprMeta.shellCacheHit ?? false,
      cachedAt: pprMeta.cachedAt,
    };
  });

  return {
    enabled: ctx.enabled,
    boundaries,
    shellState,
  };
}
