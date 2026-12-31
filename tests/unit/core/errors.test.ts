import { describe, it, expect } from 'vitest';
import {
  PprError,
  PprConfigError,
  PprEligibilityError,
  PprCacheError,
  PprVariationError,
} from '../../../src/core';

describe('PprError hierarchy', () => {
  it('PprError is an Error', () => {
    const e = new PprError('test');
    expect(e).toBeInstanceOf(Error);
    expect(e).toBeInstanceOf(PprError);
    expect(e.name).toBe('PprError');
    expect(e.message).toBe('test');
  });

  it.each([
    [PprConfigError, 'PprConfigError'],
    [PprEligibilityError, 'PprEligibilityError'],
    [PprCacheError, 'PprCacheError'],
    [PprVariationError, 'PprVariationError'],
  ])('%s inherits from PprError', (Cls, name) => {
    const e = new (Cls as new (m: string) => Error)('bad');
    expect(e).toBeInstanceOf(PprError);
    expect(e.name).toBe(name);
  });
});
