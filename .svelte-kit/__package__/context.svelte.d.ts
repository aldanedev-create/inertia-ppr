import { type PprSvelteConfig } from './config.svelte';
export declare const PPR_CONTEXT_KEY: unique symbol;
export declare class PprContext {
    enabled: boolean;
    boundaries: string[];
    config: PprSvelteConfig;
    constructor(options: {
        enabled: boolean;
        config: PprSvelteConfig;
    });
    register(name: string): void;
    unregister(name: string): void;
}
export interface PprContextLike {
    readonly enabled: boolean;
    readonly boundaries: string[];
    readonly config: PprSvelteConfig;
    register(name: string): void;
    unregister(name: string): void;
}
export declare function setPprContext(ctx: PprContext): PprContext;
export declare function getPprContext(): PprContextLike;
//# sourceMappingURL=context.svelte.d.ts.map