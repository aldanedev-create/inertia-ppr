import {
  computed,
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  watch,
  type ComputedRef,
  type SlotsType,
} from 'vue';
import { Deferred, usePage } from '@inertiajs/vue3';
import { usePprContext } from './context';

export interface PprBoundaryProps {
  name: string;
}

export interface PprBoundarySlotScope {
  reloading: boolean;
}

export type PprBoundarySlots = SlotsType<{
  default?: (scope: PprBoundarySlotScope) => any;
  fallback?: () => any;
  rescue?: (scope: PprBoundarySlotScope) => any;
}>;

export const PprBoundary = defineComponent({
  name: 'PprBoundary',
  props: {
    name: {
      type: String,
      required: true,
    },
  },
  slots: Object as PprBoundarySlots,
  setup(props, { slots }) {
    const ctx = usePprContext();

    const register = () => {
      if (ctx.enabled.value) {
        ctx.registerBoundary(props.name);
      }
    };

    const unregister = () => {
      ctx.unregisterBoundary(props.name);
    };

    onMounted(register);
    onBeforeUnmount(unregister);

    watch(
      () => ctx.enabled.value,
      (isEnabled) => {
        if (isEnabled) register();
        else unregister();
      }
    );

    return () => {
      if (!ctx.enabled.value) {
        return slots.default?.({ reloading: false });
      }
      return h(Deferred, { data: props.name }, slots as any);
    };
  },
});

export interface PprBoundaryState<T = unknown> {
  name: string;
  status: ComputedRef<'pending' | 'resolved'>;
  data: ComputedRef<T | undefined>;
}

export function usePprBoundary<T = unknown>(name: string): PprBoundaryState<T> {
  const page = usePage();
  const data = computed(
    () => (page.props as Record<string, unknown>)[name] as T | undefined
  );
  const status = computed<'pending' | 'resolved'>(() =>
    data.value !== undefined ? 'resolved' : 'pending'
  );
  return { name, status, data };
}
