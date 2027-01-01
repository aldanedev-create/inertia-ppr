import { getContext, setContext } from 'svelte';
import { createPprConfig } from './config.svelte';
export const PPR_CONTEXT_KEY = Symbol('inertia-ppr');
export class PprContext {
    enabled = $state(true);
    boundaries = $state([]);
    config = $state({});
    constructor(options) {
        this.enabled = options.enabled;
        this.config = options.config;
    }
    register(name) {
        if (!this.boundaries.includes(name)) {
            this.boundaries = [...this.boundaries, name];
        }
    }
    unregister(name) {
        this.boundaries = this.boundaries.filter((n) => n !== name);
    }
}
const FALLBACK = {
    enabled: true,
    boundaries: [],
    config: createPprConfig(),
    register: () => { },
    unregister: () => { },
};
export function setPprContext(ctx) {
    setContext(PPR_CONTEXT_KEY, ctx);
    return ctx;
}
export function getPprContext() {
    const ctx = getContext(PPR_CONTEXT_KEY);
    return ctx ?? FALLBACK;
}
