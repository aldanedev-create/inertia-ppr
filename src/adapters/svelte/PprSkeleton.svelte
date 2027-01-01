<script lang="ts">
  let {
    lines = 3,
    height = '1em',
    gap = '0.25em',
    rounded = '0.25em',
    width = '100%',
    label = 'Loading',
  }: {
    lines?: number;
    height?: string;
    gap?: string;
    rounded?: string;
    width?: string;
    label?: string;
  } = $props();

  const rows = $derived(Array.from({ length: lines }, (_, i) => i));
</script>

<div
  data-ppr-skeleton
  aria-busy="true"
  aria-label={label}
  style:display="flex"
  style:flex-direction="column"
  style:gap={gap}
>
  {#each rows as i (i)}
    <div
      style:height={height}
      style:width={width}
      style:background-color="currentColor"
      style:opacity="0.1"
      style:border-radius={rounded}
    ></div>
  {/each}
</div>
