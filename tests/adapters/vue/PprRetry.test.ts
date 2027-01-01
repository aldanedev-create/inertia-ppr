import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';

const { reloadSpy } = vi.hoisted(() => ({ reloadSpy: vi.fn() }));

vi.mock('@inertiajs/vue3', () => ({
  router: { reload: reloadSpy },
  usePage: () => ({ props: {}, url: '/', version: 'v1' }),
  Deferred: {
    name: 'Deferred',
    props: { data: { type: [String, Array], required: true } },
    setup(_props: any, { slots }: any) {
      return () => slots.default?.({ reloading: false }) ?? null;
    },
  },
}));

import { PprRetry, pprReload } from '../../../src/adapters/vue';

beforeEach(() => reloadSpy.mockClear());

describe('PprRetry', () => {
  it('renders default message + label', () => {
    const wrapper = mount(PprRetry, { props: { name: 'statistics' } });
    expect(wrapper.text()).toContain('Failed to load.');
    expect(wrapper.text()).toContain('Retry');
  });

  it('calls pprReload on click', async () => {
    const wrapper = mount(PprRetry, { props: { name: 'statistics' } });
    await wrapper.find('button').trigger('click');
    expect(reloadSpy).toHaveBeenCalledWith({ only: ['statistics'] });
  });

  it('disables button while reloading', () => {
    const wrapper = mount(PprRetry, { props: { name: 'statistics', reloading: true } });
    expect((wrapper.find('button').element as HTMLButtonElement).disabled).toBe(true);
  });

  it('accepts custom message and label', () => {
    const wrapper = mount(PprRetry, {
      props: { name: 'statistics', message: 'Oops', retryLabel: 'Try again' },
    });
    expect(wrapper.text()).toContain('Oops');
    expect(wrapper.text()).toContain('Try again');
  });
});

describe('pprReload', () => {
  it('reloads single name', () => {
    pprReload('statistics');
    expect(reloadSpy).toHaveBeenCalledWith({ only: ['statistics'] });
  });

  it('reloads multiple names', () => {
    pprReload(['user', 'statistics']);
    expect(reloadSpy).toHaveBeenCalledWith({ only: ['user', 'statistics'] });
  });

  it('forwards options', () => {
    pprReload('statistics', { preserveScroll: true });
    expect(reloadSpy).toHaveBeenCalledWith({ only: ['statistics'], preserveScroll: true });
  });
});
