# inertia-ppr

**Partial Prerendering for Inertia.js** — experimental alpha.

> Built on Inertia. Not a replacement for Inertia.

Partial Prerendering (PPR) reuses a public HTML shell across requests while dynamic content resolves per-request.

`inertia-ppr` brings this to Inertia.js applications by combining **cached public shell markup** with Inertia's native **deferred props**.

## What's in this package

| Subpath | What you get |
|---|---|
| `inertia-ppr/react` | 14 runtime exports for React 19 |
| `inertia-ppr/vue` | 14 runtime exports for Vue 3.3+ |
| `inertia-ppr/svelte` | 14 runtime exports for Svelte 5 |
| `inertia-ppr/fixtures` | JSON conformance tests for backend packages |
| `inertia-ppr` | Algorithms, contracts, config types, cache primitives |

Each framework subpath exports the same 14 names:

- **Components:** `Ppr`, `PprBoundary`, `PprRetry`, `PprShell`, `PprSkeleton`
- **Hooks:** `usePpr`, `usePprBoundary`, `usePprBoundaries`, `usePprEnabled`, `usePprConfig`
- **Helpers:** `createPprConfig`, `pprReload`, `DEFAULT_SKELETON`, `DEFAULT_RESCUE`

The root exports:

- **Algorithms:** `extractShell`, `composeShell`, `buildPprCacheKey`, `hasCompleteVariation`
- **Config helpers:** `definePprConfig`, `validatePprConfig`
- **Contract types:** `PprSsrIntegration`, `PprCachedShell`, `PprSsrOutput`
- **Cache primitives:** Memory cache provider

## What this package does

**Shell caching happens in a backend bridge, not in this npm package.**

The npm package ships the frontend components, algorithms (as TypeScript reference implementations), contracts (types), and fixtures (conformance tests).

The actual shell cache lives in a small piece of code in your server's language — a **gateway** that intercepts Inertia's SSR lifecycle.

**Laravel is the only proven backend so far.**

See the reference implementation:

[`examples/react/app/Ppr/PprGateway.php`](https://github.com/aldanedev-create/inertia-ppr/blob/main/examples/react/app/Ppr/PprGateway.php)

Django, Rails, and Phoenix bridges have not yet been built.

Without a backend bridge, `PprBoundary` still works as a thin wrapper over Inertia's native `Deferred` component. However, you get deferred-prop functionality rather than actual shell caching.

## Quick start (React)

Install the package and its required dependencies:

```bash
npm install inertia-ppr @inertiajs/react
```

Example page:

```tsx
// resources/js/Pages/Dashboard.tsx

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

                <p>
                    Welcome, {user?.name ?? '…'}
                </p>

                <PprBoundary name="statistics">
                    <PprSkeleton lines={2} />

                    <p>
                        Active users: {statistics?.activeUsers}
                    </p>
                </PprBoundary>

                <Link href="/dashboard">
                    Reload
                </Link>
            </main>
        </Ppr>
    );
}
```

### Backend (Laravel)

Use Inertia's native deferred props:

```php
return Inertia::render('Dashboard', [
    'user' => Inertia::defer(
        fn () => [
            'name' => $request->user()->name,
        ]
    ),

    'statistics' => Inertia::defer(
        fn () => getStatistics()
    ),
]);
```

### Enable shell caching (Laravel)

For actual shell caching, copy the reference gateway from:

`examples/react/app/Ppr/PprGateway.php`

Then bind it in your `AppServiceProvider`:

```php
$this->app->bind(
    \Inertia\Ssr\Gateway::class,
    \App\Ppr\PprGateway::class
);
```

This is the reference integration. Review its cache variation and security requirements before using it in an application.

Your existing routes, controllers, Inertia configuration, SSR setup, and pages do not need to be replaced.

## Status

`inertia-ppr@0.1.0-alpha.1` — **experimental**. Do not use in production.

| What | Status |
|---|---|
| React subpath | ✅ Complete — 14 exports, tested |
| Vue subpath | ✅ Complete — 14 exports, tested |
| Svelte subpath | ✅ Complete — 14 exports, tested |
| Root algorithms, contracts, and fixtures | ✅ Complete |
| Laravel bridge | ✅ Proven reference implementation |
| Django / Rails / Phoenix bridges | ⏳ Not built |
| Documentation | ✅ Available in `docs/` |

## Documentation

All documentation is maintained in the repository's [`docs/`](https://github.com/aldanedev-create/inertia-ppr/tree/main/docs) directory.

| Document | Purpose |
|---|---|
| [Introduction](https://github.com/aldanedev-create/inertia-ppr/blob/main/docs/introduction.md) | What inertia-ppr is and its mental model |
| [Installation](https://github.com/aldanedev-create/inertia-ppr/blob/main/docs/installation.md) | Installation and verification |
| [Concepts](https://github.com/aldanedev-create/inertia-ppr/blob/main/docs/concepts.md) | Shell, boundary, deferred props, and cache variation |
| [Configuration](https://github.com/aldanedev-create/inertia-ppr/blob/main/docs/configuration.md) | Configuration shape, helpers, and framework-specific config |
| [Caching](https://github.com/aldanedev-create/inertia-ppr/blob/main/docs/caching.md) | Cache keys, variation, security model, and algorithms |
| [Deferred Boundaries](https://github.com/aldanedev-create/inertia-ppr/blob/main/docs/deferred-boundaries.md) | `PprBoundary` across frameworks |
| [Backend Integrations](https://github.com/aldanedev-create/inertia-ppr/blob/main/docs/backend-integrations.md) | Backend requirements, Laravel reference, and fixture conformance |
| [React](https://github.com/aldanedev-create/inertia-ppr/blob/main/docs/react.md) | React subpath reference |
| [Vue](https://github.com/aldanedev-create/inertia-ppr/blob/main/docs/vue.md) | Vue subpath reference |
| [Svelte](https://github.com/aldanedev-create/inertia-ppr/blob/main/docs/svelte.md) | Svelte subpath reference |
| [Deployment](https://github.com/aldanedev-create/inertia-ppr/blob/main/docs/deployment.md) | TTL, invalidation, multi-server deployments, and monitoring |
| [SSR Integration Findings](https://github.com/aldanedev-create/inertia-ppr/blob/main/docs/research/ssr-integration-findings.md) | Phase 2 research and SSR insertion point |
| [ADR-001: Shell Cache Integration](https://github.com/aldanedev-create/inertia-ppr/blob/main/docs/decisions/ADR-001-shell-cache-integration.md) | Design decision: public shell and fresh page object |
| [NPM API Design](https://github.com/aldanedev-create/inertia-ppr/blob/main/docs/research/npm-api-design.md) | API surface design and algorithm specification |

## What this package does not do

- Does not replace Inertia.js, its adapters, router, protocol, or SSR renderer.
- Does not create a new data-fetching protocol. Deferred props flow through Inertia's own lifecycle.
- Does not implement shell caching in the npm package. That is the backend bridge's responsibility.
- Does not claim same-response HTML streaming.
- Does not fork or duplicate `@inertiajs/react`, `@inertiajs/vue3`, or `@inertiajs/svelte`.

## Requirements

- Node.js **22+**
- `@inertiajs/react ^3.0.0` (React)
- `@inertiajs/vue3 ^3.0.0` (Vue)
- `@inertiajs/svelte ^3.0.0` (Svelte)
- React **19+**
- Vue **3.3+**
- Svelte **5+**

Install the Inertia adapter that matches your framework.

## Repository

[GitHub: aldanedev-create/inertia-ppr](https://github.com/aldanedev-create/inertia-ppr)

## License

MIT
