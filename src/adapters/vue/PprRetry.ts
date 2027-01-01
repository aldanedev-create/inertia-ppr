import { defineComponent, h, type PropType } from 'vue';
import { pprReload } from './reload';

export interface PprRetryProps {
  name: string | string[];
  reloading?: boolean;
  message?: string;
  retryLabel?: string;
}

export const PprRetry = defineComponent({
  name: 'PprRetry',
  props: {
    name: {
      type: [String, Array] as PropType<string | string[]>,
      required: true,
    },
    reloading: { type: Boolean, default: false },
    message: { type: String, default: 'Failed to load.' },
    retryLabel: { type: String, default: 'Retry' },
  },
  setup(props) {
    return () =>
      h('div', { role: 'alert', 'data-ppr-rescue': '' }, [
        h('p', props.message),
        h(
          'button',
          {
            type: 'button',
            disabled: props.reloading,
            onClick: () => pprReload(props.name),
          },
          props.retryLabel
        ),
      ]);
  },
});
