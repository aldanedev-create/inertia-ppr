# Backend Integrations

## The critical point

**The npm package does not do shell caching.** It ships the frontend components, the algorithms (as TypeScript reference implementations), the contracts (types), and the fixtures (conformance tests).

The **actual caching** happens in a **backend bridge** — a small piece of code in your server's language.

The reason: shell caching must intercept the SSR lifecycle **before** the SSR renderer runs. That lifecycle lives in the backend's Inertia adapter. A frontend package cannot reach it.

## The contract

The TypeScript contract (in the `inertia-ppr` root):

```ts
interface PprSsrIntegration {
  dispatch(page: unknown): Promise<PprSsrOutput | null>;
}

interface PprSsrOutput {
  head: string; // e.g. '<title data-inertia="">Dashboard</title>'
  body: string; // Full SSR body: page object <script> + rendered markup
}

interface PprCachedShell {
  head: string;
  markup: string; // The <div data-server-rendered="true" id="app">...</div> part
}
```

`dispatch(page)` receives the fully built page object before the SSR POST fires. It:

1. Computes a cache key from component, build version, and variation.
2. Looks up the cache.
3. **Cache hit:** Composes a fresh `<script data-page="app">{page}</script>` with cached markup and returns without calling SSR.
4. **Cache miss:** Calls the existing SSR renderer, extracts `{ head, markup }`, caches the result, and returns.

## The reference Laravel bridge

The proven implementation is in the repository:

```text
examples/react/app/Ppr/PprGateway.php
```

It extends `Inertia\Ssr\HttpGateway` and overrides `dispatch()`:

```php
<?php

namespace App\Ppr;

use Illuminate\Http\Request;
use Inertia\Ssr\HttpGateway;
use Inertia\Ssr\Response as SsrResponse;

class PprGateway extends HttpGateway
{
    public function dispatch(
        array $page,
        ?Request $request = null
    ): ?SsrResponse {
        $key = 'ppr_' . md5(
            ($page['component'] ?? '') . '|' .
            ($page['version'] ?? '')
        );

        $cached = $this->readCache($key);

        if ($cached !== null) {
            return $this->compose($cached, $page);
        }

        $response = parent::dispatch($page, $request);

        if ($response === null) {
            return null;
        }

        $shell = $this->extractShell($response);

        if ($shell === null) {
            return $response;
        }

        $this->writeCache($key, $shell);

        return $response;
    }
}
```

Bind it in `AppServiceProvider`:

```php
$this->app->bind(
    \Inertia\Ssr\Gateway::class,
    \App\Ppr\PprGateway::class
);
```

Why this works: Laravel's Inertia adapter binds `Gateway::class` to `HttpGateway::class` in `ServiceProvider.php:33`. Rebinding it in your application's service provider intercepts SSR calls before they fire.

This is a supported container binding, not a hack.

See [ssr-integration-findings.md](research/ssr-integration-findings.md) for the full trace of how the hook works.

## Security requirements for any backend bridge

Every backend bridge must enforce:

| Requirement | Description |
|---|---|
| Bypass by default | Don't cache unless the app opts in per component or route. |
| Required variation | `buildVersion` and `locale` must be in the key. If either is missing, bypass caching. |
| Tenant isolation | If configured, the tenant MUST be in the key. If the app has a tenant but the key doesn't, bypass caching. |
| Auth scope | If caching authenticated shells, use a safe derived auth scope in the key. Never use a raw session ID. Default: bypass authenticated requests. |
| HTML vs JSON variant | Use separate cache namespaces. An HTML entry must never answer an Inertia JSON request. |
| Headers and cookies | Never cache response headers or cookies. |
| Deferred data | Deferred props must not be included in the shell. They resolve through Inertia's native lifecycle. |
| Fail-safe on error | If the cache provider fails, call SSR directly. Don't fail the request. |

If any rule cannot be guaranteed, bypass caching. Serving uncached SSR is safer than serving a leaked shell.

## Fixture conformance

Backend packages test their algorithm implementations against the JSON fixtures shipped by npm:

```text
inertia-ppr/fixtures/extract-shell.json   — 5 cases
inertia-ppr/fixtures/compose-shell.json   — 3 cases
```

The fixtures are exported via `inertia-ppr/fixtures`.

Backend tests import them and assert:

```python
# Django example
from inertia_ppr.fixtures import fixtures
from inertia_ppr.algorithms import extract_shell

for case in fixtures["extract-shell"]["cases"]:
    assert extract_shell(case["input"]) == case["expected"]
```

If all fixtures pass, the backend's algorithm is conformant. That's the cross-language guarantee.

**Note on JSON serialization:** The fixtures compare page objects structurally (parse the script tag content as JSON and deep-equal) rather than byte-for-byte, because key ordering differs across languages. The head and markup strings compare exactly.

## Backend support status

| Backend | Status | Notes |
|---|---|---|
| Laravel | Proven | Reference bridge in `examples/react/app/Ppr/PprGateway.php`. Insertion point: Gateway container binding. |
| Django | Unresearched | `inertia-django` SSR path — must find equivalent insertion point. |
| Rails | Unresearched | `inertia_rails` SSR path — must find equivalent insertion point. |
| Phoenix | Unresearched | `inertia_phoenix` SSR call — must find equivalent insertion point. |

Laravel is the only backend proven end-to-end. Each of the others depends on whether its Inertia adapter exposes a pre-SSR hook.

## Planned Composer package

The Laravel bridge will eventually ship as a dedicated Composer package:

`inertiajs/inertia-ppr-laravel`

Planned contents (~350 lines):

- `PprGateway.php` — the proven gateway.
- `LaravelShellStore` — wraps Laravel's Cache facade.
- `PprServiceProvider` — binds Gateway and publishes config.
- `Facades\Ppr` — `Ppr::invalidate()`, `Ppr::status()`, `Ppr::inspect()`.
- `Console/ClearCommand`, `StatusCommand`, `InspectCommand`.
- `config/inertia-ppr.php`.

Then:

```bash
composer require inertiajs/inertia-ppr-laravel
```

This gives you the full Laravel bridge.

The same pattern could be used for Django (PyPI), Rails (RubyGems), and Phoenix (Hex).

Until then, the reference bridge is in `examples/react/app/Ppr/PprGateway.php`. Copy it into your Laravel app and bind it in `AppServiceProvider`.

## What the npm package does

The npm package ships:

- Contract types: `PprSsrIntegration`, `PprCachedShell`, `PprSsrOutput`.
- TypeScript reference algorithms: `extractShell`, `composeShell`, `buildPprCacheKey`, `hasCompleteVariation`.
- JSON fixtures.
- Frontend components.

The backend bridge is separate — it's PHP, Python, Ruby, or Elixir. It mirrors the algorithms and implements the contract in its own language.

That's why the npm package's `PprConfig` and `cache.ttl` are inert — they describe what the backend should do, and the backend reads its own configuration.

## See also

- [Caching](caching.md) — the algorithms and security model.
- [SSR integration findings](research/ssr-integration-findings.md) — the Phase 2 proof.
- [ADR-001: Shell cache integration](decisions/ADR-001-shell-cache-integration.md) — the decision record.
