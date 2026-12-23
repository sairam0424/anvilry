---
kind: schema-readme
---

# docs/ — durable knowledge

One file per **doc**: something you learned, analyzed, or decided that you want to be findable
later. If a signal is raw evidence, a doc is the worked-through version: an analysis, a writeup,
a decision and its rationale, a how-it-works note.

This README is the schema. See `ARCHITECTURE.md` for the model.

## Frontmatter

```yaml
---
kind: doc
domain: []                  # which loop(s) this belongs to
status: draft | adopted | superseded   # optional; use when a doc can be acted on or replaced
links: []                   # related artifacts, [[slug]] or paths
---
```

Optionally add a `type:` field (e.g. `analysis`, `decision`, `learning`) if you find yourself
wanting to filter docs by shape — but don't force it. Most docs are just knowledge.

## Body

Main text = *what's true now*. Append an optional `## Timeline` for *what happened*
(revisions, supersessions, when a decision was revisited). Link liberally with `[[slug]]`.

## Naming

`<short-kebab-slug>.md` or `<TOPIC>-<YYYY-MM>.md` — whatever reads well and sorts sensibly.

## Existing Docs

| File | Description |
|------|-------------|
| `configuration.md` | Environment variables, feature flags, and provider configuration |
| `index/` | Per-file/per-route codebase index. Describes Anvilry v3.20.0 (`package.json` 3.20.0), i.e. `main` @ `a929932` (v3.6.0) plus thirty post-`a929932` behaviour changes (five in v3.7.0, two in v3.8.0, two in v3.9.0, two in v3.10.0, one in v3.11.0, one in v3.12.0, one in v3.13.0, two in v3.14.0, three in v3.15.0, three in v3.16.0, three in v3.16.1, two in v3.17.0: the agent-readable surface (Markdown content negotiation, one JSON error shape, `/openapi.json`, the `/developers`, `/contact` and `/privacy` pages) and a dependency security release), and the twenty-eighth, in v3.18.0, publishes the public API contract (`/api/v1`, `RateLimit` headers, an API catalog, Markdown twins for ten pages) plus a second pass (`POST /api/v1/batch`, typed MCP parameters, JSON-LD lists, the `anvilry` CLI in `cli/`); the v3.18.1 patch (the zod 4 security fix and the Search Console ownership tag) adds no numbered change; the twenty-ninth and thirtieth, in v3.19.0, are the MCP route's JSON-RPC error for an unknown tool and the Appearance dialog (Dark/Light and three accent palettes); CI re-checks its `path:line` citations (`scripts/check-index-citations.mjs`). v3.20.0 (2026-12-24) adds no numbered change and no setting: it rewrites the public pages around contributions, adds the BolDiary and Kaan project pages and updates three dependencies for security advisories. Start at `index/README.md` |
| `superpowers/plans/` | 17 dated implementation plans (one per shipped change) |
| `superpowers/specs/` | 6 dated design specs |
| `next-upgrade-plan-2026-09.md` | Draft (`status: draft`) upgrade plan synthesized from 10 research streams run 2026-09-18: model chain, prompt caching, Next/React/R3F currency, rate-limit resilience, bundle budget, CI tooling. Some items are already marked shipped |
