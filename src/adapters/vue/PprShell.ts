import { defineComponent, type SlotsType } from 'vue';

export const PprShell = defineComponent({
  name: 'PprShell',
  slots: Object as SlotsType<{ default?: () => any }>,
  setup(_, { slots }) {
    return () => slots.default?.();
  },
});
