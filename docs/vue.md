# Vue

`inertia-ppr/vue` — 14 runtime exports for Vue 3.3+ applications.

## Requirements

- `@inertiajs/vue3 ^3.0.0`
- `vue ^3.3.0`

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
} from 'inertia-ppr/vue';
```

## Quick start

```vue
<script setup lang="ts">
import { Head, Link } from '@inertiajs/vue3';
import {
  Ppr,
  PprBoundary,
  PprSkeleton,
} from 'inertia-ppr/vue';

defineProps<{
  user?: { name: string };
  statistics?: { activeUsers: number };
}>();
</script>

<template>
  <Ppr>
    <Head title="Dashboard" />

    <main>
      <h1>Dashboard</h1>
      <p>Welcome, {{ user?.name ?? '…' }}</p>

      <PprBoundary name="statistics">
        <template #fallback>
          <PprSkeleton :lines="2" />
        </template>

        <p>Active users: {{ statistics?.activeUsers }}</p>
      </PprBoundary>

      <Link href="/dashboard">Reload</Link>
    </main>
  </Ppr>
</template>
```

## Components

### `<Ppr>`

| Prop | Type | Default |
|---|---|---|
| `enabled` | `boolean` | `true` |
| `config` | `PprVueConfig` | `{}` |

Slot: `default`.

### `<PprBoundary>`

| Prop | Type | Default |
|---|---|---|
| `name` | `string \| string[]` | Required |

Slots:

- `#default` — resolved content.
- `#fallback` — fallback UI (defaults to `<PprSkeleton>` from config).
- `#rescue="{ reloading }"` — error UI (defaults to `<PprRetry>` from config).

Delegates to `@inertiajs/vue3`'s native Deferred component.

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

Marker component. No runtime behavior.

## Composables

Composables follow the VueUse convention — they return `ComputedRefs`, so destructuring is safe.

```ts
const {
  data,
  status,
} = usePprBoundary<{ activeUsers: number }>('statistics');

// data.value?.activeUsers — in script
// {{ data?.activeUsers }} — in template (auto-unwrapped)
```

### `usePpr()`

```ts
const {
  enabled,
  boundaries,
  shellState,
  config,
} = usePpr();

// enabled: ComputedRef<boolean>
// boundaries: ComputedRef<string[]>
// shellState: ComputedRef<{
//   shellCacheHit: boolean;
//   cachedAt?: number;
// } | undefined>
// config: ComputedRef<PprVueConfig>
```

### `usePprBoundary<T>(name)`

```ts
const {
  status,
  data,
} = usePprBoundary<{ activeUsers: number }>('statistics');

// status: ComputedRef<'pending' | 'resolved'>
// data: ComputedRef<T | undefined>
```

Reads `page.props[name]` reactively via `computed()`.

### `usePprBoundaries()`

```ts
const names = usePprBoundaries(); // ComputedRef<string[]>
```

### `usePprEnabled()`

```ts
const enabled = usePprEnabled(); // ComputedRef<boolean>
```

### `usePprConfig()`

```ts
const config = usePprConfig(); // ComputedRef<PprVueConfig>
```

## Helpers

### `pprReload(target, options?)`

```ts
pprReload('statistics');
pprReload(['user', 'statistics']);
pprReload('statistics', { preserveScroll: true });
```

Wraps `router.reload({ only: [...] })` from `@inertiajs/vue3`.

### `createPprConfig(config)`

Merges with defaults. Same as React.

### `DEFAULT_SKELETON` and `DEFAULT_RESCUE`

Default config objects.

## Notes

- Vue components are written as render functions (`defineComponent` + `h()`), not `.vue` SFCs — matches `@inertiajs/vue3`'s own internal pattern (`packages/vue3/src/deferred.ts` is a plain `.ts` file). Consumers need no extra tooling.
- Ppr context uses `provide`/`inject` with `InjectionKey`. State is created per Ppr instance — SSR-safe.
- Boundary registration uses `onMounted`/`onBeforeUnmount` — does not run during SSR. `usePprBoundaries()` returns `[]` on the server, populated after hydration.
