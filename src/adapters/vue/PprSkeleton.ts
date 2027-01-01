import { defineComponent, h } from 'vue';

export interface PprSkeletonProps {
  lines?: number;
  height?: string;
  gap?: string;
  rounded?: string;
  width?: string;
  label?: string;
}

export const PprSkeleton = defineComponent({
  name: 'PprSkeleton',
  props: {
    lines: { type: Number, default: 3 },
    height: { type: String, default: '1em' },
    gap: { type: String, default: '0.25em' },
    rounded: { type: String, default: '0.25em' },
    width: { type: String, default: '100%' },
    label: { type: String, default: 'Loading' },
  },
  setup(props) {
    return () =>
      h(
        'div',
        {
          'data-ppr-skeleton': '',
          'aria-busy': 'true',
          'aria-label': props.label,
          style: { display: 'flex', flexDirection: 'column', gap: props.gap },
        },
        Array.from({ length: props.lines }, (_, i) =>
          h('div', {
            key: i,
            style: {
              height: props.height,
              width: props.width,
              backgroundColor: 'currentColor',
              opacity: 0.1,
              borderRadius: props.rounded,
            },
          })
        )
      );
  },
});
