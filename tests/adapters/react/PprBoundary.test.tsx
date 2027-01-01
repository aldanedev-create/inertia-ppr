import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';

const deferredSpy = vi.fn();

vi.mock('@inertiajs/react', () => ({
  usePage: () => ({ props: {}, url: '/', version: 'v1' }),
  router: { reload: vi.fn() },
  Deferred: (props: {
    data: string | string[];
    fallback: ReactNode;
    rescue?: ReactNode;
    children: ReactNode;
  }) => {
    deferredSpy(props);
    return <>{props.children}</>;
  },
}));

import { Ppr, PprBoundary, PprSkeleton } from '../../../src/adapters/react';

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
    expect(deferredSpy).toHaveBeenCalled();
    const call = deferredSpy.mock.calls.at(-1)![0];
    expect(call.data).toBe('statistics');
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

  it('uses skeleton as default fallback when fallback prop omitted', () => {
    deferredSpy.mockClear();
    render(
      <Ppr>
        <PprBoundary name="statistics">
          <p>Content</p>
        </PprBoundary>
      </Ppr>
    );
    const call = deferredSpy.mock.calls.at(-1)![0];
    expect(call.fallback).toBeTruthy();
    // The fallback is a React element whose type is PprSkeleton and
    // whose props come from merged config (DEFAULT_SKELETON overrides).
    expect(call.fallback.type).toBe(PprSkeleton);
    expect(call.fallback.props.label).toBe('Loading');
    expect(call.fallback.props.lines).toBe(3);
  });

  it('passes rescue to Deferred', () => {
    deferredSpy.mockClear();
    render(
      <Ppr>
        <PprBoundary name="statistics" rescue={<p>Failed</p>}>
          <p>Content</p>
        </PprBoundary>
      </Ppr>
    );
    const call = deferredSpy.mock.calls.at(-1)![0];
    expect(call.rescue).toBeTruthy();
  });

  it('config boundaries fallback=none suppresses default skeleton', () => {
    deferredSpy.mockClear();
    render(
      <Ppr config={{ boundaries: { statistics: { fallback: 'none' } } }}>
        <PprBoundary name="statistics">
          <p>Content</p>
        </PprBoundary>
      </Ppr>
    );
    const call = deferredSpy.mock.calls.at(-1)![0];
    expect(call.fallback).toBeNull();
  });

  it('accepts name as array', () => {
    deferredSpy.mockClear();
    render(
      <Ppr>
        <PprBoundary name={['user', 'statistics']}>
          <p>Content</p>
        </PprBoundary>
      </Ppr>
    );
    const call = deferredSpy.mock.calls.at(-1)![0];
    expect(call.data).toEqual(['user', 'statistics']);
  });
});
