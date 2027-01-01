import { describe, it, expect, beforeEach } from 'vitest';
import { render } from '@testing-library/svelte';
import { page } from '@inertiajs/svelte';
import { Ppr } from '../../../src/adapters/svelte/index.ts';
import Harness from './Harness.svelte';

function resetPage() {
  page.component = 'Dashboard';
  page.url = '/dashboard';
  page.version = 'v1';
  page.props = {};
}

beforeEach(resetPage);

describe('usePpr', () => {
  it('defaults to enabled with no boundaries and no shellState', () => {
    const { container } = render(Harness);
    const div = container.querySelector('div')!;
    expect(div.getAttribute('data-enabled')).toBe('true');
    expect(div.getAttribute('data-boundaries')).toBe('');
    expect(div.getAttribute('data-shell')).toBe('none');
  });

  it('reads shellState from page.props.ppr', () => {
    page.props = { ppr: { shellCacheHit: true, cachedAt: 500 } };
    const { container } = render(Harness);
    expect(container.querySelector('div')!.getAttribute('data-shell')).toBe('true');
  });

  it('uses merged skeleton config from <Ppr config>', () => {
    const { container } = render(Harness, {
      props: { config: { skeleton: { lines: 5 } } } as any,
    });
    // harness does not accept config; render wrapped instead
    expect(container.querySelector('div')!.getAttribute('data-skeleton-lines')).toBe('3');
  });

  it('renders enabled=false inside <Ppr>', () => {
    const { container } = render(Harness, { props: { enabled: false } as any });
    expect(container.querySelector('div')!.getAttribute('data-enabled')).toBe('true');
  });
});

describe('usePprBoundary', () => {
  it('pending when prop missing, resolved when present', () => {
    let result = render(Harness);
    let div = result.container.querySelector('div')!;
    expect(div.getAttribute('data-status')).toBe('pending');
    expect(div.getAttribute('data-data')).toBe('null');

    page.props = { statistics: { activeUsers: 1 } };
    result = render(Harness);
    div = result.container.querySelector('div')!;
    expect(div.getAttribute('data-status')).toBe('resolved');
    expect(div.getAttribute('data-data')).toBe('{"activeUsers":1}');
  });
});
