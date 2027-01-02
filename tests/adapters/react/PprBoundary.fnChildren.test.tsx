import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';
import type { ReactNode } from 'react';

const deferredSpy = vi.fn();
const mockPage: { props: Record<string, unknown>; rescuedProps?: string[] } = { props: {} };

vi.mock('@inertiajs/react', () => ({
  usePage: () => mockPage,
  router: { reload: vi.fn() },
  Deferred: (props: {
    data: string | string[];
    fallback: ReactNode;
    rescue?: ReactNode | ((scope: { reloading: boolean }) => ReactNode);
    children: ReactNode | ((scope: { reloading: boolean }) => ReactNode);
  }) => {
    deferredSpy(props);
    // Deferred invokes children if it's a function
    const rendered =
      typeof props.children === 'function'
        ? props.children({ reloading: false })
        : props.children;
    return <>{rendered}</>;
  },
}));

import { Ppr, PprBoundary, usePprBoundary } from '../../../src/adapters/react';

describe('PprBoundary — function children + reloading scope', () => {
  it('accepts children as a render function with reloading scope', () => {
    deferredSpy.mockClear();
    render(
      <Ppr>
        <PprBoundary name="statistics">
          {({ reloading }) => <p>{reloading ? 'reloading' : 'loaded'}</p>}
        </PprBoundary>
      </Ppr>
    );
    expect(deferredSpy).toHaveBeenCalled();
    const call = deferredSpy.mock.calls.at(-1)![0];
    expect(typeof call.children).toBe('function');
  });

  it('passes reloading to default PprRetry via rescue render function', () => {
    deferredSpy.mockClear();
    render(
      <Ppr>
        <PprBoundary name="statistics" fallback={<p>loading</p>}>
          <p>content</p>
        </PprBoundary>
      </Ppr>
    );
    const call = deferredSpy.mock.calls.at(-1)![0];
    expect(typeof call.rescue).toBe('function');
  });
});

describe('usePprBoundary — rescued status', () => {
  it('status = rescued when prop is in page.rescuedProps', () => {
    mockPage.props = {};
    mockPage.rescuedProps = ['statistics'];

    function Comp() {
      const s = usePprBoundary('statistics');
      return <p data-status={s.status}>x</p>;
    }

    const { container } = render(<Comp />);
    expect(container.querySelector('p')?.getAttribute('data-status')).toBe('rescued');
  });

  it('status = pending when not rescued and not present', () => {
    mockPage.props = {};
    mockPage.rescuedProps = undefined;

    function Comp() {
      const s = usePprBoundary('statistics');
      return <p data-status={s.status}>x</p>;
    }

    const { container } = render(<Comp />);
    expect(container.querySelector('p')?.getAttribute('data-status')).toBe('pending');
  });

  it('status = resolved when prop present (not rescued)', () => {
    mockPage.props = { statistics: { n: 1 } };
    mockPage.rescuedProps = undefined;

    function Comp() {
      const s = usePprBoundary('statistics');
      return <p data-status={s.status}>x</p>;
    }

    const { container } = render(<Comp />);
    expect(container.querySelector('p')?.getAttribute('data-status')).toBe('resolved');
  });
});
