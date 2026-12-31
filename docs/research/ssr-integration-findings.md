# SSR Integration Findings

## Summary

The Inertia Laravel v3 adapter exposes a container-bound `Gateway` interface that receives the fully built page object **before the SSR HTTP POST fires**.

This provides a safe insertion point for shell caching.

The integration was verified in a real Laravel 13 + Inertia Laravel 3.x + React 19 application.

## Environment

| Component | Version |
|---|---|
| Laravel Framework | 13.17 |
| inertiajs/inertia-laravel | 3.x |
| @inertiajs/react | 3.x |
| React / React DOM | 19.x |
| Node.js | 24.22.2 |
| PHP | 8.4.27 |

## Verified Upstream Behavior

Source: `vendor/inertiajs/inertia-laravel/`

### 1. Gateway Is Container-Bound

From `ServiceProvider.php:33`:

```php
$this->app->bind(Gateway::class, HttpGateway::class);
```

The `Gateway` interface (`Ssr/Gateway.php`) defines:

```php
public function dispatch(array $page): ?Response;
```

The `Response` constructor (`Ssr/Response.php`) accepts:

```php
public function __construct(string $head, string $body)
```

**Important:** `head` is a string, not an array. `body` contains the SSR response body.

### 2. Dispatch Lifecycle

From `Response.php:230`:

```php
App::make(SsrState::class)->setPage($page);

return ResponseFactory::view(
    $this->rootView,
    $this->viewData + ['page' => $page]
);
```

The dispatch lifecycle is:

```text
@inertia directive
      |
      v
SsrState::dispatch()
      |
      v
app(Gateway::class)->dispatch($this->page)
      |
      v
HttpGateway::dispatch()
      |
      v
SSR HTTP POST
```

The `$page` array contains:

- `component`
- `props`
- `url`
- `version`
- `deferredProps` (when applicable)
- `sharedProps` (when applicable)
- `clearHistory` (when applicable)
- `encryptHistory` (when applicable)
- `flash` (when applicable)

### 3. SSR Body Structure (Inertia v3)

The observed response structure:

```html
<script data-page="app" type="application/json">
  {page object}
</script>

<div data-server-rendered="true" id="app">
  {rendered React markup}
</div>
```

**Version-specific finding:** Inertia v3 uses a `<script data-page="app">` tag rather than the v2 `data-page` HTML attribute.

Shell extraction must identify the script tag rather than relying on the older attribute structure.

## Observed POC Behavior

### 1. Gateway Insertion Point

The Gateway can be replaced with a subclass of `HttpGateway`:

```php
$this->app->bind(
    Gateway::class,
    \App\Ppr\PprGateway::class
);
```

`PprGateway::dispatch(array $page)` is invoked for every SSR request.

This provides the integration point for deciding whether to reuse a cached shell or execute SSR.

### 2. Public Shell Requirement

Initially, the Dashboard page included `user` as a normal (non-deferred) prop.

Consequently, the SSR markup contained:

```text
Welcome, Ada Lovelace
```

This made the rendered shell user-specific and unsafe for shared caching.

**Fix:** Defer `user` alongside the statistics.

The SSR markup then contains a fallback:

```text
Welcome, …
```

The user's name is loaded separately through Inertia's deferred-prop mechanism.

The resulting shell can be shared without exposing user-specific information.

This demonstrates the real-world form of the E-02 counterexample: cached SSR HTML contains rendered props, so any non-deferred user-specific prop makes the shell non-shareable.

### 3. Shell Extraction

The SSR body is split at:

```html
<div data-server-rendered="true" id="app">
```

The resulting structure:

| Section | Content | Caching behavior |
|---|---|---|
| Prefix | `<script data-page="app">` page object | Replaced on every request |
| Suffix | Server-rendered `<div>` markup | Cacheable shell |

The `head` string is also cached:

```html
<title data-inertia="">Dashboard</title>
```

This assumes the head contains no user-specific information.

### 4. Composition on Cache Hit

On a cache hit, the fresh page object is combined with the previously cached markup:

