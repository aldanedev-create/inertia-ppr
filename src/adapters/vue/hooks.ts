import { computed, type ComputedRef } from 'vue';
import { usePprContext } from './context';
import type { PprVueConfig } from './config';

export interface PprApi {
  enabled: ComputedRef<boolean>;
  boundaries: ComputedRef<string[]>;
  config: ComputedRef<PprVueConfig>;
}

export function usePprEnabled(): ComputedRef<boolean> {
  return usePprContext().enabled;
}

export function usePprBoundaries(): ComputedRef<string[]> {
  const ctx = usePprContext();
  return computed(() => Array.from(ctx.boundaries.value));
}

export function usePprConfig(): ComputedRef<PprVueConfig> {
  return usePprContext().config;
}

export function usePpr(): PprApi {
  const ctx = usePprContext();

  const boundaries = computed(() => Array.from(ctx.boundaries.value));

  return {
    enabled: ctx.enabled,
    boundaries,
    config: ctx.config,
  };
}
