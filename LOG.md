# Anvilry — Activity Log

Append-only journal of finished work, so anyone (human or agent) can catch up fast.
Newest first. Append an entry above older entries whenever a bulk of work wraps (ideally right
before the commit that ships it). Keep entries SHORT: header line + What + Refs, nothing else.

**Entry grammar** (strict, one header line per entry):
```
## YYYY-MM-DD · Short title · #tag1 #tag2
What: 1-2 lines, outcome first.
Refs: [doc](path) (new|updated), repo PR/commit links.
```

**Tags** (reuse before inventing):
#feature #fix #content #seo #performance #a11y #harness #loop #research #release #docs

**Retrieval recipes** (macOS; entry headers always start `## 20`):
```bash
# index of all entries (one line each)
grep '^## 20' LOG.md
# last 5 entries, full
tail -r LOG.md | awk '{print} /^## 20/{c++; if(c==5) exit}' | tail -r
# all entries about a topic
awk '/^## 20/{p=/#seo/} p' LOG.md
# entries from a month
awk '/^## 20/{p=/^## 2026-06/} p' LOG.md
```

---

## 2026-12-24 · v3.20.0: public pages rewritten around contributions, plus BolDiary and Kaan · #release #docs
What: v3.20.0, a minor on v3.19.0, ships the public profile rewrite, the two hackathon project pages, the one-page résumé download and three dependency updates for security advisories (#394). `package.json` becomes 3.20.0 and the CHANGELOG `[Unreleased]` section becomes `[3.20.0] — 2026-12-24`; the release commits change only the version string and the docs.
Refs: [CHANGELOG](CHANGELOG.md) `[3.20.0]` (new), [CLAUDE.md](CLAUDE.md), [docs/index](docs/index/README.md) (updated); PR #394.

---

## 2026-12-24 · BolDiary and Kaan added as projects · #content
What: two hackathon builds get full pages (decisions, measured figures, limits), graph nodes and names beside their placings; 20 projects. BolDiary is the ninth featured card.
Refs: [CHANGELOG](CHANGELOG.md) (updated), `content/projects/{boldiary,kaan}.mdx` (new), branch fix/public-profile-claims.

## 2026-12-23 · Public profile rewrite and one-page résumé · #content #fix
What: /work, profile, chat prompt and schema rewritten around contributions; claim ledger restarted; new résumé PDF with a redirect from the old address.
Refs: [CHANGELOG](CHANGELOG.md) (updated), branch fix/public-profile-claims.

## 2026-12-02 · v3.19.0: the Appearance dialog, the MCP unknown-tool error and Next.js 16.4.5 · #release #docs
What: v3.19.0, a minor on v3.18.1, is four merged changes that had been waiting on `develop`: the Appearance dialog and the one-button desktop header (#387), an unknown MCP tool answering a JSON-RPC `-32602` error (#377), Next.js 16.4.5 with React 19.3.1 (#376) and a test-comment precision fix (#375). `package.json` becomes 3.19.0 and the CHANGELOG `[Unreleased]` section becomes `[3.19.0] — 2026-12-02`; the release commits change only the version string and the docs.
Refs: [CHANGELOG](CHANGELOG.md) `[3.19.0]` (new), [CLAUDE.md](CLAUDE.md), [ARCHITECTURE.md](ARCHITECTURE.md), [DEPLOY.md](DEPLOY.md), [README.md](README.md), [docs/index](docs/index/README.md) (updated); PRs #375, #376, #377, #387.

---

## 2026-12-02 · Appearance dialog: accent palettes and light/dark, saved in the browser · #feature #a11y #docs
What: a lazy Appearance dialog (desktop header button, command palette, mobile menu, footer) offers Dark/Light and three accent palettes (Cyan default, Azure, Orchid), applied before first paint and saved as one local key only for a non-default choice; a test parses `globals.css` (nesting and the `::selection` rules included) and holds every accent at 4.5:1 on all surfaces in both modes. First-load of `/` grows 3,179 B (969,134 B to 972,313 B, 15,687 B under the ceiling). `/privacy` names the new setting. Independent read-only review and my own checks found these defects, all fixed: the selection-contrast test assumed its colours instead of reading the CSS (the one HIGH), a tooltip on the autofocused close button swallowed the first Escape (removed; `voice-settings-dialog.tsx` has the same pattern, left alone), Reset wrote a theme key nobody chose, focus indicators vanished in forced-colours mode, and a failed chunk load would have reached the global error screen. The header button, added later the same day, overflowed the nav padding by 11 px and squeezed the voice orb's 44 px button to 28 px, which no test caught until I measured the page in a browser; two gaps were tightened and an e2e test now guards it (it failed before the fix). Production's header turned out to be over-full already (Writing link: 51.6 px past the padding, orb 28 px), so the owner chose one Appearance button: the sun and the duplicate Résumé icon left the desktop header and the page links went to gap-4; on the built page with the Writing link added it measures 0 px overflow, a 44 px orb and 10.4 px spare at 1024 px (and 0 / 44 px at 1100, 1280, 1440). The suite is 199 files and 2990 tests (2988 pass, 2 skipped).
Refs: [CHANGELOG](CHANGELOG.md) (updated), `src/lib/appearance*.ts`, `src/components/appearance-*.tsx`, `src/lib/appearance-palettes.test.ts`, `e2e/appearance.spec.ts`; PR #387.

## 2026-11-04 · MCP: an unknown tool is now a JSON-RPC error · #fix #docs
What: a `tools/call` that names a tool the server does not have now answers `-32602` with `Unknown tool: <name>` (HTTP 200, the request's `id` echoed, the name cut at 64 characters and kept well-formed) instead of a result with `isError: true`, as the protocol specifies; inside a batch the library's per-member answer is unchanged, a notification still gets its empty 202, and arguments that a tool that exists rejects stay an `isError` result. Eight tests were added to `route-protocol.test.ts` and two changed with the behaviour they pinned; the OpenAPI description of the MCP endpoint says so. The suite is 2745 tests in 186 files (2743 pass, 2 skipped).
Refs: [CHANGELOG](CHANGELOG.md) `[Unreleased]` (new), [CLAUDE.md](CLAUDE.md), [docs/index](docs/index/README.md) (updated); `src/app/api/mcp/[transport]/route.ts`, `src/app/api/mcp/[transport]/route-protocol.test.ts`, `src/lib/openapi-legacy.ts`.

---

## 2026-11-02 · v3.18.1: the zod 4 security fix and the Search Console tag · #fix #release #docs
What: v3.18.1, a patch on v3.18.0, moves `zod` from 3.25.76 to 4.6.7 for GHSA-mrhx-c7xc-m3w5 (a 4 MB POST to the MCP route no longer makes the server build a validation answer of about 113 MB, measured on a development machine; MCP validation errors now use zod 4's wording and `tools/list` no longer says `additionalProperties: false`) and adds the Search Console ownership tag (`metadata.verification.google` in `src/app/layout.tsx`, pinned by `src/app/layout-metadata.test.ts`); the `anvilry` CLI 0.1.1, a README-only patch, is on npm too. The suite is 2737 tests in 186 files (2735 pass, 2 skipped). All of it was in production on 2026-11-02 (Post-deploy smoke 30/30); the release commits change only the version string in `package.json` and the docs.
Refs: [CHANGELOG](CHANGELOG.md) `[3.18.1]` (new), [CLAUDE.md](CLAUDE.md), [ARCHITECTURE.md](ARCHITECTURE.md), [DEPLOY.md](DEPLOY.md), [TELEMETRY.md](TELEMETRY.md), [README.md](README.md), [docs/configuration.md](docs/configuration.md) (updated); PRs #364 and #365 (the Search Console tag), #366 (the docs follow-up), #368 and #369 (the zod 4 fix).

---

## 2026-11-01 · Agent readiness, second pass: batch endpoint, typed MCP parameters, JSON-LD lists, CLI source · #feature #seo #docs
What: `POST /api/v1/batch` (up to 25 distinct read operations, validated whole, run in process, one request of the budget; the proxy now takes each public path's methods from a table), typed optional parameters on four MCP tools with read-only annotations on all ten and truthful JSON-RPC errors, JSON-LD `ItemList`s on the homepage, `WebAPI` and `TechArticle` on `/developers` and `WebAPI` on `/mcp` with a stricter `safeJsonLd`, the `anvilry` CLI in `cli/` (published to npm as 0.1.0 by the owner on 2026-11-01; `CLI.published`, now true, switches the site's wording), a 30 s shared test timeout, a 10 s Testing Library `waitFor` limit for the DOM project (`tests/setup/dom-async-timeout.ts`) and load-proof tests for the Vercel build; the suite is 2734 tests in 185 files (2732 pass, 2 skipped) and the OpenAPI document has 30 operations. Shipped in v3.18.0 (2026-11-02), after the earlier deploy (the API-policy round, #357/#359, without round 3) had gone out on 2026-11-01 (observed); verified live after the deploy: the batch endpoint, the MCP parameters, the JSON-LD lists and the published-CLI wording. Open: Search Console / Bing submission needs the owner (CLI 0.1.1, a README-only patch, has been on npm since 2026-11-02 and is noted under v3.18.1; the Search Console ownership tag shipped in v3.18.1).
Refs: the 14 commits after d9bd6a8 up to 953db82 on `feat/agent-readiness-round3` and the changes after them (the `CLI.published` flip, the Testing Library `waitFor` limit in `tests/setup/dom-async-timeout.ts`, a CodeQL test fix), i.e. the code at `cf7dd46` (the head of #360, merged as `268330e`); the release commits change only the version string in `package.json` and the docs; [CHANGELOG](CHANGELOG.md) `[3.18.0]` (updated), [CLAUDE.md](CLAUDE.md), [ARCHITECTURE.md](ARCHITECTURE.md), [DEPLOY.md](DEPLOY.md), [TELEMETRY.md](TELEMETRY.md), [README.md](README.md), [docs/configuration.md](docs/configuration.md) (updated).

---

## 2026-11-01 · Public API contract: /api/v1, versioned headers, per-IP budget, API catalog, page twins · #feature #seo #docs
What: a JSON API under `/api/v1` (14 read-only routes), `API-Version` and `RateLimit` headers with a 300-per-60-seconds per-IP budget counted in server memory by `src/proxy.ts` (JSON 429 with `Retry-After`), a deprecation mechanism (none scheduled, 180 days' notice), an RFC 9727 API catalog, typed OpenAPI errors for 29 operations, Markdown twins for ten pages, developer redirects, an eighth error code and a `/privacy` paragraph; the deploy smoke runs 30 checks (was 26); the suite is 1955 tests in 149 files. The Vercel preview build failed on tests that assumed the default notes-dark flag (its build env carries `NEXT_PUBLIC_NOTES_ENABLED=true`, GitHub CI does not), so the five tests that assumed it were rewritten to pin the flag (11 flag-pinned cases now: 5 in `v1-notes.test.ts`, 2 each in `content-api`, `md/pages/[page]` and `llms-txt`; the `v1-behaviour` pair was removed); a CodeQL `js/incomplete-sanitization` alert on table-cell pipes was fixed by `escapeCellPipes`. Shipped in v3.18.0; CORS and the owner's approval of the 300 / 60 s and 180-day defaults are still open (the CLI went on npm on 2026-11-01).
Refs: commits f6a63bd, 528e6b9, a5953d7, def85f4, 8a341bc, 79f5367, 55f8dcd, 59f71f1, 8854be8, 91381b5, 75f311c, 30441a1 and b03bb08 on `feat/api-policy-ratelimit-md-twins`; [CHANGELOG](CHANGELOG.md) `[3.18.0]` (new), [CLAUDE.md](CLAUDE.md), [ARCHITECTURE.md](ARCHITECTURE.md), [DEPLOY.md](DEPLOY.md), [docs/configuration.md](docs/configuration.md) (updated).

---

## 2026-10-31 · Agent readiness: Markdown negotiation, JSON API errors, OpenAPI, developer pages · #feature #seo #docs
What: `Accept: text/markdown` on `/` and the four content page families returns Markdown (`Vary: Accept`; `/index.md` is the homepage twin), API errors share one JSON shape, and `/openapi.json`, `/developers`, `/contact` and `/privacy` are new; the deploy smoke runs 26 checks (was 20) and the suite is 1572 tests in 131 files. Shipped in v3.17.0.
Refs: commits 3e8082e, 8553d86 and 41020d6 on `feat/agent-readiness`; [CHANGELOG](CHANGELOG.md) `[3.17.0]` (new), [CLAUDE.md](CLAUDE.md), [DEPLOY.md](DEPLOY.md), [ARCHITECTURE.md](ARCHITECTURE.md) (updated).

---

## 2026-08-15 · v3.4.0 released to production · #release #performance
What: Promoted 64 commits to main as v3.4.0 (Next 16.3.0, cacheComponents, hero avatar, chat streaming coalescing, GLB -59%). The direct develop→main promotion was UNMERGEABLE — a binary add/add on public/avatar/sairam.glb, because the merge-base contains no GLB (main got the 2.55 MB original via #115, develop the 1.055 MB compressed one via #124); resolved on release/v3.4.0 in develop's favour. Production verified: all routes 200, correct content types, HIT/PRERENDER on statics, /notes still 404 (flag off), hero renders HeroGraph (production default), GLB etag matches the compressed asset.
Refs: PR #126 (release/v3.4.0 → main, 67 commits), commit 02d1ba7. Version 3.3.0 → 3.4.0; CHANGELOG entry added after a 13-release gap. A pre-release audit (5 dimensions, adversarially verified) refuted 12 of 14 findings and confirmed 2 — the unmergeable promotion, and that c6fd3e2's doc closure never landed before #119 merged.

---

## 2026-08-15 · cacheComponents enabled; Next 16.3.0 resolves R3F twin-chunk (−876 KB) · #performance #docs
What: Enabled `cacheComponents` by migrating all 26 rejected route segment configs — the long-standing "upstream blocked, needs a per-route escape hatch" claim was false, and the inventory said 9 configs when the real count was 26 (confirmed empirically: the build failed with exactly 26 errors). The 16.3.0 upgrade separately resolved the R3F twin-chunk with no experimental flags: 2036 KB / 5 chunks (two 876 KB copies) → 1160 KB / 4 chunks (one copy), −876 KB (−43%), verified by `WebGLRenderer` appearing in exactly one chunk.
Refs: PRs #119 (docs correction), #120 (16.3.0, supersedes Dependabot #113), #121 (cacheComponents, stacked on #120); commits be9105f, 89cbba1, 91dbdc9. Rationale for rejecting `turbopackChunking`/`turbopackSharedRuntime` recorded in `next.config.ts`.

---

## 2026-06-24 · Loop-engineer harness bootstrapped · #harness #loop
What: Added AI-Builder-Club loop-engineer skills (.claude/skills/), ship-change.js workflow, Playwright E2E suite (e2e/views.spec.ts), and knowledge base (ARCHITECTURE.md, LOG.md, signals/, docs/, domains/).
Refs: feat/loop-engineer-skills branch, commit bf2038d (skills + e2e).

---
