<script lang="ts">
  import type { Snippet } from 'svelte';
  import { Ppr, PprBoundary } from '../../../src/adapters/svelte/index.ts';
  import type { PprBoundaryScope } from '../../../src/adapters/svelte/types.ts';

  let {
    name = 'statistics',
    enabled = true,
    fallback,
    children,
    rescue,
  }: {
    name?: string;
    enabled?: boolean;
    fallback?: Snippet;
    children?: Snippet<[PprBoundaryScope]>;
    rescue?: Snippet<[PprBoundaryScope]>;
  } = $props();
</script>

<Ppr {enabled}>
  <PprBoundary {name} {fallback} {children} {rescue} />
</Ppr>
