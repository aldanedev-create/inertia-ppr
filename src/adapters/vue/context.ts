import {
  computed,
  inject,
  shallowRef,
  type ComputedRef,
  type InjectionKey,
  type ShallowRef,
} from 'vue';

export interface PprContextValue {
  enabled: ComputedRef<boolean>;
  boundaries: ShallowRef<Set<string>>;
  registerBoundary: (name: string) => void;
  unregisterBoundary: (name: string) => void;
}

export const PPR_CONTEXT_KEY: InjectionKey<PprContextValue> = Symbol('inertia-ppr');

const defaultContext: PprContextValue = {
  enabled: computed(() => true),
  boundaries: shallowRef(new Set<string>()),
  registerBoundary: () => {},
  unregisterBoundary: () => {},
};

export function usePprContext(): PprContextValue {
  return inject(PPR_CONTEXT_KEY, defaultContext);
}
