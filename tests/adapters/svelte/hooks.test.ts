import { describe, it, expect, beforeEach } from 'vitest';
import { render } from '@testing-library/svelte';
import { page } from '@inertiajs/svelte';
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
});

describe('usePprBoundary', () => {
  it('pending when prop missing', () => {
    const result = render(Harness);
    const div = result.container.querySelector('div')!;
    expect(div.getAttribute('data-status')).toBe('pending');
    expect(div.getAttribute('data-data')).toBe('null');
  });

  it('resolved when prop present', () => {
    page.props = { statistics: { activeUsers: 1 } };
    const result = render(Harness);
    const div = result.container.querySelector('div')!;
    expect(div.getAttribute('data-status')).toBe('resolved');
    expect(div.getAttribute('data-data')).toBe('{"activeUsers":1}');
  });
});
