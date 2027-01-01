import { router } from '@inertiajs/svelte';

export interface PprReloadOptions {
  onFinish?: () => void;
  preserveScroll?: boolean;
  preserveState?: boolean;
}

export function pprReload(target: string | string[], options: PprReloadOptions = {}): void {
  const only = Array.isArray(target) ? target : [target];
  router.reload({ only, ...options });
}
