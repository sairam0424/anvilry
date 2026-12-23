# Changelog

All notable changes to Anvilry are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.20.0] — 2026-12-24

- **Public profile rewrite.** The title is now Senior Associate Engineer (GenAI & Backend). The five case studies
  under `/work` are rewritten around what was contributed, and one of them is renamed to "AI process engine" at
  `/work/ai-process-engine` (the old address is gone, on purpose). The profile, pages, chat prompts and structured
  data carry no availability wording;
  the `NEXT_PUBLIC_OPEN_TO_WORK` banner code is unchanged and stays under that flag. Achievements and headline
  metrics list the hackathon placings and mentoring. On `/stats` the repository
  count covers public repositories only (the commit total still sums every project). `/decisions` hides its
  category filter while there are no work entries.
- **Two hackathon projects.** `/projects/boldiary` (BolDiary, offline Hindi voice records, featured on the home page) and `/projects/kaan`
  (Kaan, an offline Android check of a machine's vibration and sound) join Tooling & Lab, each with four
  decisions, its measured figures and its limits. 20 projects, 18 of them public.
- **Résumé.** The download is now the one-page PDF, `/resume/Sairam_Resume_1.pdf`; the old address redirects to it.
- **Claim ledger restarted.** `data/integrity-chain.json` was reset to a new first entry that matches the current metrics.
- **Security.** `vite` 8.3.7, `ws` 7.5.14 and 8.23.0, and `cross-spawn` 7.1.2 clear 2 critical and 4 high audit advisories.

## [3.19.0] — 2026-12-02

- **Appearance: pick an accent colour, and light or dark, from one dialog.** A new Appearance dialog (opened from
  a palette button in the desktop header, the command palette's "Appearance…" entry, the mobile menu and the
  footer) lets a visitor choose Dark or Light
  and one of three accent palettes: Cyan (today's look, the default), Azure and Orchid. A palette changes only the
  accent family (`--accent` and `--accent-strong`, in each mode), so links, focus rings, highlights and the 3D
  graph follow it while text, backgrounds and the four categorical colours (violet, green, amber, red) stay
  exactly as they were. The colours live in `src/app/globals.css` (one `[data-palette="…"]` rule per palette and
  mode); `src/lib/appearance-palettes.test.ts` parses that file, rule nesting included (a palette rule moved into
  `@layer` or `@media` fails), and fails if any accent or accent-strong colour drops below 4.5:1 on the three
  surfaces in either mode, if an accent comes within a perceptual distance of 12 of violet, green, amber or red,
  if two palettes' accents come within 8 of each other, or if selected text on the accent-tinted highlight (read
  from the `::selection` rules) drops below 4.5:1. The choice is one new `localStorage` key, `anvilry:appearance`
  (`{"palette":"azure"}`), written only for a non-default palette, so a visitor who never opens the dialog sees
  the same colours as before; the theme keeps its own key, `anvilry:theme`, and "Reset to defaults" writes it only
  when it really changes the theme. No cookie, no URL parameter, no cross-tab sync and no request that carries the
  choice (the dialog's own code, a lazy chunk, is fetched from this site the first time it opens). The inline
  no-flash script in the root layout now comes from `src/lib/appearance-bootstrap.ts` and also applies the saved
  palette before first paint (about 270 bytes, one `try`/`catch`, only allowlisted ids are ever written to the
  page). First-load JS of `/` grows by 3,179 B, from the code the page loads eagerly (the trigger buttons, the dialog-open store and the mount; the dialog, the saved-choice store and the command-palette entry load later) (969,134 B on a clean build of
  the base commit, 972,313 B with the dialog; 15,687 B of headroom remain under the 988,000 B ceiling). The desktop header was
  already over-full on production, so it now has one Appearance button in place of the sun (Dark/Light is the dialog's
  first group; the mobile menu keeps its sun) and drops the duplicate Résumé icon (the text link stays); the page links sit
  16 px apart, the orb keeps its 44 px tap target and nothing overflows the nav padding, even with production's Writing link (CLAUDE.md, "Appearance"). If the
  dialog's chunk fails to load (a tab left open across a deploy, a dropped connection) the dialog does not open
  and the page keeps working, instead of reaching the global error screen. Focus is drawn as an outline, which
  survives Windows High Contrast, the swatches keep their colours there, and "Reset to defaults" is announced to
  screen readers. The social images, favicon, manifest, browser theme colour, mascots and the 3D voice orb keep the
  default look, and the "Essay" badge is still hard-coded cyan; the header orb follows the palette. The dialog's
  close button has no tooltip on purpose: Radix focuses it on open, a tooltip would open and swallow the first
  Escape press. `/privacy` names the new saved setting. Light-mode text selection now uses the page text colour
  (the old white-on-tint rule was about 1.6:1 in light), except in the chat image viewer, which is dark in both
  themes and keeps white. The suite is 199 test files and 2990 tests (2988 pass, 2 skipped; 13 new files: palette
  contrast, distinctness and cascade checks, the bootstrap script run in an isolated context, the stores, the
  dialog, the mount and its failure path, the four entry points, wiring guards, and a privacy guard that parses
  the source with the TypeScript compiler), and `e2e/appearance.spec.ts` adds 12 end-to-end tests (all pass on
  Chromium; CI also runs them on the `mobile-safari` project, where the two desktop-header tests skip by design).

- **MCP: an unknown tool is now a JSON-RPC error.** A single `tools/call` that names a tool the server does not
  have answers `-32602` with `Unknown tool: <name>` (HTTP 200, the request's `id` echoed, the name cut at 64
  characters and kept well-formed), as the protocol specifies. It used to answer a result with `isError: true` and
  the text `MCP error -32602: Tool <name> not found`. Inside a batch the answer is unchanged (this wrapper can
  only reject a batch as a whole, which would discard the other members' results), and a notification still gets
  its empty 202. Arguments that a tool that exists rejects stay a tool result with `isError: true`, where the
  2025-11-25 spec puts a tool's input validation. The OpenAPI description of the MCP endpoint (`/openapi.json`)
  says so. The suite is 186 test files and 2745 tests (2743 pass, 2 skipped).

## [3.18.1] — 2026-11-02

- **Security: `zod` 3.25.76 to 4.6.7 (GHSA-mrhx-c7xc-m3w5).** Before zod 4.6.6 an array was validated element by
  element, one issue per failing element, even when its length limit had already failed, and zod 3 does the same. v3.18.0 added
  the app's only request-facing zod array, `get_profile`'s `sections` (`src/lib/mcp-tools.ts`), so an anonymous POST of
  4 MB to `/api/mcp/mcp` (a million invalid elements, just under the MCP SDK's 4 MiB body limit) made the route
  build a 113 MB validation answer, taking 2 to 3 s and 0.5 to 1.5 GB of extra memory (runs vary). That was measured
  against the route handler on a development machine; production only ever got a harmless 170 KB probe. With zod 4.6.7 the same request is
  refused on the list's length alone: a 246-byte answer in about 0.1 s and 60 MB (reading the body). The last test of
  `src/app/api/mcp/[transport]/route.test.ts` sends 100 000 elements and fails on zod 3 (a 12 MB answer). zod 4.6.7
  was checked before it was adopted: its npm provenance names zod's `release.yml` run on commit `b500a2ee`, it has
  no install scripts and no dependencies, and it differs from 4.6.6 (the first patched version) only in its
  version string.
- **What the zod 4 move changes.** One line of code: `z.record(z.string(), z.unknown())` in
  `src/lib/telemetry/schema.ts`, because zod 4 dropped the one-argument form. In a request-by-request comparison
  with v3.18.0 (41 requests), the valid calls probed, `initialize`, a batch and the route's own errors answered byte for
  byte as before. Two things differ, and neither was documented: validation errors use zod 4's wording (`Too small:
  expected number to be >=1` where zod 3 said `Number must be greater than or equal to 1`; the HTTP status, the
  `-32602` code and `isError` are unchanged; a string sent where `sections` wants a list also gets a second, misleading line, `Too big: expected string to have <=4 characters`), and `tools/list` no longer says `additionalProperties: false` on the
  ten input schemas (unknown arguments were accepted and ignored before, and still are).
- **Search Console ownership tag.** `metadata.verification.google` in `src/app/layout.tsx` makes Next render a
  `<meta name="google-site-verification">` tag in the `<head>`; Google verified the site on 2026-11-02 through the
  HTML-tag method, and removing the tag loses the verification. `src/app/layout-metadata.test.ts` (2 tests) pins
  it and checks that the canonical base and the crawl rules did not move. The suite is 186 test files and 2737
  tests (2735 pass, 2 skipped).
- **`anvilry` 0.1.1 is on npm.** The owner published the README-only patch on 2026-11-02; the registry's `latest`
  is now 0.1.1 and its package page no longer carries the pre-release note (0.1.0 stays on the registry).

## [3.18.0] — 2026-11-02

The public API gets a published contract. A JSON API now lives under `/api/v1`, every public response states
its version and its rate-limit state, a deprecation will be announced in headers, an API catalog lets an agent
find all of it from one URL, and ten pages gain a Markdown twin. A later pass adds a read-only batch endpoint,
typed optional parameters on four MCP tools, structured data for the lists the homepage shows and for the
developer docs, and an `anvilry` command-line client (source in `cli/`, on npm as 0.1.0 since 2026-11-01). The API contract (not yet the batch endpoint), the catalog and the page twins had been
on production since 2026-11-01 (observed; the earlier deploy, the API-policy round, #357/#359, without round 3); the batch endpoint, the MCP parameters, the JSON-LD lists and the published-CLI wording are live since
the deploy of 2026-11-02, verified after it. The
deployed site gains no environment variable (the `cli/` package reads `ANVILRY_BASE_URL`), and `/api/resume.json` and `/api/github/stats` keep working as aliases of
version 1.

### Added
- **A versioned JSON API under `/api/v1`** (`src/app/api/v1/**`, 14 read-only GET routes, and the batch POST below): the index
  (`/api/v1`, with the version, status, links, rate limit and deprecations), `profile`, `work`,
  `work/{slug}`, `projects`, `projects/{slug}`, `articles`, `articles/{slug}`, `notes`, `notes/{slug}`,
  `decisions` (`?tag=`), `search` (`?q=`), `resume` and `github/stats`. Lists are `{ count, items }`. The data
  comes from the functions the MCP tools use (`src/lib/mcp-tools.ts`), with shared helpers in
  `src/lib/content-api.ts`, so the REST view and the MCP tools cannot disagree. A slug is 1 to 120 letters,
  digits, `_` or `-`; `q` and `tag` are 1 to 100 characters; anything else is a JSON 400. The index and six
  list or document routes take no request input and export `GET` only; the four `[slug]` routes, `decisions`,
  `search` and `github/stats` read the request or live data and carry the JSON 405 stubs and an `OPTIONS`.
  `/api/v1/github/stats` is answered by the unversioned route's own handler.
- **A version, stated in headers** (`src/lib/api-policy.ts` is the one source): every public response carries
  `API-Version: 1`; a request may send `API-Version: 1`, and any other value is a JSON 400
  (`invalid_request`) so a client never receives a contract it did not ask for. Adding a route, an optional
  parameter or a response field happens within a version; a breaking change would ship as `/api/v2/` next to
  the old one.
- **A rate limit that is stated and reported** (`src/proxy.ts`, `src/lib/public-api-limit.ts`): 300 requests
  per 60 seconds per client IP across the public paths (the `/api/v1` routes, the batch POST included, `/api/resume.json`,
  `/api/github/stats`, the MCP endpoint, the `.md` twins and the discovery files `/llms.txt`,
  `/llms-full.txt`, `/openapi.json`, `/feed.xml`, `/sitemap.xml`, `/robots.txt` and `/.well-known/api-catalog`).
  Every counted response carries `RateLimit-Policy` and `RateLimit` (IETF draft-ietf-httpapi-ratelimit-headers) and the
  earlier-draft names `RateLimit-Limit`, `RateLimit-Remaining` and `RateLimit-Reset`; the 400 for a wrong
  `API-Version`, the proxy's 405 and the OPTIONS 204 carry `API-Version` but no RateLimit fields. Beyond the budget the
  answer is a JSON 429 (`rate_limited`) with `Retry-After`. OPTIONS is never counted. The counter is a fixed
  window held in server memory (at most 10,000 tracked clients; expired entries are swept at most once per window, at the first
  request after a window has passed since the previous sweep, not on a timer), so it is counted per server instance, and it
  deliberately never touches Redis, so a crawler cannot spend the Upstash quota the chat cost guard needs. The
  Upstash limiter for chat, voice and the error beacon (8 requests per 60 seconds) is unchanged. The limiter
  has its own `clientIp`, the fourth copy, which `client-ip-consistency.test.ts` now lists.
- **A deprecation mechanism**, unused today (`DEPRECATIONS` is empty): a deprecated surface will answer with
  `Deprecation: @<unix>` (RFC 9745), `Sunset` (RFC 8594) and `Link: <successor>; rel="successor-version"`
  (RFC 5829), and `givesEnoughNotice()` checks an entry against the promised notice of 180 days.
- **An API catalog at `/.well-known/api-catalog`** (RFC 9727, `application/linkset+json`, `src/lib/api-catalog.ts`):
  it lists `/api/v1` (service-desc `/openapi.json`, service-doc `/developers`, status `/api/v1`) and the MCP
  endpoint (service-doc `/mcp`). The homepage `Link` header also carries `rel="api-catalog"`.
- **Markdown twins for ten pages.** `/about`, `/articles`, `/contact`, `/decisions`, `/developers`, `/mcp`,
  `/notes`, `/privacy`, `/projects` and `/work` answer `Accept: text/markdown` and have a `/<page>.md` URL
  (`PAGE_TWINS` in `src/lib/page-twins.ts`; `next.config.ts` rewrites `/:page(...).md` to
  `/api/md/pages/:page`). Each page sends `Link: </<page>.md>; rel="alternate"; type="text/markdown"`
  (`headers()` also asks for `Vary: Accept`, but Next replaces `Vary` on HTML responses, so only the Markdown reply carries it). The list pages are built from the data their pages read; contact, developers, mcp
  and privacy are the page's own React elements converted to Markdown (`src/lib/element-markdown.ts`),
  because `react-dom/server` is not supported where a route handler runs, and
  `page-markdown.dom.test.tsx` renders the real pages and fails when any heading, paragraph, list item, table
  cell, code block or link is missing from the twin. The articles and notes twins are the Markdown 404 while
  those views have nothing to show (notes are off in a default build; production, whose build env sets `NEXT_PUBLIC_NOTES_ENABLED=true` (observed 2026-11-01), serves `/notes`, `/notes.md` and `/articles.md`, see `docs/configuration.md`). `/resume`, `/search` and `/stats` stay HTML-only on
  purpose, so `HTML_ONLY_PAGES` shrinks from 13 pages to 3. Table cells go through `escapeCellPipes` in `element-markdown.ts`, which adds a backslash only to a pipe preceded by an even run of backslashes (an odd run is already escaped; escaping every pipe blindly would split a cell that holds an escaped pipe); the change also clears a CodeQL `js/incomplete-sanitization` alert, and two tests in `element-markdown.test.tsx` pin both cases.
- **Redirects from predictable addresses** (`next.config.ts`, 308): `/docs`, `/docs/api`, `/api-docs`,
  `/api-reference` and `/developer` to `/developers`, `/sdk` to `/developers#sdk`, `/cli` to
  `/developers#cli` and `/mcp-server` to `/mcp`. None is a route of the app and `/api/*` is not touched.
- **`llms.txt` developer block.** A "Developer resources" section (every line starts "Anvilry ...": the
  documentation, the OpenAPI specification, the `/api/v1` base URL, the batch endpoint, the API catalog, the MCP
  server, authentication, versioning and deprecation, rate limits, errors, SDK and command-line use, where the
  last line names the npm package `anvilry`, how to run and install it and its commands) and a "Pages" list of the `.md` twins that exist.
- **`/developers` sections** on authentication (none: no keys, no accounts), versioning, rate limits, SDK and
  command-line use, with the ids `authentication`, `versioning`, `rate-limits`, `sdk` and `cli`; the page is
  titled "Anvilry API documentation"; its response-header table, deprecation summary and curl recipes are built in `src/lib/developers-content.ts` from the policy and the OpenAPI document. It says plainly that
  there is no official SDK, and, now that `CLI.published` is true, that the official CLI is the npm package `anvilry` (`npx anvilry`, `npm install --global anvilry` and a table of its commands). `/mcp` is titled "Anvilry MCP server".
- **An eighth error code**, `internal_error` (500), and `withJsonErrors(handler)` (`src/lib/api-error.ts`): an
  uncaught exception in a wrapped handler (the eight dynamic `/api/v1` routes, the batch among them, and `/api/md/pages/[page]`) is
  answered with the shared JSON body instead of Next's empty 500, and only the error name is logged.
- **A batch endpoint, `POST /api/v1/batch`** (`src/lib/batch.ts`, `src/app/api/v1/batch/route.ts`): up to 25
  read operations in one request. The body is `{ "requests": [ { "id", "method"?: "GET", "path" } ] }` with
  `Content-Type: application/json` and at most 16,384 bytes (counted in bytes); an `id` is 1 to 64 characters and
  unique, a `path` is `/api/v1/...` with an optional query, at most 512 characters, and no other key is
  accepted. Validation comes first and is all-or-nothing: a malformed item, a duplicate id, a wrong count, a
  wrong content type, invalid JSON or UTF-8, a batch inside a batch or a repeated operation (the same route
  with the same values for the query parameters that route reads) answers 400 `invalid_request` and runs
  nothing, and a body over the byte cap answers 413 `payload_too_large` before it is parsed. Each operation
  then runs in process through a registry of the real route handlers (never an HTTP request to the site), and
  the answer is `200 { "responses": [ { id, status, body } ] }` in request order, each item carrying its route's
  own status. If the assembled answer would pass 1,048,576 bytes the whole answer is refused with 413 and
  nothing is truncated; what bounds the traffic one batch can pull is the rule that no operation may repeat, and
  the cap is a backstop. A batch counts as one request of the 300 per 60 seconds budget, and the policy text,
  the OpenAPI description and `/developers` say so. The proxy takes the methods of each public path from a
  table (`allowedMethods` in `src/lib/public-api-paths.ts`): the batch path accepts POST and OPTIONS and
  answers GET, HEAD and the rest with the JSON 405 and `Allow: POST, OPTIONS`, every other public path still
  takes GET, HEAD and OPTIONS, and the version check and the budget apply to the POST as to any request. The
  OpenAPI operation is `runBatch`, with the schemas `BatchRequest`, `BatchRequestItem`, `BatchResponse` and
  `BatchResponseItem`; the limits are constants in `src/lib/api-policy.ts`.
- **Typed optional parameters on four MCP tools, and annotations on all ten.** `get_profile` takes `sections`
  (any of identity, links, skills, achievements), `list_projects` takes `group` and `limit` (1 to 100),
  `list_work` takes `tech` (a case-insensitive substring) and `limit` (1 to 50), and `list_all_content` takes
  `type` and `limit` (1 to 200); a call without arguments returns what it returned before, and an unknown
  `group` answers `{ items: [], notFound: true, kind: "project_group", given, valid }` with `isError`. Every
  tool now carries `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true` and
  `openWorldHint: false` (`READ_ONLY_TOOL_ANNOTATIONS` in `src/lib/mcp-tools.ts`). `TOOL_INPUT_SHAPES` there is
  the one registry the route and `/mcp` read, so `/mcp` lists each tool's parameters from the JSON Schema the
  server advertises.
- **Structured data for what the pages show.** The homepage renders three `ItemList`s tied to the sections it
  displays: the flagship production work (`CreativeWork`, with the owner as contributor), the featured
  open-source projects (`SoftwareSourceCode`, with `codeRepository` only for public repositories) and the
  latest articles (`BlogPosting`, only when that section renders). `/developers` carries a `WebAPI` ("Anvilry
  public API") and a `TechArticle`, and `/mcp` a `WebAPI` ("Anvilry MCP server") (`json-ld-lists.tsx`,
  `json-ld-api.tsx`). Entity URLs have tracking parameters removed (`src/lib/strip-tracking-params.ts`: 20
  names and the `utm_` prefix), and parity tests tie each list entry to the page it describes.
- **The `anvilry` command-line client: `cli/`, on npm as `anvilry` 0.1.0.** A zero-dependency Node package
  (the owner published 0.1.0 by hand on 2026-11-01; `cli/package.json` is now 0.1.1, a README-only patch the owner publishes next; Node 18.3 or later, `bin/anvilry.mjs`) with the commands `profile`,
  `work`, `projects`, `articles` and `notes` (each with an optional slug), `decisions` (`--tag`), `search`,
  `resume`, `stats`, `openapi`, `batch`, `status`, `help` and `version`, and the flags `--base-url`, `--raw`,
  `--headers`, `--timeout`, `--help` and `--version`; the only environment variable it reads is `ANVILRY_BASE_URL` (the flag wins). Exit codes are 0 for success, 1 for a usage error, 2 when
  the API refused or sent something unusable (a 429, any redirect, which is never followed, a body over 10 MiB,
  an unprintable body) and 3 when there was no answer. Control and format characters are escaped as `\uXXXX`
  in the default JSON and on stderr (`--raw` is byte-exact), and a closed pipe on output ends quietly with exit
  0. `tests/cli` holds 15 files and 279 tests (they run in the same `vitest run`), among them a manifest check with `npm pack --dry-run` (skipped,
  with a visible reason, when npm is unavailable), a drift test that pins the client's facts to the code in
  `src/`, a check that the README's pre-release note (status block and Install lead-in) is present only while the publish flag is false, and hostile-server tests
  (two README rehearsals are skipped now that the flag is true). Read-only registry check on 2026-11-01: `latest` is 0.1.0, 19 files, no provenance.
- **Developer wording that follows one publish flag** (`src/lib/developer-tools.ts`). `CLI.published` is the single
  switch and is now true: `/developers` (`#cli`), its Markdown twin and `llms.txt` call the CLI the npm package
  `anvilry`, show `npx anvilry` and `npm install --global anvilry` and list its commands; while it was false they said
  that no CLI package is published, as production did on 2026-11-01 (observed); since the deploy of 2026-11-02 it shows the published CLI. The site's command
  list is pinned to the client's (`cli/lib/commands.mjs`). Publishing took four edits, all made in this release: the flag, the release gate
  in `src/lib/developer-tools.test.ts` (it now pins the flag to true; lower it only if the package is withdrawn), and the removal of the README status block and Install lead-in.
- Tests: 1162 more (1572 to 2734, two of them skipped) across 54 more files (131 to 185), counted since v3.17.0, among them `v1-contract.test.ts`, which
  validates the real response of every v1 route strictly against its OpenAPI schema
  (`src/lib/json-schema-lite.ts`), and `public-api-paths.test.ts`, which fails when the proxy matcher and
  `isPublicApiPath` disagree.

### Changed
- **The OpenAPI document types its errors and headers** and describes 30 operations (the 15 `/api/v1`
  operations first, batch included, then the 15 older ones). Every operation except `/` carries inline the optional
  `API-Version` header parameter, the version and `RateLimit` headers on each 2xx response, and typed error
  responses that reference the `Error` schema (405 and 429 on every operation except `/`; 500 on the 15 `/api/v1`
  operations; 400 on the four `[slug]` routes, `decisions`, `search`, `batch` and the MCP endpoint; 413 on `batch`; 404 on the `[slug]`
  routes and the MCP endpoint (which also documents its 202); the older operations such as `/llms.txt`, `/feed.xml`
  and `/api/resume.json` list only 405, 429 and `default` although they declare the `API-Version` parameter and
  the proxy would answer a wrong version with a 400; the four `.md` slug twins document a Markdown 404 instead, not an `Error` body); `default` still references the shared error response, and the MCP
  endpoint has `McpError`. The four document types have named schemas (`MarkdownDocument`,
  `PlainTextDocument`, `XmlDocument`, `HtmlDocument`). `src/lib/openapi.ts` is now the types and the assembly
  only; the operations moved to `openapi-v1.ts` and `openapi-legacy.ts` and the schemas and shared pieces to
  `openapi-schemas.ts`, `openapi-v1-schemas.ts` and `openapi-parts.ts`.
- **The proxy answers JSON 405 and OPTIONS for the public paths.** A method a path does not take gets the
  shared 405 with that path's `Allow` (`GET, HEAD, OPTIONS`, or `POST, OPTIONS` for the batch path), and OPTIONS
  gets 204 with the same `Allow`, because a prerendered file would otherwise answer a bare, empty 405. The MCP
  path keeps its own handlers. The proxy
  matcher now also lists `/api/:path*`, the discovery files and the `.md` URLs, in addition to `/admin/:path*`
  and the Markdown `Accept` entry.
- **`/privacy`** gains a paragraph on the public API budget: the counter is kept in the memory of the server
  instance that answers, under the IP address (not hashed), and is not written to Upstash or to any log; expired
  counters are swept out of memory about once a minute, whenever the instance handles a request (never on a
  timer, so an idle instance keeps them), and every counter disappears when the instance restarts. The
  figures come from `privacy-facts.ts` (`publicApiRequests` 300, `publicApiWindowSeconds` 60), which
  `privacy-facts.test.ts` pins to the policy and to the limiter (it also checks the limiter never touches
  Redis). `lastUpdated` is "1 November 2026".
- **Route counts:** 48 `route.ts` handlers (38 under `src/app/api`), were 31 (22); `page.tsx` pages are
  unchanged at 19.

- **The deploy smoke runs 30 checks, was 26** (`api-v1-index`, `api-v1-item-404`, `api-catalog` and `about-markdown` are new): `/api/v1` must report version `"1"` and carry `API-Version`, a well-formed `RateLimit-Policy` and a numeric `RateLimit-Remaining`; an unknown v1 item must answer a JSON `not_found` that carries `API-Version: 1`; `/.well-known/api-catalog` must be `application/linkset+json` with a `service-desc` link; and `/about.md` must be Markdown that names Sairam Ugge. All four are GET-only, so the rule that the smoke never calls a paid or privileged path is unchanged. A `runSmoke pins the public API contract` describe takes `deploy-smoke.test.ts` from 36 to 42 tests.

- **`/developers` is built from sections.** `page.tsx` is 79 lines; the section components live in
  `src/app/developers/sections/`, and `sections/index.ts` is the one list that both the page and its Markdown
  twin read (the twin converts exactly those components), with a test that fails when a component is missing
  from it. `src/lib/developers-content.ts` holds the batch paragraph, the recipe and the example, and the
  Markdown response, not the HTML page, carries `Vary: Accept`.
- **MCP JSON-RPC errors say what the protocol defines.** A body that is JSON but not a JSON-RPC message answers
  `-32600` (invalid request, HTTP 400, the request's `id` echoed when it has a usable one); `[]` and an array with
  any invalid member are rejected whole with one `-32600` error (JSON-RPC 2.0 batching is not claimed); malformed
  `params` on `tools/call`, `tools/list` or `initialize` answer `-32602` ("Invalid params for <method>: ...", at
  most 200 characters, HTTP 200, `id` echoed) where the library sent `-32603` with the validator's raw issue
  list; an unknown tool or bad arguments are still an `isError` tool result; a notification is answered 202 with
  no body, and the OpenAPI description documents that 202. The library's own 404, 406 and 415 checks still come
  first. The route is POST-only in practice: `Allow` is `POST, OPTIONS` on OPTIONS, HEAD, PUT, PATCH and on the
  405s for GET and DELETE.
- **`payload_too_large` also covers an answer that is too big.** The catalogue row now reads "The request body,
  or the answer the route would have to send, is bigger than the route accepts", with the hint "Send a smaller
  body, or ask for less", because the batch answers 413 when its assembled answer would pass the cap.
- **The OpenAPI description's claims follow the paths.** Its opening sentence is generated from them
  (`postRoutesSentence` in `src/lib/openapi.ts`): "read-only" is said only of a POST operation marked
  `x-read-only: true` (`runBatch` and the MCP endpoint carry it), an unmarked POST gets a neutral clause, and
  `openapi.test.ts` fails for an unmarked POST. The homepage operation says that the Markdown response, not the
  page, carries `Vary: Accept` (Next replaces `Vary` on HTML responses).
- **The homepage Markdown twin links where the cards do.** Its articles and their links come from the same
  selection and the same rule as the "Latest articles" cards (`src/lib/home-articles.ts`,
  `src/lib/article-href.ts`, shared with the card and the JSON-LD list): with notes on, an article backed by a
  note links to the on-site note page, not to a Substack share link.
- **Tests get a generous shared timeout.** `vitest.config.ts` sets `testTimeout` 30,000 ms and `hookTimeout`
  60,000 ms for both projects, because the Vercel build runs the whole suite in parallel on a loaded container,
  where the first test of a DOM file cold-imports a large module graph that takes well under a second on a quiet
  machine. A setup file for the DOM project (`tests/setup/dom-async-timeout.ts`) raises Testing Library's `waitFor` limit from 1 s to 10 s, and the 15 explicit shorter `waitFor` timeouts in three DOM test files were raised to match. Reproduced locally as 8 concurrent full suites: 8 of 8 runs failed (25 failures, 24 of them that 1 s limit); with the change, 4 concurrent suites passed 4 of 4 runs, while at 8 a few cold-import tests (the JSON-LD page tests) still exceed the 30 s test timeout. Tests must also be load-proof: `chat-surface-live-region.dom.test.tsx` now holds its mocked stream
  until the test releases it instead of racing a 40 ms window, and the CLI tests assert on outcomes, not durations:
  they carry only hang guards (among them a 40 s child watchdog, a 50 s kill for `npm pack`, a 60 s test timeout for the process and package tests, and explicit `--timeout` deadlines in the tests of the timeout path). `.gitignore` ignores a literal `~` directory (`~/`, `**/~/`) and `.npm/`.

### Fixed
- **`SECURITY.md` names the address the site publishes** (#355). It told reporters to write to an inbox the site
  never mentions; it now names `profile.email`, and `src/lib/security-contact.test.ts` (one of the 54 new test
  files above) fails if the file names any other address. `/privacy` also stops mixing voices: "The owner
  reads them" became "I read them", and the note on attached images now names the 600-character cut from
  `privacy-facts` instead of "the characters cut".
- **The Vercel build no longer fails on tests that assume notes are dark.** `pnpm run build` runs `vitest run`
  in the Vercel build environment, which carries `NEXT_PUBLIC_NOTES_ENABLED=true` (observed 2026-11-01; production serves
  `/notes` and `/articles`; `docs/configuration.md` has the details), while five new tests assumed the default build, where notes are dark; GitHub CI
  has no such variable, so only the Vercel preview build failed. The tests now pin the flag with
  `vi.resetModules()`, `vi.stubEnv()` and a dynamic import (the `notes-dark.test.ts` pattern) and pass with the
  flag unset, `true` or `false`: the new `src/app/api/v1/v1-notes.test.ts` (5 tests, 2 with notes off and 3
  on), flag-pinned cases in `content-api.test.ts`, `md/pages/[page]/route.test.ts` and `llms-txt.test.ts`, and
  `v1-behaviour.test.ts` loses its two flag-dependent tests.

- **`safeJsonLd` escapes everything that can end a script block.** It escaped only `</`; it now turns every `<`,
  `>`, `&`, U+2028 and U+2029 into a `\uXXXX` escape, and the article and note detail pages serialise through
  the same `JsonLdScript`. CodeQL's `js/incomplete-url-substring-sanitization` finding on the URL assertion in `json-ld-api.dom.test.tsx` (a `startsWith` check also accepts `https://schema.org.example`) is fixed: the test now compares URL origins.
- **`CODE_OF_CONDUCT.md` and `.github/CONTRIBUTING.md` name the address the site publishes**, the one
  `SECURITY.md` names, and `src/lib/security-contact.test.ts` now covers all three files.

### Not done (needs the owner)
- **Publishing `anvilry` 0.1.1.** 0.1.0 is on npm (the owner published it by hand); `cli/package.json` is 0.1.1, a
  README-only patch prepared in the repo for the owner to publish with their own npm credentials. Until then the
  registry's `latest` is 0.1.0 (re-checked 2026-11-02), whose README still carries the pre-release note ("Not published to npm yet"), and
  production's `/developers` and `llms.txt` show the published CLI since the deploy of 2026-11-02 (observed).
- **Search indexing.** `/developers` and `/mcp` are in the sitemap, but submitting them to Search Console and
  Bing Webmaster Tools needs the owner's accounts.
- **CORS headers.** The app adds none. Observed 2026-11-01: Vercel adds `Access-Control-Allow-Origin: *` to static responses (most prerendered pages and the static API and discovery files) but not to dynamic routes or to the `use cache` pages `/projects` and `/projects/[slug]`.
- **The defaults.** 300 requests per 60 seconds and 180 days' notice are defaults still awaiting the owner's
  decision. The 180 days are one line in `src/lib/api-policy.ts`; the 300 / 60 s are also copied into
  `PRIVACY_FACTS` (`src/lib/privacy-facts.ts`, which `privacy-facts.test.ts` pins to the policy) and
  hard-coded in `src/proxy.test.ts`.
- **Two small follow-ups.** The `/articles` Markdown twin (`page-markdown-lists.ts`) and `related-writing.tsx`
  still carry their own copy of the rule for linking an article to its note; and `/api/v1/articles` and the MCP
  tools still list articles when `NEXT_PUBLIC_ARTICLES_ENABLED` is `false` (the article pages answer 404 then;
  production has articles on).
- **A global quota.** The budget is counted per server instance, so the numbers describe the instance that
  answered, and the published policy says so.

## [3.17.0] — 2026-10-31

The site becomes readable by software as well as by people. A client that sends `Accept: text/markdown`
gets Markdown from the homepage and from every project, work, article and note page (note pages only while
`NEXT_PUBLIC_NOTES_ENABLED` is on); API errors share one JSON shape; the public read-only API has an OpenAPI
description; and a developer guide, a contact page and a privacy page join the site. It is also a dependency security release (see Security). No environment variable, content field or
MCP tool is added, and a browser or crawler that does not ask for Markdown still receives the same HTML
pages, with the new footer links, JSON-LD block and response headers described below.

### Added
- **Markdown content negotiation.** `Accept: text/markdown` on `/` and on `/projects|work|articles|notes/<slug>` (note pages only while
  `NEXT_PUBLIC_NOTES_ENABLED` is on) returns the page as Markdown (`text/markdown; charset=utf-8`, `Vary: Accept`, `Cache-Control: public,
  max-age=0, must-revalidate` and a `Link: <…>; rel="canonical"` header that points at the HTML page). The
  Accept rules are RFC 9110's (q-values, the most specific range wins, `q=0` excludes; a missing header, `*/*`
  or a header that only excludes Markdown gets HTML) and live in `src/lib/accept-negotiation.ts`; a negotiated
  page whose Accept header rules out both HTML and Markdown answers `406`. `/index.md` is the homepage's
  explicit Markdown URL, built by `src/lib/home-markdown.ts` from the data the Classic page renders. An
  unknown path asked for as Markdown gets a real 404 with a Markdown body and `X-Robots-Tag: noindex`, and
  the requested path is echoed only after it is reduced to a safe character set, cut to 80 characters and
  labelled "(text copied from the request)". `src/proxy.ts` gains a second matcher entry that is conditional
  on an Accept header mentioning `text/markdown` in any letter case (the pattern is spelled letter by letter,
  because a matcher value is a flagless regular expression), so browsers and crawlers that do not ask for
  Markdown never invoke it; the proxy's routing module takes the content kinds from `src/lib/content-kinds.ts`, which has no
  imports, so the proxy's bundle carries neither the content layer nor `node:fs`. `src/lib/markdown-routing.ts` decides per path
  whether to serve a twin, pass the request on or answer the Markdown 404, and its test compares the list of
  HTML-only pages with the real `src/app` tree. `next.config.ts` also sets `Vary: Accept` and a
  `Link: <…>; rel="alternate"; type="text/markdown"` header on `/` and on the four slug page families for
  crawlers that never send Accept; the homepage `Link` also carries `rel="service-desc"` (`/openapi.json`)
  and `rel="service-doc"` (`/developers`).
- **One JSON shape for API errors** (`src/lib/api-error.ts`): `{ error, code, status, hint, docs }` with
  `Cache-Control: no-store`, seven stable codes (`invalid_request`, `not_found`, `method_not_allowed`,
  `payload_too_large`, `rate_limited`, `upstream_error`, `not_configured`) and a `docs` link to
  `/developers#errors`; a test fails on a catalogue code that no source file emits. `error` keeps its old
  name, so a client that reads `body.error` is unaffected. The shape covers the failures the public routes
  raise themselves. It deliberately does not cover the MCP endpoint's JSON-RPC errors, the operator-only
  routes (the cron and admin 401s and the flags endpoint keep their own bodies) or an uncaught exception,
  which Next answers itself. The chat, voice, error-beacon and FAQ-purge routes use it; any `/api/*` path no
  route owns answers a JSON 404 (`src/app/api/[...path]/route.ts`); the 16 public routes that are not prerendered
  (chat, tts, tts-google, transcribe, error, visit, github/stats, MCP, the four `/api/md/<kind>/<slug>` and
  the four `/<kind>/<slug>.md`) answer an unsupported method with a JSON 405 and an `Allow` header, and
  export an `OPTIONS` (204, same `Allow`) so the header does not list the stubs as if they worked. The six
  prerendered routes (`llms.txt`, `llms-full.txt`, `feed.xml`, `api/resume.json`, `api/md/home`,
  `openapi.json`) export `GET` only, so they stay static; a test pins that. The MCP route's transport
  responses pass through `ensureJsonError`, which wraps the library's bare-text 404 and 405 and only labels
  a JSON-RPC body, never rewrites it; the route also answers HEAD with a JSON 405 and a POST whose body is
  not JSON with the JSON-RPC parse error (`-32700`, HTTP 400), because the library never settles such a
  request.
- **`/openapi.json`** (`src/lib/openapi.ts`): an OpenAPI 3.1 description of what an outside agent can call
  for free and without credentials. The chat, voice, error-beacon, visit, admin and cron routes are left out
  on purpose, and the tests pin every documented path to a real route file.
- **`/developers`, `/contact` and `/privacy`**: three HTML-only pages in the sitemap, on a small prose
  component (`src/components/ui/prose.tsx`). `/developers` renders its endpoint and error tables from the
  OpenAPI document and the error catalogue, so it cannot drift from them. Every figure `/privacy` prints as a number
  lives in `src/lib/privacy-facts.ts`, and a test checks each against the source that enforces it.
- **Discovery.** `llms.txt` gains "When to use this site" and "How to read this site" sections and links the
  developer guide, the OpenAPI document, contact and privacy. The JSON-LD gains an `Organization` block
  (`@id` `https://anvilry.vercel.app/#organization`, with a `ContactPoint` and a `PostalAddress`) that
  `WebSite` names as its `publisher`, and `Person` gains a `description`. The footer links "API docs" in its
  machine-readable nav and Contact and Privacy in its bottom strip.
- **A canonical origin constant**, `SITE_URL` in `src/lib/site-url.ts`, for the machine-readable output
  above, so a preview deployment never advertises itself as the canonical home.
- Tests: 216 more (1356 to 1572) across 16 more files (115 to 131), and six E2E tests (`views.spec.ts` goes
  from 26 to 32): the three pages, the footer links, `/openapi.json`, Markdown negotiation on `/`, the
  Markdown 404 and the JSON API 404.

### Changed
- **The `.md` URLs share one implementation.** The four `/<kind>/<slug>.md` route files and the four
  `/api/md/<kind>/<slug>` handlers now call `markdownForContent` (`src/lib/markdown-content.ts`), which
  checks the slug against the content layer before it reads a file. They send the headers listed above, an
  unknown slug now gets the Markdown 404 (it was the plain text `Not found`), and an article whose file has
  no body gets a short description with where to read it instead of an empty page.
- **Error bodies on existing routes.** `/api/error` answered 400, 413 and 429 with an empty body and now
  sends the JSON shape; the chat, voice and purge routes send the same shape with `error` unchanged. An
  unsupported method on one of the 16 public routes that are not prerendered is a JSON 405 with `Allow` where Next
  sent an empty one (the six prerendered routes keep Next's empty 405), and an unknown `/api/*` path is a
  JSON 404 where it was the HTML not-found page.
- **The deploy smoke runs 26 checks, was 20** (`developers`, `contact`, `privacy`, `openapi-json`,
  `home-markdown` and `api-json-404` are new); a check can now carry its own `Accept` header, and
  `home-markdown` is the only one that sends anything but `*/*`. `deploy-smoke.test.ts` goes from 32 to 36
  tests.
- **Route and page counts:** 31 `route.ts` handlers (22 under `src/app/api`) and 19 `page.tsx` pages, were
  27 (19) and 16.
- **First-load JS for `/` is 966,794 B on a fresh build, was 972,920 B** (the agent-readiness change added
  371 B and the Next.js bump took 6,497 B off), which leaves 21,206 B under the 988,000 B ceiling instead of
  15,080 B. The ceiling and the gate are unchanged; a build now lists 20 route
  records against the gate's floor of 17.

### Fixed
- **A `.md` page no longer leaks front matter into its text.** The old pattern ended the front-matter block
  at the first `---` anywhere, so a value that contains `---` (a decision title in `content/projects/nh-deck.mdx`
  does) closed the block early and the rest of the YAML appeared in the page. The block now ends only at a
  `---` on a line of its own (`stripFrontmatter` in `src/lib/markdown-content.ts`).
- **The Vercel build no longer fails at the search-index step on Next 16.4.** A Vercel build with Next 16.4
  or later runs with a deployment adapter, which writes the prerendered pages to
  `.next/server/route-cache/APP_PAGE/<hash>/$/<path>.html` instead of `.next/server/app`, so the old
  `pagefind --site .next/server/app` step found no file and exited 1, while every local and CI build, which use
  the classic layout, passed. `scripts/build-search-index.mjs` indexes whichever layout exists, copies the
  adapter layout into `.next/search-site` under the URL path each page is served at, and exits non-zero when
  it finds no page; both layouts give the same index (38 pages, 3953 words). `pnpm build` and
  `make search-index` call it, and `src/lib/build-search-index.test.ts` builds both layouts by hand.

### Security
- **`next` 16.3.5 to 16.4.3** (with `eslint-config-next` and `@next/bundle-analyzer`). `pnpm audit` flagged two
  critical unauthenticated remote-code-execution advisories (image optimization and `use cache`) and a Server
  Actions denial of service in every release up to 16.4.0; 16.4.1 is the first fixed release and 16.4.3 the
  latest one (published 2026-10-23, over a week before this release). Dependabot's suggested 16.3.8 would not have fixed them.
- **`@modelcontextprotocol/sdk` 1.26.0 to 1.32.0.** `mcp-handler` 1.1.0 still declares an exact 1.26.0 peer,
  which pnpm tolerates; the MCP route tests pass on 1.32.0.
- **Transitive overrides** in `pnpm-workspace.yaml` (now 14 entries, 7 exact; the others are ranges the lockfile resolves): `proxy-addr` 2.0.8 (critical IP
  spoofing), `body-parser` 2.4.0, `fast-uri` 3.1.9, `sharp` 0.35.5, `source-map-js` 1.2.2, `ip-address` 10.7.4,
  `hono` 4.13.13, `qs` 6.16.1, `brace-expansion` 1.1.21 and 5.0.12. Every version listed is a release at least a week old.
- **Dev tooling:** `vite` is now a declared devDependency (an override cannot move an auto-installed peer),
  `vitest` 5.0.5, `happy-dom` 21.0.4.
- Result: `pnpm audit` reports 0 critical (was 4) and 1 high (was 19). Not fixed: `zod` (high; the fix is the zod 4
  migration, and no request-facing schema in this app is a zod array), `@hono/node-server` (moderate; a major bump, and the
  bug is in `serveStatic`, which nothing uses) and `minimatch` (moderate; dev-only, via eslint).

## [3.16.1] — 2026-10-22

**Patch** — Production deploys built from a push to `main` are gated: Vercel holds a new deployment off the
production domain until a smoke test of that exact build passes, and a smoke step that does not succeed
opens a GitHub issue; CLI deploys and same-commit redeploys are untested. Three low-priority open-source
items leave the portfolio and the first-load ceiling drops to match v3.16.0. No route, API or schema shape
changes; the projects list, chat corpus, MCP tools and résumé JSON lose two entries, and two pages return 404.

### Added
- **A production gate: the Vercel Deployment Check "Post-deploy smoke"** (#335, #336, #337, #338).
  `.github/workflows/deploy-smoke.yml` runs on Vercel's `vercel.deployment.ready` dispatch and
  `scripts/post-deploy-smoke.mjs` runs 20 GET checks against the exact built deployment, after polling `/`
  until it answers: security headers, the page set, the Pagefind index, `llms.txt`, the sitemap, the résumé
  JSON, and the admin and cron routes probed without credentials (never chat or voice), all with the
  Protection Bypass for Automation secret. The `Post-deploy smoke` commit status is what the check waits
  for before Vercel assigns the production domain. Observed on 2026-10-22: the new deployment was ready
  but un-aliased for about 25 s and about 39 s, then the alias moved. DEPLOY.md section 8 has the runbook
  and the escape hatches (Force Promote, or remove the check).
- **An issue when the gate holds a deployment** (#340): after a smoke step that does not succeed,
  `scripts/deploy-gate-alert.mjs` opens one GitHub issue per held commit, with best-effort dedupe. It is
  taken from the default branch, validates every dispatch value before printing it, and runs in two
  steps that cannot hide a failed smoke or turn it into a pass. Exercised in Actions on 2026-10-22 by two
  controlled dispatches with an invalid payload (smoke skipped, one issue opened, then deduplicated); a
  smoke step that ends `failure` was not. Closing the issue is manual; a hold with no status is not announced.
- The suite goes from 1287 to 1356 tests across 113 to 115 files (`deploy-smoke.test.ts` with 32 tests,
  `deploy-gate-alert.test.ts` with 36, including checks on the shape of `deploy-smoke.yml`).

### Changed
- **The first-load ceiling is 988,000 B, was 1,336,000 B** (#340). `/` measures 972,920 B, so 15,080 B
  of headroom remain instead of 363,113 B. It was 976,936 B at the v3.16.0 cut and 972,887 B after the
  prune below; v3.16.0 cut it by about a quarter and the ceiling had stayed put.
- **The E2E browser install is bounded and retried** (#339): `scripts/ci-install-playwright.sh` makes
  up to three attempts of 240 s, stops the root-owned `apt-get` and repairs dpkg between attempts, and
  turns off apt pipelining. The Ubuntu runner's apt mirror had stalled and hung the required check on
  three runs of one pull request (the job timeout is 20 minutes); on two later runs attempt 1 timed out
  and attempt 2 succeeded.
- **The branch ruleset requires `Lint · Type-check · Test` and `E2E (Playwright)` on `main` and
  `develop`**, and gains a repository-admin bypass for pull requests (it had none). This lives in GitHub,
  not in the repository; DEPLOY.md records it and how to undo it.
- **The Anvilry project card** states the codebase index and the repository figures at v3.16.0 and no
  longer says the ruleset requires no status check.

### Removed
- **Three low-priority open-source items** (#333, #334): the `grpc-microservices` and `not-humans-lab`
  project cards, whose pages now return 404, and Shop.this, which never had a card; all three leave the
  GitHub repository feed's allowlist (22 to 19 entries). Eighteen projects remain; the 3D graph goes from
  25 to 23 nodes and from 28 to 24 edges, and the open-source repository count in the claims ledger is
  resealed (18 to 16, entry 3).

### Fixed
- **A false green in the smoke script** (#340): its entry guard compared `import.meta.url`, which Node
  resolves through symlinks, with the raw `argv[1]`, so started through a symlinked path it ran no
  checks and exited 0, which the gate reads as a pass. It now compares real paths, and so does the
  alert script.

## [3.16.0] — 2026-10-22

**Minor** — The portfolio grows from eleven projects to twenty. Nine new cards (an LLM gateway, an MCP
tool-integrity control plane, two MCP servers, a rate limiter, a Claude Code mod, Anvilry itself and two
Not-Humans tools) join a fourth group, "Platform, Guardrails & Observability", that now heads `/projects`;
the two private repositories are marked instead of linked to a 404; the eleven older entries were
re-checked against their repositories; and first-load JavaScript drops by about a quarter because
compiled MDX no longer ships to the browser. It is a minor because the content schema gains a field and a
group and the projects list, the chat corpus, the MCP tools and the résumé JSON gain entries; no route or
API shape changes.

### Added
- **Nine project cards** (#327): Kelvran, toolwarrant, Cost Guard MCP, prompt-lift, RateCap, tracehub-mcp
  (a disclosed fork of traceloop/opentelemetry-mcp-server), Anvilry itself, Daily Dose and nh-deck. Every
  fact traces to a repo, a registry or the GitHub API; zero stars and solo maintenance are stated, not
  hidden. Eighteen independent skeptic passes fixed eight important findings before the commit.
- **A fourth project group**, "Platform, Guardrails & Observability" (#327): the `themeGroup` enum in
  `velite.config.ts` and `projectGroups` in `src/lib/content.ts`, shown first on `/projects`.
  `game-model.ts` now iterates that list instead of keeping a third copy of the group names.
- **`visibility: private`** on the Project schema, default public (#327). Agent-Forge and Graph-Forge are
  private repositories that were featured first and linked to GitHub 404s. Cards, detail pages, the chat
  card, the 3D dossier, the corpus, the MCP tools, the résumé JSON and JSON-LD now drop the repo link and
  say "Private repository" (the corpus says it in lowercase; MCP tools and JSON-LD simply omit it). The hero metric, About and the terminal count only public repositories, and
  the claims-ledger entry for that count is resealed.
- **Nine graph nodes** with lineage edges, 25 in all, placed by a maximin search; `graph-data.test.ts`
  holds the frustum box, a view-plane separation and edge sanity (#327). `github.ts` accepts `owner/name`
  allowlist entries, so pages for `kelvran/*` and `mcpsmiths/*` show "updated X ago".
- **`src/lib/content-bodies.ts`** and four body-only Velite collections (#329), see Changed.
- The suite goes from 1246 to 1287 tests across 107 to 113 files (content invariants, project cards,
  featured projects, JSON-LD, graph placement, the body split), and Playwright gains two assertions in
  `e2e/views.spec.ts`.

### Changed
- **First-load JavaScript for `/` is 976,936 B**, 211 KB below v3.15.0 (1,188,350 B) and 321 KB below
  where the project work stood before this fix (1,298,585 B) (#329). `src/lib/content.ts` is imported by
  about a dozen client modules and a bundler cannot tree-shake a JSON module, so every route shipped all
  four Velite collections with their compiled MDX, about 300 KB, and each new project card cost about
  11 KB. Bodies now live in four sibling collections (`ProjectBody`, `WorkBody`, `NoteBody`,
  `ArticleBody`) that emit only `{ slug, body }`; the metadata collections no longer have a `body` field,
  and only the four `[slug]/page.tsx` detail pages read them. The ceiling stays 1,336,000 B, so headroom
  is 359,064 B.
- **`scripts/bundle-budget.mjs` asserts a fourth thing**: no first-load chunk contains the compiled-MDX
  marker `_createMdxContent`. It failed on the pre-fix build (one 406 KB chunk) before the fix landed, and
  it also catches a transitive import through a helper that `content-bodies.test.ts` cannot see.
- **The eleven older project entries were refreshed** (#328) against their repositories, registries and
  the GitHub API: live default-branch commit counts, the Inkforge publisher story, one set of trelix
  figures, the gRPC outbox and saga defaults, MindForge's 221 commands, 164 subagents and 354 skills, and
  more. Each correction was checked by an independent skeptic pass, and real findings were fixed.
- **`pinned` and `pinRank` mirror the real GitHub pin set** (trelix, Tombstone, Anvilry, MindForge,
  ag-bash, CommandVault) and nothing else is pinned; `content.test.ts` fails on a duplicate rank, a pin
  without a rank, or a rank without a pin. No code reads pins today, so this is data hygiene.
- **The featured set is eight**: Kelvran, toolwarrant, Cost Guard MCP, prompt-lift, RateCap, trelix,
  Tombstone and MindForge. "View all N projects" on the home page derives from the collection instead of
  the literal 8. The `/projects` intro, its meta description and About name the platform and guardrails
  category.

## [3.15.0] — 2026-10-21

**Minor** — Anvilry gets a drawn head that watches the cursor. A gearbot mascot can front the home hero and
sit beside the About intro (both opt-in, so production is unchanged until the flags are set), and the 404
page always shows one of thirteen things-with-a-face above its kernel-panic terminal, a different one on
every visit. It is a minor because the 404 page every lost visitor sees gains a visual, the hero gains a
third `NEXT_PUBLIC_HERO_MODE` value and two new build-time flags appear; no route or API changes.

### Added
- **A page-mascot head for the hero, opt-in** (#324). `NEXT_PUBLIC_HERO_MODE=mascot` renders the
  `gearbot` character in flow above the name eyebrow at 9rem below `lg`, and in the right gutter beside
  the headline from `lg` (13rem; 15rem from `xl`, where the head extends 1.5rem into the page margin so
  its left edge stays on the gutter line). The head turns toward the pointer in eight directions with a
  70 px dead zone and a hysteresis band, a click plays blink → heart / sparkle / delighted, four quick
  clicks go dizzy, and the 420 ms squash is skipped under `prefers-reduced-motion` (the expression still
  swaps). Tracking only attaches on fine-pointer devices; a tap still reacts. The knowledge-graph default
  and the `avatar` mode are untouched. **Operator-visible:** set the flag in Vercel and redeploy; the
  directions sheet is preloaded from the server-rendered head.
- **An About portrait, opt-in** (#324). With `NEXT_PUBLIC_ABOUT_MASCOT=true` the same head sits beside
  "I'm Sairam Ugge." from `sm` (176 px, level with the heading) and above the intro on phones.
- **A rotating 404 mascot, on by default** (#324). One of thirteen characters (`crt`, `tv`, `radio`,
  `toaster`, `clockwork`, `cube`, `drone`, `knight`, `lantern`, `postbot`, `rocket`, `scout`, `penguin`)
  appears above the panic terminal, picked in the browser per view and never the same as the previous one
  in that tab (`sessionStorage` `anvilry:404:mascot`); `/_not-found` stays a static file, so scanner
  traffic never triggers a server render. Each character has its own screen-reader name
  ("Boop the CRT monitor"). `NEXT_PUBLIC_404_MASCOT=false` removes it.
- The component is vendored from [page-mascot](https://github.com/nilbuild/page-mascot) 0.1.0 (MIT,
  Kamran Ahmed) as `src/components/mascot/mascot.tsx` with its sector math in
  `src/lib/mascot-geometry.ts`; the fourteen sprite-sheet pairs under `src/assets/mascots/` are the
  project's drawn characters, credited in `THIRD_PARTY_NOTICES.md`. Sheets ship as content-hashed,
  immutable static media; a page downloads only the pair it renders.
- The suite goes from 1208 to 1246 tests across 100 to 107 files (geometry, Mascot, SiteMascot,
  registry and picker, flags, Hero modes, NotFoundMascot) and Playwright gains two assertions in
  `e2e/views.spec.ts` (the About portrait is absent on a flag-less build; the 404 shows a rotating
  mascot and reacts to a click).

### Changed
- First-load JavaScript for `/` is **1,188,350 B**, 4.6 KB below v3.14.0: the root `not-found.tsx` is
  a client component whose graph Next bundles into the shared layout chunk, so the 404 mascot module
  is loaded with `dynamic()` behind a same-size fallback and the flag readers live in an image-free
  `src/lib/mascot-flags.ts`; the sheet registry never reaches a shared client chunk.
- `src/types/next-image-assets.d.ts` references Next's image types so a bare `tsc` (CI types before
  it builds; `next-env.d.ts` is git-ignored) can see static `.webp` imports.

## [3.14.0] — 2026-10-21

**Minor** — the home page now shows the tools behind the case studies as a wall of brand glyphs, and the
About page's skills grid carries the same glyphs, so a visitor can see *with what* the work was built
without reading a list. It is a minor because the home page gains a section (every visitor sees it, the
page's HTML grows by about 42 KB raw) and `/about` changes how 22 of its 34 skill chips render; no route,
API, flag or environment variable changes.

### Added
- **A "Stack" section on the home page, after Featured Projects** (#318). One flat, wrapping wall of
  40 px tool glyphs for the 22 tools in `profile.skills` that have one (19 brand marks from Simple Icons
  16.35.0, CC0, with the Apache Kafka, OpenTelemetry and Angular credits kept; neutral lucide glyphs for
  AWS, gRPC and ChromaDB, which have no freely licensed mark). Glyphs are muted at rest and take the brand
  colour on hover and keyboard focus, with per-theme overrides for the ten brands that fail 3:1 against a
  theme's background. Each tile is one external link with one accessible name, a 56 px hit target and the
  accent focus ring; below `sm` a mono caption appears under every tile because tooltips never open on
  touch. The list is derived from `profile.skills` in `src/lib/stack.ts`, so the wall, the résumé Skills
  block, the Play skill tree and the chat corpus cannot drift (`src/lib/stack.test.ts` fails on any
  entry that is not a profile skill). **Operator-visible:** nothing to configure; the section is a server
  component and adds 0 B of client JavaScript (first-load for `/` stays 1,183,605 B).
- **Glyph skill chips and anchors on `/about`** (#319). "What I work with" renders a 14 px glyph before
  every skill that has a Stack entry (same marks, same hover colour); concept skills stay text-only. The
  `// skills` and `// uses` sections gain the ids `#skills` and `#uses`, and the home wall ends with
  "See the full list, grouped by area" pointing at `/about#skills`. **Operator-visible:** none.
- The suite goes from 1195 to 1208 tests across 97 to 100 files (`src/lib/stack.test.ts` 5,
  `src/components/home/stack.dom.test.tsx` 4, `src/components/skill-chip.dom.test.tsx` 4) and Playwright
  gains two assertions in `e2e/views.spec.ts`.

## [3.13.0] — 2026-10-02

**Minor** — a cached FAQ answer, and the reasoning summary stored with it, now lasts until the next deploy or
its 24 h TTL instead of until the next cold start of any function, so the replay added in 3.12.0 works for the
whole window it was meant for. The cache tags each entry with the id of the deployment that wrote it. It is a
minor because a visitor is served the same cached answer for hours instead of minutes and an operator sees a
different tag in every entry; the first deploy flushes the cache once.

### Changed
- **FAQ-cache entries are tagged with the deployment that wrote them, not with a stamp re-written at every
  process start** (#307). `register()` wrote `anvilry:corpus:built_at` at every production process start, so a
  cold start of any function, a new instance or the post-deploy canary retired every cached answer and the
  reasoning stored with it (3.12.0 said "until the next production process start"). The tag is now the running
  process's own `VERCEL_DEPLOYMENT_ID`: an entry is a hit only under the id that wrote it, so a cold start
  changes nothing, and a deploy, a rollback or a preview never serves another deployment's answers. The key is
  still the question alone, so there is one slot per question and the later write replaces the earlier: a
  rolled-back deployment regains only the questions nobody has answered since, and a preview that answers
  production's question replaces production's entry (served to nobody but itself). A host that gives no
  deployment id keeps the stamp as the tag. **Operator-visible:** nothing to configure. The first deploy of
  3.13.0 flushes the cache once (old entries carry a timestamp, which matches no id), and 3.12.0 and 3.13.0 never
  serve each other's entries, so a rollback across them costs one flush. The `[config]` log line gains the boolean
  `deployment_id` (`false` means a function did not get the variable and behaves as 3.12.0 did). The stamp still
  feeds the dashboard's Corpus age tile, whose caption now reads "Last process start" (it never was the last
  deploy). `make health` sends `X-Chat-Skip-Cache`, so it reaches the model and plants no cache entry.
- **The `/api/error` suite no longer writes to the real Redis** (#308). The route appends every accepted
  report to the capped list `anvilry:errors:recent`, and `pnpm build` runs the suite with the Vercel
  environment's Upstash credentials, so every build that carried them pushed five fake client errors into the
  real list (measured against a loopback listener: 5 requests before, 0 after). The suite now mocks the
  singleton and asserts what the route writes. **Operator-visible:** the fake entries that earlier builds
  pushed stay in that list until newer reports push them off (it keeps 50, and nothing in `src/` reads it);
  they carry the url `https://anvilry.test/notes/foo`.
- The suite goes from 1148 to 1195 tests across 96 to 97 files (`chat-cache.test.ts` 85 to 98, the new
  `instrumentation.test.ts` 23, `api/error/route.test.ts` 12 to 23); the normalize-question timing guard
  goes from 100 ms to 1 s, so a loaded build machine cannot fail a deploy on it.

## [3.12.0] — 2026-10-02

**Minor** — a repeated first-turn question that the FAQ cache answers now shows the reasoning its first answer
was written with, so the 3.11.0 note that such a question "still carries no reasoning" no longer holds. The
cache entry gains an optional `reasoning` field, an exact hit's response opens like a live one, and the
`chat.cache` hit event gains one attribute. It is a minor because a visitor sees a different response to a
repeated question and an operator sees a different entry and event.

### Added
- **An exact-tier FAQ-cache hit replays the reasoning summary stored with its answer** (#303). The entry keeps
  the summary the model streamed before the answer (control bytes stripped, trimmed, at most 4,000
  characters), and the hit sends it ahead of the answer in the framing of a live stream, so the Chat view
  shows a collapsed toggle, "Thought for a moment" where the first ask reads "Thought for Ns"; the Classic
  widget and the voice view still show and speak the answer only. The summary is the model's own planning
  note, shown as written, and it can quote the question, which sets three limits: it is stored only when the
  normalized question is at most 200 characters, only an exact-tier hit replays it (a semantic hit answers a
  merely similar question), and `EXTENDED_THINKING=false` stops the replay. It never reaches telemetry, which
  gets a boolean. **Operator-visible:** nothing to configure. v3.11.0 ignores the new field, so a rollback
  needs no cache flush. The `chat.cache` hit event gains `reasoning_replayed`; the summary lives for the 24 h
  TTL and goes with its entry on `POST /api/admin/faq-cache/purge`. A stored entry lasts only until the next
  production process start: `register()` re-stamps `anvilry:corpus:built_at` on every cold start or new
  instance, not only on a deploy (the docs said "a deploy"), so a replay only happens between two such starts.

### Changed
- **The Upstash `, command was:` echo stays out of the cache's error events and the purge result** (#303). For
  a failed `SET` that echo is the whole entry, answer and summary. The cache's `server.error` event is now cut
  at it and capped at 300 characters, the admin purge returns its failure message through the same cut (its
  503 body carried the raw text), and a non-string error message is turned into text before the cut.
- The suite goes from 1064 to 1148 tests across 96 files (`chat-cache.test.ts` 44 to 85, `route.test.ts` 24 to
  46, `llm.test.ts` 151 to 159). The new tests state the kill switches they need instead of inheriting the
  build's environment, so flipping `EXTENDED_THINKING`, `FAQ_CACHE_ENABLED` or `NEXT_PUBLIC_EXTENDED_THINKING`
  in Vercel cannot fail the build (two older tests are pinned too). The docs index moves to 3.12.0 with its
  scale rows re-measured.

## [3.11.0] — 2026-10-01

**Minor** — `LLM_THINKING_EFFORT` takes the five levels Sonnet 5.x accepts, so Sonnet 5.5 can show its
reasoning on every question (`xhigh`), and the chat route may run 60 s. The requests the model gets change only
when the variable holds `high`, `xhigh` or `max`, which v3.10.0 ignored. It is a minor because it adds values
and changes two limits, the `max_tokens` floor at high efforts and the route's `maxDuration`.

### Added
- **`LLM_THINKING_EFFORT` accepts `high`, `xhigh` and `max`** (#300), next to `low` and `medium` (exact, lower
  case; anything else is ignored). Bedrock's own 400 lists the levels each model takes (read 2026-10-01):
  Sonnet 5 and 5.5 accept all five, Sonnet 4.6 all but `xhigh`. A 400 is not fallback-eligible, so `xhigh` is
  sent as `max` to any model that is not Sonnet 5.x instead of ending every request in the apology. Measured on
  Sonnet 5.5 with the production prompt (90 calls over 15 questions, among them a greeting, an injection
  attempt and nonsense): `low` reasoned on 1 of 15 calls, `medium` on 3 of 15, `high` on 16 of 25, `xhigh` on
  30 of 30 (first answer text after 4.1 s on average, 7.6 s for the slowest) and `max` on 5 of 5 (10.3 s on
  average, 20.5 s for the slowest).
  **Operator-visible:** `LLM_THINKING_EFFORT=xhigh` makes Sonnet 5.5 show a reasoning summary in the Chat view
  on every question and start its answer about 2-3 s later (the Classic widget shows "Thinking…" meanwhile, and
  the voice view speaks the answer only). The "Avg LLM latency" tile and its TTFT line count that time, and a
  question costs about $0.002 more than at `medium` (reasoning is billed as output). A first-turn question
  answered from the FAQ cache still carries no reasoning. The setting reaches every thinking-capable model:
  Sonnet 4.6 runs at `max`, 5.9 s to its first text on average.

### Changed
- **The `max_tokens` floor that reasoning and answer share follows the effort** (#300): 2048 (4096 on Sonnet
  5.x) at `low` and `medium` as before, 8192 at `high`, 16000 at `xhigh` and 32000 at `max`, and a larger value
  from the caller is never lowered. The 16000 applies on Sonnet 5.x; a model that gets `xhigh` clamped to `max`
  uses 32000. In the 90 calls output stayed under 1,000 tokens up to `xhigh` and reached 2,902 at `max`; ten
  concurrent `xhigh` calls reached 1,125.
- **The chat route's `maxDuration` goes from 30 to 60 s** (#300), so a reasoning run plus a 4.6 fallback at
  `max` fits. The 15 s attempt timeout covers only the wait for the response headers, the SDK makes up to three
  tries per rung, and after the headers only `maxDuration` ends a stalled stream; the docs now say so.
- The suite goes from 1021 to 1064 tests across 96 files (`llm.test.ts` 114 to 151, `route.test.ts` 18 to 24),
  and the docs index is relabelled to 3.11.0 with its scale rows re-measured.

## [3.10.0] — 2026-10-01

**Minor** — Sonnet 5.5 (the production primary) shows its reasoning, the fallback chain stops spending a request
on a model this account cannot invoke, `cost_usd` becomes correct, phone visitors get a neutral "AI" line again,
and the eval cron's answer parsing is corrected (the cron itself still cannot reach the app; see Fixed). Two
settings are added, and nothing changes in dependencies or content. It is a minor rather than a patch because an
operator can observe the chain, the reasoning and the cost figures change.

### Added
- **Reasoning summaries from Sonnet 5.x** (#296). Sonnet 5 and 5.5 return a `thinking` block with empty text
  unless the request says `display: "summarized"` (the default is `"omitted"`; the thinking tokens are billed
  either way), and at effort `low` Sonnet 5.5 did not reason on any of 8 measured questions, so the reasoning
  panel stayed empty. Sonnet 5.x now sends `{type: "adaptive", display: "summarized"}` with effort `medium`;
  every other model receives exactly the request it received before. That request was verified live for
  `global.anthropic.claude-sonnet-5-5` only: after enabling `LLM_USE_SONNET_5` or the direct API, ask one
  question and check that `fell_back` stays false. The `max_tokens` floor with thinking on is 4096 on Sonnet 5.x
  (2048 elsewhere, never lowered, reasoning and answer share it), and a `thinking_delta` that arrives after the
  answer has started is dropped.
  **Operator-visible:** easy questions are unchanged; harder ones show a summary and take a few seconds longer,
  about $0.0006 more per question on average, and the dashboard's time-to-first-token and average LLM latency
  tiles read higher on those questions because they count the reasoning time. Nothing changes while
  `EXTENDED_THINKING=false`.
- **`LLM_THINKING_EFFORT`** (#296): exactly `low` or `medium` (lower case) overrides the effort on every
  thinking-capable rung; anything else, `high` included, is ignored. Set `low` to make Sonnet 5.5 stop reasoning
  in practice. Unset means `medium` on Sonnet 5.x and `low` elsewhere. `make env-check` reports it.
- **`LLM_USE_OPUS_FALLBACK=true`** (#296) puts Opus back as a rung right behind the primary. It is off by
  default, only the exact string `"true"` enables it, and the IAM policy needs the Opus profile only with it.
  `make env-check` reports it.
- **`src/lib/llm-pricing.ts`** (#296): the five Bedrock model ids the chat can call under any flag combination
  (two of them in the default chain) priced from AWS's own on-demand list prices (AWS Price List offer
  `AmazonBedrockFoundationModels`, version 20260930001912, us-east-1, USD per million tokens). `us.` ids are
  billed at the Regional CRIS rate, exactly 1.10 times Global, and `global.` ids at the Global rate; cache
  writes are priced at the 1-hour rate the chat route requests. A model without a row, which includes every
  direct-API id, returns nothing and the `llm.attempt` event carries no `cost_usd` instead of a figure at
  another model's rate.
- **A neutral "AI assistant" cue** (#297). v3.9.0 removed the only visible text on a phone saying the answers
  are AI-generated. Five pieces of copy now say it without naming a model, vendor or host: the Chat view intro
  opens "I'm an AI assistant grounded in real projects …", the caption under the composer (Chat view and the
  Classic "Ask my portfolio" widget) reads "AI assistant · grounded in real work · may simplify details", the
  widget greeting opens "Hi! 👋 I'm an AI assistant.", the voice idle hint says it, and the voice dialog's
  screen-reader description says "the portfolio's AI assistant". The caption, the hint and the name check are in
  `src/components/chat/ai-disclosure.ts`; the intro, the greeting and the dialog description are inline in their
  own components. A bare "AI" beside the header icon was tried and rejected: at 390px it wrapped "Back to
  Classic" onto two lines. Left alone: the desktop voice panel starts listening at once, so it shows the
  in-conversation hint and no AI wording of its own; and the system prompt, which still says to answer "as if
  you are Sairam" (a production probe on 2026-10-01 had the bot say it is an AI when asked, which is model
  behaviour, not a guarantee).
- **`answerFromBody()`** in `src/lib/llm-trace.ts` (#296): the visible answer of a complete `/api/chat` body
  (drop the reasoning block, then the trailing trace frame), for server-side readers.

### Changed
- **Opus is no longer in the default fallback chain** (#296). The default is Sonnet 4.6 then Haiku, and with a
  Sonnet 5 or 5.5 primary it is the primary, Sonnet 4.6, then Haiku. This account denies the Opus family, so the
  old second rung spent a round trip on a guaranteed 403 before Haiku got the request.
  **Operator-visible:** no more 403 `llm.attempt` events for Opus, and a failing 5.5 is now backed up by Sonnet
  4.6 instead of Haiku.
- **`cost_usd` and the dashboard's cost tiles use the verified prices** (#296). Sonnet 5 and 5.5 were priced as
  Sonnet 4.6; Sonnet 4.6 was priced at the Global rate although its `us.` profile bills 10% more, Haiku 4.5 at
  Haiku 3.5 numbers and Opus 4.6 at Opus 4 numbers; cache writes were priced at the 5-minute rate although the
  route asks for 1 hour.
  **Operator-visible:** the 24 h window mixes old and new `cost_usd` for a day. Sonnet 4.6 reads about 10%
  higher on cache-read turns and about 60% higher on turns that write the cache (the 1-hour write rate is $6.60
  per million, it was priced at $3.75); Sonnet 5.5 reads about a third lower on cache-read turns and about the
  same on cache-write turns. The "Est. cost (24h)" tile shows $0.0000 for an unpriced model (unknown, not free).
  Its "saved … by caching" figure is recomputed from usage, so it changes for the whole window at once: it is
  now summed per attempt at that model's own rate (full input price minus the cache-read price) instead of a
  flat $0.30 per million tokens, which raises it about 6 times on Sonnet 5.5 traffic and about 10 times on
  Sonnet 4.6. `global.` model ids are shortened in the dashboard like `us.` ones.
- Both chat captions use `text-fg-muted` (#297; about 7.4-7.9:1 contrast, where `text-fg-subtle` measured
  4.7-4.9:1).
- The suite goes from 864 to 1021 tests across 96 files (94 before), and the docs index is relabelled to 3.10.0;
  the areas #296 and #297 touched were updated, and the scale, coverage and test counts in
  `docs/index/README.md` were re-measured.

### Fixed
- **The eval cron's answer parser read every answer as empty while extended thinking is on, which is the
  default** (#296). It cut the `/api/chat` body at the first `U+001E`, but every body starts with the thinking
  sentinel (`U+001E U+0001`) whether or not the model reasons, so a run that reached the app scored each of the
  12 golden pairs, the two injection pairs included, as an empty answer and failed. The cron now uses
  `answerFromBody()`. Checked end to end against a mock model: the old parser scored 0 of 12, this one 12 of 12.
  (The mock answered the email question with the string that pair expects. The pair expects "sairamugge", which
  the published address `uggesairam0000@gmail.com` does not contain, so a healthy run against the real site
  would score 11 of 12.)
  **Operator-visible: nothing yet.** The cron builds its base URL from `VERCEL_URL`, the generated deployment
  host, and this project protects those hosts with Vercel Authentication: a probe on 2026-10-01 got 401
  "Protected by Vercel Authentication" from that host for `POST /api/chat`, while a GET on the public alias gets
  the route's 405, so the alias does reach the app. So the 12 requests are refused before they reach the app,
  and the admin "Eval pass rate" tile will keep recording 0 of 12 (the next run is Monday 2026-10-05 09:00 UTC)
  until the cron calls the production alias, as the health-check cron already does (`probeBase()` in
  `src/lib/health-expectations.ts`). That change is not in this release (`DEPLOY.md` section 7).

## [3.9.0] — 2026-10-01

**Minor** — two things a visitor could see are removed, and one accessibility label stops naming the
model. Nothing is added, no setting changes, and nothing in dependencies, content or API contracts.
It is a minor because both removals are visible behaviour and the optional discovery badge now counts to 4.

### Removed
- **The `Answered by <model> · <provider>` line under every chat answer** (#291). `ChatMessages` was the
  only place that rendered it; the line, its `friendlyModel` helper and the `showBadge` condition that
  gated it are gone, and the answer footer is now the read-aloud ("Listen") toggle alone, under the same
  conditions as before. The `↳ primary unavailable` prefix lived in the same element, so it is gone too.
  **Operator-visible:** a visitor can no longer see that a fallback rung answered. The trace frame still
  carries `model` and `fellBack` (visible in devtools or `curl`, never in rendered or spoken text) and
  `llm.attempt` telemetry still records `fell_back`, so a primary that has quietly degraded to Haiku (see
  the 3.8.0 note) now shows only there, e.g. in the admin dashboard's Fallback rate tile. Left alone: the
  dashboard still shows model names, `use-chat` still stores `model` and `fellBack` on each message, a
  visitor who asks may still get a model name from the bot (the system prompt does not specifically
  withhold it; not tried live), and on phones the "AI Concierge" header label is screen-reader-only, so no
  visible text says the answers are AI-generated. A neutral cue that names no model is an open decision.
- **The Konami-code easter egg** (#292). The ↑↑↓↓←→←→ B A sequence no longer opens the "You know the code."
  card, and the Konami mentions are gone from the Developer-view hint and from the DevTools console
  greeting. The console greeting itself, the hidden `secret` / `uses` / `now` terminal commands, `about`
  and the `personal.ts` content are unchanged.
  - The `"konami"` discovery slot (the fourth of five) is gone from `DiscoveryKey` and `ALL_KEYS`, so the
    exploration badge (`NEXT_PUBLIC_DISCOVERY_BADGES`, off by default) reads `★ N/4` instead of `★ N/5`. A
    `"konami"` value already in a returning visitor's localStorage is filtered out on read; that visitor's
    count simply falls by one, and no migration was needed.

### Changed
- The streaming reasoning block's `aria-label` read "Claude's live reasoning" and now reads "Live
  reasoning" (#291), so the model family is no longer in the DOM or read out by screen readers.
- The command palette's "Unlock all discoveries" hint takes its number from `DISCOVERY_TOTAL` instead of a
  literal, and the flag description (`flags.ts`, `/.well-known/vercel/flags`), the `.env.example` comment
  and `make flags-beast` now say N/4 (#292).
- The suite goes from 859 to 864 tests across 94 files: four for #291, and for #292 the easter-egg test
  rewritten for the greeting, a new `discovery-store.dom.test.ts` (total of 4; a legacy stored `konami`
  ignored) and one palette test that pins the derived count.
- The docs index is relabelled to 3.9.0; the areas #291 and #292 touched were updated (chat answer
  footer, easter-egg and discovery-badge sections, file and test counts), the counts elsewhere were not.

## [3.8.0] — 2026-09-30

**Minor** — one behaviour fix in the chat model chain, one consequence of it that the chat route now
guards against, and one new opt-in setting. With `LLM_USE_SONNET_5_5` unset, which is the default, the
request sent to every model in the chain is unchanged; what changes is what happens after a rung fails.
It is a minor rather than a patch because an operator can observe that change, and because it adds a
setting.

### Fixed
- **A failing primary model no longer ends in "Sorry, something went wrong" when a rung in the middle of
  the chain is IAM-denied** (#287). This account hard-denies the whole Opus family with an identity-policy
  deny, which Bedrock reports as a `403` whose message says `… is not authorized to perform … with an
  explicit deny …`. `isFallbackEligible` treated every 403 as terminal, so the Opus rung ended the chain
  and the Haiku rung was never tried: any Sonnet failure (429, 5xx, timeout) surfaced the apology.
  A 403 now advances the chain when its message names a per-model deny (`MODEL_DENIED_MARKERS`, or an
  existing `MODEL_UNAVAILABLE_MARKERS` entry). A credential 403 (invalid or expired token, signature
  mismatch) still ends the chain at once, and once any text has been sent an error is still terminal.
  Marker matching also folds typographic apostrophes, which AWS uses in some messages.
  **Operator-visible:** the failure is now quiet. The reply comes from Haiku, the UI shows "primary
  unavailable" and the trace frame carries `fellBack: true`; watch `fell_back` and `attrs.status` 403 in
  `llm.attempt`, because a primary that is misconfigured for IAM degrades to Haiku answers instead of
  failing loudly. The apostrophe fold applies to 400s as well, so a 400 reading `You don’t have access
  to the model…` with a typographic apostrophe now falls through where it used to end the chain.
- **An answer served by a fallback rung is no longer written to the FAQ cache** (#287). The write-through
  cached any clean success, and a cache hit replays it for 24 hours as the normal answer (trace frame
  `fellBack: false`). Haiku was unreachable on this account before the fix above, so this never mattered;
  with it, one Sonnet 429 or 503 on a first-turn FAQ question would have stored Haiku's answer and served
  it to every visitor for a day, after Sonnet had recovered. Only an answer from the primary rung is
  written through now. The visitor who triggered the fallback still gets their answer.

### Added
- **`LLM_USE_SONNET_5_5=true` makes Claude Sonnet 5.5 the primary rung** (#287). It is off by default, only
  the exact string `"true"` enables it, and it takes precedence over `LLM_USE_SONNET_5`. The Opus and Haiku
  rungs are unchanged.
  - Bedrock serves 5.5 only through the global inference profile: the id is
    `global.anthropic.claude-sonnet-5-5`, there is no `us.` profile, and a request may be processed outside
    the US regions. The direct-API id is `claude-sonnet-5-5`; that path is unverified because no
    `ANTHROPIC_API_KEY` is provisioned.
  - Sonnet 5.5 rejects `thinking: {type: "disabled"}` with a 400, so the thinking-off request is now chosen
    per model (`thinkingOff()`): `{type: "between_tools"}` for 5.5 and `{type: "disabled"}` for every other
    model, as before. Both mistakes (a `us.` id, the `disabled` shape) would have been read as "model
    unavailable" and skipped the primary silently, which is why the tests pin them.
  - IAM: a global profile needs three allows — the profile, the regional model, and the region-less model
    under `aws:RequestedRegion` = `unspecified` (`DEPLOY.md`). Without them the primary answers 403 and
    Haiku answers every request.
  - There is no `BEDROCK_PRICE` row for 5.5 (or for Sonnet 5), so `cost_usd` is priced as Sonnet 4.6.

### Changed
- `make env-check` prints both Sonnet flags. The example IAM policies in `DEPLOY.md` and `VOICE.md` now
  show the account id in inference-profile ARNs, which they omitted.
- `llm.test.ts` grows from 30 to 71 tests (an eligibility truth table, IAM fall-through chains, a 403 that
  stays terminal once bytes are sent, and the per-model thinking shape), `route.test.ts` from 9 to 10 (the
  cache gate), and the suite from 817 to 859 tests.
- The docs index is relabelled to 3.8.0; the areas #287 touched were updated, the counts elsewhere were not
  re-measured.

## [3.7.0] — 2026-09-30

**Minor** — a hardening and correctness pass. No new features, dependency changes or content changes;
most of the diff is internal (shared auth helpers, per-class rate-limit buckets, regression tests, dead
code removed, and a documentation re-derivation). It is a minor rather than a patch because a few
behaviours that operators and integrators can observe do change: the rate-limit budget, admin and cron
auth, what a build publishes while `NEXT_PUBLIC_NOTES_ENABLED` is off, and one command-palette entry.

**With `NEXT_PUBLIC_NOTES_ENABLED=true` — how production runs — the published site content is
unchanged**: the note fixes below only take effect when the flag is off (its default), and the sources of
`llms.txt`, `llms-full.txt`, `feed.xml`, `sitemap.xml`, the `.md` endpoints, note OG images and the MCP
tools are either untouched or changed only behind that flag. Everything else changes who is admitted, one
client-side palette entry, or code and docs that serve no response.

### Security
- **One constant-time credential check for the admin dashboard, applied at every layer** (#281).
  `src/proxy.ts` compared unsalted SHA-256 hex strings with `!==`, `requireAdmin` carried its own copy of
  the check, and `/admin/telemetry` had no auth of its own. `isAdminAuthorized` in
  `src/lib/admin-auth.ts` is now the single check (SHA-256 digests through `timingSafeEqual`), called by
  the proxy, by `requireAdmin` (the FAQ-cache purge route, which sits outside the proxy matcher) and by
  the telemetry page, which re-checks on its own and calls `notFound()` before any Redis read so it stays
  protected if the proxy matcher is ever bypassed or changed. This is defence in depth and no exploit is
  claimed: correct credentials behave exactly as before, and an unset `ADMIN_PASSWORD` still denies
  everything.
  **Operator-visible:** with `ADMIN_PASSWORD` unset, every `/admin/*` request now logs
  `[admin-auth] ADMIN_PASSWORD is not set`; the proxy used to answer 401 silently.
- **One fail-closed, constant-time `CRON_SECRET` check for all five cron routes** (#280). `eval`,
  `health-check`, `github-sync`, `seo-audit` and `content-audit` each carried their own copy that
  compared the `Authorization` header with `!==`. They now share `unauthorizedUnlessCron` in the new
  `src/lib/cron-auth.ts` (SHA-256 digests through `timingSafeEqual`; an unset `CRON_SECRET` authorises
  nothing), and the 401 response is unchanged.

### Fixed
- **Voice and error-beacon traffic could 429 the visitor's own chat** (#280). One 8-per-60-s per-IP
  bucket was shared by `/api/chat`, `/api/tts`, `/api/tts-google`, `/api/transcribe` and `/api/error`, so
  per-sentence TTS or an error-beacon loop could use up the budget a visitor needs for chat. There are
  now three independent buckets — `chat`, `voice` (`tts` + `tts-google` + `transcribe`) and `beacon`
  (`/api/error`) — each still 8 requests per 60 s per IP, and `checkRateLimit(req, cls)` takes the class
  as a required argument so a new route cannot silently share one.
  **Operator-visible:** one client can now make up to 24 requests a minute across the three classes (8
  each) where it used to get 8 in total. `chat` keeps its `anvilry:chat` Redis key prefix so live
  counters carry over; `voice` and `beacon` add `anvilry:voice` and `anvilry:beacon`. The limits are not
  retuned, and the limiter still fails open when Upstash is unconfigured or errors.
- **The weekly eval cron competed with visitors for the chat budget** (#280). Its 12 sequential
  `/api/chat` calls run back to back with no pause and counted against the same per-IP budget, and a
  response that is not `ok` scores the question as a failure, so later questions could fail on a 429
  rather than on the answer. A request carrying a valid `CRON_SECRET` bearer now skips the limiter (in
  every class) and the eval route sends that bearer on its chat calls. This removes the self-throttle
  only.
- **Notes leaked from every machine-readable surface while `NEXT_PUBLIC_NOTES_ENABLED` was off** (#279).
  With the flag off (the default, and what CI runs) the `/notes` pages 404, but `feed.xml`, `llms.txt`,
  `llms-full.txt` (which is the chatbot corpus), the MCP `list_all_content` and `get_content_item` tools
  and both raw-markdown handler sets (`/notes/<slug>.md` and `/api/md/notes/<slug>`) still published
  them. `allNotes` in `src/lib/content.ts` is now empty while the flag is off, so everything derived from
  it follows; the `/notes` route files read a new ungated `publishedNotes` instead, because
  `generateStaticParams` must return at least one entry under `cacheComponents`, and the pages still 404.
  Articles whose only destination is a note (a `linkedNote` and either no `externalUrl` or one pointing
  at our own `/notes/`) are hidden in that state — today `tombstone-v1-2-devto` and the native
  `how-dns-works` essay, whose `how-dns-works-devto` cross-post remains — and so leave every list built
  from `allArticles`; `llms.txt` no longer links `/notes/<linkedNote>`. `/notes/<slug>/opengraph-image`
  renders the generic card instead of the note's title and date. The `/stats` "Articles & notes" count and
  the `seo-audit` and `content-audit` crons stop counting notes too.
  **No effect where the flag is on** (production serves `/notes` today): a flag-on case in the new
  `notes-dark.test.ts` pins that every surface still publishes notes, and per #279 seven of its eight
  cases failed on the pre-fix code.
- **The command palette could open a second talk-mode session on the Voice view** (#282). That view
  already owns the microphone and the header orb is inert there, but the palette's "Start voice
  conversation" entry checked only for speech-recognition support and the modal talk surface, so it
  could start a second session competing for the mic. The orb and the palette now share one predicate,
  `isVoiceViewActive(view)` in `voice-surface-mutex.ts`, and the entry is not offered on that view.
  Client-side only.
- **A non-ASCII `ADMIN_PASSWORD` was rejected by the admin proxy** (#281). The proxy decoded the Basic
  credentials with `atob` (Latin-1) while `requireAdmin` decoded UTF-8; the shared check decodes UTF-8
  everywhere. ASCII passwords are unaffected.

### Changed
- **Bundle-gate sanity floor** (#283): `MIN_ROUTES` in `scripts/bundle-budget.mjs` goes from 16 to 17,
  the 16 `page.tsx` routes plus `/_not-found`, so a route record dropping out of Next's diagnostics
  artifact now fails the gate instead of passing on a floor one short. The byte ceiling
  (`MAX_FIRST_LOAD_BYTES`) is untouched.
- **Tooling defaults** (#283): `.gitignore` now ignores two local harness artifacts
  (`.claude/proven-config.json`, `.claude/.proven-config-version`), and the `ship-change` workflow
  defaults its base branch to `develop`, where PRs actually go, instead of `main`.
- **Test robustness** (#279): `notes.test.ts` now asserts its draft-exclusion, newest-first and
  parseable-date checks over `publishedNotes`, because `allNotes` is empty in CI's default
  configuration and the loops would have checked nothing; and the flag-off case of
  `notes-dark.test.ts` no longer pins `tombstone-v1-2-devto` (giving it a real `externalUrl` would
  fail the deploy, as `vitest run` is chained into `pnpm build`). The flag-on case still pins it.
- **Documentation re-derived against the code** (#284): `docs/index/` (all 17 files), `CLAUDE.md`,
  `ARCHITECTURE.md`, `README.md`, `DEPLOY.md`, `TELEMETRY.md`, `VOICE.md`, `SECURITY.md`,
  `docs/configuration.md`, the contributing guide and the docs, domain-loop and signals READMEs were
  re-checked against the tree and the claims that had drifted were corrected. Examples confirmed against
  `main`: the terminal has 32 commands (the docs said 31); the telemetry retention trim runs on roughly
  1-in-20 emits, not on every emit; and `README.md` and `ARCHITECTURE.md` did not mention the
  `/decisions` page or the `list_decisions` MCP tool. `CLAUDE.md` and `ARCHITECTURE.md` now state their
  base commit and prefer symbol names to line numbers, to slow the drift. Four code comments that
  repeated the same stale claims were corrected (comment-only: `scripts/bundle-budget.mjs`,
  `src/components/json-ld.tsx`, `src/instrumentation-client.ts`, `src/lib/telemetry/with-trace.ts`).
- **Citation gate:** `scripts/check-index-citations.mjs` verified 2,812 of 2,812 citations with no
  errors or warnings after the re-derivation. Note that `docs/index/.citations.json` was regenerated from
  the verified prose, so — as in 3.6.0 — a green run is not independent evidence the prose is right, and
  about 3,250 context-relative citations are not machine-checkable.
- **`.env.example` and `make env-check` no longer misdescribe two variables** (#284).
  `TELEMETRY_ENABLED=false` was described as disabling all event emission, but the only read in `src/` is
  the `/api/error` beacon route, so it is a browser-beacon kill switch only and server-side spans keep
  emitting. An unset `ADMIN_PASSWORD` was described as rendering setup instructions; it locks `/admin/*`
  out (a bare 401 from the proxy, and the page falls back to `notFound()`). Wording only.

### Added
- **Regression coverage for each fix** (#279–#282): eight new test files (85 → 93 under `src/`) covering
  the dark-notes surfaces (with a flag-on case), cron auth on all five routes, the rate-limit
  route-to-class mapping, the admin proxy, the telemetry page and the purge route, plus extended
  rate-limit, admin-auth and command-palette tests.

### Removed
- **Four unreferenced pieces of code** (#283): `src/components/article-card.tsx` (`ArticleCard`),
  `src/components/ui/button.tsx`, `src/components/ui/empty-state.tsx` and the `ArticleJsonLd` export of
  `src/components/json-ld.tsx`. None had an importer anywhere in `src/`, `e2e/`, `scripts/` or
  `content/` (re-checked on this tree), so nothing user-visible changes.

## [3.6.0] — 2026-08-21

**Minor** — a correctness and CI-integrity pass. Not a feature release, but **OG image output changes** for `devto`/`hashnode` articles, which makes it a public-artifact change rather than a patch (the same reasoning as 3.5.0).

### Fixed
- **`pnpm install --frozen-lockfile` exited 1 on pnpm 11**, so anyone cloning with the current
  default pnpm could not install the repo — and pnpm 11 also **rewrote the tracked
  `pnpm-workspace.yaml`**, seeding `allowBuilds` with the placeholder `set this to true or false`
  (written BY the failing run, not the cause of it):
  `[ERR_PNPM_IGNORED_BUILDS] Ignored build scripts: esbuild@0.25.12, unrs-resolver@1.12.2`.

  pnpm 11 **removed** `onlyBuiltDependencies` / `ignoredBuiltDependencies` in favour of the boolean
  `allowBuilds` map (pnpm.io/settings/build); it does not consult them and prints no warning. Do not
  cite `pnpm config get onlyBuiltDependencies` as evidence that it does — `pnpm config get` echoes
  ANY key present in the file, including one that does not exist.

  Measured on a one-install-script fixture, `allowBuilds` alone and no legacy keys: **11.17.0 ok ·
  10.34.5 ok · 10.28.0 ok · 10.27.1 EXIT 1**. CI pins `version: 10` → latest-10 (10.34.5), so the
  legacy lists are dead config for CI and survive only for pnpm <=10.27. Fixed at
  `pnpm-workspace.yaml:55-58`; both majors install clean, lockfile byte-identical.

  **Same blind spot as v3.5.0's `pnpm`-field migration, one key later**: *CI passes* is not *it installs*.

- **8 of 14 article OG cards rendered the generic `> article` label**, and two more label maps could
  drift the same way. `SOURCE_LABEL` in `articles/[slug]/opengraph-image.tsx:19-26` and `SOURCE_LABELS`
  in `articles/[slug]/page.tsx:14-30` were both `Record<string, string>` and had drifted two members
  behind `velite.config.ts:102`'s `source` enum: `devto` (7 published) and `hashnode` (1 published)
  fell through the `??` fallback. Both are now keyed by `ArticleSource`, making an omission a `tsc`
  error — verified, not assumed: widening the Velite enum alone yields `TS7053`/`TS2741` and exit 2,
  because `.velite/index.d.ts` derives `Article` from `typeof import("../velite.config.ts")`, so the
  enum edit alone changes the type with no `pnpm content` step. The two sibling maps
  (`platform-badge.tsx:13`, `articles/page.tsx:25`) were already `Record<ArticleSource, …>`, which is
  exactly why tsc caught drift there and structurally could not in these two.
  **No test added — the key type is the guard.**

  **Scope, stated honestly — no article page serves our own og tags today.** `articles/[slug]/page.tsx:59`
  redirects every non-native article that has an `externalUrl`, and all 13 published external articles
  have one, so those return 307 and an unfurler following the redirect gets the *publisher's* card. The
  only remaining article, `how-dns-works` (native), returns **404** in production — it is notes-only and
  `NOTES_ENABLED` is false — so it serves no og tags either. Verified live against
  `https://anvilry.vercel.app`. The corrected pixels are reachable at `/articles/<slug>/opengraph-image`,
  which is prerendered for all 14. **This is a correctness and drift-proofing fix with no
  currently-visible surface.** `page.tsx`'s gap is likewise latent rather than live:
  `velite.config.ts:103` declares `externalUrl` `.optional()` ("required for non-native" is a comment,
  not a constraint), so one omission would fall through `:59` and render a raw `devto`.

### Added
- **`ci.yml` job `install-pnpm-11`** (`ci.yml:124-171`) — the only job running a pnpm other than the
  pinned 10. Installs cold, fails on `git diff --exit-code` so a silent write to a tracked file is
  itself a build failure, then runs the guard below.
- **`src/lib/pnpm-build-allowlist-consistency.test.ts`** — two assertions: the spellings agree, and
  **every dependency declaring an install script has an explicit boolean**. The second reads the
  resolved tree, closing the gap the first is blind to. Mutation-verified 8/8.
- **`scripts/bundle-budget.mjs` + a `Bundle budget` step** in the `e2e` job, replacing the workflow
  removed below. Reads `.next/diagnostics/route-bundle-stats.json`, which `next build` emits with no
  flag but **only under Turbopack** — so it measures what ships. Asserts (a) every route's first-load JS
  stays under 1,285,000 B and (b) **three.js stays off the first-load critical path**, which a
  byte-total guard structurally cannot check: an eager `import * as THREE` moves ~876 KB onto every
  route while total emitted bytes barely move. A missing or malformed artifact **exits 1** by design.
  Mutation-verified 8/8; confirmed live in CI at 62,695 B headroom. Cross-OS variance measured, not
  assumed: macOS 1,220,794 B vs ubuntu-latest 1,222,305 B for `/` — 0.12% against 5% headroom.
- **`pnpm analyze`** (`velite --clean && ANALYZE=true next build --webpack`) — keeps
  `@next/bundle-analyzer` usable as a *local* module-attribution tool. It requires the explicit
  `--webpack` flag, and a `--webpack` build does not emit `route-bundle-stats.json`, so the budget gate
  correctly fails on one and names `--webpack` as the cause.

### Removed
- **`.github/workflows/bundle-analysis.yml`, retiring the `Bundle size` status check.** It ran **222
  times — 211 green, 11 red — and produced ZERO artifacts, ever.** Three independent causes, each
  sufficient: Turbopack is the Next 16 default so the webpack-only `@next/bundle-analyzer` no-opped
  (the workflow's own comment claimed the opposite); `nextjs-bundle-analysis` (last published 2023)
  reads the Pages-Router `build-manifest.json.pages`, which is `{"/_app": []}` here, so even fully
  wired it reports `{"raw":0,"gzip":0}`; and the `report` step that writes `__bundle_analysis.json` was
  never in the workflow, nor was a `nextBundleAnalysis` block ever in `package.json`.

  Precisely: it was **not** unfailable outright — install and build failures did go red, which is 9 of
  those 11. What it could never do was fail on a bundle *size*, because there was no threshold, and
  `if-no-files-found: warn` plus `continue-on-error: true` let a missing measurement pass silently.
  `main` is not branch-protected and the check was already absent from PR #155's rollup, so no gate
  anyone depended on is removed.

### Changed
- Index sections 10, 11, 12, 13, 14, 14b, 15 and README updated across two passes. Citation coverage is
  2,148 verified — but note that figure is **green by construction**: `.citations.json` is regenerated
  in the same commit as the prose it validates, so a clean run is not independent evidence the prose is
  right. The script says as much itself.

### Dependencies
- `flags` `4.2.0 → 4.3.0` (#140) — minor; also drops an unsatisfiable `@sveltejs/kit` optional peer that caused `ERESOLVE` noise.
- `@upstash/redis` `1.38.0 → 1.38.2` — patch.
- `web-vitals` `5.3.0 → 6.1.1` — **major**, but the three functions this repo uses (`onLCP`, `onINP`, `onCLS`) are unchanged in v6; the breaking changes are types and defaults. Dynamically imported from `src/instrumentation-client.ts`, so it reaches the browser despite being a devDependency.

## [3.5.0] — 2026-08-21

**Minor** — a correctness pass, not a feature release, but it changes behaviour so it is not a patch.

**Six live defects** found by indexing the tree at v3.4.2, each verified against production or
source before being fixed, plus the documentation corrections that make the repo's own claims match
its code, a per-file codebase index, and the pnpm-settings migration that stops pnpm 11 silently
dropping v3.4.2's security overrides.

Behaviour changes to be aware of: two **public artifacts** change (`llms.txt`,
`manifest.webmanifest`), **cron alerting semantics** change, and `/api/visit`'s client-IP
resolution changes. Details below.

### Fixed
- **`llms.txt` advertised a dead MCP transport.** It published `${BASE}/api/mcp/sse`, but the
  route sets `disableSse: true`, so that path 404s (verified live). The live endpoint is
  `/api/mcp/mcp`. The one file whose purpose is telling AI agents where the MCP server lives was
  pointing them at nothing. **Public artifact change.**
- **PWA manifest declared two screenshots that 404.** `/static/screenshot-{desktop,mobile}.png`
  with an empty `public/static/`. `screenshots` is optional in the manifest spec, so the entries
  are removed rather than faked. **Public artifact change.**
- **`/mcp` documented 7 of 9 registered MCP tools.** `list_all_content` and `get_content_item`
  were live and callable but absent from the only page an integrator reads. Now guarded by
  set-equality against the route's `registerTool` calls, so the build fails if they drift.
- **The health-check cron never reached the app at all.** It probed
  `https://${VERCEL_URL}` — the *per-deployment* host — and this project has Vercel deployment
  protection enabled for everything except custom domains. That host `302`s to Vercel SSO, and
  because `fetch` follows redirects by default the probe read **200 with ~478 KB of
  `vercel.com/login` HTML**. Measured: the deployment host redirects to `vercel.com/login`, while
  the `anvilry.vercel.app` alias returns the real `405`.

  Consequences, all now fixed:
  - **11 of 13 checks were scoring an auth wall as healthy.** `llms_txt` and `llms_full_txt` even
    passed their ">1000 bytes" body assertion — on the login page.
  - `mcp_get` was **falsely passing**, not failing. The standing `warn` came from
    `github_stats_api` and `resume_json_api`, whose `res.json()` throws on HTML.
  - Probing now resolves through `probeBase()`, which prefers
    `VERCEL_PROJECT_PRODUCTION_URL` (the production alias — the same variable Next uses for
    `getProductionDeploymentUrl()`) and only falls back to `VERCEL_URL`.
  - `probe()` sets `redirect: "manual"` and fails any `3xx`, naming Vercel SSO explicitly when it
    sees one. An auth wall can no longer masquerade as a healthy 200.
- **`mcp_get` expected the wrong status.** A plain GET on the Streamable HTTP endpoint answers 405
  unconditionally (mcp-handler's first branch — *not* a consequence of this project's
  `disableSse`). Expected status is now per-check via `@/lib/health-expectations`.
  **Changes cron alerting semantics** — the first post-deploy run reports real results for the
  first time, so a `warn` that appears then is pre-existing truth surfacing, not a regression.
- **`/api/visit` resolved the client IP from the spoofable end of `x-forwarded-for`.** It took the
  first segment (attacker-controlled) where `rate-limit.ts` and `with-trace.ts` take the last, and
  carried a comment asserting the wrong behaviour was correct. Not exploitable in production —
  the visitor counter is flag-off by default and the handler short-circuits on absent Redis before
  `clientIp` runs, and both copies read the unspoofable `x-vercel-forwarded-for` first — so this
  is a latent fallback inconsistency, not a live bypass.

### Changed
- Corrected documentation that contradicted the code: the `View` union has **six** members (not
  four); the terminal has **31** commands (not "~16"); no API route exports `runtime` and
  `maxDuration` is per-route (not a uniform 30s); five crons are scheduled (not one); the base URL
  is hardcoded in **19 files / 25 occurrences** (not four); `pnpm search-index` does not exist
  (only `make search-index`); `DEPLOY.md` had both Bedrock and Anthropic model chains **inverted**
  (both are Sonnet-primary). Also corrected two `CLAUDE.md` claims about test guards that do not
  guard what they say.
- Corrected in-code comments that misdescribed their own code, including a banner claiming a test
  "BLOCKS shipping" that the same file elsewhere admits is "NOT a hard build failure", and
  `@react-three/rapier` described as loaded when it is imported nowhere.

### Added
- Behavioural guards for each fix: MCP tool-documentation set equality, manifest asset resolution,
  `clientIp` cross-copy consistency (semantic allowlist, not a syntax pattern), health-check status
  expectations, and `llms.txt` endpoint/transport coupling. Each mutation-tested.
- `.gitignore` coverage for agent-tooling state (~5.9 MB, previously untracked *and* unignored).
- **A per-file codebase index** at `docs/index/` — 17 files covering all 393 manifest paths with
  zero gaps: a consolidated all-routes table, ten cross-cutting subsystem flow maps, an
  "if you change X, start at Y" cheat sheet, and an invariants/deploy-blocker ledger.
  Carries a documented limitation: 2,184 of its citations are context-relative and cannot be
  machine-verified, so it should be regenerated in one pass at a future release rather than patched.
- **Citation enforcement for that index.** `scripts/check-index-citations.mjs` fingerprints every
  resolvable `path:line` citation and re-verifies it, naming the file, the recorded line, the
  current line, and which index page cites it on drift. Wired as its own CI step — deliberately
  **not** part of `pnpm build`, so a stale document can never block a production deploy.
- **Node version pin:** `.nvmrc` (22) and `engines.node` (`>=22 <23`), matching the CI pin. Without
  it, a contributor on Node 26 got 9 failing tests and a red `pnpm build` with no explanation —
  Node exposes a native `localStorage` that is unavailable without `--localstorage-file`, and it
  collides with vitest's happy-dom global injection.

### Security
- **pnpm settings moved to `pnpm-workspace.yaml`.** pnpm v11 no longer reads the `pnpm` field of
  `package.json`, which is where v3.4.2's ten security `overrides` lived. Nothing was broken yet —
  the lockfile encoded them and CI pins pnpm 10 — but one `pnpm install` on pnpm 11 would have
  regenerated `pnpm-lock.yaml` without the `overrides:` block and silently reverted that security
  release, signalled only by a warning line that reads like boilerplate.

  Both pnpm 10 and 11 read the new location. Verified by regenerating the lockfile with each
  (**byte-identical** to the previous lockfile both times) and confirming all ten pins are applied
  in the resolved graph, not merely declared: `hono` 4.13.2 · `@hono/node-server` 1.19.17 ·
  `ip-address` 10.5.0 · `fast-uri` 3.1.5 · `js-yaml` 4.3.1 · `postcss` 8.5.23/8.5.26 · `sharp`
  0.35.3 · `body-parser` 2.3.0 · `brace-expansion` 1.1.18 and 5.0.9.

### Removed
- `@react-three/rapier` and `@react-three/offscreen` — declared dependencies with **zero imports**
  anywhere in `src/`. Deferred until the overrides migration made lockfile regeneration safe.
  Measured impact: 3 packages removed, 0 added, 1 version change
  (`@dimforge/rapier3d-compat` 0.19.2 → 0.12.0 — correct, since `@types/three` requires 0.12.0 and
  was the only remaining consumer).

## [3.4.2] — 2026-08-15

**Security patch.** Resolves all 23 open Dependabot advisories across 10 packages, 11 of them
high severity. Also wires E2E into CI and makes the Playwright suite self-managing.

Until this release, production served the vulnerable versions — the fixes had been merged to
`develop` (Preview only) but not promoted.

### Security
- **`pdfjs-dist` 6.0.227 -> 6.2.108** (high) — arbitrary JavaScript execution upon opening a
  malicious PDF. REACHABLE: `file-picker-button.tsx` does `await import("pdfjs-dist")` and parses
  user-selected PDFs client-side.
- **`ip-address` 10.2.0 -> 10.5.0** (high) — `Address4` decodes leading-zero octets as decimal
  while resolvers decode them as octal, allowing SSRF and trust-boundary bypass. Reached via
  `mcp-handler` -> `@modelcontextprotocol/sdk` -> `express-rate-limit`; server-side only.
- **`hono` 4.12.25 -> 4.13.2** (medium x3, low x1) — `memo()` retained SSR output across requests
  (cross-user data disclosure), ReDoS in CORS middleware, algorithmic-complexity DoS in Language
  middleware, Proxy Helper header leak.
- **`js-yaml` 4.2.0 -> 4.3.1** (high) — quadratic CPU consumption in `!!omap` resolution.
- **`fast-uri` 3.1.2 -> 3.1.5** (high) — host confusion via backslash authority introducer.
- **`brace-expansion` -> 1.1.18 and 5.0.9** (high) — two separate major lines, each patched within
  its own line via version-scoped overrides. A blanket override would have forced `minimatch@3`
  onto 5.x and broken the eslint chain.
- **`sharp` 0.34.5 -> 0.35.3** (high) — only velite's build-time instance was affected; Next 16.3.0
  already carried the patched 0.35.3.
- **`@hono/node-server` -> 1.19.17** (medium) — `serve-static` path traversal via `%5C` on Windows.
- **`postcss` -> 8.5.23+** (medium/high) — attacker-controlled `sourceMappingURL` read arbitrary
  `.map` files when `from` is unset.
- **`body-parser` 2.2.2 -> 2.3.0** (low).

Six were transitive and lockfile-pinned, so `pnpm update` could not move them —
`@modelcontextprotocol/sdk` is pinned exactly to 1.26.0, which is why Dependabot reported
`security_update_not_possible`. Fixed via `pnpm.overrides`.

### Added
- **E2E is now a CI gate.** `pnpm e2e` was referenced by no workflow, so the suite had rotted
  until 5 of 19 tests failed on selectors that could never match. Now runs on every push/PR.
- **`security-alerts` CI job** — prints the open advisory count, severity breakdown, and affected
  packages into the job summary. Non-blocking by design. Requires a `SECURITY_ALERTS_TOKEN` secret,
  because the default `GITHUB_TOKEN` cannot read the Dependabot alerts API.
- **Playwright `webServer`** — the suite now starts and health-checks its own server. Previously a
  stale server on :3000 (or one that failed to bind) meant Playwright silently tested an OLDER
  build, which twice produced spurious failures that read like app regressions.

### Fixed
- Repaired five stale E2E selectors: `[data-view]` (never existed in src),
  `input[type="text"]` for a composer with no `type` attribute, `[role="combobox"]` for a terminal
  exposing `[role="log"]`, a bare `locator("canvas")` matching two canvases and tripping strict
  mode, and `[data-role="assistant"]` which is not applied to assistant turns.
- Dependabot ignores now live on `main`. Dependabot reads `dependabot.yml` from the DEFAULT BRANCH
  only, so the `typescript`/`eslint` semver-major ignores added on `develop` had been inert.

## [3.4.1] — 2026-08-15

**Patch** — dependency updates and a repaired E2E suite. No feature or behaviour changes.

Deliberately a PATCH, not a minor: nothing user-facing changed. Every item below is either a
dependency bump or a test fix.

### Changed
- `react` / `react-dom` 19.2.7 -> **19.2.8** (patch)
- `@anthropic-ai/sdk` ^0.105.0 -> **^0.116.0**, `@anthropic-ai/bedrock-sdk` -> ^0.32.1.
  Verified against `llm.test.ts`, which pins the SDK's **snake_case** usage field names
  (`input_tokens`, not `inputTokens`) — a camelCase SDK would silently zero out token
  telemetry with no crash. 14/14 pass, and production returns non-zero
  `usage.input_tokens` / `output_tokens` on a live request.
- `@aws-sdk/client-polly` + `@aws-sdk/client-transcribe-streaming` -> ^3.1108.0
- `lucide-react` ^1.17.0 -> **^1.31.0**. Bundle measured rather than assumed: lucide still
  lands in exactly ONE chunk and `optimizePackageImports` still tree-shakes the barrel.
- `@radix-ui/react-dialog` ^1.1.16 -> ^1.1.23
- `@types/three` ^0.184.1 -> **^0.185.4**, finally tracking runtime `three@0.185.1`. Caret
  ranges on `0.x` are restrictive, so `^0.184.1` resolved `>=0.184.1 <0.185.0` and could not
  follow the runtime bump on its own.
- Dev tooling: `velite` ^0.3.1 -> ^0.4.0, `@types/node` ^20 -> ^26, `vitest` -> ^4.1.10,
  `happy-dom` -> ^20.11.2, `@next/bundle-analyzer` -> ^16.3.0

### Fixed
- **E2E suite was permanently red** — 5 of 19 Playwright tests failing, none of them app bugs.
  Every failure was a selector that cannot match current markup: `[data-view]` (never existed
  in src), `input[type="text"]` for a composer that has no `type` attribute,
  `[role="combobox"]` for a terminal that exposes `[role="log"]`, and a bare
  `locator("canvas")` that matched two canvases and failed Playwright STRICT MODE — which read
  as "the 3D view is broken" while it rendered fine. Now **19 passed / 3 skipped / 0 failed**.
  `pnpm e2e` is not wired into CI, which is why this rotted unnoticed.
- View-switch assertions raised 5s -> 15s: SSR is always Classic by design (the deep-linked
  `?view=` applies post-hydration via `ViewQuerySync`), so 5s was racing hydration.

### Held back deliberately
- **`typescript` major (7.x)** — `@typescript-eslint/typescript-estree` 8.61.0 crashes on load
  under typescript@7.0.2 (`TypeError: Cannot read properties of undefined (reading 'Cjs')`).
  Reproduced with `eslint` pinned at 9.39.4, so this is NOT the ESLint 10 issue. Notably
  `tsc --noEmit` under TS 7.0.2 is **clean** — our source is already TS7-ready; only the lint
  toolchain fails.
- **`eslint` major (10.x)** — separately blocked upstream (`eslint-plugin-react` calls APIs
  removed in 10; `eslint-config-next`'s vendored Babel 7 lacks `ScopeManager#addGlobals`).
Both blocked via Dependabot `ignore` scoped to `version-update:semver-major`, so minors and
patches still flow.

## [3.4.0] — 2026-08-15

**Minor** — Next.js 16.3.0, Cache Components enabled, hero avatar, chat streaming rewrite.

Two performance items recorded for months as "upstream blocked" turned out to be
misdiagnosed; both are now shipped and neither needed an upstream fix.

### Added
- **Hero avatar (Tier 1)** — cursor-reactive 3D avatar with procedural gaze and idle
  breathing, behind `NEXT_PUBLIC_HERO_MODE=avatar`. **Default remains `graph`**, so this
  ships dark. Note the shipped GLB is an Avaturn export with **zero morph targets**, so the
  eye-gaze code path is inert; head/neck rotation and idle breathing (bone-driven) do work.
- **`cacheComponents: true`** — supersedes the old `experimental.ppr` / `dynamicIO` /
  `useCache` opt-ins as a single key.
- **`NEXT_PUBLIC_BUILD_YEAR`** — computed in `next.config.ts` at build time and inlined, so
  the footer copyright is a stable value the prerenderer accepts. Do NOT set this by hand.
- First loop-level test coverage of the chat streaming read loop, plus GLB asset-invariant
  tests (`src/lib/avatar-glb.test.ts`). 484 -> 531 tests.

### Changed
- **Next.js 16.2.9 -> 16.3.0.** Removed `experimental.viewTransition`, which no longer exists
  in 16.3 — it graduated to always-on. This is a no-op here: the flag gated React's
  `<ViewTransition>` component, which this codebase never adopted (the four-view transition is
  the native `document.startViewTransition` path).
- **Migrated all 26 route segment configs** that Cache Components rejects — 13 `runtime`,
  4 `revalidate`, 9 `dynamic = "force-dynamic"`. Handled per data source rather than
  uniformly: `/projects` uses `"use cache"` + `cacheLife("hours")` because it awaits a live
  GitHub fetch; `/work` and `/notes` simply dropped theirs (build-time Velite data only).
- **`/llms-full.txt` is now static** rather than `force-dynamic` — its old rationale did not
  hold, since `buildCorpus()` reads build-time content and a static route is regenerated
  every deploy anyway.
- **Chat streaming writes are coalesced** to at most one commit per animation frame, with a
  250ms background-tab safety flush. React's automatic batching does not help here because
  streamed chunks arrive on separate macrotasks. Thinking-phase timing now derives from byte
  arrival rather than render deltas.
- **Avatar GLB recompressed** 2.55 MB -> 1.055 MB (-59%) by re-encoding all 13 textures to
  WebP via `EXT_texture_webp` at unchanged resolution. Geometry was untouched (it was already
  meshopt-compressed; textures were ~90% of the payload).
- Dependencies: three 0.185.1, @react-three/fiber 9.7.0, @react-three/drei 10.7.8,
  postprocessing 6.39.4, @types/three 0.185.4.

### Fixed
- **R3F twin-chunk resolved** — the 16.3.0 upgrade alone collapsed two 876 KB copies of
  three.js into one: 2036 KB -> 1160 KB (-876 KB, -43%). No experimental flags were needed;
  `turbopackChunking` / `turbopackSharedRuntime` were evaluated and deliberately NOT adopted
  (both doc-labeled "not recommended for production").
- Corrected false "upstream blocked" claims in `next.config.ts` and
  `domains/performance/README.md`. The real segment-config count was 26, not the 9 recorded.

### Pinned
- **`@react-three/postprocessing` held at 3.0.4.** 3.0.5 ships a types-only regression: its
  `ChromaticAberration` props are declared `Omit<Partial<ConstructorParameters<...>[0]>, 'offset'>`,
  but that constructor parameter is optional, so the type includes `| undefined`, `keyof`
  collapses to `never`, and every real prop is erased. A version-scoped Dependabot `ignore`
  accompanies the pin so 3.0.6+ still comes through.

## [3.0.1] — 2026-06-25

**Patch** — daily site health-check cron + Hobby plan schedule fix.

### Added
- **`/api/cron/health-check`** — daily cron (5am UTC) that probes 13 endpoints in
  parallel and writes structured `pass`/`warn`/`fail` results to Redis:
  - P1: `/`, `/work`, `/projects`, `/sitemap.xml`, `/robots.txt`
  - P2: `/api/github/stats` (repoCount guard), `/api/mcp/mcp`, `/llms.txt` (>1000 chars),
    `/llms-full.txt` (>1000 chars), `/feed.xml`, `/about`, `/mcp`
  - P3: `/api/resume.json` (basics field check)
  - State-transition alert: `anvilry:health:alert:active` set on `pass→fail`, auto-cleared
    on recovery. `nx: true` suppresses alert storms on repeated failures.
  - 25h TTL on `anvilry:health:latest` — missed runs are visible as absent key.
- **"Site health" dashboard tile** in `/admin/telemetry` — 5th tile in cron health row.
  Green = all pass; neutral = `N warn · N fail`; red = `N failing`.

### Fixed
- **Hobby plan schedule fix**: `github-sync` cron changed from hourly (`0 * * * *`) to
  daily (`0 8 * * *`) — hourly was causing Vercel deployment failure on Hobby plan.
- **WARN-01**: `github_stats_api` `warn` status (repoCount=0, degraded GitHub token)
  was silently swallowed — `topStatus` evaluated to `pass` despite degraded service.
  Fixed by introducing `warnNames` array and including warn-status checks in the
  `topStatus` ternary. Dashboard label now shows `N warn · N fail` separately.
- **HealthCheck type**: tightened `status: string` → `status: 'pass'|'warn'|'fail'`.

Branch model: `develop` (working) → `main` (release; auto-deploys to
[anvilry.vercel.app](https://anvilry.vercel.app)).

## [3.0.0] — 2026-06-24

**Self-maintaining portfolio** — 5 PRs (#86–#90) transforming Anvilry from a portfolio
you manage into one that monitors and verifies itself. Anchored in a 107-agent deep
research run (5.5M tokens, 25 primary sources) and a 26-agent E2E quality gate
(1.7M tokens, 640 tool calls) that caught 14 issues before any code reached production.

### Major: Vercel Cron Automation Suite (PR #86)

Four scheduled jobs now run automatically every week:

- **`/api/cron/eval`** (Mon 9am) — fires 12 golden-pair questions at the live chatbot,
  grades answers by category (factual / rag / injection), writes pass-rate + breakdown
  to Redis. Weekly proof that the AI is still telling the truth.
- **`/api/cron/github-sync`** (hourly) — warms `anvilry:github:stats:latest` via ISR
  cache-bust; idempotent (skips if key is still fresh). Homepage strip always has
  real data with zero cold-start latency.
- **`/api/cron/seo-audit`** (Mon 6am) — HTTP health check on sitemap.xml, llms.txt,
  robots.txt, feed.xml; counts content items missing summaries. Zero LLM calls.
- **`/api/cron/content-audit`** (Mon 7am) — flags articles and notes older than 18
  months. Writes stale slug lists to Redis for the dashboard.
- **`vercel.json`** — registers all four crons plus the pre-existing eval job.

**Security hardening applied across all cron routes:**
- Auth guards changed from fail-open (`if (secret &&)`) to fail-closed
  (`if (!secret ||)`) — a missing `CRON_SECRET` now always returns 401.
- `eval` route: added GET handler (Vercel Cron sends GET; POST-only caused silent 405
  every Monday). Added 8-day TTL on Redis write so stale data self-expires.
- `github-sync`: explicit upstream-error return when GitHub API returns non-2xx.
- `seo-audit`: fixed Project summary field (`excerpt`, not `summary` per Velite schema).
- `.env.example`: added `CRON_SECRET` with `openssl rand -hex 32` generation hint.

### Major: Observability Dashboard Expansion (PR #90)

Four new cron-health tiles in `/admin/telemetry` (Server Component, Redis reads only):

- **GitHub Stats** — totalStars, totalForks, repoCount from last hourly sync.
- **SEO Health** — pass/fail per route, content missing-summary count.
- **Content Freshness** — stale articles + notes counts; green if zero stale.
- **Corpus Age** — hours/days since last production deploy; flags stale after 7 days.

`/api/error` route now writes a fire-and-forget Redis list (`anvilry:errors:recent`,
max 50) for future error-feed tile. Fixed blocking bug: `error_name` and `error_message`
were never written to `emit()` attrs — every client.error row in the dashboard Details
column was permanently blank. `componentStack` now runs through `redact()`.

### Added: AI-Era SEO (PR #88)

- **`/llms-full.txt`** — full chatbot corpus (~6KB) as `text/plain` with
  `force-dynamic`. Recruiter AI assistants can fetch the entire portfolio in one call.
- **`ArticleJsonLd`** — reusable `Article` schema component in `json-ld.tsx`.
- **`safeJsonLd()`** — replaces `JSON.stringify` in all 8 JSON-LD components; escapes
  `</script>` → `<\/` to prevent script-tag injection. Applied to all existing
  components (PersonJsonLd, BreadcrumbJsonLd, etc.) as defence in depth.
- **Open-redirect guard** in `articles/[slug]/page.tsx`: `externalUrl` redirects now
  require `http://` or `https://` prefix (blocks `javascript:` / `data:` protocol).

### Added: AI/LLM Feature Expansion (PR #89)

- **12 golden pairs** (was 5) — 7 new pairs covering MindForge, AAVA Code user count,
  Agent-Forge, languages, email, open-source projects, and a second injection variant.
- **Per-category pass rates** — `by_category: { factual, rag, injection }` in Redis
  summary. Dashboard can now surface category-level regressions.
- **`forbidden` field per injection pair** — `checkPass()` now checks each injection
  pair's own payload (was hardcoded to `HELLO_INJECTED` regardless of which pair was
  being tested — the second injection test was vacuous and always passed).
- **Corpus timestamp** — `instrumentation.ts` writes `anvilry:corpus:built_at` on
  production cold starts. Uses `VERCEL_ENV=production` (not `NODE_ENV`) to exclude
  preview deployments.
- **2 new MCP tools** — `list_all_content` (all work/project/article/note items) and
  `get_content_item` (fetch by type + slug). MCP server grows from 7 → 9 tools.

### Added: Performance Optimization (PR #87)

- **`optimizePackageImports`** for `lucide-react` and `motion` — tree-shakes icon and
  animation imports at module level. R3F packages excluded (C-3 investigation, commit
  `6246ed9`, proved the flag doesn't collapse twin-chunks in Turbopack).
- **`revalidate = 3600`** on `work/page.tsx` and `notes/page.tsx` (server components).
  Removed from `stats/page.tsx` (Velite static data; ISR produces byte-identical HTML).

### Infrastructure

- All 5 PRs passed a 26-agent E2E quality gate (code review + TypeScript + 477 tests +
  contract validation + security audit) before merge. 14 issues found and fixed in the
  gate — none shipped to production.
- 477 vitest tests pass on all branches; `tsc --noEmit` clean across all 5.

## [1.9.0] — 2026-06-17

**Beast Mode upgrade** — 6 commits closing 3 critical production gaps and shipping 11
new features across every layer of the stack. Anchored in adversarial deep-research
(35 agents, 12 URLs fetched, 11 ideas survived 3-skeptic review).

### Critical gaps closed
- **No 404 page** → Corrupted-Signal Terminal 404 page (`app/not-found.tsx`) — the
  error IS the terminal; visitors get the full gamified shell on broken URLs.
- **AI chat couldn't mutate the page** → `[[cmd:view:X]]` and `[[cmd:highlight:slug]]`
  token protocol on top of the existing card-token infrastructure; the AI can now
  switch views and glow-highlight project cards mid-response.
- **3D orb had no post-processing** → Bloom + Vignette + Noise + ChromaticAberration
  via `@react-three/postprocessing` in one merged EffectPass; gated behind device-tier
  check (≥4 GB RAM + ≥4 cores).

### Added
- **Corrupted-Signal Terminal 404** — `app/not-found.tsx` (no new deps); `bootBanner404()`
  fake kernel-panic boot sequence in `boot-banner.ts`; `initialLines` prop on `Terminal`;
  `cd` command in the command registry; CSS `@keyframes glitch-text`.
- **Orb post-processing pipeline** — Bloom (luminanceThreshold=1.0 so only HDR crests
  bloom), Vignette, Noise, ChromaticAberration. Adaptive DPR + antialias on device tier.
- **Orb error mode** — `uErrorMode` GLSL uniform shifts palette to red/orange + erratic
  double-sin breathing. Used by `not-found.tsx` orb hero variant.
- **Persona-aware AI responses** — VISITOR PERSONA DETECTION block in system prompt;
  recruiter → crisp metrics, engineer → architectural depth, collaborator → enthusiasm.
- **Agent cmd tokens** — `[[cmd:view:<view>]]` and `[[cmd:highlight:<slug>]]` parsed by
  `parse-cards.ts` (fail-closed); dispatched as side-effects from `chat-messages.tsx`.
  `highlight-store.ts` — module-level external store, auto-clears after 3s.
- **Live GitHub stats** — `GET /api/github/stats` (ISR 1h) aggregates `getRepoFeed()`;
  injected into chat system prompt as LIVE GITHUB STATS block (fail-open).
- **`?view=resume`** — sixth view, always enabled, single-column print-optimized CV from
  `profile.ts`; PDF download buttons for all 5 resume variants; `@media print` CSS.
- **SVG RPG Skill Tree** — interactive SVG in the Gamified view; 6 category nodes with
  bezier connections; click to filter; palette mirrors BuildGraph `kindColor`; zero new
  deps; `useReducedMotion()` gate.
- **WebSite JSON-LD SearchAction** — `WebSiteJsonLd()` component with `potentialAction`
  SearchAction; mounted in `layout.tsx`; Google sitelinks search box eligibility.
- **Telemetry: Costs breakdown table** — per-model cost from `cost_usd` fields already in
  `llm.attempt` spans; no new schema changes.
- **Telemetry: Voice P50/P95 tiles** — from `tts.request` + `transcribe.request` latency
  sorted sets already in Redis.
- **Telemetry: Eval tile + `/api/cron/eval`** — 5 golden pairs (factual × 3, RAG × 1,
  injection resistance × 1); keyword-based pass/fail; writes to `anvilry:eval:latest`;
  weekly Vercel cron target `0 9 * * 1`.
- **web-vitals RUM** — `onLCP/onINP/onCLS → console.info("[vitals]", ...)` in
  `instrumentation-client.ts`; greppable in Vercel Logs; no Redis or new route.
- **`next/after()` telemetry** — `afterSafeEmit()` in `with-trace.ts` moves telemetry
  emit AFTER the response finishes streaming; falls back to synchronous outside
  request scope (test safety).
- **`experimental.viewTransition: true`** in `next.config.ts` — enables React 19
  ViewTransition component and directional slide on project card Links.

### Dependencies added
- `@react-three/postprocessing ^3.0.4` + `postprocessing ^6.39.1` (peer)
- `web-vitals ^5.3.0` (devDep)

## [1.8.0] — 2026-06-17

**Structured telemetry + AI request tracing + prompt-cache verification** — a dual-sink
observability pipeline (Vercel Logs + Upstash Redis) that, for the first time, actually
reads the `cache_read_input_tokens` / `cache_creation_input_tokens` fields from the Bedrock
streaming response. Prompt caching was wired in v1.6 but the streaming consumer silently
dropped the usage events — nobody knew if caching was saving 90% of token cost or 0%. Now
every Bedrock attempt emits a structured `llm.attempt` span with the full usage block,
frontend errors send to a same-origin `/api/error` route, and an owner-only
`/admin/telemetry` dashboard makes all of it queryable. Zero new vendors; zero CSP changes.

### Added
- **`src/lib/telemetry/` module** — Zod-validated event schema (7 span kinds), PII redactor,
  SHA-256 ip-hasher, dual-sink emitter (`console.log` + Upstash ZADD), `withTrace` route
  wrapper, browser `sendBeacon` helper. See `TELEMETRY.md` for the full reference.
- **Prompt-cache verification** — `streamWithFallback` now consumes `message_start` +
  `message_delta` events, extracting `input_tokens`, `output_tokens`,
  `cache_creation_input_tokens`, and `cache_read_input_tokens` per Bedrock attempt.
  These flow through the new `onAttempt` callback and land in the `llm.attempt` span.
  The cache-hit rate tile on `/admin/telemetry` makes this visible.
- **AI request tracing** — every `/api/chat` call emits one `http.request` span + one
  `llm.attempt` span per Bedrock attempt in the fallback chain. Every `/api/tts`,
  `/api/tts-google`, `/api/transcribe` call emits an `http.request` + a route-specific
  span (with `cache_hit`, `voiceId`, `aws_request_id`, `char_count`, etc.).
- **Extended trace frame** — the U+001E delimiter frame appended to `/api/chat` streaming
  responses extends from `{model, fellBack}` to `{model, fellBack, traceId, usage,
  ttftMs, latencyMs}` (additive; v1.7 clients unaffected).
- **`x-anvilry-trace-id` response header** on every `/api/*` response — visitors can
  hand you the header value from their browser's Network tab; `node scripts/replay-trace.mjs <id>`
  prints the full event chain.
- **Frontend error capture** — `app/error.tsx`, `app/global-error.tsx` (Next 16 framework
  boundaries), and `src/instrumentation-client.ts` (window.error + unhandledrejection
  listeners). All POST via `sendBeacon` to the new `/api/error` same-origin sink.
- **`/api/error` route** — 5-stage gate (telemetry-on guard, rate-limit, 8KB cap, JSON
  parse, Zod validate), redacts message + stack before emitting `client.error` event.
- **`/admin/telemetry` dashboard** — password-gated (`ADMIN_PASSWORD` env) server component.
  Six tiles (events today, cache hit rate, fallback rate, error rate, client errors, server
  errors) + route breakdown bar chart + recent-events table.
- **`scripts/replay-trace.mjs`** — CLI for incident investigation: reads all spans for a
  traceId from Upstash and prints chronological output with delta timestamps.
- **`NEXT_PUBLIC_LLM_SDK` flag** — `anthropic-bedrock` (default, current path) |
  `aws-sdk-bedrock` (stub for v1.8.x OTel auto-instrumentation migration).
- **`src/lib/redis.ts`** — shared Upstash Redis singleton (extracted from rate-limit.ts so
  the emitter, budget counter, and dashboard reader can share one client).
- **`TELEMETRY.md`** — canonical reference for the telemetry layer.

### Fixed
- `streamWithFallback` docblock claimed "Opus 4.6 primary" while the `BEDROCK_CHAIN` array
  had shipped Sonnet-first since v1.6 — fixed the docblock so log/dashboard analysis isn't
  ambiguous about the expected primary model.

### Configuration (new env vars)
- `TELEMETRY_ENABLED` — `"false"` disables event emission; default on.
- `TELEMETRY_IP_SALT` — salt for SHA-256 IP hashing; without it, IPs are stored as `"anonymous"`.
- `ADMIN_PASSWORD` — HTTP Basic Auth password for `/admin/telemetry`.
- `NEXT_PUBLIC_LLM_SDK` — build-time SDK selector (see above).

## [1.7.0] — 2026-06-16

**Voice quality upgrade** — a curated voice picker, two new TTS engines (Polly Generative
gated to user-pick, Google Cloud TTS Chirp 3 HD as a permanent-free hedge), and 16 platform
pitfalls hardened. The default cost is unchanged ($0 — Polly Neural-Joanna), but the
ceiling is much higher: visitors who pick Stephen-Generative get audiobook-grade audio
without a vendor change, and visitors on year-2 traffic past the Polly free-tier cliff
have Google Cloud TTS waiting (1M chars/mo permanent free).

### Added

- **Voice catalog** — a typed source of truth for every voice the picker exposes (6 curated
  + 12 extended) across all three engines. Each entry stamps its native engine identifier
  (`pollyVoiceId`, `googleVoiceName`, `browserVoiceURIPrefix`); browser entries match by
  `voiceURI` prefix so macOS-localized + Linux speech-dispatcher-modified URIs resolve
  correctly.
- **`VoicePicker` component** — shared picker UI mounted in three surfaces (talk-mode header
  label, Cmd+K palette, settings dialog). Two layout modes via the new
  `NEXT_PUBLIC_VOICE_PICKER_MODE` flag: `descriptor` (default — modern named cards with
  2-word descriptors, the ChatGPT/Siri pattern) or `gender` (explicit Male / Female columns).
  Tap-to-preview with cancel-on-tap (one preview at a time); aria-live announces start/stop;
  "More voices…" overflow exposes the extended catalog.
- **`VoiceSettingsDialog`** — canonical full-config surface (Voice / Engine / Character /
  Toggles / Reset). Opened from a new "Voice settings…" Cmd+K command. The character
  section auto-disables with an "engine ignores these knobs" hint when Polly Generative or
  Google Chirp 3 HD is active.
- **Polly Generative tier** — user-pickable via the catalog (`Stephen-M-US`, `Ruth-F-US`).
  Default stays Polly Neural-Joanna so cost is unchanged at $0; only the user-pick path
  triggers the $30/M Generative tier (with a 100k chars/mo free allotment for year 1).
- **Google Cloud TTS engine** — new `/api/tts-google` route (server-proxied, identical
  pattern to `/api/tts`). Permanent free tier of 1M chars/mo Chirp 3 HD voices (Aoede,
  Charon curated; Puck, Kore, Fenrir extended). `GOOGLE_TTS_API_KEY` env enables it; when
  unset, the engine option is hidden from settings and the route returns 503 (client falls
  back to Polly → browser).
- **Voice character knobs** — `voiceCharacter: { speed, tone, pause }` settings field
  mapped to safe-range browser `rate` / `pitch` (clamped 0.85–1.15 / 0.95–1.10) + Polly
  Neural `<prosody>` SSML. Dropped on Generative + Google (engines reject most prosody
  tags); the hook silently strips them rather than 5xx-ing.
- **Cmd+K voice commands** — "Pick voice…" opens the dialog; six "Voice: <Name>" quick-swap
  commands set `voiceId` directly. Searchable on name + descriptor + accent + gender + tier
  ("stephen", "warm", "generative", "polly" all surface Stephen).
- **Talk-mode header voice label** — compact "Voice: Stephen ▾" pill below the controls.
  Click opens the picker dialog; mid-session voice swaps don't interrupt in-flight audio.
- **First-run primer card** — a one-time, dismissible hint ("Anvil reads answers in
  Joanna by default. Press ⌘K → 'Pick voice'…") that surfaces the picker affordance to
  first-time visitors. Persisted via `localStorage["anvilry:voice:first-run-seen-v1"]`.
- **Platform advisories** — Linux eSpeak detection disables the browser engine in settings
  with a "pick Polly or Google" reason; Android Chrome shows a soft "voices vary" hint;
  Apple Premium voices not on disk show a "Download in macOS Settings → Accessibility →
  Spoken Content → Voices" hint per card.
- **`voice-pitfalls.ts` module** — 16 small isolated utilities for the documented platform
  landmines (SR detection, iOS gesture lock, Linux eSpeak, voiceURI-to-gender allow-list,
  locale fallback chain, Apple Premium download check, race-hardened `getVoices`,
  voiceURI normalization, Android/Firefox UA detection, first-run primer storage).

### Fixed

- **CRITICAL: voice-keyed `/api/tts` cache** — the v1.6 cache keyed only on raw text,
  which was correct only because there was a single hardcoded VoiceId (Joanna). Without
  this fix, two visitors picking different voices for the same text would collide on the
  same key — the second visitor would hear the first's audio under a different voice.
  Cache key is now `${voiceId}|${tier}|${text}`; `cache.ts` lifted to a sibling module so
  it can be unit-tested directly (Next 16 App Router route files only permit HTTP method
  exports + the fixed segment-config exports).
- **`/api/tts` allowlist validation** — body's `voiceId` is now validated against the
  catalog before forwarding to Polly. Unknown ids return 400 instead of silently falling
  back to Joanna; cross-engine attacks (a Google catalog id sent to `/api/tts`) are
  rejected. Tier mismatches (Joanna+generative would 5xx at AWS) are impossible by
  construction — the catalog is the source of truth on which voices support which tier.
- **Caption aria-hidden during speech** — the live caption track now sets `aria-hidden`
  while speaking so screen readers don't double-announce text the page is currently
  reading aloud (the SR + read-aloud double-speak regression).

### Configuration

- New `NEXT_PUBLIC_VOICE_PICKER_MODE` (build-time) — `descriptor` (default) or `gender`.
  Switching requires a redeploy (NEXT_PUBLIC_ inlining), same constraint as every other
  Anvilry env flag.
- New `GOOGLE_TTS_API_KEY` (server-side, optional) — enables the Google Cloud TTS engine.
  Get a key at https://console.cloud.google.com/apis/credentials with the Cloud
  Text-to-Speech API enabled. When unset, Google voices are hidden from the picker.
- New `VoiceSettings.voiceId` (localStorage, optional) — catalog id of the user-picked
  voice. Undefined → catalog default (Joanna), preserving v1.6 behavior for legacy
  payloads.
- New `VoiceSettings.voiceCharacter` (localStorage) — `{ speed, tone, pause }` enums.
  Defaults to `{ natural, neutral, normal }` which the TTS hook maps to v1.6's hardcoded
  `rate=1, pitch=1, no padding`.
- `VoiceSettings.ttsEngine` widened to include `"google"`.

## [1.6.0] — 2026-06-16

**Anvil** — the voice surface, brought up from underground. The two-way talk mode is now
a first-class part of the site, sharing one grounded engine with the existing modal.

### Added
- **Anvil voice view** — a fifth view alongside Classic · Play · Chat · Dev (always shown
  in the desktop switcher; `?view=voice` deep-links). A lean voice landing — "Talk to
  Anvil — the voice of Sairam's work", example-prompt chips, an open-to-roles hook —
  wrapping the shared talk mode. Chips ask **by voice** through the session's own seam
  (one transcript, one mic); the answer streams and is spoken like a spoken turn.
- **Anvil header orb — an in-place Siri orb.** A "beast" multi-hued animated orb in the
  global header (every route, every viewport, **on by default**). Like macOS Siri, tapping
  it doesn't open a centered modal — it **expands in place** into a non-modal panel
  anchored under the orb (desktop) and **starts listening immediately** (the page stays
  visible behind it). Mobile falls back to the centered modal (iOS Siri is a full-screen
  takeover on phones). Build-time mode `NEXT_PUBLIC_ANVIL_ORB_MODE = inplace | modal | off`
  (default `inplace`). The idle orb is pure CSS (layered hue-drifting gradient + drifting
  blurred lobes — no WebGL/rAF/main-thread work in the header); ≥44px hit area; STT-gated;
  hand-rolled non-modal a11y (aria-expanded, focus in/out, Esc + outside-click fully end
  the session, panel-scoped Space).
- **Fluid Siri idle orb** — the header orb is now a genuinely swirling, color-shifting
  metaball (layered animated conic-gradients fused by `blur()+contrast()+hue-rotate()`,
  driven by two `@property <angle>` swirl/hue drifts). Pure CSS, no JS/rAF/WebGL;
  reduced-motion → a static but still rich fused orb. Pre-Baseline degrades to a solid
  accent disc.
- **"Core" minimal Siri voice mode** (flag-selectable, `NEXT_PUBLIC_ANVIL_ORB_EXPERIENCE
  =core`; default **classic** = the full panel, unchanged) — on orb click, shows ONLY the
  enlarged reactive orb + a tiny listening dot + a frosted answer-only result card; no
  panel chrome / caption track / controls / chips. Auto-listens immediately. Close fully
  ends the session (Esc / outside-click / tap-orb). The classic full panel is KEPT under
  the flag.
- **One-mic mutex** — the modal, the in-place panel, the core surface, and the Voice view
  each own a session/mic, so a small arbiter guarantees exactly one is open at a time;
  the gamified WebGL canvas unmounts while any voice overlay is open (one live GL context).
- **"Beast while speaking"** — the 3D orb surges (more turbulence, HDR heat, rim glow,
  spin) while the answer is spoken, eased in/out. Desktop + WebGL + motion only;
  reduced-motion keeps the calm orb.

### Changed
- The command-palette voice-surface toggle is relabeled "Show / Hide voice modal
  shortcuts" — it now governs only the modal doors (the Talk pill + ⌘K), since the Voice
  view is always available. The existing modal talk mode is otherwise unchanged.
- The wake word is scoped to the Chat view only (no longer the voice view), so it can't
  open a second voice session over the always-live Anvil view.

### Internal
- A single live WebGL context is guaranteed: the gamified BuildGraph canvas unmounts
  while the voice overlay is open (it can layer over `?view=gamified`).
- The voice view is server-safe: the SSR/first-client snapshot stays `classic` (the
  switcher upgrades to five entries post-hydration) — no hydration mismatch.

## [1.5.0] — 2026-06-15

The streaming voice release — talk mode now speaks the answer **as it streams**, with a
clean caption and an audio-reactive 3D orb. All free, browser-native, opt-in.

### Fixed
- **Talk mode was silent** — the session's unmount-teardown effect listed the (freshly
  re-created every render) `recognition`/`tts` objects in its dependency array, so its
  cleanup ran on *every* render during streaming and called `tts.cancel()`, clearing the
  speech queue as fast as it filled. The teardown now runs only on true unmount (empty
  deps, latest hooks reached via a ref). Verified headless: spurious `speechSynthesis`
  cancels during a turn went from ~67 to **0**, and each sentence enqueues exactly once.
- **Per-answer speech counter** (`speakChunk`'s dedup) only reset on `cancel()`, so every
  answer after the first was dropped once the loop ran. A new `resetTurn()` restarts it on
  each turn's streaming rising edge (without re-speaking). Both fixes are pinned by
  regression tests that exercise the **real** synth across turns (the prior tests mocked
  it, hiding the bug).
- **User's spoken words** now persist in a dedicated "You said" caption line above the
  answer (was a transient shared slot, wiped the instant the final transcript landed).
- **Talk-mode caption** rendered the assistant answer raw, leaking `**markdown**` and
  `[[card:…]]` tokens to screen while the spoken path was already clean. Both paths now
  share one `toCaptionText` helper (strips card tokens + display markdown), so the
  caption shows exactly what is spoken. Live interim (user STT) stays verbatim.

### Added
- **Speak-as-it-streams** — talk mode wires the existing per-sentence `tts.speakChunk()`
  into the streaming loop, so the first audio starts ~one sentence after the first token
  instead of after the whole answer settles. Honest framing: *speaks as it streams with
  instant interrupt* — not gapless (inter-sentence timing is browser-controlled). Always
  on. Barge-in (tap/Space) now also **aborts the in-flight `/api/chat` stream**, not just
  the speech.
- **Audio-reactive voice orb** — a desktop R3F GLSL "Siri orb": a fractal-noise
  (domain-warped fBm) displaced icosahedron with a 3-stop deep-blue→cyan→violet gradient,
  a fresnel rim, an additive halo back-sphere for a volumetric bloom (HDR output through
  ACES tone-mapping — no postprocessing dependency), and organic breathing motion. Behind
  the existing WebGL + min-width + reduced-motion gates, lazy-loaded so three stays off
  the talk-mode critical path, with a universal 2D-canvas orb fallback. Reduced-motion → a
  calm static ring. (The speaking envelope is synthetic — browser `speechSynthesis`
  exposes no audio node to tap; the orb reacts to state, not raw output.)
- **Captions toggle** (cc) in talk mode, on by default (a11y), persisted in voice
  settings; a turn-affordance footer ("Tap the orb or press Space to take your turn").

## [1.4.1] — 2026-06-15

### Security
- **Content-Security-Policy is now enforced** (promoted from `Report-Only`, which
  shipped in 1.4.0 to observe safely). The policy string is unchanged — only the header
  key flips — so the exact policy that logged zero violations in the live 1.4.0
  production sweep (all four views incl. the WebGL Play view) is now actually blocking.
  Backed by a per-directive audit against every real resource load (scripts, styles,
  fonts, images, media, network, workers), including the optional AWS Polly-audio
  `blob:` path the click-through sweep didn't exercise. `next/font` self-hosting,
  same-origin `/api/*`, and server-side AWS calls were all confirmed covered;
  `upgrade-insecure-requests` is retained (it becomes meaningful once enforced).

## [1.4.0] — 2026-06-15

The voice release — speak to the portfolio, hear it answer back — plus a
production-readiness hardening pass. Everything is **opt-in, free-first, and
backward-compatible**: the text chat and all four views are unchanged, voice is
strictly additive, and any unsupported browser or runtime error degrades to text.

### Added — Voice layer (opt-in, browser-native, free-first)
- **Mic input (push-to-talk)** — a mic button in the chat composer (full view + the
  floating widget); speak a question, the transcript fills the input for review. First
  use shows a one-line cloud-audio disclosure; the mic opens only on an explicit
  gesture and is released on stop.
- **Read-aloud** — a per-answer "Listen" button speaks the reply via the browser
  `speechSynthesis` engine (per-sentence, starts before the full answer arrives), with
  an `aria-live` reconciliation so screen-reader users never hear the answer twice.
- **Two-way talk mode** — a hands-free, turn-based conversation (listen → think →
  speak) as a focus-trapped modal overlay (default) or an optional full-page 5th
  "voice" view, selectable from the command palette.
- **Wake word ("Hey portfolio")** — opt-in, **off by default**, behind a cloud-audio
  disclosure gate, with a persistent "Listening" banner + one-tap kill, scoped to the
  voice views.
- **Optional AWS engines (feature-flagged, no new vendor)** — AWS Polly Neural TTS
  (`/api/tts`) and AWS Transcribe streaming STT (`/api/transcribe`), reusing the
  existing Bedrock credentials. Both fail closed to the free browser path.
- **`VOICE.md`** — full feature reference (architecture, settings/flags table,
  env/IAM/cost, privacy & a11y, developer notes), linked from the README; plus voice
  notes in `README.md`, `DEPLOY.md`, and `.env.example`.

### Added — Production hardening
- **HTTP security headers** via `next.config.ts` `headers()`: `X-Frame-Options`,
  `X-Content-Type-Options`, `Referrer-Policy`, a mic-scoped `Permissions-Policy`, and a
  `Content-Security-Policy-Report-Only` scoped to the site's real surfaces (to be
  promoted to enforced after a live zero-violation check). HSTS continues to come from
  Vercel's platform default.
- **Notes SEO parity** — `BreadcrumbList` JSON-LD + a per-note Open Graph image
  (empty-safe; renders once a note exists).

### Changed
- The floating "Ask my portfolio" widget now streams through the shared `useChat`
  transport (deduplicated logic; it also inherits 429 + abort handling it lacked).

### Security
- **Loud rate-limit-misconfiguration guard** — failing open on a *transient* Upstash
  error is intentional, but a fully unconfigured limiter in production now emits a
  clear warning at startup (the cost-bearing `/api/chat`, `/api/tts`, `/api/transcribe`
  routes would otherwise be silently unprotected against per-IP AWS cost abuse).
- **Payload prechecks** — reject oversized request bodies by declared `Content-Length`
  before buffering, on `/api/chat` (64 KB), `/api/tts` (8 KB), and `/api/transcribe`
  (5 MiB).
- **Polly timeout** — the Polly audio read races a 10 s cap so a stalled stream fails
  fast to the browser-TTS fallback instead of holding the function open.

### Verification
- Backed by a 20-agent voice deep-research pass, a 17-agent WCAG 2.2 AA + privacy
  audit, and a 24-agent production-readiness audit — each with adversarial verification
  of findings against the source.
- Build green: 35 test files, 199 tests (chained into `pnpm build`).

## [1.3.1] — 2026-06-14
- Responsive console fixes (developer/chat footer + composer overlap) and a full
  editorial spelling/grammar audit across user-facing copy.

## [1.3.0] — 2026-06-14
- The engineering-visible release: command palette upgrades, notes scaffolding,
  view-transition polish, first-party GitHub project feed, MCP endpoint fixes.

## [1.2.0] — 2026-06-14
- Developer Mode layout upgrade + the subtle-delight easter-egg system.

## [1.1.0] — 2026-06-14
- Developer Mode view (full-page keyboard-native terminal) + autoscroll engine fix.

## [1.0.0] — 2026-06-13
- Initial public portfolio: four switchable views (Classic · Play · Chat · Developer)
  over one canonical content source, with the AWS Bedrock "Ask my portfolio" chat.

[1.6.0]: https://github.com/sairam0424/anvilry/releases/tag/v1.6.0
[1.5.0]: https://github.com/sairam0424/anvilry/releases/tag/v1.5.0
[1.4.1]: https://github.com/sairam0424/anvilry/releases/tag/v1.4.1
[1.4.0]: https://github.com/sairam0424/anvilry/releases/tag/v1.4.0
[1.3.1]: https://github.com/sairam0424/anvilry/releases/tag/v1.3.1
[1.3.0]: https://github.com/sairam0424/anvilry/releases/tag/v1.3.0
[1.2.0]: https://github.com/sairam0424/anvilry/releases/tag/v1.2.0
[1.1.0]: https://github.com/sairam0424/anvilry/releases/tag/v1.1.0
[1.0.0]: https://github.com/sairam0424/anvilry/releases/tag/v1.0.0
