<script lang="ts">
  import { pprReload } from './reload.svelte.js';

  let {
    name,
    reloading = false,
    message = 'Failed to load.',
    retryLabel = 'Retry',
  }: {
    name: string | string[];
    reloading?: boolean;
    message?: string;
    retryLabel?: string;
  } = $props();
</script>

<div role="alert" data-ppr-rescue>
  <p>{message}</p>
  <button type="button" disabled={reloading} onclick={() => pprReload(name)}>
    {retryLabel}
  </button>
</div>
