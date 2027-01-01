import type { PprConfig } from './config';
import { PprConfigError } from './errors';

/**
 * Define PPR config with types preserved. No runtime transformation.
 */
export function definePprConfig(config: PprConfig): PprConfig {
  return config;
}

export interface PprConfigValidationResult {
  valid: boolean;
  errors: string[];
}

export function validatePprConfig(config: unknown): PprConfigValidationResult {
  const errors: string[] = [];
  if (typeof config !== 'object' || config === null) {
    return { valid: false, errors: ['config must be an object'] };
  }
  const c = config as Record<string, unknown>;

  if (c.enabled !== undefined && typeof c.enabled !== 'boolean') {
    errors.push('enabled must be a boolean');
  }

  if (c.cache !== undefined) {
    if (typeof c.cache !== 'object' || c.cache === null) {
      errors.push('cache must be an object');
    } else {
      const cache = c.cache as Record<string, unknown>;
      if (cache.ttl !== undefined && typeof cache.ttl !== 'number') {
        errors.push('cache.ttl must be a number');
      }
      if (cache.driver !== undefined && typeof cache.driver !== 'string') {
        errors.push('cache.driver must be a string');
      }
    }
  }

  if (c.eligibility !== undefined) {
    if (typeof c.eligibility !== 'object' || c.eligibility === null) {
      errors.push('eligibility must be an object');
    } else {
      const elig = c.eligibility as Record<string, unknown>;
      if (elig.components !== undefined && !Array.isArray(elig.components)) {
        errors.push('eligibility.components must be an array');
      }
    }
  }

  if (c.boundaries !== undefined && (typeof c.boundaries !== 'object' || c.boundaries === null)) {
    errors.push('boundaries must be an object');
  }

  if (c.debug !== undefined && typeof c.debug !== 'boolean') {
    errors.push('debug must be a boolean');
  }

  return { valid: errors.length === 0, errors };
}

export function assertValidPprConfig(config: unknown): asserts config is PprConfig {
  const result = validatePprConfig(config);
  if (!result.valid) {
    throw new PprConfigError('Invalid PPR config: ' + result.errors.join('; '));
  }
}
