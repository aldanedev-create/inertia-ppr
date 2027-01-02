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
    };
}
export function usePprBoundary(name) {
    const page = usePage();
    const data = $derived(page.props[name]);
    const rescuedProps = $derived((page.rescuedProps ?? []));
    return {
        name,
        get status() {
            if (rescuedProps.includes(name))
                return 'rescued';
            return data !== undefined ? 'resolved' : 'pending';
        },
        get data() {
            return data;
        },
    };
}
