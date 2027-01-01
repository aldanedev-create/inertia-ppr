# Deployment

## Build version

The `buildVersion` is the single most important variation dimension.

In Laravel, it's the Inertia asset version — by default:

```php
md5_file(public_path('build/manifest.json'));
```

Every Vite build produces a new manifest, so `buildVersion` changes on every deploy.

Why this matters: cache entries keyed on `buildVersion` are automatically invalidated on deploy. When a new JavaScript build ships, the manifest changes, the key changes, and old cache entries aren't served.

You can't accidentally serve HTML generated for a stale JavaScript bundle.

Do not fix `buildVersion` to a constant or disable version checking. Inertia's own partial-reload 409 protection depends on it.

## Cache TTL

Set a TTL on cache entries in addition to build-version invalidation.

Typical values:

| Page type | Suggested TTL |
|---|---|
| Most dashboards | 5–60 minutes |
| Static-ish pages | Longer |
| Pages with frequently changing public data | Shorter |

TTL is a safety net for the case where the shell becomes stale before a deploy (e.g. content in a prop that's not deferred but does change publicly).

The TTL must be chosen according to how quickly the public content can become stale.

## Invalidation

There are two invalidation paths:

1. **Build-version bump (automatic on deploy)** — old cache entries become unreachable.
2. **Explicit invalidation** — when public content changes without a deploy (e.g. a CMS update).

The Laravel bridge will expose:

```php
Ppr::invalidate('Dashboard');
Ppr::invalidateAll();
```

Until that ships, invalidation is manual (delete the cache key or clear the cache namespace).

Invalidation must be idempotent and safe. If a cache entry has already expired or been invalidated, invalidation is a no-op — not an error.

## Multi-server deployments

The cache must be shared across all servers serving the same app:

- **Single server:** Local file or memory cache is fine.
- **Multiple servers:** Redis, Memcached, or a database-backed cache.
- **Multi-region:** Consider per-region cache (cold start is fast since build-version bumps invalidate anyway).

The Laravel reference bridge uses `Cache::get()`, `Cache::put()`, and `Cache::forget()`. Laravel's Cache facade handles multi-server distribution via its own drivers.

Set `CACHE_STORE=redis` in `.env` for distributed caching.

### Warning: cache stampede

If a cache entry expires under load, many concurrent requests may each invoke SSR to regenerate it.

The npm package does not implement stampede protection yet.

For high-traffic pages, consider:

- Longer TTL.
- Manual invalidation instead of TTL expiry.
- Application-level locking (future feature in the Laravel package).

## Monitoring

Metrics to track:

- Cache hit rate (`hit / (hit + miss)`).
- Miss latency (SSR time when cache misses).
- Hit latency (composition time).
- Cache size.
- Build-version distribution (are old versions still being served? They shouldn't be).

The `inertia-ppr` package does not ship a monitoring integration.

Emit metrics from your gateway implementation. The reference Laravel bridge logs to `storage/logs/ppr-cache.log` with events such as:

```json
{
  "event": "HIT"
}
```

The documented event types are `HIT`, `MISS`, and `MISS_STORED`.

## Debug mode

Set `debug: true` in config:

```tsx
<Ppr config={{ debug: true }}>
  {/* Application content */}
</Ppr>
```

At alpha, this is a placeholder — no verbose logging is implemented in the npm package yet. It's reserved for future use.

## Enabling/disabling at runtime

You can disable PPR without redeploying:

```tsx
<Ppr enabled={false}>
  {/* Application content */}
</Ppr>
```

When `enabled={false}`:

- `PprBoundary` renders children directly (no Deferred).
- The backend must provide the deferred props as normal props; otherwise, the values will be `undefined`.

Or via backend config (when the Laravel bridge ships):

```php
<?php

// config/inertia-ppr.php

return [
    'enabled' => false,
];
```

When would you do this?

- A/B testing PPR.
- Emergency bypass during an incident.
- Debugging.

## Security checklist before production

- [ ] Verify build-version variation — cache keys include `buildVersion`.
- [ ] Verify locale variation — cache keys include `locale`.
- [ ] Verify tenant variation — if multitenant, tenant is in cache keys.
- [ ] Test cross-user isolation — two users, same route, different props, no leak.
- [ ] Test cross-tenant isolation — two tenants, same route, no leak.
- [ ] Test HTML vs JSON separation — Inertia partial reload does not hit HTML cache.
- [ ] Test authorization — user loses auth after cache entry exists; a cache hit must not bypass auth middleware.
- [ ] Verify auth-scope variation — if caching authenticated pages, use a safe derived identifier in the key.
- [ ] Test deferred prop resolution — deferred props still resolve through Inertia's lifecycle on cache hit.
- [ ] Test invalidation — `invalidate()` (or equivalent) works deterministically.

A security failure is a release blocker.

## Rollback strategy

If PPR causes issues in production:

1. Disable PPR: set `enabled: false` in config.
2. Clear cache: `php artisan cache:clear` (or `Ppr::invalidateAll()` when available).
3. Revert the `PprGateway` binding in `AppServiceProvider` — falls back to the stock `HttpGateway`.
4. Verify: normal Inertia SSR resumes and no cached shell is served.

The npm package's frontend components still work with `enabled={false}` — `PprBoundary` becomes a passthrough.

## See also

- [Caching](caching.md) — cache key, variation, and security model.
- [Backend integrations](backend-integrations.md) — the gateway contract.
- [SSR integration findings](research/ssr-integration-findings.md) — Phase 2 proof details.
