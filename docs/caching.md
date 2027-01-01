# Caching

## The safety problem

The naive approach — **cache the whole SSR HTML under a route URL** — is unsafe. Phase 2 proved this with a counterexample (E-02):

1. Alice requests `/dashboard` → SSR produces HTML containing `Welcome, Alice` and her page object.
2. Cache stored under key `/dashboard`.
3. Bob requests `/dashboard` → cache hit → Bob receives Alice's HTML.

That's a real leak. It's not hypothetical.

## The candidate design

**Cache the public shell only** — the parts of the HTML that contain no user data — and compose it with a fresh page object on every request.

```text
SSR output (full)

├── <script data-page="app">{"component":"Dashboard", "props":{...}, "url":"/dashboard?who=Alice", "version":"abc123"}</script>
│   ↑ page object: fresh per request
│
└── <div data-server-rendered="true" id="app">...markup...</div>
    ↑ markup: reusable IF it contains no user data
```

The shell markup contains `Welcome, {{fallback}}`, not `Welcome, Alice`. Alice's name lives in a **deferred prop**, not in the shell. Per request, the deferred prop is fetched via Inertia's normal XHR.

## The two algorithms

The root package ships TypeScript reference implementations. Backends mirror them in their language.

### `extractShell(ssrOutput) → PprCachedShell | null`

```ts
import { extractShell } from 'inertia-ppr';

const shell = extractShell({
  head: '<title data-inertia="">Dashboard</title>',
  body: '<script data-page="app" type="application/json">{...}</script><div data-server-rendered="true" id="app">…markup…</div>',
});

// → {
//   head: '<title...>',
//   markup: '<div data-server-rendered="true" id="app">…markup…</div>'
// }
```

Finds the first `<div data-server-rendered="true" id="app">` in the body. Everything from there to the end is the markup shell. The prefix (`<script data-page="app">…</script>`) is not cached — it's the page object, replaced per request.

Returns `null` if the marker isn't found — the body was unexpected, so the cache is skipped.

### `composeShell(shell, page) → PprSsrOutput`

```ts
import { composeShell } from 'inertia-ppr';

const output = composeShell(
  {
    head: '<title>Dashboard</title>',
    markup: '<div data-server-rendered="true" id="app">…</div>',
  },
  {
    component: 'Dashboard',
    props: { errors: {} },
    url: '/dashboard?who=Bob',
    version: 'abc123',
  }
);

// → {
//   head: '<title>Dashboard</title>',
//   body: '<script data-page="app" type="application/json">{Bob\'s page}</script><div data-server-rendered="true" id="app">…</div>'
// }
```

Produces a valid `PprSsrOutput` with the fresh page object prepended to the cached markup. This is what the backend returns on a cache hit — SSR is not called.

## The cache key

```ts
import { buildPprCacheKey } from 'inertia-ppr';

buildPprCacheKey({
  url: '/dashboard',
  component: 'Dashboard',
  variant: 'html',
  variation: {
    buildVersion: 'abc123',
    locale: 'en',
    tenant: 'acme',
  },
});

// 'ppr|html|Dashboard|bv=abc123|loc=en|tenant=acme'
```

**Important:** The URL is not in the key. URLs vary (`?who=Bob`, `?page=2`) while the shell stays the same. URL is page-object data.

Variant is in the key — HTML and JSON cache entries are separate. The HTML variant caches the full HTML response; the JSON variant would cache partial-reload responses. An HTML cache entry must never answer an Inertia JSON request (E-04).

## Required variation

```ts
import { hasCompleteVariation } from 'inertia-ppr';

hasCompleteVariation({
  buildVersion: 'abc123',
  locale: 'en',
}); // true

hasCompleteVariation({
  locale: 'en',
}); // false — missing buildVersion
```

`buildVersion` and `locale` are mandatory. If either is missing, the cache must be bypassed.

- **buildVersion** — the Inertia asset version. Ensures a cache entry from one deployment isn't served after a deploy with new JS assets.
- **locale** — different locales need different shells (translated navigation and headings).

Optional dimensions:

- **tenant** — required if the app is multitenant.
- **authScope** — safe derived identifier (never a raw session ID). Only include if you explicitly cache authenticated pages.

## Security rules

The backend gateway must enforce these:

| Rule | Why |
|---|---|
| Bypass by default — don't cache unless configured | Unknown config should fail safe |
| Never cache personalized HTML | Alice → Bob leak |
| Never cache deferred props in the shell | They must resolve per request through Inertia's protocol |
| Never cache response headers or cookies | Those are per-request |
| Separate HTML and JSON variants | Inertia JSON request must not hit HTML cache |
| Fail-safe on error | Cache provider failed → SSR normally |
| Never cache redirects | Redirect targets may differ per user |

If any of these cannot be guaranteed, bypass caching. Serving uncached SSR is always safer than serving a leaked shell.

## How the backend uses the algorithms

Backend packages implement mirrors of `extractShell`, `composeShell`, `buildPprCacheKey`, and `hasCompleteVariation`. Conformance is tested via the JSON fixtures:

```ts
// Backend test (pseudo)
import fixtures from 'inertia-ppr/fixtures';

for (const c of fixtures['extract-shell'].cases) {
  assert.deepEqual(backendExtractShell(c.input), c.expected);
}
```

If the backend's implementation matches all fixtures, it's conformant.

See [backend-integrations.md](backend-integrations.md) for the full contract.

## What's proven

- [x] `extractShell`, `composeShell`, `buildPprCacheKey`, and `hasCompleteVariation` — TypeScript reference implementations and JSON fixtures.
- [x] Laravel gateway in `examples/react/app/Ppr/PprGateway.php` — real cache hit/miss proven.
- [x] Security: two users (Ada / Bob), same shell reused, no user data leaked.
- [x] Cache hit skips SSR (one SSR render for three requests).

## What's not proven yet

- [ ] Other backends (Django, Rails, Phoenix) — their SSR insertion points are unresearched.
- [ ] Multitenant isolation at production scale.
- [ ] Cache invalidation flow (backend mutations → shell invalidation).
- [ ] Concurrent request handling (stampede protection).
