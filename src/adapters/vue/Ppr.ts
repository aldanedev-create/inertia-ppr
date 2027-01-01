import {
  computed,
  defineComponent,
  provide,
  shallowRef,
  type SlotsType,
} from 'vue';
import { PPR_CONTEXT_KEY, type PprContextValue } from './context';

export interface PprProps {
  enabled?: boolean;
}

export const Ppr = defineComponent({
  name: 'Ppr',
  props: {
    enabled: {
      type: Boolean,
      default: true,
    },
  },
  slots: Object as SlotsType<{ default?: () => any }>,
  setup(props, { slots }) {
    const enabled = computed(() => props.enabled);
    const boundaries = shallowRef(new Set<string>());

    const registerBoundary = (name: string) => {
      if (boundaries.value.has(name)) return;
      const next = new Set(boundaries.value);
      next.add(name);
      boundaries.value = next;
    };

    const unregisterBoundary = (name: string) => {
      if (!boundaries.value.has(name)) return;
      const next = new Set(boundaries.value);
      next.delete(name);
      boundaries.value = next;
    };

    const ctx: PprContextValue = {
      enabled,
      boundaries,
      registerBoundary,
      unregisterBoundary,
    };

    provide(PPR_CONTEXT_KEY, ctx);

    return () => slots.default?.();
  },
});
