import { describe, it, expect } from 'vitest';
import { isShellCacheable } from '../../../src/core';

describe('isShellCacheable', () => {
  it('true only when eligible and shellCacheable', () => {
    expect(
      isShellCacheable({ decision: 'eligible', shellCacheable: true, reason: 'r' })
    ).toBe(true);
  });

  it('false when eligible but not shellCacheable', () => {
    expect(
      isShellCacheable({ decision: 'eligible', shellCacheable: false, reason: 'r' })
    ).toBe(false);
  });

  it('false for uncertain', () => {
    expect(
      isShellCacheable({ decision: 'uncertain', shellCacheable: true, reason: 'r' })
    ).toBe(false);
  });

  it('false for ineligible', () => {
    expect(
      isShellCacheable({ decision: 'ineligible', shellCacheable: true, reason: 'r' })
    ).toBe(false);
  });
});
