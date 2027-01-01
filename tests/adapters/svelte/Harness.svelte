<script lang="ts">
  import {
    usePpr,
    usePprBoundary,
    usePprBoundaries,
    usePprEnabled,
    usePprConfig,
  } from '../../../src/adapters/svelte/hooks.svelte.js';

  let { prop = 'statistics' } = $props();

  const api = usePpr();
  const boundary = usePprBoundary(prop);
  const boundaries = $derived(usePprBoundaries());
  const enabled = $derived(usePprEnabled());
  const config = $derived(usePprConfig());
</script>

<div
  data-enabled={String(api.enabled)}
  data-enabled-fn={String(enabled)}
  data-boundaries={boundaries.join(',')}
  data-status={boundary.status}
  data-data={JSON.stringify(boundary.data ?? null)}
  data-shell={String(api.shellState?.shellCacheHit ?? 'none')}
  data-skeleton-lines={String(config.skeleton?.lines ?? '')}
></div>
