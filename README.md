# inertia-ppr

**Partial Prerendering for Inertia.js** — experimental alpha.

This is an early, experimental package. The only user-facing feature implemented at this stage is a thin wrapper around Inertia's native `Deferred` component for React.

## Status

**Alpha — experimental.** Shell caching and Partial Prerendering are **not implemented yet**. Do not use in production.

## Requirements

- Node.js 22+
- `@inertiajs/react` v3
- `react` and `react-dom` v19

## Install

```bash
npm install inertia-ppr
```

## Usage

```tsx
import { Link } from '@inertiajs/react';
import { Ppr, PprBoundary } from 'inertia-ppr/react';

export default function Dashboard({ user, statistics }) {
  return (
    <Ppr>
      <main>
        <h1>Dashboard</h1>
        <p>Welcome, {user.name}</p>

        <PprBoundary
          name="statistics"
          fallback={<p>Loading...</p>}
        >
          <p>Active users: {statistics.activeUsers}</p>
        </PprBoundary>

        <Link href="/dashboard">Reload</Link>
      </main>
    </Ppr>
  );
}
```

The backend must declare the matching deferred prop through Inertia's native API:

```php
return Inertia::render('Dashboard', [
    'user' => $user,
    'statistics' => Inertia::defer(fn () => getStatistics()),
]);
```

## What this package does not do

- It does not implement shell caching or Partial Prerendering yet.
- It does not replace Inertia.js, its adapters, SSR, or protocol.
- It does not create a new router or a new data-fetching protocol.
- The framework-neutral contract types exported from the root subpath (`PprBackendIntegration`, `PprSsrIntegration`, etc.) are design proposals pending a real adapter integration. They do not make any backend compatible on their own.

## License

MIT