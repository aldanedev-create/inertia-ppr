# Changelog

All notable changes to `inertia-ppr` are documented in this file.

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).
Versioning follows [Semantic Versioning](https://semver.org/).

## [Unreleased] — 0.1.1 in package.json

### Added
- `escapePprCacheKeyValue(value) → string` — cache key escaping helper
- `fixtures/cache-key.json` — 11 conformance cases (variant, query/hash exclusion, tenant, auth, escaping, unicode)
- `inertia-ppr/fixtures` export — JS module that reads the JSON fixtures at load time
- `inertia-ppr/fixtures/*` export — direct JSON path access
- `PprBoundary` accepts `name: string | string[]` across all three adapters
- `usePprBoundary` returns `status: 'pending' | 'resolved' | 'rescued'` (a rescued prop used to look pending)
- React `PprBoundary` children accepts `({ reloading }) => ReactNode` (parity with Vue/Svelte)
- React `PprBoundary` rescue accepts `({ reloading }) => ReactNode` (same scope as Vue/Svelte)

### Changed
- `buildPprCacheKey` — canonicalized format:
  `ppr|{variant}|{component}|bv={ver}|loc={loc}|tenant={tenant}|auth={auth}|path={urlPath}`
  - URL **query string and hash excluded** (path only) — proven in Phase 2 that `?test=1` shares the shell with `/dashboard`
  - All values escaped: `|` → `\|`, `\` → `\\` (backslash before pipe)
  - `authScope` field added
- `PprCacheEntry` — `{ key, head, markup, createdAt, ... }` (was `{ key, html, ... }`) — matches `PprCachedShell`
- `PprContext` — tracks boundary registrations **by count** (duplicate names work correctly)
- `PprBoundary` — effect depends on `names.join(',')` string (fixes React render loop with array `name`)

### Fixed
- **React render loop** — `<PprBoundary name={['a','b']}>` inside a component that calls `usePpr()` exceeded React's update depth. Now uses a registration count map + stable string dep.
- **`inertia-ppr/fixtures` not exported** — `import('inertia-ppr/fixtures')` failed with `ERR_PACKAGE_PATH_NOT_EXPORTED`. Added `./fixtures` and `./fixtures/*` to the exports map.
- **Peer ranges** — `@inertiajs/{react,vue3,svelte}` floors raised from `^3.0.0` to `^3.1.0`. Rescue support landed in Inertia 3.1.0 (PR #3076, released 2026-05-06). At 3.0.x the `rescue` prop/slot doesn't exist — the previous range was too wide.
- **Retry button state** — React and Vue default `PprRetry` ignored `reloading` (Svelte already passed it). React rescue now defaults to a scoped function; Vue rescue is a scoped slot.

### Removed
- `shellState` from `PprApi` — no backend sets `page.props.ppr` yet. Removed from React/Vue/Svelte `usePpr` and all type exports. Can return when a backend implementation actually populates it.

### Deprecated (documentation only)
- `PprCacheConfig`, `PprEligibilityConfig`, `PprVariationConfig`, `PprBoundaryConfig.timeoutMs`, `PprConfig.enabled`, `PprConfig.debug` now marked `@reserved` in their JSDoc — they describe what a backend *should* do, not what the npm frontend applies. Only `PprBoundaryConfig.fallback` is applied in the frontend.

## [0.1.0] — 2027-01-01

### Fixed (security)
- **XSS in `composeShell`** — `JSON.stringify` does not escape `<`, `>`, or `&`. A prop value containing `</script>` could close the script tag early and let the rest become live HTML. Now escapes `<` → `\u003c`, `>` → `\u003e`, `&` → `\u0026` before embedding in `<script type="application/json">`. `JSON.parse` decodes on the client, preserving prop values.
  - Confirmed in 0.1.0-alpha.1 and 0.1.0-alpha.2
  - Both alpha versions are **deprecated** on npm
- Added hostile-string fixture case to `fixtures/compose-shell.json`
- Added raw-body assertions in `tests/unit/ssr/algorithm.test.ts` — exactly one `</script>` per body, no literal `</script><img` breakout, escaped form present, JSON round-trips the dangerous value

## [0.1.0-alpha.2] — 2027-01-01 · DEPRECATED

Deprecated: XSS in `composeShell`. Upgrade to 0.1.0.

### Added
- 14-export parity across React, Vue, Svelte subpaths
- `PprRetry`, `pprReload`, `usePprConfig`, `createPprConfig`, `DEFAULT_SKELETON`, `DEFAULT_RESCUE`
- Svelte 5 adapter (14 exports, `.svelte` + `.svelte.ts` via `svelte-package`)
- Vue 3 adapter (14 exports, `.ts` render functions)
- `docs/` — 11 user-facing docs + research + ADR
- `docs/research/ssr-integration-findings.md` — Phase 2 proof
- `docs/decisions/ADR-001-shell-cache-integration.md` — Accepted

## [0.1.0-alpha.1] — 2026-12-31 · DEPRECATED

Deprecated: superseded by 0.1.0.

### Added
- Initial alpha: React 19 adapter (`Ppr`, `PprBoundary`, `PprShell`, `PprSkeleton`)
- Framework-neutral core: error hierarchy, eligibility, variation, config types, cache provider contracts, `buildPprCacheKey`
- `MemoryCacheProvider` — dev/test only
- `extractShell`, `composeShell` algorithms
- `fixtures/extract-shell.json`, `fixtures/compose-shell.json`
- `docs/research/npm-api-design.md`

[Unreleased]: https://github.com/aldanedev-create/inertia-ppr/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/aldanedev-create/inertia-ppr/compare/v0.1.0-alpha.2...v0.1.0
[0.1.0-alpha.2]: https://github.com/aldanedev-create/inertia-ppr/compare/v0.1.0-alpha.1...v0.1.0-alpha.2
[0.1.0-alpha.1]: https://github.com/aldanedev-create/inertia-ppr/releases/tag/v0.1.0-alpha.1
