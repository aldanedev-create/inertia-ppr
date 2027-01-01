# npm Package API Design

## 1. Package Responsibility Split

### npm Package Owns

- Frontend components (React, Vue, Svelte)
- Frontend hooks
- Algorithm reference implementations (TypeScript) — backends mirror these
- Contract types — backends implement these
- Conformance fixtures (JSON) — backends test against these
- Frontend configuration schema
- Error hierarchy
- Memory cache provider (development/testing)

### Backend Packages Own (Per Language)

- Gateway / SSR insertion-point hook
- Cache adapter wrapping the language's native cache system
- Backend configuration schema mirroring the npm configuration shape
- Commands (clear, status, inspect)
- Tests against the npm package's conformance fixtures

## 2. Algorithm Specification

The TypeScript implementation in the npm package is the reference implementation and source of truth.

### extractShell(ssrOutput)

**Input:**

```ts
{
  head: string;
  body: string;
}
```

**Output:**

```ts
{
  head: string;
  markup: string;
} | null
```

**Algorithm:**

1. Find the first occurrence of `<div data-server-rendered="true" id="app">` in `body`.
2. If the marker is not found, return `null`.
3. Set `markup` to everything from the marker to the end of `body`.
4. Set `head` to the original input `head`, unchanged.
5. Return `{ head, markup }`.

**Notes:**

- The `<script data-page="app">...</script>` prefix is per-request because it contains the Inertia page object. It is NOT part of the cached shell.
- The marker is specific to Inertia v3 SSR output.
- If a future Inertia version changes the SSR output structure, update the conformance fixtures and TypeScript reference implementation.

### composeShell(shell, page)

**Input:**

```ts
{
  shell: PprCachedShell;
  page: PprPageIdentity;
}
```

**Output:**

```ts
PprSsrOutput
```

**Algorithm:**

1. Serialize `page` to JSON.
2. Build the script tag:

```ts
const scriptTag =
  '<script data-page="app" type="application/json">' +
  pageJson +
  '</script>';
```

3. Build the response body:

```ts
const body = scriptTag + shell.markup;
```

4. Return:

```ts
{
  head: shell.head,
  body
}
```

**Notes:**

- JSON serialization order is language-dependent.
- Fixtures compare the parsed page object structurally, not byte-for-byte.
- The page object schema is Inertia's own. Do not wrap or rename its properties.

### buildPprCacheKey(input)

Already implemented in the npm package.

Cache key format:

```text
ppr|{variant}|{component}|bv={buildVersion}|loc={locale}|tenant={tenant}
```

Important considerations:

- `variant` must be either `'html'` or `'json'`.
- HTML and JSON variants must have separate cache entries (report E-04).
- `tenant` may be an empty string.
- URL is intentionally excluded from the cache key.

**Verified behavior:** `/dashboard` and `/dashboard?test=1` share the same cached shell.

See [SSR Integration Findings](./ssr-integration-findings.md) for the Phase 2 verification.

### hasCompleteVariation(variation)

Already implemented in the npm package.

Returns `true` if and only if:

- `buildVersion` is a non-empty string.
- `locale` is a non-empty string.

Anything else is considered incomplete variation data and must bypass caching.

## 3. Frontend API

### Components

React, Vue, and Svelte implementations should expose the same conceptual API.

| Component | Purpose |
|---|---|
| `<Ppr enabled? config?>` | Context provider. `enabled` defaults to `true`; `config` is optional and merged with defaults. |
| `<PprBoundary name fallback>` | Dynamic content boundary that delegates to the framework's native `Deferred` component. |
| `<PprShell>` | Marks content as part of the public shell. Documentation and development warning only; no runtime behavior yet. |
| `<PprSkeleton lines?>` | Reusable fallback preset. |

### Hooks

React API, with equivalent APIs mirrored in Vue and Svelte.

#### usePprEnabled()

Returns the PPR context enabled flag.

#### usePpr()

Returns:

```ts
{
  enabled: boolean;
  boundaries: PprBoundaryState[];
  shellState?: {
    shellCacheHit: boolean;
    cachedAt: string;
  };
}
```

`shellState` is populated when the backend adds the following metadata to page props:

```ts
{
  ppr: {
    shellCacheHit: boolean;
    cachedAt: string;
  };
}
```

#### usePprBoundary(name)

Returns:

```ts
{
  name: string;
  status: 'pending' | 'resolved' | 'error';
  data: unknown;
  error: Error | null;
}
```

Behavior:

- Reads `usePage().props[name]` by convention.
- The boundary name must match the corresponding Inertia prop name.
- Tracks the boundary's loading and resolution state.

#### usePprBoundaries()

