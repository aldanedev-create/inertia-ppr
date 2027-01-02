import {
  computed,
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  watch,
  type ComputedRef,
  type PropType,
  type SlotsType,
} from 'vue';
import { Deferred, usePage } from '@inertiajs/vue3';
import { usePprContext } from './context';
import { PprSkeleton } from './PprSkeleton';
import { PprRetry } from './PprRetry';

export interface PprBoundaryProps {
  name: string | string[];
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
      type: [String, Array] as PropType<string | string[]>,
      required: true,
    },
  },
  slots: Object as PprBoundarySlots,
  setup(props, { slots }) {
    const ctx = usePprContext();
    const names = computed(() =>
      Array.isArray(props.name) ? props.name : [props.name]
    );

    const register = () => {
      if (ctx.enabled.value) {
        names.value.forEach((n) => ctx.registerBoundary(n));
      }
    };

    const unregister = () => {
      names.value.forEach((n) => ctx.unregisterBoundary(n));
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

      const config = ctx.config.value;
      const key = Array.isArray(props.name)
        ? props.name[0] ?? ''
        : props.name;
      const boundaryFallback = config.boundaries?.[key]?.fallback ?? 'skeleton';

      const fallbackSlot = slots.fallback
        ? slots.fallback
        : boundaryFallback !== 'none'
          ? () => h(PprSkeleton, config.skeleton)
          : undefined;

      // Rescue default: scoped slot so PprRetry receives reloading
      const rescueSlot = slots.rescue
        ? slots.rescue
        : (scope: PprBoundarySlotScope) =>
            h(PprRetry, {
              name: props.name,
              reloading: scope?.reloading ?? false,
              ...config.rescue,
            });

      const slotsToPass: Record<string, any> = {};
      if (slots.default) slotsToPass.default = slots.default;
      if (fallbackSlot) slotsToPass.fallback = fallbackSlot;
      if (rescueSlot) slotsToPass.rescue = rescueSlot;

      return h(Deferred, { data: props.name }, slotsToPass);
    };
  },
});

export interface PprBoundaryState<T = unknown> {
  name: string;
  status: ComputedRef<'pending' | 'resolved' | 'rescued'>;
  data: ComputedRef<T | undefined>;
}

export function usePprBoundary<T = unknown>(name: string): PprBoundaryState<T> {
  const page = usePage();
  const data = computed(
    () => (page.props as Record<string, unknown>)[name] as T | undefined
  );
  const rescuedProps = computed<string[]>(
    () => ((page as { rescuedProps?: string[] }).rescuedProps ?? []) as string[]
  );
  const status = computed<'pending' | 'resolved' | 'rescued'>(() => {
    if (rescuedProps.value.includes(name)) return 'rescued';
    if (data.value !== undefined) return 'resolved';
    return 'pending';
  });
  return { name, status, data };
}
