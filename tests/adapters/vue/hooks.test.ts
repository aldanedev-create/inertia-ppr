import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import { defineComponent, h, reactive } from 'vue';

const { mockPage } = vi.hoisted(() => ({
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
      return () => slots.default?.({ reloading: false }) ?? null;
    },
  },
}));

import {
  Ppr,
  usePpr,
  usePprBoundary,
  usePprBoundaries,
  usePprEnabled,
} from '../../../src/adapters/vue';

beforeEach(() => {
  mockPage.props = {};
});

describe('usePprEnabled', () => {
  it('returns true by default', () => {
    const Test = defineComponent({
      setup() {
        const enabled = usePprEnabled();
        return () => h('div', { 'data-enabled': String(enabled.value) });
      },
    });
    const wrapper = mount(Test);
    expect(wrapper.find('div').attributes('data-enabled')).toBe('true');
  });

  it('returns false inside <Ppr :enabled="false">', () => {
    const Test = defineComponent({
      setup() {
        const enabled = usePprEnabled();
        return () => h('div', { 'data-enabled': String(enabled.value) });
      },
    });
    const wrapper = mount({
      render: () =>
        h(Ppr, { enabled: false }, { default: () => h(Test) }),
    });
    expect(wrapper.find('div').attributes('data-enabled')).toBe('false');
  });
});

describe('usePprBoundaries', () => {
  it('returns empty array with no boundaries', () => {
    const Test = defineComponent({
      setup() {
        const boundaries = usePprBoundaries();
        return () => h('div', { 'data-len': String(boundaries.value.length) });
      },
    });
    const wrapper = mount({
      render: () => h(Ppr, null, { default: () => h(Test) }),
    });
    expect(wrapper.find('div').attributes('data-len')).toBe('0');
  });
});

describe('usePpr', () => {
  it('returns enabled + boundaries + undefined shellState', () => {
    const Test = defineComponent({
      setup() {
        const api = usePpr();
        return () =>
          h('div', {
            'data-enabled': String(api.enabled.value),
            'data-b': String(api.boundaries.value.length),
            'data-shell': String(api.shellState.value === undefined),
          });
      },
    });
    const wrapper = mount({
      render: () => h(Ppr, null, { default: () => h(Test) }),
    });
    const div = wrapper.find('div');
    expect(div.attributes('data-enabled')).toBe('true');
    expect(div.attributes('data-b')).toBe('0');
    expect(div.attributes('data-shell')).toBe('true');
  });

  it('reads shellState from page.props.ppr', () => {
    mockPage.props = { ppr: { shellCacheHit: true, cachedAt: 500 } };
    const Test = defineComponent({
      setup() {
        const api = usePpr();
        return () =>
          h('div', {
            'data-hit': String(api.shellState.value?.shellCacheHit),
            'data-at': String(api.shellState.value?.cachedAt),
          });
      },
    });
    const wrapper = mount({
      render: () => h(Ppr, null, { default: () => h(Test) }),
    });
    const div = wrapper.find('div');
    expect(div.attributes('data-hit')).toBe('true');
    expect(div.attributes('data-at')).toBe('500');
  });
});

describe('usePprBoundary', () => {
  it('returns pending when prop missing', () => {
    const Test = defineComponent({
      setup() {
        const { status, data } = usePprBoundary<{ n: number }>('statistics');
        return () =>
          h('div', {
            'data-status': status.value,
            'data-has': String(data.value !== undefined),
          });
      },
    });
    const wrapper = mount(Test);
    expect(wrapper.find('div').attributes('data-status')).toBe('pending');
    expect(wrapper.find('div').attributes('data-has')).toBe('false');
  });

  it('returns resolved when prop present', () => {
    mockPage.props = { statistics: { n: 42 } };
    const Test = defineComponent({
      setup() {
        const { status, data } = usePprBoundary<{ n: number }>('statistics');
        return () =>
          h('div', {
            'data-status': status.value,
            'data-n': String(data.value?.n),
          });
      },
    });
    const wrapper = mount(Test);
    expect(wrapper.find('div').attributes('data-status')).toBe('resolved');
    expect(wrapper.find('div').attributes('data-n')).toBe('42');
  });
});
