import { describe, it, expect } from 'vitest';
import { definePprConfig, validatePprConfig } from '../../../src/core';

describe('definePprConfig', () => {
  it('returns config unchanged', () => {
    const cfg = { enabled: true, cache: { ttl: 60 } };
    expect(definePprConfig(cfg)).toEqual(cfg);
  });
});

describe('validatePprConfig', () => {
  it('accepts a minimal config', () => {
    expect(validatePprConfig({}).valid).toBe(true);
  });

  it('accepts a full config', () => {
    const cfg = {
      enabled: true,
      cache: { ttl: 60, driver: 'memory' },
      eligibility: { components: ['Dashboard'] },
      variation: { requireLocale: true, includeTenant: true },
      boundaries: { statistics: { fallback: 'skeleton', timeoutMs: 5000 } },
      debug: true,
    };
    expect(validatePprConfig(cfg).valid).toBe(true);
  });

  it('rejects non-object', () => {
    expect(validatePprConfig(null).valid).toBe(false);
    expect(validatePprConfig('string').valid).toBe(false);
  });

  it('rejects non-boolean enabled', () => {
    expect(validatePprConfig({ enabled: 'yes' }).valid).toBe(false);
  });

  it('rejects non-number cache.ttl', () => {
    expect(validatePprConfig({ cache: { ttl: '60' } }).valid).toBe(false);
  });

  it('reports multiple errors', () => {
    const result = validatePprConfig({ enabled: 'yes', cache: { ttl: '60' } });
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(2);
  });
});
