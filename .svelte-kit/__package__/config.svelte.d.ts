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
export declare const DEFAULT_SKELETON: Required<PprSkeletonOptions>;
export declare const DEFAULT_RESCUE: Required<PprRescueOptions>;
export declare function createPprConfig(config?: PprSvelteConfig): PprSvelteConfig;
//# sourceMappingURL=config.svelte.d.ts.map