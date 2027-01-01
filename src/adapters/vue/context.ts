import {
  computed,
  inject,
  shallowRef,
  type ComputedRef,
  type InjectionKey,
  type ShallowRef,
} from 'vue';
import { createPprConfig, type PprVueConfig } from './config';

export interface PprContextValue {
  enabled: ComputedRef<boolean>;
  config: ComputedRef<PprVueConfig>;
  boundaries: ShallowRef<Set<string>>;
  registerBoundary: (name: string) => void;
  unregisterBoundary: (name: string) => void;
}

export const PPR_CONTEXT_KEY: InjectionKey<PprContextValue> = Symbol('inertia-ppr');

const defaultContext: PprContextValue = {
  enabled: computed(() => true),
  config: computed(() => createPprConfig()),
  boundaries: shallowRef(new Set<string>()),
  registerBoundary: () => {},
  unregisterBoundary: () => {},
};

export function usePprContext(): PprContextValue {
  return inject(PPR_CONTEXT_KEY, defaultContext);
}
