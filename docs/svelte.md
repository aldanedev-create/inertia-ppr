# Svelte

`inertia-ppr/svelte` — 14 runtime exports for Svelte 5 applications.

## Requirements

- `@inertiajs/svelte ^3.0.0`
- `svelte ^5.0.0`

## Import

```ts
import {
  Ppr,
  PprBoundary,
  PprRetry,
  PprShell,
  PprSkeleton,
  usePpr,
  usePprBoundary,
  usePprBoundaries,
  usePprEnabled,
  usePprConfig,
  createPprConfig,
  DEFAULT_SKELETON,
  DEFAULT_RESCUE,
  pprReload,
} from 'inertia-ppr/svelte';
```

## Quick start

```svelte
<script lang="ts">
  import { Head, Link } from '@inertiajs/svelte';
  import {
    Ppr,
    PprBoundary,
    PprSkeleton,
    usePprBoundary,
  } from 'inertia-ppr/svelte';

  let { user, statistics } = $props();

  const stats =
    usePprBoundary<{ activeUsers: number }>('statistics');
</script>

<Ppr>
  <Head title="Dashboard" />

  <main>
    <h1>Dashboard</h1>
    <p>Welcome, {user?.name ?? '…'}</p>

    <PprBoundary name="statistics">
      {#snippet fallback()}
        <PprSkeleton lines={2} />
      {/snippet}

      <p>Active users: {stats.data?.activeUsers}</p>
    </PprBoundary>

    <Link href="/dashboard">Reload</Link>
  </main>
</Ppr>
```

## Components

### `<Ppr>`

| Prop | Type | Default |
|---|---|---|
| `enabled` | `boolean` | `true` |
| `config` | `PprSvelteConfig` | `{}` |

Snippet: `children`.

### `<PprBoundary>`

| Prop | Type | Default |
|---|---|---|
| `name` | `string \| string[]` | Required |

Snippets:

- `children({ reloading })` — resolved content.
- `fallback()` — fallback UI (defaults to `<PprSkeleton>` from config).
- `rescue({ reloading })` — error UI (defaults to `<PprRetry>` from config).

Delegates to `@inertiajs/svelte`'s native Deferred component.

### `<PprSkeleton>`

Props:

| Prop | Default |
|---|---|
| `lines` | `3` |
| `height` | `'1em'` |
| `gap` | `'0.25em'` |
| `rounded` | `'0.25em'` |
| `width` | `'100%'` |
| `label` | `'Loading'` |

### `<PprRetry>`

Props:

| Prop | Default |
|---|---|
| `name` | Required |
| `reloading` | `false` |
| `message` | `'Failed to load.'` |
| `retryLabel` | `'Retry'` |

### `<PprShell>`

Marker component. Snippet: `children`. No runtime behavior.

## Hooks

Svelte 5 runes — hooks are `.svelte.ts` modules, called from component `<script>`. They return objects with getters (reactive via Svelte 5's reactive prop access).

```svelte
<script lang="ts">
  const api = usePpr();

  const stats =
    usePprBoundary<{ activeUsers: number }>('statistics');
</script>

<p>{stats.data?.activeUsers}</p>
<p>{stats.status}</p>
<p>enabled: {api.enabled}</p>
```

### `usePpr()`

```ts
const {
  enabled,
  boundaries,
  shellState,
  config,
} = usePpr();

// All reactive getters — no .value, no $ prefix.
```

### `usePprBoundary<T>(name)`

```ts
const {
  status,
  data,
} = usePprBoundary<{ activeUsers: number }>('statistics');

// status: 'pending' | 'resolved' (getter)
// data: T | undefined (getter)
```

Reads `usePage()` from `@inertiajs/svelte` (v3 exposes `usePage()` as a `$state` object, not a store).

### `usePprBoundaries()`

```ts
const names = usePprBoundaries(); // string[] (reactive getter)
```

### `usePprEnabled()`

```ts
const enabled = usePprEnabled(); // boolean (reactive getter)
```

### `usePprConfig()`

```ts
const config = usePprConfig(); // PprSvelteConfig
```

## Helpers

### `pprReload(target, options?)`

```ts
pprReload('statistics');
pprReload(['user', 'statistics']);
pprReload('statistics', { preserveScroll: true });
```

Wraps `router.reload({ only: [...] })` from `@inertiajs/svelte`.

### `createPprConfig(config)`

Merges with defaults. Same as React and Vue.

### `DEFAULT_SKELETON` and `DEFAULT_RESCUE`

Default config objects.

## Notes

- Components are `.svelte` files + `.svelte.ts` rune modules, shipped as source via `svelte-package`. Your app's Vite/Svelte compiler compiles them — that's the standard for Svelte libraries.
- Ppr creates a `PprContext` class instance with `$state` fields via `setContext()`/`getContext()`. Per-instance — SSR-safe.
- `PprBoundary` registration uses `$effect` — client-only. During SSR, `usePprBoundaries()` returns `[]`; populated after hydration.
- `usePage()` in `@inertiajs/svelte` v3 returns a `$state` object — reactive without `$` prefix in template expressions. (In v2 it was a store — v3 changed it.)
