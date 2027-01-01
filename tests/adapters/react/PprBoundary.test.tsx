import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';

const deferredSpy = vi.fn();

vi.mock('@inertiajs/react', () => ({
  usePage: () => ({ props: {}, url: '/', version: 'v1' }),
  Deferred: (props: { data: string; fallback: ReactNode; children: ReactNode }) => {
    deferredSpy(props);
    return <>{props.children}</>;
  },
}));

import { Ppr, PprBoundary } from '../../../src/adapters/react';

describe('PprBoundary', () => {
  it('delegates to native Deferred when Ppr enabled', () => {
    deferredSpy.mockClear();
    render(
      <Ppr>
        <PprBoundary name="statistics" fallback={<p>Loading</p>}>
          <p>Content</p>
        </PprBoundary>
      </Ppr>
    );
    // Boundary registers with context on mount, causing a re-render.
    // Deferred may be called more than once — verify delegation occurred
    // with the right props, not exact call count.
    expect(deferredSpy).toHaveBeenCalled();
    const call = deferredSpy.mock.calls.at(-1)![0];
    expect(call.data).toBe('statistics');
    expect(call.fallback).toBeTruthy();
  });

  it('renders children directly when Ppr disabled (no Deferred call)', () => {
    deferredSpy.mockClear();
    render(
      <Ppr enabled={false}>
        <PprBoundary name="statistics" fallback={<p>Loading</p>}>
          <p>Content</p>
        </PprBoundary>
      </Ppr>
    );
    expect(deferredSpy).not.toHaveBeenCalled();
  });
});
