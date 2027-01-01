import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render } from '@testing-library/svelte';
import { createRawSnippet, tick } from 'svelte';
import { page, router } from '@inertiajs/svelte';
import { PprRetry, PprSkeleton } from '../../../src/adapters/svelte/index.ts';
import BoundaryHarness from './BoundaryHarness.svelte';

const fallback = createRawSnippet(() => ({ render: () => '<span data-fallback>loading</span>' }));
const children = createRawSnippet(() => ({ render: () => '<span data-content>content</span>' }));

beforeEach(() => {
  page.component = 'Dashboard';
  page.url = '/dashboard';
  page.version = 'v1';
  page.props = {};
});

describe('PprBoundary', () => {
  it('shows fallback when deferred prop is missing', () => {
    const { container } = render(BoundaryHarness, { props: { fallback, children } });
    expect(container.querySelector('[data-fallback]')).not.toBeNull();
    expect(container.querySelector('[data-content]')).toBeNull();
  });

  it('shows children when deferred prop is present', () => {
    page.props = { statistics: { activeUsers: 1 } };
    const { container } = render(BoundaryHarness, { props: { fallback, children } });
    expect(container.querySelector('[data-content]')).not.toBeNull();
    expect(container.querySelector('[data-fallback]')).toBeNull();
  });

  it('renders children directly when disabled (no Deferred)', () => {
    const { container } = render(BoundaryHarness, {
      props: { fallback, children, enabled: false },
    });
    expect(container.querySelector('[data-content]')).not.toBeNull();
  });
});

describe('PprRetry', () => {
  it('calls router.reload with only the prop name', async () => {
    const spy = vi.spyOn(router, 'reload').mockImplementation(() => {});
    const { getByText } = render(PprRetry, { props: { name: 'statistics' } });
    getByText('Retry').click();
    await tick();
    expect(spy).toHaveBeenCalledWith({ only: ['statistics'] });
    spy.mockRestore();
  });
});

describe('PprSkeleton', () => {
  it('renders lines + aria attributes', () => {
    const { container } = render(PprSkeleton, { props: { lines: 5, label: 'Busy' } });
    const root = container.querySelector('[data-ppr-skeleton]')!;
    expect(root.getAttribute('aria-busy')).toBe('true');
    expect(root.getAttribute('aria-label')).toBe('Busy');
    expect(root.children.length).toBe(5);
  });
});
