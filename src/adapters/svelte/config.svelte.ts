import type { PprConfig } from '../../core';

export interface PprSkeletonOptions {
  lines?: number;
  height?: string;
  gap?: string;
  rounded?: string;
  width?: string;
  label?: string;
}

export interface PprRescueOptions {
  message?: string;
  retryLabel?: string;
}

export interface PprSvelteConfig extends PprConfig {
  skeleton?: PprSkeletonOptions;
  rescue?: PprRescueOptions;
}

export const DEFAULT_SKELETON: Required<PprSkeletonOptions> = {
  lines: 3,
  height: '1em',
  gap: '0.25em',
  rounded: '0.25em',
  width: '100%',
  label: 'Loading',
};

export const DEFAULT_RESCUE: Required<PprRescueOptions> = {
  message: 'Failed to load.',
  retryLabel: 'Retry',
};

export function createPprConfig(config: PprSvelteConfig = {}): PprSvelteConfig {
  return {
    ...config,
    skeleton: { ...DEFAULT_SKELETON, ...(config.skeleton ?? {}) },
    rescue: { ...DEFAULT_RESCUE, ...(config.rescue ?? {}) },
  };
}
