import type { PprSvelteConfig } from './config.svelte.js';
import type { PprBoundaryStatus } from './types.js';
export interface PprShellState {
    shellCacheHit: boolean;
    cachedAt?: number;
}
export interface PprApi {
    readonly enabled: boolean;
    readonly boundaries: string[];
    readonly config: PprSvelteConfig;
    readonly shellState: PprShellState | undefined;
}
export interface PprBoundaryState<T = unknown> {
    readonly name: string;
    readonly status: PprBoundaryStatus;
    readonly data: T | undefined;
}
export declare function usePprEnabled(): boolean;
export declare function usePprBoundaries(): string[];
export declare function usePprConfig(): PprSvelteConfig;
export declare function usePpr(): PprApi;
export declare function usePprBoundary<T = unknown>(name: string): PprBoundaryState<T>;
//# sourceMappingURL=hooks.svelte.d.ts.map