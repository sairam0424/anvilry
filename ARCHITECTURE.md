---
kind: architecture
title: Knowledge-base architecture
type: decision
status: adopted
---

> **Version:** v1.0.0 — knowledge base bootstrapped 2026-06-24. Active domains: content, seo, performance.
> **Scope:** the domain table, layout map and invariants below describe Anvilry v3.20.0 (`package.json` 3.20.0), i.e. `main` @ `a929932` (`package.json` 3.6.0) plus five later behavioural fixes: notes hidden at the data layer while `NEXT_PUBLIC_NOTES_ENABLED` is off; per-class rate-limit buckets (`chat` / `voice` / `beacon`) with a `CRON_SECRET` bypass for the eval cron; one shared `isAdminAuthorized` (proxy, `requireAdmin`, telemetry page) and one shared `src/lib/cron-auth.ts`; command-palette talk mode gated by `isVoiceViewActive`; `MIN_ROUTES` 17 in the bundle gate, verified-dead components removed (all v3.7.0); v3.8.0 adds two more: an IAM-denied model falls through to the next rung instead of ending the chain, and `LLM_USE_SONNET_5_5` opts in to Sonnet 5.5 as the primary rung; v3.9.0 removes two things a visitor could see: the model and provider line under chat answers, and the Konami-code easter egg; v3.10.0 changes how the chat model behaves and what a visitor reads: Sonnet 4.6 backs up a Sonnet 5.x primary and Opus is opt-in, Sonnet 5.x streams a reasoning summary, `cost_usd` comes from a verified per-model price table, and a neutral AI cue says the answers are AI-generated; v3.11.0 lets `LLM_THINKING_EFFORT` take all five effort levels, so Sonnet 5.5 can be made to reason on every question; v3.12.0 lets the FAQ cache replay the stored reasoning summary on an exact-tier hit, so a repeated question shows its reasoning too; v3.13.0 tags its entries with the deployment id, so they outlive a cold start; v3.14.0 adds the home Stack section and glyph skill chips on `/about`; v3.15.0 adds the opt-in mascot hero mode and About portrait and the rotating 404 mascot; v3.16.0 adds nine project cards (20 projects in four groups), a private-repository marker, and four body-only content collections that keep compiled MDX out of the client bundle; v3.16.1 removes two project cards and three feed-allowlist entries (18 projects), holds a new production deployment off the production domain until a post-deploy smoke check passes, and lowers the bundle gate's ceiling to 988,000 B. v3.17.0 makes the site readable by agents, with Markdown content negotiation in `src/proxy.ts`, one JSON shape for API errors, `/openapi.json` and the `/developers`, `/contact` and `/privacy` pages, and is a dependency security release (Next 16.4.3, MCP SDK 1.32.0, pnpm overrides, a search-index script that also handles Vercel's adapter output layout). v3.18.0 publishes the public API contract, with version 1 and a JSON API under `/api/v1`, `RateLimit` headers and a per-IP budget enforced in `src/proxy.ts`, a deprecation mechanism, an RFC 9727 API catalog, Markdown twins for ten pages and typed OpenAPI errors. A second pass in the same release adds `POST /api/v1/batch` (a batch of `/api/v1` GET operations, counted as one request of the budget), typed optional parameters and read-only annotations on the MCP tools, JSON-LD for the homepage lists and the developer pages, and the `anvilry` command-line client in `cli/`, which is on npm. v3.18.1 is a patch on v3.18.0: it moves `zod` from 3.25.76 to 4.6.7 for a security advisory (GHSA-mrhx-c7xc-m3w5) and adds the Search Console ownership tag (`metadata.verification.google` in `src/app/layout.tsx`). v3.19.0 makes the MCP route answer a `tools/call` that names an unknown tool with a JSON-RPC `-32602` error instead of an `isError` result, adds an Appearance dialog (Dark/Light and three accent palettes, saved only in the visitor's browser, opened from one header button that replaces the sun; the duplicate Résumé icon is gone too), and moves `next` from 16.4.3 to 16.4.5 and React from 19.3.0 to 19.3.1. v3.20.0 (2026-12-24) adds no numbered change and no setting: it rewrites the public pages around contributions, adds the BolDiary and Kaan project pages and updates three dependencies for security advisories. The `v1.0.0` above versions the knowledge-base model, not the app.

# Knowledge-base architecture

How this repo is organized as the operating substrate for a long-lived, autonomous agent (and its humans). Everything is plain
**markdown + frontmatter in git** — diffable, reviewable, agent-writable. This doc is the durable record of the model so the shape
stays intentional as it grows.

**Product:** Anvilry — personal portfolio + AI-powered developer showcase (Next.js 16). The `View` union has six members (`classic`, `gamified`, `chat`, `developer`, `voice`, `resume`); the switcher shows four pills server-side and five on desktop after hydration. See `CLAUDE.md` → "The View System".

---

## The model (v1 — deliberately minimal)

Two ideas only:

1. **Artifacts** are global, foldered by **kind**; `domain:` is a **field (a list)**, not a folder.
   Each artifact has exactly one home (by *what it is*). Cross-cutting is handled by tags + links
   — never by duplicating or by nesting inside a domain.
2. **Domains** are "loops" — a thread of work with a charter, cadence, and metrics. A domain
   folder holds only its **README (charter)** + **machinery** (metrics, collectors). It **links**
   artifacts; it never contains them.

### Kinds (start with just these two)

| kind | what it is | folder | key frontmatter |
|---|---|---|---|
| `signal` | evidence: feedback / idea / observation (deduped, frequency-counted) | `signals/` | `category, frequency, sources[], domain[], status` |
| `doc` | durable knowledge: an analysis, a decision, a thing you learned | `docs/` | `domain[], status?, links` |

Each folder's `README` is its schema — read it before adding artifacts of that kind.
A loop's to-dos live inline as a backlog in its domain `README`. Promote them to a `task`
kind only once you've earned it.

### Earning a new kind

Default to an existing kind. Add a new one **only** when it has all three of: its own status
machine **AND** queryable frontmatter fields **AND** a distinct body shape. Otherwise it's a
`doc` or a `signal` with a tag, or a backlog line in a domain README.

---

## Domains (active loops)

| Domain | Goal | Cadence | Collector |
|--------|------|---------|-----------|
| `content` | Keep the portfolio content fresh, consistent, and discoverable | weekly | MDX files + Velite output; `/api/cron/content-audit` (18-month staleness flags) |
| `seo` | Maximize organic reach via structured data, sitemap, and canonical URLs (`llms.txt` stays as a coding-agent surface, not a search lever) | weekly | `/api/cron/seo-audit` (route 200-checks + missing summaries); Vercel Analytics and Search Console are read by hand |
| `performance` | Keep Core Web Vitals green; catch bundle regressions before they ship | on PR | `pnpm build` per-route first-load stats, gated by `scripts/bundle-budget.mjs` in the CI `e2e` job; local `pnpm analyze` for module attribution; Vercel Speed Insights dashboard for web-vitals |

---

## Repo layout (agent-readable map)

```
sairam-dev/
├── src/
│   ├── app/                        Next.js App Router — pages, API routes, layouts
│   │   ├── api/chat/route.ts       LLM streaming endpoint (Bedrock / Anthropic) + Redis FAQ answer cache
│   │   ├── api/{tts*,transcribe,mcp,cron,admin}/  Voice I/O (Polly, Google TTS, AWS Transcribe) · MCP server (10 read-only tools) · 5 crons · FAQ-cache purge
│   │   ├── api/v1/ · .well-known/api-catalog/  The versioned JSON API (14 GET routes, 7 prerendered and 7 dynamic, plus the batch POST) · the RFC 9727 API catalog
│   │   ├── api/md/ · api/[...path]/  Markdown twins of the content pages, the ten twin pages (api/md/pages/[page]), the homepage and the Markdown 404 (reached by the proxy and the .md rewrites) · JSON 404 catch-all for any /api path no route owns
│   │   ├── developers/ · contact/ · privacy/ · openapi.json/  Pages for people and agents (each has a Markdown twin; developers/sections/* are the components /developers and its twin share) · the OpenAPI 3.1 description of the public API
│   │   └── [articles|work|projects|notes]/  Content pages (static params from Velite; /projects* cache a live GitHub feed; notes ship dark in a default build; production serves them, see docs/configuration.md)
│   ├── components/
│   │   ├── chat/                   Chat view (use-chat, chat-messages, file-picker-button) + Anvil voice stack (talk-mode, use-voice-session, STT/TTS hooks, wake word, voice-orb*, voice-surface-mutex)
│   │   ├── hero-graph/, hero-avatar/  Classic-hero WebGL backdrops, not the Play view (graph: index/scene/scene-physics; avatar when NEXT_PUBLIC_HERO_MODE=avatar; mascot/ + home/hero-mascot.tsx = the drawn page-mascot head when NEXT_PUBLIC_HERO_MODE=mascot, no WebGL, also the opt-in /about portrait and the rotating 404 character)
│   │   ├── json-ld.tsx, json-ld-lists.tsx, json-ld-api.tsx  schema.org JSON-LD: the site-wide Person / Organization / WebSite / FAQ blocks, the homepage ItemLists (work, projects, articles), the WebAPI and TechArticle entities of /developers and the WebAPI of /mcp; every block is serialised through safeJsonLd
│   │   ├── game/                   Play (gamified) view: build-graph.tsx + build-graph-scene.tsx (R3F), graph-index.tsx (DOM), dossier-card.tsx
│   │   │   └── terminal/           Developer terminal view (32 commands: 28 visible + 4 hidden, combobox)
│   ├── lib/
│   │   ├── llm.ts, chat-cache.ts   LLM provider abstraction + extended thinking stream · Redis FAQ answer cache
│   │   ├── corpus.ts, game-model.ts, decisions.ts, content.ts  Grounding corpus · 3D graph derivation · decisions ledger (/decisions, MCP list_decisions) · Velite typed access
│   │   ├── rate-limit.ts, admin-auth.ts, cron-auth.ts  Per-class Upstash limiter (chat|voice|beacon) · shared admin and cron auth checks
│   │   ├── api-policy.ts, public-api-limit.ts, public-api-paths.ts, api-catalog.ts, content-api.ts, batch.ts  The public API contract (version, 300 requests per 60 s, deprecation headers, the batch limits) · its in-memory per-IP limiter · which paths are public API and which methods each takes (imports only api-policy's constants) · the API catalog · helpers shared by the /api/v1 routes · the batch endpoint's validation and in-process run
│   │   ├── accept-negotiation.ts, markdown-routing.ts, content-kinds.ts, markdown-response.ts, markdown-content.ts, home-markdown.ts  Markdown content negotiation: Accept rules · per-path decision (PAGE_TWINS / HTML_ONLY_PAGES) · the content-kind list, import-free so the proxy bundle stays small · shared response shape · .md twins · the homepage twin
│   │   ├── page-twins.ts, page-markdown*.ts, element-markdown.ts  The ten pages with a Markdown twin (import-free list) · the builders behind api/md/pages/[page]: list pages from their data, prose pages by converting the page's own React elements
│   │   ├── api-error.ts, openapi*.ts, privacy-facts.ts, site-url.ts  One JSON error shape and its eight-code catalogue · the OpenAPI document (assembly in openapi.ts; operations, schemas and shared header/error parts in openapi-v1.ts, openapi-legacy.ts, openapi-schemas.ts, openapi-v1-schemas.ts, openapi-parts.ts) · the numbers /privacy prints · the canonical origin
│   │   ├── developer-tools.ts, home-articles.ts, article-href.ts, strip-tracking-params.ts  The one CLI descriptor (CLI.published switches the site's wording) · the homepage's article selection · the article link rule shared by the cards, the lists and the homepage twin · tracking-parameter removal for JSON-LD entity URLs
│   │   └── use-reduced-motion.ts   SSR-safe prefers-reduced-motion hook
│   └── proxy.ts                    Next 16 Proxy (Node runtime): first-filter Basic-auth gate for /admin/*, the public API contract (version, RateLimit and deprecation headers; JSON 400 / 405 / 429) for the paths isPublicApiPath accepts, taking each path's methods from allowedMethods, and Markdown content negotiation
├── content/                        MDX source (work, projects, notes, articles)
├── e2e/                            Playwright (chromium + mobile-safari): views.spec.ts — 4 views, ⌘K switching, 3 SEO status-200 checks, API smoke, the agent-readable surface (Markdown negotiation, JSON API 404, /openapi.json, the three new pages); resume.spec.ts — /resume
├── cli/                            The `anvilry` command-line client (zero dependencies, npm name anvilry, on npm since 2026-11-01); the site's wording about it follows CLI.published in src/lib/developer-tools.ts
├── tests/cli/                      Vitest tests of cli/ (15 files, 279 tests, run by the same vitest run as src/)
├── .claude/                        skills/ (/dev-local /pr /e2e-setup /new-loop /setup-codebase-harness) + workflows/ship-change.js (sibling worktree → implement → simplify → review → verify → PR; the worktree is kept, default base develop)
├── scripts/                        bundle-budget.mjs · check-index-citations.mjs · seal-claims.ts (verifies data/integrity-chain.json) · replay-trace.mjs · post-deploy-smoke.mjs (production-gate smoke checks) · deploy-gate-alert.mjs (after a smoke step that did not succeed, opens one issue per held commit; deduplicated by title, best effort) · ci-install-playwright.sh (bounded, retried browser install for the E2E job)
├── .github/workflows/              ci.yml (lint · tsc · test · index-citation + claims-seal checks; e2e job = build + bundle budget + Playwright), codeql, dependency-review, deploy-smoke (production gate on Vercel's deployment.ready dispatch; opens an issue after a smoke step that did not succeed), gitleaks, scorecard
├── signals/                        Evidence: feedback, ideas, observations
├── docs/                           Durable knowledge: decisions, analyses, learnings; index/ is the citation-gated codebase index
└── domains/                        Loop charters (content, seo, performance)
```

---

## Key invariants

- **Never fabricate metrics.** The `register` field on Work MDX items is the canonical attribution source.
- **Bijection guard.** `game-model.test.ts` asserts every graph node maps to real content — it blocks deploys if orphaned.
- **`.velite/` is gitignored.** Always run `pnpm content` before type-checking or testing.
- **Secrets via env.** No hardcoded keys. Use `vercel env pull .env.local` for local dev.
- **Feature flags.** `NEXT_PUBLIC_*` env vars gate experimental features (GRAPH_PHYSICS, MULTIMODAL_ATTACHMENTS, PDF_ATTACHMENTS): build-time and opt-in — on only when set to `"true"`. `EXTENDED_THINKING` is the exception: default ON, off only when set to `"false"`, and it has two independent switches — unprefixed `EXTENDED_THINKING` (server; read per request in `api/chat/route.ts`) and `NEXT_PUBLIC_EXTENDED_THINKING` (client; build-time; hides the reasoning panel in `chat-messages.tsx`).
- **Ships dark.** `NEXT_PUBLIC_NOTES_ENABLED` (default off; production serves notes, see `docs/configuration.md`) is enforced at the data layer, in `lib/content.ts` (route guards, nav and sitemap still re-check it): `allNotes` is empty while dark, so the feed, `llms.txt`, MCP, the chat corpus and both `.md` handler sets cannot publish notes the `/notes` pages 404. Only the `/notes/[slug]` route files read `publishedNotes` (`generateStaticParams` must return at least one entry under `cacheComponents`).
- **Cost guards fail open, auth fails closed.** The free public API has (since v3.18.0) its own in-memory per-IP budget in `src/proxy.ts` (`lib/public-api-limit.ts`, per server instance, never in Redis), separate from the paid-route buckets below. `checkRateLimit(req, cls)` (`lib/rate-limit.ts`) needs a class — `chat` (`/api/chat`), `voice` (`/api/tts`, `/api/tts-google`, `/api/transcribe`) or `beacon` (`/api/error`) — each its own 8 req / 60 s per-IP bucket; it allows everything when Upstash is absent or erroring, and a valid `CRON_SECRET` bearer bypasses it. Admin and cron checks deny when their secret is unset, and each has one implementation: `isAdminAuthorized` (proxy for `/admin/*`, `requireAdmin` for `/api/admin/*`, the telemetry page) and `hasValidCronSecret` / `unauthorizedUnlessCron` (`lib/cron-auth.ts`).
- **Agent-readable surfaces have one source each** (v3.17.0, extended in v3.18.0 by the public API change: the page twins, `api-policy.ts`, the API catalog and the `/api/v1` routes). Whether a request gets HTML or Markdown is decided in `lib/accept-negotiation.ts` and `lib/markdown-routing.ts` only; a new HTML page must be added to `PAGE_TWINS` (and get a twin) or to `HTML_ONLY_PAGES`, and a test compares the lists with the real `src/app` tree. API errors are built by `lib/api-error.ts`, whose code catalogue `/developers` and `/openapi.json` render from (a test fails on a catalogue code nothing emits). The numbers and prose of the public API contract (version, budget, notice period) live in `lib/api-policy.ts` (`lib/privacy-facts.ts` keeps a copy of the budget, which a test pins to it); the OpenAPI description, `/developers`, `llms.txt` and the response headers read them from there, and `/privacy` prints the pinned copy in `privacy-facts.ts`. A prerendered route (`llms.txt`, `llms-full.txt`, `feed.xml`, `api/resume.json`, `api/md/home`, `openapi.json`, the API catalog and the seven static `/api/v1` routes) exports `GET` only, because Next treats a route module that exports POST, PUT, PATCH or DELETE as dynamic; the public routes that are not prerendered carry JSON 405 stubs and an accurate `OPTIONS`, and for the public paths `src/proxy.ts` answers an unsupported method and OPTIONS itself, from one table of methods per path (`allowedMethods` in `lib/public-api-paths.ts`: POST for `/api/v1/batch`, GET, HEAD and OPTIONS for the rest). The batch runs only a closed registry of `/api/v1` GET handlers (`BATCH_ROUTES` in `lib/batch.ts`, which a test pins to the OpenAPI document). What the site says about the CLI comes from one flag, `CLI.published` in `lib/developer-tools.ts`. The origin in machine-readable output is `SITE_URL` (`lib/site-url.ts`), not the request host.
- **Gates.** Vitest runs inside `pnpm build` (`velite --clean && vitest run && next build && node scripts/build-search-index.mjs`, a script because Vercel's adapter layout puts the prerendered HTML outside `.next/server/app`), so a failing test blocks the deploy; that run happens on Vercel's loaded container, so `vitest.config.ts` allows 30 s per test and 60 s per hook, and tests must not depend on wall-clock timing. The bundle budget (`e2e` job), the `docs/index` citation check and the claims-chain seal (`ci` job) are CI steps: they fail PRs, never deploys.
