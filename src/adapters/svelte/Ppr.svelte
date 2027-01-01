<script lang="ts">
  import type { Snippet } from 'svelte';
  import { PprContext, setPprContext } from './context.svelte.js';
  import { createPprConfig, type PprSvelteConfig } from './config.svelte.js';

  let {
    enabled = true,
    config = {},
    children,
  }: {
    enabled?: boolean;
    config?: PprSvelteConfig;
    children?: Snippet;
  } = $props();

  const ctx = new PprContext({ enabled, config: createPprConfig(config) });
  setPprContext(ctx);

  $effect(() => {
    ctx.enabled = enabled;
    ctx.config = createPprConfig(config);
  });
</script>

{@render children?.()}
