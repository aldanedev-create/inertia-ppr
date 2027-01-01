import { router } from '@inertiajs/svelte';
export function pprReload(target, options = {}) {
    const only = Array.isArray(target) ? target : [target];
    router.reload({ only, ...options });
}
