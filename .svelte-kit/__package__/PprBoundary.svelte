<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Deferred } from '@inertiajs/svelte';
  import { getPprContext } from './context.svelte.js';
  import type { PprBoundaryScope } from './types.js';
  import PprSkeleton from './PprSkeleton.svelte';
  import PprRetry from './PprRetry.svelte';

  let {
    name,
    fallback,
    rescue,
    children,
  }: {
    name: string | string[];
    fallback?: Snippet;
    rescue?: Snippet<[PprBoundaryScope]>;
    children?: Snippet<[PprBoundaryScope]>;
  } = $props();

  const ctx = getPprContext();
  const names = $derived(Array.isArray(name) ? name : [name]);

  $effect(() => {
    if (!ctx.enabled) return;
    names.forEach((n) => ctx.register(n));
    return () => names.forEach((n) => ctx.unregister(n));
  });

  const boundaryFallback = $derived(
    ctx.config.boundaries?.[names[0] ?? '']?.fallback ?? 'skeleton'
  );
</script>

{#if ctx.enabled}
  <Deferred data={name}>
    {#snippet fallback()}
      {#if fallback}
        {@render fallback()}
      {:else if boundaryFallback !== 'none'}
        <PprSkeleton {...(ctx.config.skeleton ?? {})} />
      {/if}
    {/snippet}

    {#snippet children(scope)}
      {@render children?.(scope)}
    {/snippet}

    {#snippet rescue(scope)}
      {#if rescue}
        {@render rescue(scope)}
      {:else}
        <PprRetry name={name} reloading={scope.reloading} {...(ctx.config.rescue ?? {})} />
      {/if}
    {/snippet}
  </Deferred>
{:else}
  {@render children?.({ reloading: false })}
{/if}
