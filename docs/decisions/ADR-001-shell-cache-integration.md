# ADR-001: Shell-cache integration strategy

## Status
Accepted — proven in real Laravel 13 + Inertia Laravel 3.x + React 19 app

Evidence: [SSR Integration Findings](../research/ssr-integration-findings.md)

## Context

Inertia PPR wants to reuse an eligible HTML shell across requests while each
request still receives a fresh Inertia page object and fresh response
metadata. Two candidate designs were considered:

1. **Full HTML response caching (route-keyed)** — cache the entire SSR HTML
   document under a route URL key.
2. **Public shell + fresh page object composition** — cache only a
   request-independent public shell, compose it with a fresh page object
   and fresh response metadata per request.

Experiment E-02 produced a deterministic security counterexample showing
design (1) is unsafe: an SSR HTML response contains both the serialized
page object and rendered markup, and both can carry user-, tenant-, or
locale-specific data. Replaying that document from a route key serves
Alice's content to Bob.

Experiment E-03 modeled design (2) and demonstrated it *can* avoid
cross-user mixing when the shell is request-independent and the page
object is constructed fresh per request.

Design (2) is the candidate. It depends on a hook the actual Inertia
adapter must expose: a way to recognize a safe cache hit *before* the
SSR renderer is invoked and to compose the cached shell with the
current request's page object.

## Options

| Option | Status | Notes |
|---|---|---|
| A. Full HTML cache by route | **Rejected** | E-02 proves cross-user leak |
| B. Public shell + fresh page object | **Candidate** | E-03 model passes; insertion point unproven |
| C. Cache after SSR completes | **Insufficient** | Saves no SSR CPU/latency |
| D. No cache | **Fallback** | Honest alpha; still useful as `Deferred` wrapper |

## Decision

Pursue option B, gated on Phase 2: instrument the actual Laravel adapter
SSR lifecycle, prove a cache-hit-before-SSR insertion point exists, and
prove that fresh page-object composition works without brittle HTML
rewriting.

**If Phase 2 fails**, design B is rejected. Options C and D remain. The
package stays as an honest alpha wrapper around Inertia's native
`Deferred` component. It must **not** claim Partial Prerendering.

## Consequences

- The package cannot yet claim shell caching or PPR.
- `Ppr` and `PprBoundary` stay thin at alpha — no caching, no metadata
  beyond `enabled`.
- Any future backend integration must expose the composition hook — a
  thin bridge may be required for adapters that lack it.
- Cache provider implementations stay deferred until the insertion point
  is proven (report §10.2).
- CLI and runtime cache/config APIs stay deferred.

## Evidence

- Report §8.1 — why full-response caching is unsafe
- Report §8.2 — why post-SSR caching is insufficient
- Report §8.3 — candidate design (public shell + fresh page object)
- Report §8.4 — insertion-point question
- Report §10.2 — APIs frozen until server integration proven
- Experiment E-02 — full HTML cache leak counterexample
- Experiment E-03 — public shell + fresh page object composition model
- Experiment E-04 — HTML/XHR variant separation
- Experiment E-05 — build-version and locale variation

## Contract types introduced

- `src/backend/contract.ts` — `PprBackendIntegration`, `PprPageIdentity`, `PprDeferredProps`
- `src/backend/capabilities.ts` — `PprBackendCapabilities`
- `src/ssr/contract.ts` — `PprSsrIntegration`, `PprCachedShell`, `PprSsrOutput`
- `src/core/variation.ts` — added optional `authScope` slot

These are interfaces only — no runtime helpers, no no-op functions.
