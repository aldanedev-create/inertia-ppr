# Configuration

This guide covers the shared PPR configuration contract and framework-specific frontend configuration.

## Config Types

The root package exports the configuration type shape:

```ts
import type { PprConfig } from 'inertia-ppr';

const config: PprConfig = {
  enabled: true,

  cache: {
    ttl: 60,
    driver: 'memory',
  },

  eligibility: {
    components: ['Dashboard'],
  },

  variation: {
    requireLocale: true,
    includeTenant: true,
    includeAuthScope: false,
  },

  boundaries: {
    statistics: {
      fallback: 'skeleton',
      timeoutMs: 5000,
    },
  },

  debug: false,
};
```

### Configuration Fields

| Field | Type | Purpose |
|---|---|---|
| `enabled` | `boolean` | Master switch |
| `cache.ttl` | `number` | Default cache lifetime in seconds |
| `cache.driver` | `string` | Cache driver name (backend-defined) |
| `eligibility.components` | `string[]` | Component names eligible for PPR |
| `variation.requireLocale` | `boolean` | Require locale in the cache key |
| `variation.includeTenant` | `boolean` | Include tenant in the cache key |
| `variation.includeAuthScope` | `boolean` | Include authentication scope |
| `boundaries[name].fallback` | `'skeleton' \| 'none'` | Default fallback per boundary |
| `boundaries[name].timeoutMs` | `number` | Fallback timeout configuration (future) |
| `debug` | `boolean` | Enable verbose diagnostics |

## Configuration Helpers

The root package exports configuration helpers:

```ts
import {
  definePprConfig,
  validatePprConfig,
} from 'inertia-ppr';

// Type-safe configuration
const config = definePprConfig({
  enabled: true,
});

// Runtime validation
const result = validatePprConfig({
  enabled: 'yes',
});

// {
//   valid: false,
//   errors: ['enabled must be a boolean']
// }
```

`definePprConfig` is a type-oriented helper. It does not attach configuration to backend routes.

Backend packages consume configuration separately through their own configuration files.

See [Backend Integrations](backend-integrations.md).

## Per-Framework Configuration

Each framework subpath can extend the shared `PprConfig` contract with framework-specific defaults.

### React

```tsx
import {
  Ppr,
  createPprConfig,
} from 'inertia-ppr/react';

const config = createPprConfig({
  skeleton: {
    lines: 5,
    height: '2em',
  },

  rescue: {
    message: 'Could not load.',
    retryLabel: 'Try again',
  },
});

export default function App() {
  return (
    <Ppr config={config}>
      {/* Application content */}
    </Ppr>
  );
}
```

### Vue

```vue
<script setup lang="ts">
import { Ppr } from 'inertia-ppr/vue';
</script>

<template>
  <Ppr
    :config="{
      skeleton: { lines: 5 },
      rescue: { message: 'Oops' }
    }"
  >
    <!-- Application content -->
  </Ppr>
</template>
```

### Svelte

```svelte
<script lang="ts">
  import { Ppr } from 'inertia-ppr/svelte';
</script>

<Ppr
  config={{
    skeleton: { lines: 5 },
    rescue: { message: 'Oops' }
  }}
>
  <!-- Application content -->
</Ppr>
```

### Configuration Isolation

Per-instance configuration does not modify global configuration.

Configuration is provided through the `<Ppr>` context.

There is no module-level mutable configuration, preventing SSR requests from unintentionally sharing configuration between users.

## Defaults

Framework subpaths ship default presets.

For example, the React package exports:

```ts
import {
  DEFAULT_SKELETON,
  DEFAULT_RESCUE,
} from 'inertia-ppr/react';
```

Default skeleton configuration:

```ts
{
  lines: 3,
  height: '1em',
  gap: '0.25em',
  rounded: '0.25em',
  width: '100%',
  label: 'Loading',
}
```

Default rescue configuration:

```ts
{
  message: 'Failed to load.',
  retryLabel: 'Retry',
}
```

Configuration passed to `createPprConfig` is merged with the defaults.

Example:

```ts
createPprConfig({
  skeleton: {
    lines: 5,
  },
});
```

The resulting configuration retains unspecified default skeleton properties.

## What Configuration Does NOT Do

Frontend configuration does not configure backend caching.

A backend bridge reads its own configuration, for example:

```text
config/inertia-ppr.php
```

in Laravel, or the equivalent configuration file in another backend framework.

The npm package's `PprConfig` is a shared type contract, not a mechanism for configuring backend runtime behavior.

### Backend-Owned Configuration

The following settings describe backend behavior:

- `cache.ttl`
- `cache.driver`
- `eligibility.components`
- Cache variation settings.

The npm package does not independently enforce these backend settings.

The `MemoryCacheProvider` accepts TTL for development and testing, but production shell caching happens in the backend cache layer.

`eligibility.components` is advisory. The backend bridge is the actual gatekeeper.

## Configuration Validation

The root package also provides strict validation:

```ts
import {
  assertValidPprConfig,
} from 'inertia-ppr';

assertValidPprConfig(userInput);
```

This throws `PprConfigError` if a configuration field has an invalid type or value.

Use it:

- During application startup.
- In configuration tests.
- When loading user-provided configuration.
- Around custom configuration-loading code.

## See Also

- [Caching](caching.md) — how variation affects cache keys.
- [Backend Integrations](backend-integrations.md) — how backends consume configuration.
- [React](react.md), [Vue](vue.md), and [Svelte](svelte.md) — framework documentation.

