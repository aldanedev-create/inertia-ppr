import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';

let mockPageProps: Record<string, unknown> = {};

vi.mock('@inertiajs/react', () => ({
  usePage: () => ({ props: mockPageProps, url: '/dashboard', version: 'v1' }),
  Deferred: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

import {
  Ppr,
  usePprEnabled,
  usePprBoundaries,
  usePpr,
  usePprBoundary,
} from '../../../src/adapters/react';

function wrapper({ children }: { children: ReactNode }) {
  return <Ppr>{children}</Ppr>;
}

beforeEach(() => {
  mockPageProps = {};
});

describe('usePprEnabled', () => {
  it('returns true when enabled', () => {
    const { result } = renderHook(() => usePprEnabled(), { wrapper });
    expect(result.current).toBe(true);
  });

  it('returns false when disabled', () => {
    const w = ({ children }: { children: ReactNode }) => (
      <Ppr enabled={false}>{children}</Ppr>
    );
    const { result } = renderHook(() => usePprEnabled(), { wrapper: w });
    expect(result.current).toBe(false);
  });
});

describe('usePprBoundaries', () => {
  it('returns empty array when no boundaries registered', () => {
    const { result } = renderHook(() => usePprBoundaries(), { wrapper });
    expect(result.current).toEqual([]);
  });
});

describe('usePpr', () => {
  it('returns enabled + boundaries + undefined shellState without ppr prop', () => {
    const { result } = renderHook(() => usePpr(), { wrapper });
    expect(result.current.enabled).toBe(true);
    expect(result.current.boundaries).toEqual([]);
    expect(result.current.shellState).toBeUndefined();
  });

  it('reads shellState from page props.ppr', () => {
    mockPageProps = { ppr: { shellCacheHit: true, cachedAt: 500 } };
    const { result } = renderHook(() => usePpr(), { wrapper });
    expect(result.current.shellState).toEqual({ shellCacheHit: true, cachedAt: 500 });
  });
});

describe('usePprBoundary', () => {
  it('returns resolved when prop present', () => {
    mockPageProps = { statistics: { activeUsers: 128 } };
    const { result } = renderHook(() => usePprBoundary('statistics'), { wrapper });
    expect(result.current.status).toBe('resolved');
    expect(result.current.data).toEqual({ activeUsers: 128 });
  });

  it('returns pending when prop missing', () => {
    const { result } = renderHook(() => usePprBoundary('statistics'), { wrapper });
    expect(result.current.status).toBe('pending');
    expect(result.current.data).toBeUndefined();
  });
});
