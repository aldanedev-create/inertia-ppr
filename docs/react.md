# React

`inertia-ppr/react` — 14 runtime exports for React 19 applications.

## Requirements

- `@inertiajs/react ^3.0.0`
- `react ^19.0.0`
- `react-dom ^19.0.0`

## Import

```tsx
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
} from 'inertia-ppr/react';
```

## Quick start

```tsx
import { Head, Link } from '@inertiajs/react';
import {
  Ppr,
  PprBoundary,
  PprSkeleton,
} from 'inertia-ppr/react';

export default function Dashboard({ user, statistics }) {
  return (
    <Ppr>
      <Head title="Dashboard" />

      <main>
        <h1>Dashboard</h1>
        <p>Welcome, {user?.name ?? '…'}</p>

        <PprBoundary name="statistics">
          <PprSkeleton lines={2} />
          <p>Active users: {statistics?.activeUsers}</p>
        </PprBoundary>

        <Link href="/dashboard">Reload</Link>
      </main>
    </Ppr>
  );
}
```

Backend (Laravel):

```php
return Inertia::render('Dashboard', [
    'user' => Inertia::defer(
        fn () => ['name' => $request->user()->name]
    ),
    'statistics' => Inertia::defer(
        fn () => getStatistics()
    ),
]);
```

## Components

### `<Ppr>`

Context provider.

| Prop | Type | Default |
|---|---|---|
| `enabled` | `boolean` | `true` |
| `config` | `PprReactConfig` | `{}` |
| `children` | `ReactNode` | — |

`enabled={false}` disables PPR for the subtree: `PprBoundary` renders children directly (no Deferred call). The backend must then provide props as normal, not deferred.

### `<PprBoundary>`

Delegates to `@inertiajs/react`'s `Deferred`.

| Prop | Type | Default |
|---|---|---|
| `name` | `string \| string[]` | Required |
| `fallback` | `ReactNode` | `<PprSkeleton>` from config |
| `rescue` | `ReactNode` | `<PprRetry>` from config |
| `children` | `ReactNode` | — |

### `<PprSkeleton>`

Fallback preset.

| Prop | Type | Default |
|---|---|---|
| `lines` | `number` | `3` |
| `height` | `string` | `'1em'` |
| `gap` | `string` | `'0.25em'` |
| `rounded` | `string` | `'0.25em'` |
| `width` | `string` | `'100%'` |
| `label` | `string` | `'Loading'` |

Renders a `<div data-ppr-skeleton aria-busy="true" aria-label={label}>` with the configured number of rows.

### `<PprRetry>`

Default rescue UI.

| Prop | Type | Default |
|---|---|---|
| `name` | `string \| string[]` | Required |
| `reloading` | `boolean` | `false` |
| `message` | `string` | `'Failed to load.'` |
| `retryLabel` | `string` | `'Retry'` |

Renders a `<div role="alert" data-ppr-rescue>` with a message and button. The button calls `pprReload(name)`.

### `<PprShell>`

Marker component — no runtime behavior. Use it to document which content is part of the public shell.

```tsx
<PprShell>
  <nav>...</nav>
</PprShell>
```

## Hooks

### `usePpr()`

```tsx
const {
  enabled,
  boundaries,
  shellState,
  config,
} = usePpr();
```

| Field | Type |
|---|---|
| `enabled` | `boolean` |
| `boundaries` | `string[]` — registered boundary names |
| `shellState` | `{ shellCacheHit: boolean; cachedAt?: number } \| undefined` |
| `config` | `PprReactConfig` |

`shellState` reads `page.props.ppr` — populated only if the backend provides it. Not implemented by default.

### `usePprBoundary<T>(name)`

```tsx
const stats = usePprBoundary<{ activeUsers: number }>(
  'statistics'
);

// stats.status: 'pending' | 'resolved'
// stats.data: T | undefined
```

Reads `page.props[name]` — the same reactive state the native Deferred reads.

### `usePprBoundaries()`

```tsx
const names = usePprBoundaries(); // string[]
```

Returns all registered boundary names on the current page.

### `usePprEnabled()`

```tsx
const enabled = usePprEnabled(); // boolean
```

### `usePprConfig()`

```tsx
const config = usePprConfig(); // PprReactConfig
```

## Helpers

### `pprReload(target, options?)`

```tsx
pprReload('statistics');
pprReload(['user', 'statistics']);
pprReload('statistics', { preserveScroll: true });
```

Wraps `router.reload({ only: [...] })`. The Inertia-native way to refetch deferred props.

### `createPprConfig(config)`

Merges config with defaults.

```ts
const config = createPprConfig({
  skeleton: {
    lines: 5,
  },
});
```

### `DEFAULT_SKELETON` and `DEFAULT_RESCUE`

Default config objects — useful for building custom defaults.

## Notes

- `PprBoundary` registration causes one extra render on mount (boundaries tracked in context). Negligible — Deferred is designed to render multiple times.
- React 19's Deferred accepts `rescue` as a node (not a scoped render prop). Svelte and Vue get `{ reloading }` scope in rescue; React gets a plain node.
