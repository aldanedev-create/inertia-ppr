import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';

const { reloadSpy } = vi.hoisted(() => ({ reloadSpy: vi.fn() }));

vi.mock('@inertiajs/react', () => ({
  router: { reload: reloadSpy },
  usePage: () => ({ props: {}, url: '/', version: 'v1' }),
  Deferred: ({ children }: { children: any }) => children,
}));

import { PprRetry, pprReload } from '../../../src/adapters/react';

describe('PprRetry', () => {
  it('renders default message + retry label', () => {
    const { getByText } = render(<PprRetry name="statistics" />);
    expect(getByText('Failed to load.')).toBeTruthy();
    expect(getByText('Retry')).toBeTruthy();
  });

  it('calls pprReload on click', () => {
    reloadSpy.mockClear();
    const { getByText } = render(<PprRetry name="statistics" />);
    (getByText('Retry') as HTMLButtonElement).click();
    expect(reloadSpy).toHaveBeenCalledWith({ only: ['statistics'] });
  });

  it('disables button while reloading', () => {
    const { getByText } = render(<PprRetry name="statistics" reloading />);
    expect((getByText('Retry') as HTMLButtonElement).disabled).toBe(true);
  });

  it('accepts custom message and label', () => {
    const { getByText } = render(
      <PprRetry name="statistics" message="Oops" retryLabel="Try again" />
    );
    expect(getByText('Oops')).toBeTruthy();
    expect(getByText('Try again')).toBeTruthy();
  });
});

describe('pprReload', () => {
  it('reloads single name', () => {
    reloadSpy.mockClear();
    pprReload('statistics');
    expect(reloadSpy).toHaveBeenCalledWith({ only: ['statistics'] });
  });

  it('reloads multiple names', () => {
    reloadSpy.mockClear();
    pprReload(['user', 'statistics']);
    expect(reloadSpy).toHaveBeenCalledWith({ only: ['user', 'statistics'] });
  });

  it('forwards options', () => {
    reloadSpy.mockClear();
    pprReload('statistics', { preserveScroll: true });
    expect(reloadSpy).toHaveBeenCalledWith({ only: ['statistics'], preserveScroll: true });
  });
});
