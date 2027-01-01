import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, h } from 'vue';

const { deferredSpy, mockPage } = vi.hoisted(() => ({
  deferredSpy: vi.fn(),
  mockPage: {
    props: {} as Record<string, unknown>,
    url: '/dashboard',
    version: 'v1',
  },
}));

vi.mock('@inertiajs/vue3', () => ({
  usePage: () => mockPage,
  Deferred: {
    name: 'Deferred',
    props: { data: { type: [String, Array], required: true } },
    setup(props: any, { slots }: any) {
      return () => {
        deferredSpy(props);
        return slots.default?.({ reloading: false }) ?? null;
      };
    },
  },
}));

import {
  Ppr,
  PprBoundary,
  PprSkeleton,
} from '../../../src/adapters/vue';

beforeEach(() => {
  deferredSpy.mockClear();
  mockPage.props = {};
});

describe('PprBoundary', () => {
  it('delegates to native Deferred with data === name', () => {
    mount({
      render: () =>
        h(Ppr, null, {
          default: () =>
            h(
              PprBoundary,
              { name: 'statistics' },
              {
                default: () => h('p', 'resolved'),
                fallback: () => h('p', 'loading'),
              }
            ),
        }),
    });
    expect(deferredSpy).toHaveBeenCalled();
    const lastCall = deferredSpy.mock.calls.at(-1)?.[0];
    expect(lastCall?.data).toBe('statistics');
  });

  it('renders default slot directly when Ppr disabled (Deferred not called)', () => {
    const wrapper = mount({
      render: () =>
        h(Ppr, { enabled: false }, {
          default: () =>
            h(
              PprBoundary,
              { name: 'statistics' },
              {
                default: () => h('p', 'resolved'),
                fallback: () => h('p', 'loading'),
              }
            ),
        }),
    });
    expect(deferredSpy).not.toHaveBeenCalled();
    expect(wrapper.html()).toContain('resolved');
  });
});

describe('PprSkeleton', () => {
  it('renders 3 lines by default', () => {
    const wrapper = mount(PprSkeleton);
    expect(wrapper.findAll('[data-ppr-skeleton] > div').length).toBe(3);
  });

  it('renders custom lines', () => {
    const wrapper = mount(PprSkeleton, { props: { lines: 5 } });
    expect(wrapper.findAll('[data-ppr-skeleton] > div').length).toBe(5);
  });

  it('has aria-busy and aria-label', () => {
    const wrapper = mount(PprSkeleton);
    const div = wrapper.find('[data-ppr-skeleton]');
    expect(div.attributes('aria-busy')).toBe('true');
    expect(div.attributes('aria-label')).toBe('Loading');
  });
});
