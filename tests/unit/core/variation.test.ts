import { describe, it, expect } from 'vitest';
import { hasCompleteVariation } from '../../../src/core';

describe('hasCompleteVariation', () => {
  it('true when buildVersion and locale present', () => {
    expect(hasCompleteVariation({ buildVersion: '1.0.0', locale: 'en' })).toBe(true);
  });

  it('false when buildVersion missing', () => {
    expect(hasCompleteVariation({ locale: 'en' })).toBe(false);
  });

  it('false when locale missing', () => {
    expect(hasCompleteVariation({ buildVersion: '1.0.0' })).toBe(false);
  });

  it('false when buildVersion empty string', () => {
    expect(hasCompleteVariation({ buildVersion: '', locale: 'en' })).toBe(false);
  });

  it('false when variation completely empty', () => {
    expect(hasCompleteVariation({})).toBe(false);
  });
});
