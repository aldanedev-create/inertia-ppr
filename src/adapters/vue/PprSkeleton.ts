import { defineComponent, h } from 'vue';

export interface PprSkeletonProps {
  lines?: number;
}

export const PprSkeleton = defineComponent({
  name: 'PprSkeleton',
  props: {
    lines: {
      type: Number,
      default: 3,
    },
  },
  setup(props) {
    return () =>
      h(
        'div',
        {
          'data-ppr-skeleton': '',
          'aria-busy': 'true',
          'aria-label': 'Loading',
        },
        Array.from({ length: props.lines }, (_, i) =>
          h('div', {
            key: i,
            style: {
              height: '1em',
              margin: '0.25em 0',
              backgroundColor: 'currentColor',
              opacity: 0.1,
              borderRadius: '0.25em',
            },
          })
        )
      );
  },
});
