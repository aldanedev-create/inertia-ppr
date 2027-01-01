# Installation

## Requirements

**Your application must already be an Inertia.js application.**

Inertia PPR is an addition to an existing Inertia application, not a starter framework.

**Node.js:** 22+ (needed for Inertia v3's SSR server).

### Framework Runtimes

Install the framework you use.

| Framework | Peer requirements |
|---|---|
| React | `@inertiajs/react ^3.0.0`, `react ^19.0.0`, `react-dom ^19.0.0` |
| Vue | `@inertiajs/vue3 ^3.0.0`, `vue ^3.3.0` |
| Svelte | `@inertiajs/svelte ^3.0.0`, `svelte ^5.0.0` |

All framework peers are **optional**. Installing `inertia-ppr` does not force you to install React, Vue, or Svelte.

Install only the framework dependencies your application uses.

## Install

```bash
npm install inertia-ppr
```

That's it. The three framework subpaths are available for importing:

```text
inertia-ppr/react
inertia-ppr/vue
inertia-ppr/svelte
```

## Verify

For React, test the package import in your application:

```tsx
import {
  Ppr,
  PprBoundary,
  PprSkeleton,
} from 'inertia-ppr/react';
```

If the import resolves, the package export map is working.

## Backend Integration

**The npm package cannot perform shell caching by itself.**

To get actual PPR (a cached shell combined with a fresh page object on every request), you need a **backend bridge**.

This is a backend-specific integration that intercepts SSR and composes responses.

See [Backend Integrations](backend-integrations.md) for:

- What a backend bridge does.
- The proven Laravel reference implementation: `examples/react/app/Ppr/PprGateway.php`.
- What's proven versus unproven for other backends.

If you do not have a backend bridge yet, `PprBoundary` still works as a thin wrapper over Inertia's native `Deferred` component.

However, you are not getting shell caching — only a more convenient deferred-prop API.

## Framework Quick Start

- **React:** [react.md](react.md)
- **Vue:** [vue.md](vue.md)
- **Svelte:** [svelte.md](svelte.md)

## Troubleshooting

### Cannot find module `inertia-ppr/react`

Check that your `node_modules` contains the expected version:

```bash
npm ls inertia-ppr
```

The installed version should be `0.1.0-alpha.2` or later.

Also check that your bundler supports the package `exports` field (Vite 4+, webpack 5+, etc.).

### Cannot find module `vue`

Vue is a peer dependency.

Install it with:

```bash
npm install vue@^3.3.0
```

### Cannot find module `@inertiajs/vue3`

Install the corresponding Inertia adapter:

```bash
npm install @inertiajs/vue3@^3.0.0
```

### `mount()` Is Not Available on the Server (Svelte Tests)

The Svelte server build may have been resolved instead of the client build.

Add the browser condition to your Vitest configuration:

```ts
resolve: {
  conditions: ['browser'],
}
```

## Next

After installation and backend integration, read:

- [Concepts](concepts.md) — understand shell, boundary, and deferred props.
- Your framework-specific guide.
- [Configuration](configuration.md) — available configuration options.
- [Caching](caching.md) — how shell caching works.
