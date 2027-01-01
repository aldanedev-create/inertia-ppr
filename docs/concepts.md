# Concepts

Project vocabulary. These terms are used throughout the documentation but are **not** Inertia APIs. Inertia does not have a concept called "shell" or "boundary."

## Shell

The **shell** is the HTML that renders the page's public, request-independent parts. It is what a PPR-enabled backend caches and reuses.

A safe shell contains:

- Layout and navigation.
- Headings and static markup.
- **Fallbacks** for deferred content.

A safe shell does **not** contain:

- User-specific props (name, email, permissions).
- Tenant-specific data.
- Locale-specific text (unless locale is part of the cache key).
- Flash messages or validation errors.

If a shell contains user data, it cannot safely be cached across users. Doing so could leak one user's content to another.

See [Caching](caching.md) for the E-02 counterexample.

## Boundary

A **boundary** is a component that shows a fallback while its associated deferred prop is pending, then renders the resolved content.

In `inertia-ppr`:

- React: `<PprBoundary name="statistics">`
- Vue: `<PprBoundary name="statistics">`
- Svelte: `<PprBoundary name="statistics">`

`PprBoundary` **delegates to Inertia's native `Deferred` component**.

It does not implement a second data-fetching protocol.

Its responsibilities are:

1. Show the fallback while the prop is pending.
2. Render content when the prop resolves.
3. Expose the boundary's state through `usePprBoundary(name)`.

The boundary cannot make a normal prop deferred. The backend must call `Inertia::defer()` (Laravel) or the equivalent in its Inertia adapter.

## Deferred Prop

A deferred prop is declared by the backend so its value arrives **after hydration** through a separate XHR request.

This is a native Inertia feature. `inertia-ppr` does not change the deferred-prop protocol.

### Laravel Example

```php
return Inertia::render('Dashboard', [
    'statistics' => Inertia::defer(
        fn () => getStatistics()
    ),
]);
```

The page's initial response contains deferred prop metadata:

```json
{
  "deferredProps": {
    "default": ["statistics"]
  }
}
```

The statistics value is not included as an ordinary resolved prop in the initial response.

After hydration, Inertia requests the deferred prop through its existing partial-reload mechanism.

The boundary displays its fallback until the data resolves.

## Cache Variation

Cache variation describes what distinguishes one cache entry from another.

If two requests have different cache variations, they must receive different cache entries.

### Required for Safety

**buildVersion**

The Inertia asset version, such as the MD5 hash of the Vite manifest in Laravel.

Prevents serving stale HTML for a mismatched JavaScript build.

**locale**

Different locales need different shells when their rendered content varies by locale.

### Optional but Often Needed

**tenant**

In multi-tenant applications, each tenant should receive its own cache entry when tenant-specific content affects rendering.

**authScope**

If authenticated shells are cached, include a safe derived identifier representing the relevant authentication scope.

Never use a raw session ID as a cache variation value.

### URL Is Not a Cache Variation

The shell can be shared across different query strings on the same page.

Phase 2 demonstrated that:

```text
/dashboard
/dashboard?test=1
```

can share the same shell.

The URL belongs to the page object, which is composed fresh for every request.

See [SSR Integration Findings](research/ssr-integration-findings.md).

## PPR Integration Contract

The PPR integration contract defines what a backend must implement to enable shell caching.

In TypeScript:

```ts
interface PprSsrIntegration {
  dispatch(page: unknown): Promise<PprSsrOutput | null>;
}
```

The `dispatch` method receives the fully built page object before the SSR request is dispatched.

### Backend Gateway Lifecycle

```text
Incoming request
       |
       v
Build cache key
(component + buildVersion + variation)
       |
       v
Check shell cache
       |
       +-------------------+
       |                   |
      HIT                 MISS
       |                   |
       v                   v
Compose fresh page     Run existing
object + cached shell  SSR renderer
       |                   |
       v                   v
Return response       Extract shell
(SSR skipped)              |
                           v
                      Store shell
                           |
                           v
                      Return response
```

The Laravel reference implementation is located at:

```text
examples/react/app/Ppr/PprGateway.php
```

## The Relationship

```text
SSR produces HTML
       |
       v
Shell is the cacheable part
       |
       v
Backend declares deferred props
       |
       v
Those props become dynamic boundaries
       |
       v
Boundary displays fallback
       |
       v
Deferred prop resolves per request
       |
       v
Boundary displays real content
```

The shell is reused across requests.

Everything dynamic goes through Inertia's existing deferred mechanism.

There is:

- No new protocol.
- No replacement router.
- No separate data-fetching mechanism.
- No replacement SSR renderer.

Inertia remains responsible for its native page and deferred-prop lifecycle.

