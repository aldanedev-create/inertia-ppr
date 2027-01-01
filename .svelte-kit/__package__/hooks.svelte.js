import { usePage } from '@inertiajs/svelte';
import { getPprContext } from './context.svelte.js';
export function usePprEnabled() {
    return getPprContext().enabled;
}
export function usePprBoundaries() {
    return [...getPprContext().boundaries];
}
export function usePprConfig() {
    return getPprContext().config;
}
export function usePpr() {
    const ctx = getPprContext();
    const page = usePage();
    const shellState = $derived.by(() => {
        const meta = page.props['ppr'];
        if (!meta)
            return undefined;
        return { shellCacheHit: meta.shellCacheHit ?? false, cachedAt: meta.cachedAt };
    });
    return {
        get enabled() {
            return ctx.enabled;
        },
        get boundaries() {
            return [...ctx.boundaries];
        },
        get config() {
            return ctx.config;
        },
        get shellState() {
            return shellState;
        },
    };
}
export function usePprBoundary(name) {
    const page = usePage();
    const data = $derived(page.props[name]);
    return {
        name,
        get status() {
            return data !== undefined ? 'resolved' : 'pending';
        },
        get data() {
            return data;
        },
    };
}