Returns an array describing all boundaries on the current page:

```ts
Array<{
  name: string;
  status: 'pending' | 'resolved' | 'error';
}>
```

### Router

#### pprRouter.invalidate(componentOrUrl)

Client-side invalidation trigger.

Requires a backend endpoint:

```http
POST /ppr/invalidate
```

Backend packages must implement the corresponding endpoint and invalidation behavior.

## 4. Configuration Schema

The frontend configuration schema is defined in TypeScript.

```ts
export interface PprConfig {
  enabled?: boolean;

  cache?: {
    ttl?: number;
    driver?: string;
  };

  eligibility?: {
    components?: string[];
  };

  variation?: {
    requireLocale?: boolean;
    includeTenant?: boolean;
    includeAuthScope?: boolean;
  };

  boundaries?: Record<
    string,
    {
      fallback?: 'skeleton' | 'none';
      timeoutMs?: number;
    }
  >;

  debug?: boolean;
}
```

### Configuration Utilities

- `definePprConfig(config)` — type-safe configuration creation.
- `validatePprConfig(config)` — runtime validation returning:

```ts
{
  valid: boolean;
  errors: string[];
}
```

Backend configuration mirrors the same conceptual shape using the backend's native configuration system.

Examples:

- Laravel: `config/inertia-ppr.php`
- Rails: initializer
- Django: application settings

The backend implementation should preserve the configuration contract without forcing a language-specific configuration format.

## 5. Conformance Fixtures

JSON fixtures live under:

```text
fixtures/
```

They are exported through the npm package's `inertia-ppr/fixtures` subpath.

### Fixture Format

Example:

```json
{
  "algorithm": "composeShell",
  "cases": [
    {
      "name": "basic",
      "input": {},
      "expected": {}
    }
  ]
}
```

### Backend Conformance Process

Each backend must:

1. Run its own implementation of the specified algorithm.
2. Compare its output against the fixture's `expected` value.
3. Compare parsed page JSON structurally.
4. Compare `head` and `markup` using exact string equality.
5. Assert that every applicable fixture passes.

If a backend passes the shared fixtures, its algorithm implementation is considered conformant to the reference specification.

## 6. Backend Implementation Example

### Laravel Package

Estimated implementation breakdown:

| File | Responsibility | Estimated LOC |
|---|---|---:|
| `PprGateway.php` | Gateway integration; proven Phase 2 pattern | 90 |
| `Cache/LaravelShellStore.php` | Wraps `Cache::get/put/forget` | 40 |
| `PprServiceProvider.php` | Gateway binding and config publishing | 30 |
| `Facades/Ppr.php` | Facade for invalidation and related operations | 15 |
| `Console/ClearCommand.php` | Clear cached shells | 20 |
| `Console/StatusCommand.php` | Display cache status | 25 |
| `Console/InspectCommand.php` | Inspect cached shell entries | 40 |
| `Http/Middleware/PprVariation.php` | Set locale and tenant variation | 25 |
| `config/inertia-ppr.php` | Backend configuration | 15 |
| `Algorithms/ExtractShell.php` | Shell extraction | 20 |
| `Algorithms/ComposeShell.php` | Shell composition | 20 |
| `Algorithms/BuildCacheKey.php` | Cache key generation | 20 |
| `Algorithms/HasCompleteVariation.php` | Variation validation | 15 |
| Tests | Conformance fixture testing | 100 |
| **Total** | | **475** |

All implementation patterns should follow Laravel's established conventions.

The LOC estimates are planning estimates, not measured implementation sizes.

## 7. What's Not Included in npm

The following responsibilities remain outside the npm package because they depend on backend-specific infrastructure.

### Cache Adapters

Examples:

- Laravel Cache
- Rails.cache
- Django cache framework

### Backend Commands

Examples:

- `php artisan`
- `rake`
- `manage.py`

### Gateway Integration

Examples:

- Laravel container binding
- Rails initialization hooks
- Django middleware or adapter integration

### Backend Configuration

Each language maintains its own native configuration file while following the shared npm configuration contract.

## 8. Conformance Guarantee

A backend package is considered **PPR-compatible** when all of the following conditions are satisfied:

1. Its algorithm implementations pass the shared conformance fixtures.
2. Its Gateway integration follows the `extract → compose` pattern.
3. Its cache key implementation respects the shared variation contract.
4. Its security tests pass, including cross-user, tenant, locale, and build-version isolation.
5. Its cache invalidation and lifecycle behavior meet the backend integration requirements.

See the implementation blueprint, §8, for the complete security testing requirements.

---

**Design status:** API and package responsibility specification. Backend compatibility must be established independently through implementation and conformance testing.
