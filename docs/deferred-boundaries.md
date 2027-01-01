# Deferred Boundaries

## What PprBoundary does

`PprBoundary` shows a fallback while its associated deferred prop resolves, then renders the content. It's a wrapper around Inertia's native `Deferred` component.

```tsx
import { Ppr, PprBoundary } from 'inertia-ppr/react';

<Ppr>
  <PprBoundary name="statistics">
    <p>Active users: {statistics.activeUsers}</p>
  </PprBoundary>
</Ppr>
```

That's it. The boundary delegates to native `Deferred` — no second data-fetching protocol.

## The name prop

```ts
name: string | string[]
```

- **String** — one deferred prop.
- **Array** — multiple deferred props (matches Inertia's Deferred API).

```tsx
<PprBoundary name={['user', 'statistics']}>
  <p>{user.name} — {statistics.activeUsers}</p>
</PprBoundary>
```

The name must match the deferred prop name declared server-side:

```php
return Inertia::render('Dashboard', [
    'user'       => Inertia::defer(...),
    'statistics' => Inertia::defer(...),
]);
```

If you mistype the name — for example, `PprBoundary name="stats"` when the prop is `statistics` — the boundary stays pending forever. There's no runtime check for typos.

## fallback

Optional. If omitted, defaults to a `<PprSkeleton>` (per framework, merged with config).

### React

```tsx
<PprBoundary
  name="statistics"
  fallback={<p>Loading stats…</p>}
>
  {/* Content */}
</PprBoundary>
```

### Vue

```vue
<PprBoundary name="statistics">
  <template #fallback>
    <p>Loading stats…</p>
  </template>

  <!-- Content -->
</PprBoundary>
```

### Svelte

```svelte
<PprBoundary name="statistics">
  {#snippet fallback()}
    <p>Loading stats…</p>
  {/snippet}

  <!-- Content -->
</PprBoundary>
```

## Using config to change the default fallback

```tsx
<Ppr config={{ boundaries: { statistics: { fallback: 'none' } } }}>
  <PprBoundary name="statistics" />
</Ppr>
```

`fallback: 'none'` suppresses the default skeleton.

## rescue

`rescue` is shown when a deferred prop fails to load (prop key is in Inertia's `rescuedProps`).

Svelte and Vue pass `{ reloading }` into the rescue slot. React gets a node (upstream Deferred API — see note below).

Default: a `<PprRetry>` component that shows a message and a "Retry" button (calls `pprReload(name)`).

### React

```tsx
<PprBoundary
  name="statistics"
  rescue={<p>Could not load.</p>}
/>
```

### Vue

```vue
<PprBoundary name="statistics">
  <template #rescue="{ reloading }">
    <p>
      Failed.
      <button :disabled="reloading" @click="reload">
        Retry
      </button>
    </p>
  </template>
</PprBoundary>
```

### Svelte

```svelte
<PprBoundary name="statistics">
  {#snippet rescue({ reloading })}
    <p>
      Failed.
      <button disabled={reloading}>Retry</button>
    </p>
  {/snippet}
</PprBoundary>
```

## pprReload

```ts
import { pprReload } from 'inertia-ppr/react';

pprReload('statistics');
pprReload(['user', 'statistics']);
pprReload('statistics', { preserveScroll: true });
```

Wraps `router.reload({ only: [...] })` — the Inertia-native way to refetch deferred props.

## usePprBoundary(name) hook

Read the boundary's state without rendering it.

### React

```tsx
import { usePprBoundary } from 'inertia-ppr/react';

const stats = usePprBoundary<{ activeUsers: number }>('statistics');

// stats.status: 'pending' | 'resolved'
// stats.data: T | undefined
```

### Vue

```vue
<script setup lang="ts">
import { usePprBoundary } from 'inertia-ppr/vue';

const { status, data } =
  usePprBoundary<{ activeUsers: number }>('statistics');

// status: ComputedRef<'pending' | 'resolved'>
// data: ComputedRef<T | undefined>
</script>

<template>
  <p v-if="status === 'resolved'">
    Active: {{ data?.activeUsers }}
  </p>
</template>
```

### Svelte

```svelte
<script lang="ts">
  import { usePprBoundary } from 'inertia-ppr/svelte';

  const stats =
    usePprBoundary<{ activeUsers: number }>('statistics');
</script>

<p>Active: {stats.data?.activeUsers}</p>
```

`status` is `'resolved'` when the prop exists (not `undefined`), and `'pending'` otherwise. It reads from `page.props[name]` — the same reactive state the native Deferred reads.

## Disabling a boundary

```tsx
<Ppr enabled={false}>
  <PprBoundary name="statistics">
    <p>{statistics.activeUsers}</p>
  </PprBoundary>
</Ppr>
```

When `enabled={false}`:

- The boundary renders children directly — no Deferred wrapper, no fallback.
- The backend must provide `statistics` as a normal prop (not deferred) for this to work.

This is useful for emergency fallback — if the caching layer is broken, disable PPR and let normal Inertia run.

## What boundaries do not do

- **Do not create a new protocol.** Boundaries call Inertia's Deferred — nothing more.
- **Do not make a normal prop deferred.** The backend must declare the prop with `Inertia::defer()` (or equivalent).
- **Do not fetch props themselves.** They read what Inertia already loaded.
- **Do not guarantee the prop will resolve.** If the backend fails the deferred request, the rescue shows.
- **Do not cache the prop values.** Deferred prop values must never be cached in the shell — that's the whole point.

## Where to use them

- Wrap deferred props — that's what they're for.
- Do not wrap normal props — if a prop is not deferred, wrap it in `<PprShell>` (marker only) or nothing.
- Do not put user data in the shell — if a prop is user-specific, defer it and wrap it in a boundary. Otherwise, the shell contains user data and cannot be shared.

See [caching.md](caching.md) for the security model.
