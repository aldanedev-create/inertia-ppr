# Security Policy

## Supported versions

Only the latest published version of `inertia-ppr` is supported with security fixes.

| Version | Supported |
|---------|-----------|
| 0.1.x   | Yes (latest patch) |
| < 0.1.0 | No |

## Reporting a vulnerability

**Please do not open a public GitHub issue for security reports.**

Report privately via either:

- **GitHub Security Advisories** — https://github.com/aldanedev-create/inertia-ppr/security/advisories/new
- **Email** — aldanehutchinson5@gmail.com

Include:

- A description of the vulnerability
- Steps to reproduce
- Affected version(s)
- Your assessment of impact

## What to expect

- **Acknowledgement:** within 3 business days
- **Assessment:** within 7 days
- **Fix target:** 30 days for high-severity issues
- **Disclosure:** coordinated with you. We credit reporters by name unless you prefer otherwise.

## Scope

In scope for `inertia-ppr`:

- **Cache-leak vulnerabilities** — any way a request for user A can return cached markup or a page object containing data meant for user B. This is the primary threat model. See `docs/caching.md` for the security model.
- **XSS** — script injection into SSR output (e.g., a hostile prop value breaking out of the `<script type="application/json">` tag — see CHANGELOG 0.1.0)
- **Cache-key collisions** — two different request contexts producing the same cache key
- **Cache poisoning** — ways an attacker can insert arbitrary markup into the shell cache
- **SSR bypass** — cache-hit paths that skip authorization, middleware, or Inertia's exclusions

## Out of scope

- Vulnerabilities in `@inertiajs/*` adapters or Inertia core — report those to the Inertia team
- Vulnerabilities in a specific backend package (Laravel, Django, Rails, Phoenix bridges) — report those to that package's maintainers
- Issues in the example applications in `examples/` — they are proofs of concept, not production code
- Denial of service via cache flooding — a backend configuration concern, not the npm package

## The security model at a glance

The npm package itself does **not** perform shell caching. The security boundary for cache isolation lives in the **backend bridge** (Laravel package, etc.). The npm package's contribution is:

- **`composeShell` escaping** — escapes `<`, `>`, `&` in the page object to prevent script-tag breakout (added 0.1.0)
- **`buildPprCacheKey`** — canonical cache key format with escaping (added 0.1.1)
- **`hasCompleteVariation`** — requires `buildVersion` + `locale` in every key (from the start)

Backend bridges must enforce the full security contract documented at `docs/caching.md`:

- Bypass by default
- Never cache personalized HTML
- Separate HTML/JSON variants
- Fail-safe on error
- Never cache headers or cookies
