# Introduction

**Inertia PPR** is a package for bringing Partial Prerendering-style workflows to Inertia.js applications.

**Positioning:** Built on Inertia. Not a replacement for Inertia.

## What "PPR" Means Here

PPR is a rendering strategy where a **static, request-independent shell** is reused across requests, while **dynamic content** (user data and deferred props) is resolved per request through Inertia's existing mechanisms.

Inertia PPR does not implement this by itself.

The npm package ships:

- **Frontend components** for React, Vue, and Svelte — thin wrappers over Inertia's native `Deferred` component.
- **Algorithms** — `extractShell`, `composeShell`, `buildPprCacheKey`, and `hasCompleteVariation` — TypeScript reference implementations that backend packages mirror.
- **Contracts** — `PprSsrIntegration` and `PprBackendCapabilities` — defining what a backend must satisfy to enable PPR.
- **Conformance fixtures** — JSON files that backend packages test against.
- **Configuration schema** and validation helpers.

The **actual shell caching** happens in a **backend package** (Laravel, Rails, Django, Phoenix). This is where the SSR lifecycle can be intercepted and where the shell can be extracted and safely reused.

## The Mental Model

There are three core concepts:

1. **Shell** — Public HTML that can be cached across requests. Contains no user-specific data.
2. **Boundary** — A dynamic region on the page. Shows a fallback while its data resolves.
3. **Deferred prop** — An Inertia prop declared server-side with `Inertia::defer()`. Arrives after hydration through a separate XHR request.

A page is PPR-eligible when:

- Its **non-deferred content** (the shell) is safe to cache across users.
- Its **dynamic content** lives in deferred props, resolved per request through Inertia.

The npm package provides the **boundary components** and **hooks** to read deferred state.

The backend package provides the **shell cache** and **SSR Gateway hook**.

## What's in the Package

```text
inertia-ppr/
├── inertia-ppr/react       # 14 runtime exports (React 19)
├── inertia-ppr/vue         # 14 runtime exports (Vue 3.3+)
├── inertia-ppr/svelte      # 14 runtime exports (Svelte 5)
├── inertia-ppr/fixtures    # JSON conformance tests for backends
└── inertia-ppr              # Algorithms, contracts, config, cache primitives
```

## Alpha Status

`inertia-ppr@0.1.0-alpha.1` is **experimental**.

- The npm package is structurally complete: three framework integrations, algorithms, fixtures, and contracts.
- **One backend bridge is proven** — Laravel, through the reference implementation in `examples/react/app/Ppr/PprGateway.php`.
- Django, Rails, and Phoenix bridges are **not yet built**.
- Do not use in production yet.

## A Minimal Example (React)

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

The backend declares matching deferred props through Inertia's native API:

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

## What This Package Does Not Do

- It does not implement shell caching. That is the backend package's responsibility.
- It does not replace Inertia.js, its adapters, its router, its protocol, or its SSR renderer.
- It does not create a new data-fetching protocol. Deferred props flow through Inertia's existing lifecycle.
- It does not automatically make a normal prop deferred. You must call `Inertia::defer()` server-side.
- It does not claim same-response HTML streaming.

## Next

- [Installation](installation.md) — install and wire up.
- [Concepts](concepts.md) — the mental model in depth.
- [Backend Integrations](backend-integrations.md) — what your backend needs.
- [React](react.md), [Vue](vue.md), and [Svelte](svelte.md) — framework guides.