```php
$scriptTag = '<script data-page="app" type="application/json">'
    . json_encode($freshPage)
    . '</script>';

$body = $scriptTag . $cachedMarkup;

return new SsrResponse($cachedHead, $body);
```

This returns a valid `SsrResponse` without calling `HttpGateway::dispatch()`.

**Result:** SSR is skipped on cache hits while the page object remains fresh for every request.

### 5. Two-Request Cache Proof

The following requests were tested:

```bash
curl /dashboard
curl /dashboard
curl /dashboard?test=1
```

Observed results:

```text
MISS
MISS_STORED
HIT
HIT
```

Verification:

- Cache log: `MISS → MISS_STORED → HIT → HIT`.
- Rendered markup MD5 remained identical across all three HTTP responses.
- The page object's `url` differed per request.
- `/dashboard` and `/dashboard?test=1` retained their respective URLs.
- Only one `parent::dispatch()` call occurred across the three requests.

This confirms that the cached markup can be reused while the page object is reconstructed for each request.

### 6. Security Proof: E-02 Resolution

Two requests were made using different user identities:

| Request | User | Cache result |
|---|---|---|
| First | Ada | MISS |
| Second | Bob | HIT |

Observed results:

- Both responses had identical rendered markup MD5 hashes.
- Neither user's name appeared in the rendered markup `<div>`.
- Ada's deferred XHR returned:

```json
{
  "user": {
    "name": "Ada"
  }
}
```

- Bob's deferred XHR returned:

```json
{
  "user": {
    "name": "Bob"
  }
}
```

**Conclusion:** The E-02 counterexample does not apply to this implementation because the cached shell contains no user-specific information.

Cross-user cache reuse was successfully demonstrated under the tested configuration.

## Unresolved Limitations

The following limitations remain and should be addressed before considering the implementation production-ready.

### 1. Single-Dimension Cache Key

Current cache key:

```text
md5(component|version)
```

The key does not account for:

- Tenant identity
- Locale
- Authentication scope
- Other application-specific rendering variations

These dimensions must be considered before multi-tenant deployment.

Related finding: **E-05**.

### 2. No Expiration or Invalidation

Cache files currently persist until manually deleted.

A production implementation needs expiration, invalidation, and cache lifecycle management.

### 3. No Single-Flight or Locking

Concurrent cache misses can result in multiple requests populating the same cache entry.

A locking or single-flight mechanism is needed to prevent duplicate SSR work.

### 4. Head Caching Assumption

The implementation assumes:

```html
<title data-inertia="">Dashboard</title>
```

contains no user-specific information.

This has not yet been verified across different page configurations.

### 5. Flash, Validation, and Error Flows

Flash messages, validation errors, and error responses have not been explicitly tested.

They are expected to remain in the fresh page object, but this requires further verification.

### 6. Laravel-Specific Integration

The Gateway binding is specific to the Laravel adapter.

Other Inertia server adapters, including Django, Rails, and Node.js integrations, must be investigated independently.

The Laravel integration should not be treated as proof of compatibility with those backends.

### 7. PHP Bridge Is Outside the npm Package

The PHP bridge currently lives in:

```text
examples/react/app/Ppr/
```

The npm package provides:

- Core contracts
- Frontend components
- Memory cache provider

The Laravel-specific integration should be distributed separately as a Composer package.

## Source References

Verified upstream implementation files:

| File | Relevant implementation |
|---|---|
| `vendor/inertiajs/inertia-laravel/src/ServiceProvider.php:30-33` | Gateway container binding |
| `vendor/inertiajs/inertia-laravel/src/Ssr/Gateway.php` | Gateway interface |
| `vendor/inertiajs/inertia-laravel/src/Ssr/HttpGateway.php` | HTTP-based SSR gateway |
| `vendor/inertiajs/inertia-laravel/src/Ssr/Response.php` | SSR response construction |
| `vendor/inertiajs/inertia-laravel/src/Ssr/SsrState.php:44-48` | SSR dispatch lifecycle |
| `vendor/inertiajs/inertia-laravel/src/Response.php:230` | Page initialization and view response |

---

**Research status:** Verified against the tested Laravel 13, Inertia Laravel 3.x, and React 19 environment. Remaining limitations require additional testing before production use.
