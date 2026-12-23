---
kind: doc
title: lib — AI, Voice, Telemetry & Infrastructure
domain: [content]
status: current
version: v3.19.0
---

# lib — AI, Voice, Telemetry & Infrastructure

> Part of the Anvilry v3.19.0 codebase index. Master entry point: [docs/index/README.md](./README.md)
>
> Describes Anvilry v3.19.0 (`package.json` 3.19.0), i.e. main a929932 plus five later behavioural fixes: notes hidden at the data layer when `NOTES_ENABLED` is off; per-class rate-limit buckets (`chat`/`voice`/`beacon`) with a `CRON_SECRET` bypass via `src/lib/cron-auth.ts`; admin auth shared by the proxy, `requireAdmin` and the telemetry page through `isAdminAuthorized`; command-palette talk mode gated by `isVoiceViewActive`; and the bundle-budget `MIN_ROUTES` floor plus removal of dead components. Only the rate-limit and admin-auth fixes touch this doc's modules. v3.16.0 (nine new project cards, the private-repository marker, the compiled-MDX split) changes no file in this scope. Neither does v3.16.1 (the removal of two project cards and three feed-allowlist entries, the production deployment gate with its alert, the lowered bundle ceiling). The agent-readiness change in v3.17.0 (post-`a929932` change (26); branch `feat/agent-readiness`) changes no module in this scope either; it changes what the API routes this page cites import (`apiError`, `methodNotAllowed` from `src/lib/api-error.ts`, so their citations moved by one or more lines), and `src/proxy.ts`, which keeps the `isAdminAuthorized` gate first and now also does Markdown content negotiation. The new modules are indexed in [03 § Agent-readiness modules](./03-lib-content-data.md#agent-readiness-modules). The other v3.17.0 change, (27), the dependency security release, edits no file in this scope; it moves `next` to 16.4.3 and `@modelcontextprotocol/sdk` to 1.32.0 under the imports these files already make. The API-policy round after v3.17.0 (branch `feat/api-policy-ratelimit-md-twins`, last read at `91381b5`; the head of #357 is `fdb72f0`, merged as `1f62f9d`, released in v3.18.0) adds one module to this scope, `src/lib/public-api-limit.ts` (the in-memory per-client budget of the public API, enforced in `src/proxy.ts`), and leaves `rate-limit.ts`, the Upstash limiter for chat, voice and beacon, untouched; the new module carries a fourth `clientIp` copy, which `src/lib/client-ip-consistency.test.ts` lists. `src/proxy.ts` itself now also stamps the public API contract (version and rate-limit headers, a JSON 429 and 405) on the paths `public-api-paths.ts` accepts. The agent-readiness round 3 after it (branch `feat/agent-readiness-round3`, released in v3.18.0 with the code at `cf7dd46`, the head of #360) leaves `public-api-limit.ts` and `rate-limit.ts` untouched and changes only `src/proxy.ts` in this scope: the version check became `versionRejection()`, and `servePublicApi` takes the methods a path accepts from `allowedMethods()` in `public-api-paths.ts` (reading, plus POST on `/api/v1/batch`) instead of one fixed read list; a call of the batch endpoint is one hit against the budget. The round's other modules (the policy constants, the `/api/v1` helpers, the Markdown twins of pages) are indexed in [03 § Agent-readiness modules](./03-lib-content-data.md#agent-readiness-modules). The v3.18.1 patch moves `zod` to 4.6.7 and changes one line of code in this scope: `attrs` in `src/lib/telemetry/schema.ts` is now `z.record(z.string(), z.unknown())`, because zod 4 dropped the one-argument form (the docblock above it was reworded to match). The patch's other half, the Search Console ownership tag, touches no file here.

**Scope:** `src/lib/llm.ts`, `src/lib/llm-pricing.ts`, `src/lib/llm-sdk-mode.ts`, `src/lib/llm-trace.ts`, `src/lib/agent-trace.ts`,
`src/lib/voice-catalog.ts`, `src/lib/voice-picker-mode.ts`, `src/lib/voice-settings-context.tsx`,
`src/lib/rate-limit.ts`, `src/lib/public-api-limit.ts`, `src/lib/redis.ts`, `src/lib/admin-auth.ts`, `src/lib/cron-auth.ts`,
`src/lib/chat-cache.ts`, `src/lib/faq-embeddings.ts`, `src/lib/r3f.ts`,
`src/lib/use-media-query.ts`, `src/lib/use-mounted.ts`, `src/lib/use-reduced-motion.ts`,
`src/lib/telemetry/**` (non-test), `src/lib/scroll/**` (non-test).
Excluded: `*.test.ts` / `*.dom.test.*`, and the content/data/domain modules (`content.ts`, `corpus.ts`,
`game-model.ts`, `mcp-tools.ts`, `flags.ts`, …).

**Files indexed:** 29

`case-study-depth`: **no source file exists.** Only `src/lib/case-study-depth.test.ts` is present; it imports
`allWork` from `@/lib/content` and asserts on Velite frontmatter fields (`diagram`, `diagramAlt`, `constraints`,
`tradeoffs`) directly. There is no `src/lib/case-study-depth.ts` to index (verified with `find`).

## At a glance

| File | Role | Key exports |
|---|---|---|
| `src/lib/llm.ts` | Single source of truth for the chatbot AI layer: provider toggle, client construction, model fallback chain, AWS credential decoding, streaming-with-fallback ReadableStream. | `LlmProvider`, `LlmUsage`, `LlmAttempt` (types); `isSonnet5PrimaryEnabled`, `isSonnet55PrimaryEnabled`, `isOpusFallbackEnabled`, `getProvider`, `bedrockCreds`, `isConfigured`, `modelChain`, `makeClient`, `isFallbackEligible`, `streamWithFallback`; re-exports `TRACE_DELIMITER`, `THINKING_SENTINEL`, `THINKING_END` |
| `src/lib/llm-pricing.ts` | Verified per-model price table (AWS list prices) behind the `cost_usd` on `llm.attempt` events and the dashboard's "saved by caching" tile; a model with no row prices to `null`, never to another model's rate. | `CACHE_WRITE_TTL`, `priceFor`, `costUsd`, `cacheReadSavingsUsd`; `TokenPrice`, `UsageTokens` (types) |
| `src/lib/llm-trace.ts` | Client-safe stream-protocol constants + trace-frame type + the server-side answer parser, split out so the chat client never imports the Bedrock SDK. | `TRACE_DELIMITER`, `THINKING_SENTINEL`, `THINKING_END`, `stripControlBytes`, `answerFromBody`; `LlmUsage`, `TraceFrame` (types) |
| `src/lib/llm-sdk-mode.ts` | Build-time flag naming which Bedrock SDK `/api/chat` should use. Currently declared but **imported by nothing** — the `aws-sdk-bedrock` branch is unbuilt. | `LlmSdkMode` (type), `getLlmSdkMode`, `LLM_SDK_MODE` |
| `src/lib/agent-trace.ts` | Hardcoded deterministic multi-agent "glass box" demo script; ships dark behind a placeholder sentinel gate. | `PLACEHOLDER_SENTINEL`, `AgentName`, `AGENTS`, `AgentStep`, `Scenario`, `scenarios`, `allReferencedSlugs`, `traceApproved`, `linkForSlug` |
| `src/lib/voice-catalog.ts` | Authoritative static catalog of every voice across browser / Polly / Google engines + lookup, allowlist and resolver helpers. | `VoiceEngine`, `PollyTier`, `VoiceGender`, `VoiceAccent`, `VoiceEntry` (types); `CURATED_VOICES`, `EXTENDED_VOICES`, `ALL_VOICES`; `getDefaultVoiceId`, `getVoiceById`, `getVoiceByPollyId`, `getVoiceByGoogleName`, `getVoicesForEngine`, `validateVoiceForEngine`, `resolvePollyParams`, `resolveGoogleVoiceName`, `findBrowserVoice` |
| `src/lib/voice-picker-mode.ts` | Build-time flag choosing the voice picker's UX layout (descriptor cards vs gender toggle). | `VoicePickerMode` (type), `getVoicePickerMode`, `VOICE_PICKER_MODE` |
| `src/lib/voice-settings-context.tsx` | Module-level external store for persisted voice prefs (localStorage), read synchronously on first client render. | `SttEngine`, `TtsEngine`, `TalkSurface`, `VoiceCharacter*`, `VoiceSettings` (types); `DEFAULT_VOICE_CHARACTER`, `useVoiceSettings`, `DEFAULTS`, `STORAGE_KEY`, `parse`, `__resetVoiceSettingsForTest` |
| `src/lib/rate-limit.ts` | Per-IP Upstash sliding-window limiter with one independent bucket per route class (`chat`/`voice`/`beacon`); valid cron bearer bypasses; fails open in every failure mode. | `RateLimitClass` (type), `isRateLimitEnabled`, `checkRateLimit` |
| `src/lib/public-api-limit.ts` | In-memory fixed-window per-client budget for the public API (300 requests per 60 s, from `api-policy.ts`), enforced in `src/proxy.ts` (a batch call is one hit, however many operations it carries); deliberately not Redis, so a crawler cannot burn the Upstash quota the chat cost guard needs. Holds the fourth `clientIp` copy. | `LimitDecision` (type), `createWindowLimiter`, `publicApiLimiter`, `rateLimitHeaders`, `publicApiClientKey` |
| `src/lib/redis.ts` | Shared Upstash Redis singleton; `null` when unconfigured, construction guarded against `UrlError`. | `redis`, `isRedisConfigured` |
| `src/lib/admin-auth.ts` | Single HTTP Basic credential check for the admin surface, shared by `src/proxy.ts`, `requireAdmin` (FAQ purge route) and the `/admin/telemetry` page. | `isAdminAuthorized`, `requireAdmin` |
| `src/lib/cron-auth.ts` | Fail-closed `CRON_SECRET` bearer check (SHA-256 digests + `timingSafeEqual`); guards all five cron routes and lets the eval cron bypass the rate limiter. | `hasValidCronSecret`, `unauthorizedUnlessCron` |
| `src/lib/chat-cache.ts` | Upstash FAQ full-response cache for first-turn chat questions: exact-hash tier + optional semantic tier, corpus-build tagging, 24 h TTL, capped index, admin purge, and the answer's reasoning summary stored beside it (replayed on an exact-tier hit only). | `FaqCacheEntry`, `FaqCacheHit`, `FaqCachePurgeResult` (types); `FAQ_CACHE_TTL_SECONDS`, `FAQ_CACHE_INDEX_CAP`, `TRIM_SAMPLE_EVERY`, `MAX_CACHEABLE_ANSWER_CHARS`, `MAX_CACHEABLE_REASONING_CHARS`, `MAX_REASONING_QUESTION_CHARS`; `normalizeQuestion`, `faqCacheKey`, `isSemanticMatchEnabled`, `isFaqCacheEnabled`, `faqCacheGet`, `faqCacheSemanticGet`, `faqCacheSet`, `faqCachePurge` |
| `src/lib/faq-embeddings.ts` | Titan Text Embeddings v2 via raw Bedrock `InvokeModel` (5 s abort) plus `cosineSimilarity`; only used by the semantic cache tier. | `embedText`, `cosineSimilarity` |
| `src/lib/telemetry/schema.ts` | Telemetry envelope schema (zod, 8 kinds) + PII redaction + salted IP hashing. Pure data, no I/O. | `KIND_LITERALS`, `KindLiteral`, `TelemetryEventSchema`, `TelemetryEvent`, `redact`, `hashIp` |
| `src/lib/telemetry/emit.ts` | Dual-sink fire-and-forget emitter: Vercel Runtime Logs (source of truth) + Upstash sorted set (7-day retention, sampled trim). | `emit` |
| `src/lib/telemetry/with-trace.ts` | Observability wrapper for five `/api/*` routes (chat, tts, tts-google, transcribe, error) — mints traceId, stamps a response header, emits exactly one span, re-throws. | `TraceCtx` (type), `withTrace` |
| `src/lib/telemetry/beacon.ts` | The single client-side egress for browser errors: `sendBeacon` primary, keepalive `fetch` fallback. | `ErrorBeaconPayload` (type), `sendErrorBeacon` |
| `src/lib/scroll/types.ts` | Type-only contract shared by both autoscroll engines (engine, mode, metric, options, return shape). | `ScrollEngine`, `ScrollMode`, `ScrollMetric`, `UseAutoScrollOptions`, `UseAutoScroll` |
| `src/lib/scroll/resolve-flag.ts` | Pure generic flag resolver: URL param > localStorage > default, invalid values skipped. | `resolveFlag` |
| `src/lib/scroll/scroll-flags.tsx` | Runtime external store + `<ScrollFlagsSync>` reader for the `?scroll=` / `?scrollmode=` A/B flags. | `setScrollEngine`, `setScrollMode`, `ScrollFlagsSync`, `useScrollEngine`, `useScrollMode`, `ENGINES`, `MODES`, `DEFAULT_ENGINE`, `DEFAULT_MODE` |
| `src/lib/scroll/use-auto-scroll.ts` | Engine-agnostic entry point; calls both engine hooks unconditionally and returns the flagged one. | `useAutoScroll` |
| `src/lib/scroll/use-stick-to-bottom-custom.ts` | In-repo autoscroll engine: persisted pin-intent flag + ResizeObserver + programmatic-scroll guard window; supports `message-top`. | `useStickToBottomCustom` |
| `src/lib/scroll/use-stick-to-bottom-library.ts` | Adapter mapping the `use-stick-to-bottom` npm package onto `UseAutoScroll`; instant (non-animated) follow, no `anchorRef`. | `useStickToBottomLibrary` |
| `src/lib/r3f.ts` | Re-export barrel for the whole R3F universe so bundlers hoist ONE shared chunk instead of duplicating per `import()` boundary. | `Canvas`, `useFrame`, `useThree`, `useLoader`, `useGraph`, `extend`, `ThreeEvent`, `RootState`, `RenderCallback`, `THREE`, `OrbitControls`, `Billboard`, `Text`, `Html`, `useTexture`, `useGLTF`, `useAnimations`, `Float`, `MeshDistortMaterial`, `GradientTexture`, `EffectComposer`, `Bloom`, `Vignette`, `Noise`, `ChromaticAberration` |
| `src/lib/use-media-query.ts` | SSR-safe media-query subscription + memoized WebGL-context capability probe. | `useMediaQuery`, `useWebGLSupported` |
| `src/lib/use-mounted.ts` | Hydration-safe "has the client mounted" flag via `useSyncExternalStore` (no setState-in-effect). | `useMounted` |
| `src/lib/use-reduced-motion.ts` | Native `prefers-reduced-motion` hook replacing `motion/react`'s version (avoids the 140KB motion bundle). | `useReducedMotion` |

## Detail

### `src/lib/llm.ts`

- **Role:** The chatbot's entire AI layer — provider selection, credential decoding, model fallback chain, and the streaming `ReadableStream` that falls through models on availability errors.
- **Exports:** `LlmProvider` (type) — `"bedrock" | "anthropic"`; `LlmUsage` (type) — snake_case token block; `LlmAttempt` (type) — per-attempt observability span (carries optional `answerText` and `reasoningText`, llm.ts:410, 419; `reasoningText` is never emitted to telemetry); `isSonnet5PrimaryEnabled()`; `isSonnet55PrimaryEnabled()`; `isOpusFallbackEnabled()`; `getProvider()`; `bedrockCreds()`; `isConfigured()`; `modelChain()`; `makeClient()`; `isFallbackEligible(err)`; `streamWithFallback(params, opts?)`; plus a re-export of `TRACE_DELIMITER`, `THINKING_SENTINEL`, `THINKING_END` (llm.ts:371).
- **Reads / depends on:** `@anthropic-ai/sdk`, `@anthropic-ai/bedrock-sdk`, `@/lib/profile` (for the apology email), `@/lib/llm-trace` (constants plus `stripControlBytes`). Env: `LLM_PROVIDER`, `LLM_USE_SONNET_5`, `LLM_USE_SONNET_5_5`, `LLM_USE_OPUS_FALLBACK`, `LLM_THINKING_EFFORT`, `BEDROCK_ACCESS_KEY_ID`, `BEDROCK_SECRET_ACCESS_KEY`, `BEDROCK_SESSION_TOKEN`, `BEDROCK_REGION`, `AWS_REGION`, `ANTHROPIC_API_KEY`.
- **Consumed by:** `src/app/api/chat/route.ts` (`isConfigured`, `streamWithFallback`, `TRACE_DELIMITER`); `bedrockCreds` only (same AWS account/region reuse) by `src/app/api/tts/route.ts:3`, `src/app/api/transcribe/route.ts:7` and `src/lib/faq-embeddings.ts:5`.

**Exact provider toggle** (`getProvider`, llm.ts:244-246):

```ts
return process.env.LLM_PROVIDER === "anthropic" ? "anthropic" : "bedrock";
```

Bedrock is the default for *any* value other than the exact string `"anthropic"` (including unset).

**Full model fallback chains** (exact IDs). Both chains come from `buildChain()` (llm.ts:102-110): `[primary, Opus if opted in, Sonnet 4.6, Haiku]` with repeats dropped. The PRIMARY rung is picked by `pickPrimary()` (llm.ts:81-88) from two flags: `isSonnet55PrimaryEnabled()` (`process.env.LLM_USE_SONNET_5_5 === "true"`, wins) then `isSonnet5PrimaryEnabled()` (`process.env.LLM_USE_SONNET_5 === "true"`), both default false. The Opus rung is present only when `isOpusFallbackEnabled()` (`process.env.LLM_USE_OPUS_FALLBACK === "true"`, llm.ts:75-77, default false). Sonnet 4.6 is always a rung, so when it is already the primary it is listed once and a Sonnet 5.x primary is backed up by the model it replaced. Resulting chains: no flags → `[4.6, Haiku]`; `LLM_USE_SONNET_5_5` → `[5.5, 4.6, Haiku]`; plus `LLM_USE_OPUS_FALLBACK` → `[5.5, Opus, 4.6, Haiku]`. `llm.test.ts` ("modelChain — Sonnet 4.6 backs up a Sonnet 5.x primary, and Opus is opt-in") pins the compositions for both providers, and `llm-pricing.test.ts` fails if any Bedrock id in any of them has no price row (the direct-API ids are deliberately unpriced):

| Provider | Sonnet 4.6 | Sonnet 5 (`LLM_USE_SONNET_5`) | Sonnet 5.5 (`LLM_USE_SONNET_5_5`) | Opus (`LLM_USE_OPUS_FALLBACK`) | Haiku | Cite |
|---|---|---|---|---|---|---|
| `bedrock` | `us.anthropic.claude-sonnet-4-6` | `us.anthropic.claude-sonnet-5` | `global.anthropic.claude-sonnet-5-5` | `us.anthropic.claude-opus-4-6-v1` | `us.anthropic.claude-haiku-4-5-20251001-v1:0` | `bedrockChain()`, llm.ts:118-126 |
| `anthropic` | `claude-sonnet-4-6` | `claude-sonnet-5` | `claude-sonnet-5-5` | `claude-opus-4-7` | `claude-haiku-4-5` | `anthropicChain()`, llm.ts:129-137 |

Opus 4.6 on Bedrock **requires** the `-v1` suffix; the bare ID 400s with "model identifier is invalid" (llm.ts:113-115). Note the two chains are not version-parallel: Bedrock Opus is opus-4-6, the direct-API Opus is `claude-opus-4-7` (llm.ts:134). Opus is opt-in because the reference account IAM-denies the whole Opus family whichever generation is named, so a default Opus rung could only answer 403 and would cost a round trip on every fallback before Haiku (a weaker model) got the request (llm.ts:20-24, :70-74). A denied rung still falls through: `isFallbackEligible` advances on a connection error, 429/404/5xx, a 400 carrying one of the six `MODEL_UNAVAILABLE_MARKERS`, or a 403 whose message names a per-model deny (one of those markers or a `MODEL_DENIED_MARKERS` entry, `is not authorized to perform` / `explicit deny`); a credential or signature 403 still ends the chain with the apology tail (llm.ts:337-358). Sonnet 5.5 is the odd one out the other way: it has **no** `us.` profile at all, only `global.anthropic.claude-sonnet-5-5` (verified live 2026-09-30).

**`decodeSecret`'s base64 round-trip check** (llm.ts:255-265) — private, not exported:

```ts
const decoded = Buffer.from(value, "base64").toString("utf-8");
if (Buffer.from(decoded, "utf-8").toString("base64") === value)
  return decoded;   // llm.ts:258-260
```

Re-encoding the decode and comparing to the original is the discriminator; a plain "decodes without throwing" test is too loose because many raw secrets are coincidentally valid base64. Raw `AKIA…` keys are not valid base64 *of themselves*, so they fall through unchanged. Empty/undefined → `""` (llm.ts:256). `decodeSecret` has no direct unit test (`llm.test.ts` imports neither it nor `bedrockCreds`).

**Every env var read**, with cites:

| Env var | Where | Behaviour |
|---|---|---|
| `LLM_PROVIDER` | llm.ts:245 | `"anthropic"` → direct API; anything else → bedrock |
| `LLM_USE_SONNET_5` | llm.ts:45-47 | `"true"` → Sonnet 5 replaces Sonnet 4.6 as PRIMARY on both chains, with Sonnet 4.6 behind it; default false |
| `LLM_USE_SONNET_5_5` | llm.ts:66-68 | `"true"` → Sonnet 5.5 replaces the Sonnet primary on both chains (Sonnet 4.6 behind it) and wins over `LLM_USE_SONNET_5`; on Bedrock it is `global.anthropic.claude-sonnet-5-5` (no `us.` profile exists); default false |
| `LLM_USE_OPUS_FALLBACK` | llm.ts:75-77 | `"true"` → Opus (`us.anthropic.claude-opus-4-6-v1` / `claude-opus-4-7`) is added right behind the primary on both chains; default false because the reference account IAM-denies Opus |
| `LLM_THINKING_EFFORT` | llm.ts:182-189 | exactly one of `"low"`, `"medium"`, `"high"`, `"xhigh"`, `"max"` overrides the reasoning effort on every thinking-capable rung (`xhigh` is sent as `max` to any model that is not Sonnet 5.x; Sonnet 4.6, which Bedrock answers 400 to, has no `xhigh`); anything else is ignored; default `medium` for Sonnet 5.x, `low` otherwise |
| `BEDROCK_ACCESS_KEY_ID` | llm.ts:272 | base64-or-raw via `decodeSecret` |
| `BEDROCK_SECRET_ACCESS_KEY` | llm.ts:273 | base64-or-raw via `decodeSecret` |
| `BEDROCK_SESSION_TOKEN` | llm.ts:274-276 | optional (STS temp creds); `undefined` when unset |
| `BEDROCK_REGION` | llm.ts:280 | **preferred** region source |
| `AWS_REGION` | llm.ts:280 | second-choice fallback only (local dev), then `"us-east-1"`; reserved on Vercel — observed corrupted to `s-east-1` in prod (llm.ts:277-279) |
| `ANTHROPIC_API_KEY` | llm.ts:290 | readiness check for the `anthropic` provider; the SDK itself reads it from env (llm.ts:321-322) |

Note: `llm.ts` does **not** read `EXTENDED_THINKING` — the chat route does (`src/app/api/chat/route.ts:287`, `process.env.EXTENDED_THINKING !== "false"`, i.e. default ON, read once, before the FAQ-cache lookup) and passes the result down as `opts.extendedThinking`; the cache-hit path reads the same constant, so `EXTENDED_THINKING=false` also stops an exact-tier hit from replaying its stored reasoning (`src/app/api/chat/route.ts:315`).

**The `emittedAny` fallback invariant.** `emittedAny` is declared at llm.ts:477 and set `true` unconditionally inside the `text_delta` branch (llm.ts:691), AFTER `stripControlBytes` but BEFORE any emptiness check — unlike the `thinking_delta` branch, which only enqueues a chunk `if (chunk)` (non-empty after `stripControlBytes`). So the true gate is **"has a `text_delta` event been received,"** not literally "have any bytes been sent": a `text_delta` event whose text strips to an empty string would still set `emittedAny = true` and permanently disable fallback for the rest of that attempt, even though nothing visible was actually streamed. `emittedAny` gates two separate decisions:

1. **Fallback eligibility** (llm.ts:759-786): `const goingToApology = emittedAny || isLast || !isFallbackEligible(err);` (`isLast` at llm.ts:758) → enqueue `apologyTail` and close. Only an attempt with no `text_delta` yet + an eligible error + models remaining advances the loop. Once a `text_delta` has arrived it cannot be un-sent, so a later error is terminal — no retry.
2. **Trace-frame emission** (llm.ts:731-738): the trace frame is appended *only* when `emittedAny`, preserving the v1.6 invariant that an attempt with no `text_delta` can never materialize a trace frame. The `answerText` field on the success `onAttempt` span is gated by the same flag (llm.ts:723), and so is `reasoningText`, which is attached only when non-empty (llm.ts:725).

`THINKING_SENTINEL` emission is a SEPARATE, stream-scoped guard, not gated on `emittedAny` alone: `if (useThinking && !emittedAny && !thinkingSentinelEmitted)` (llm.ts:598-600) — `thinkingSentinelEmitted` (declared once per stream, llm.ts:484) is what prevents a second, spurious sentinel on a fallback attempt; `!emittedAny` here is just "don't bother opening a new reasoning phase once a `text_delta` has already arrived."

The load-bearing reason (the `streamWithFallback` docblock at llm.ts:360-368): streaming errors surface *inside* the `for await` loop, never at the `.stream()` callsite, so connect-time and mid-stream errors are indistinguishable by call site. Whether a `text_delta` has already arrived is the only reliable discriminator.

- **Behaviour notes:**
  - `PER_ATTEMPT_TIMEOUT_MS = 15_000` applied as the SDK `timeout` for both providers (llm.ts:36, 313, 322).
  - `isFallbackEligible` (llm.ts:337-358): `APIConnectionError` → true; status `429`/`404` → true; status `>= 500` → true; status `400` → true only if the lowercased, apostrophe-folded message contains one of the six `MODEL_UNAVAILABLE_MARKERS` (llm.ts:228-235: `"model identifier is invalid"`, `"model id is invalid"`, `"could not be found"`, `"not authorized to access the model"`, `"don't have access to the model"`, `"is not supported"`); status `403` → true only if the message contains one of those **or** one of the two `MODEL_DENIED_MARKERS` (`"is not authorized to perform"`, `"explicit deny"` — the IAM identity-policy wording, which is how this account's Opus deny surfaces). Plain 400/401/422 and a credential 403 (invalid or expired token, signature mismatch) → **not** eligible. Status+message driven so it survives a double-installed SDK where `instanceof` breaks.
  - `makeClient` passes DECODED creds via a **double-async** `providerChainResolver: async () => async () => ({...})` (llm.ts:314-318) — the resolver returns a credential provider, which returns credentials. Without this the AWS default chain would sign with still-base64 values.
  - Client construction happens **inside** `start()` (llm.ts:496-514) so a constructor failure becomes a graceful apology stream rather than an uncaught 500. That failure emits an attempt with `model: "client-init"` and `attempt_index: -1` (llm.ts:502-503; `latency_ms: 0` at llm.ts:505) and strips the leading `\n\n` from the apology (llm.ts:511).
  - Usage capture: `message_start` → `input_tokens`, `cache_creation_input_tokens`, `cache_read_input_tokens` (llm.ts:608-628); `message_delta` → `output_tokens` and `delta.stop_reason` → `finishReason` (llm.ts:631-640). `usage` starts `undefined` (llm.ts:523) so the trace frame omits the key entirely when the SDK emits no usage block.
  - Extended thinking (adaptive shape, no beta header): `useThinking = opts.extendedThinking === true && !model.includes("haiku")` (llm.ts:543-544) — Haiku is silently excluded from the whole `thinking` param, not just given `disabled` (`modelSupportsThinking`, llm.ts:545, gates whether the key is sent at all). When on, sends `adaptiveThinking(model)` (llm.ts:215-222: `{type:"adaptive", display:"summarized"}` for Sonnet 5.x, whose thinking block has empty text without `display`, `{type:"adaptive"}` for the rest) + `output_config:{effort: thinkingEffort(model)}` (llm.ts:182-189: `"medium"` on Sonnet 5.x, which at `"low"` reasoned on 0 of 8 questions in the first probe and 1 of 15 calls in the later matrix, `"low"` elsewhere; `LLM_THINKING_EFFORT` overrides) via plain `client.messages.stream()`; `isSonnet5Family` (llm.ts:158-160) is the substring test `model.includes("sonnet-5")`. When off (and non-Haiku), sends an EXPLICIT `thinking:{type:"disabled"}` rather than omitting the field (`{type:"between_tools"}` on the Sonnet 5.5 rung, which rejects `disabled`: `thinkingOff()`, llm.ts:148-154), because Claude Sonnet 5/Opus 5 default adaptive thinking ON when the field is omitted entirely (llm.ts:547-568, 582-591). `max_tokens` is bumped to `Math.max(existing, thinkingTokenFloor(model, effort))` (2048; 4096 on Sonnet 5.x; 8192, 16000 or 32000 at effort high, xhigh or max; llm.ts:578) only when thinking is on, as shared thinking+answer headroom (llm.ts:574-581). Two distinct paths can leave the thinking phase unclosed, and both are handled: (1) a **thinking-only completion** — the model stops normally with no `text_delta` at all — is handled by the post-loop path, which emits `THINKING_END` right after the event loop ends if it hasn't already fired (llm.ts:697-709); (2) a **provider error thrown before any `text_delta`** is handled in the catch path, which closes the thinking phase with `THINKING_END` before a terminal apology or a fallback to a non-thinking model (Haiku), but deliberately leaves it open across a fallback to another thinking-capable model (llm.ts:762-781). In case (1) the client receives no answer and no trace frame (and neither `answerText` nor `reasoningText` is set on the span).
  - `thinking_delta` chunks stream live to the client, gated on `useThinking` as defense-in-depth against unsolicited provider-side reasoning, and dropped once `THINKING_END` is out so a late block cannot be shown as answer text (llm.ts:641-674); `THINKING_END` is emitted on the FIRST `text_delta` (llm.ts:677-684). Reasoning is deliberately absent from the trace frame (llm-trace.ts:54).
  - Every model-generated chunk (both `thinking_delta` and `text_delta`) passes `stripControlBytes` before it is enqueued (llm.ts:665, 688), so an anomalous completion cannot inject a byte that collides with the wire framing; `answerText` accumulates only the stripped `text_delta` bytes (llm.ts:690), and `reasoningText` (declared per attempt, llm.ts:534) only the stripped, non-empty `thinking_delta` chunks that were enqueued (llm.ts:671), i.e. the reasoning bytes this attempt sent the client (a late block is dropped before this point, llm.ts:660); on a fallback rung that is only that rung's own reasoning, and the route caches only a primary-rung success.
  - `ttftMs` is set on the first `text_delta` only (llm.ts:679) — thinking bytes do not count toward TTFT.
  - `safeOnAttempt` swallows any `onAttempt` throw (llm.ts:467-473); `close()` is idempotent via a `closed` latch (llm.ts:486-491).
- **Gotchas / invariants:**
  - The `LlmUsage` field names are **snake_case** and must stay so — `llm.test.ts` pins them (llm.ts:373-380 explains why). A future SDK returning camelCase would silently zero out token telemetry.
  - The trace frame is **additive by contract** (llm.ts:445-448): `splitTrace` in `use-chat.ts` `JSON.parse`s and spreads, so unknown keys are kept. Removing a key is the breaking change, not adding one.
  - `apologyTail` derives the contact address from `profile.email` (llm.ts:444) — do not hardcode it.
  - `AWS_REGION` must never be the primary region source (llm.ts:277-280).
  - `isFallbackEligible` is tested directly in `llm.test.ts` (the "isFallbackEligible — status/message truth table" describe block: every status class and the 403 IAM-deny / bad-credential split) and at chain level (the "an IAM-denied rung falls through instead of ending the chain" block, which drives Sonnet 503 → Opus 403 → Haiku (Opus opted in), Sonnet 5.5 403 → Sonnet 4.6 and Sonnet 4.6 403 → Haiku through `streamWithFallback`); the request shape per model is pinned by the "thinking a visitor can actually see" block.

### `src/lib/llm-pricing.ts`

- **Role:** The verified per-model price table behind the `cost_usd` on every `llm.attempt` event and the dashboard's "saved by caching" tile. It replaced the three-entry `BEDROCK_PRICE` table that lived in the chat route, which priced every unknown model (Sonnet 5, Sonnet 5.5, every direct-API id) as Sonnet 4.6.
- **Exports:** `TokenPrice` (type) — `{ input, output, cacheRead, cacheWrite5m, cacheWrite1h }`, USD per million tokens (llm-pricing.ts:30-38); `UsageTokens` (type) — the snake_case usage block (:41-46); `CACHE_WRITE_TTL` = `"1h"` (:55); `priceFor(model)` — the row or `null` (:98-100); `costUsd(model, usage)` — dollars or `null` (:107-119); `cacheReadSavingsUsd(model, usage)` — the input cost a cache read avoided, or `null` (:128-138).
- **Reads / depends on:** nothing (pure).
- **Consumed by:** `src/app/api/chat/route.ts:7` (`CACHE_WRITE_TTL`, `costUsd`); `src/app/admin/telemetry/page.tsx:16` (`cacheReadSavingsUsd`, `UsageTokens`).
- **Behaviour notes:**
  - Five rows in `PRICES`, keyed by exact model id (:57-95): `global.anthropic.claude-sonnet-5-5` ($2 in / $10 out per million, cache read $0.20), `us.anthropic.claude-sonnet-5`, `us.anthropic.claude-sonnet-4-6` ($3.30 / $16.50, cache read $0.33), `us.anthropic.claude-opus-4-6-v1` and `us.anthropic.claude-haiku-4-5-20251001-v1:0`. Source: the AWS Price List, offer `AmazonBedrockFoundationModels`, version 20260930001912, source region us-east-1 (the docblock, :1-28, says how to re-read it). `us.` ids are billed at the Regional CRIS rate (10% over Global; the price file calls the Sonnet 5 / 5.5 rows of that kind just "Standard"), `global.` ids at the Global rate.
  - Cache writes are priced at the 1-hour rate because `CACHE_WRITE_TTL` is `"1h"`, and the chat route builds `cache_control.ttl` from the same constant; the usage block reports writes as one total, so a single TTL is assumed (:110-112).
  - A model with no row returns `null` from `priceFor`, `costUsd` and `cacheReadSavingsUsd`, so telemetry omits `cost_usd` (every direct-API id lands here: it has no Bedrock price) instead of inventing one. `priceFor` uses `Object.hasOwn` (:99), so an id such as `constructor` cannot reach the prototype chain.
- **Gotchas / invariants:**
  - Adding a model id to a chain without a row here fails `llm-pricing.test.ts` ("every model the chat can call has a price" drives `modelChain()` through every flag combination).
  - Sonnet 5.5 is not dearer than Sonnet 4.6 although the same prompt is ~45% more tokens (5247 vs 3618 cached), because the global rate is lower; `llm-pricing.test.ts` pins that with the measured token counts. Measured 2026-10-01: 14% / 21% cheaper per turn (cold / warm cache) on 8 questions at effort `low`; on 3 questions at `medium` from 17% cheaper to 4% dearer ($0.00994 vs $0.00958 on the long, reasoning one).

### `src/lib/llm-trace.ts`

- **Role:** Client-safe chat-stream protocol constants, the control-byte scrubber, the `TraceFrame` shape and `answerFromBody` (the visible answer of a complete body, for the eval cron), isolated so the browser bundle never pulls the Bedrock SDK.
- **Exports:** `TRACE_DELIMITER` = `U+001E` (RECORD SEPARATOR) — llm-trace.ts:23; `THINKING_SENTINEL` = `U+001E U+0001` — :24; `THINKING_END` = `U+001E U+0002` (STX) — :25; `stripControlBytes(text)` — :36-38, removes `/[\u001e\u0001\u0002]/g` (`CONTROL_BYTES_RE`, :34); `LlmUsage` (type) :40-45; `TraceFrame` (type) :47-55 = `{ model, fellBack, traceId?, usage?, ttftMs?, latencyMs? }`; `answerFromBody(body)` — :67-75, drops a leading reasoning block (only when the body starts with `THINKING_SENTINEL`; none at all when `THINKING_END` never arrived), then everything from the first `TRACE_DELIMITER`, and trims. Code points verified by hexdump (`036`, `036 001`, `036 002`).
- **Reads / depends on:** nothing (pure constants and two pure functions).
- **Consumed by:** `src/lib/llm.ts:9` (constants + `stripControlBytes`), `src/lib/chat-cache.ts:5` (`stripControlBytes` on the answer and reasoning before a cache write and on the stored reasoning when an exact-tier hit is read); `src/app/api/chat/route.ts:23` (`THINKING_SENTINEL` and `THINKING_END` to frame a replayed hit, `stripControlBytes` to re-strip its stored reasoning); `src/components/chat/use-chat.ts:8`; `src/app/api/cron/eval/route.ts:2` (`answerFromBody`).
- **Behaviour notes:** Wire layout (llm-trace.ts:6-9): `[THINKING_SENTINEL][reasoning][THINKING_END][answer][TRACE_DELIMITER][JSON]`, or `[answer][TRACE_DELIMITER][JSON]` without extended thinking; an exact-tier FAQ-cache hit with a stored reasoning summary is replayed in the first layout (`src/app/api/chat/route.ts:356-358`), any other hit (semantic tier, no stored summary, `EXTENDED_THINKING=false`) in the second.
- **Gotchas / invariants:** Non-printable chars are chosen so they can never collide with model prose. `llm-trace.test.ts` pins all three constants. Because `THINKING_SENTINEL`/`THINKING_END` both *start* with `TRACE_DELIMITER`, any naive `split(TRACE_DELIMITER)` on a thinking stream splits more than twice — the client must strip the sentinels first, and a server-side reader must use `answerFromBody` (cutting at the first `TRACE_DELIMITER` returns an empty answer for every live body while extended thinking is on, because the sentinel is sent first even if the model never reasons, and for a replayed exact-tier FAQ-cache hit only when its entry stored a summary; the eval cron did exactly that).

### `src/lib/llm-sdk-mode.ts`

- **Role:** Declares a build-time flag naming which Bedrock SDK `/api/chat` should instantiate.
- **Exports:** `LlmSdkMode` (type) = `"anthropic-bedrock" | "aws-sdk-bedrock"`; `getLlmSdkMode()`; `LLM_SDK_MODE` (const).
- **Reads / depends on:** `NEXT_PUBLIC_LLM_SDK`, read once at module load (llm-sdk-mode.ts:26). Resolution: exact match on either literal, else `DEFAULT_MODE = "anthropic-bedrock"` (llm-sdk-mode.ts:24, 28-29).
- **Consumed by:** **nothing at runtime.** Grep for `llm-sdk-mode` / `LLM_SDK_MODE` / `getLlmSdkMode` finds only the module itself and `llm-sdk-mode.test.ts`. `src/instrumentation.ts:77` snapshots the raw `NEXT_PUBLIC_LLM_SDK` env value directly, not via this module. `.env.example:173` documents it commented out.
- **Gotchas / invariants:** Per its own docstring (llm-sdk-mode.ts:13-15), the `aws-sdk-bedrock` branch is not implemented; flipping the flag today changes nothing because no caller reads it. Guarded by `llm-sdk-mode.test.ts` (pins the default and `getLlmSdkMode() === LLM_SDK_MODE` agreement).

### `src/lib/agent-trace.ts`

- **Role:** Hardcoded, deterministic multi-agent trace script for the glass-box demo, plus the approval flag that keeps the demo rendering dark until the prose is owner-approved.
- **Exports:** `PLACEHOLDER_SENTINEL` = `"[DRAFT — owner to approve]"` (agent-trace.ts:22); `AgentName` (type) = `"Researcher" | "Synthesizer" | "Presenter"`; `AGENTS` (record of label/role/color, agent-trace.ts:27-31); `AgentStep`, `Scenario` (types); `scenarios` (two scenarios, `"scaling-aava"` and `"event-driven"`, three steps each, agent-trace.ts:52-107); `allReferencedSlugs()`; `traceApproved` (boolean const); `linkForSlug(slug)`.
- **Reads / depends on:** `getProject`, `getWork` from `@/lib/content` (agent-trace.ts:1) — used only by `linkForSlug`.
- **Consumed by:** `src/components/game/glass-box-demo.tsx:8` (`AGENTS`, `scenarios`, `traceApproved`, `linkForSlug`); `src/components/game/use-trace-runner.ts:4` (`Scenario` type only).
- **Behaviour notes:** `traceApproved` is computed at module load — true only when no step's `action` or `output` contains `PLACEHOLDER_SENTINEL` (agent-trace.ts:120-122). Every step in the shipped file still carries the sentinel, so `traceApproved` is currently **false** and the demo renders dark. Agent colors are CSS custom properties (`var(--accent)`, `var(--violet)`, `var(--green)`), not hex. `AGENTS` colors and `ms` reveal delays (550–900) are the coordination-feel budget documented as ~400–1200/step, total < 8000 (agent-trace.ts:41).
- **Gotchas / invariants:** `agent-trace.test.ts` is the zero-fabrication gate: every `refs` slug must resolve to real content (`agent-trace.test.ts:20-28`), and the approval flag must agree with reality — `expect(traceApproved).toBe(!hasSentinel)` (`agent-trace.test.ts:56`), an assertion that passes in **both** states. Referenced slugs across scenarios: `aava-code`, `mindforge`, `ai-process-engine`.
  The test does **not** block shipping — it is a consistency check — and the dark render is the *only* gate. The file's header banner says so (agent-trace.ts:13-16: "It does **NOT** block the build: while the sentinel remains, traceApproved is false and glass-box-demo.tsx renders NOTHING"), the `traceApproved` docblock says "NOT a hard build failure" (agent-trace.ts:118), and the Testing Notes section of `CLAUDE.md` agrees. Behaviour: the sentinel is still present, so `traceApproved === false` and `src/components/game/glass-box-demo.tsx:40` returns `null` — the demo ships dark and nothing is blocked.

### `src/lib/voice-catalog.ts`

- **Role:** The one static catalog of voices for all three TTS engines, plus lookups, the server-side allowlist validator, and engine-native parameter resolvers.
- **Exports:** types `VoiceEngine` (`"browser" | "polly" | "google"`, :24), `PollyTier` (`"neural" | "generative"`, :25), `VoiceGender`, `VoiceAccent` (`"us" | "gb" | "au" | "in"`, :27), `VoiceEntry`; data `CURATED_VOICES` (6, :134-141), `EXTENDED_VOICES` (12, :283-287), `ALL_VOICES` (18, :291-294); functions `getDefaultVoiceId`, `getVoiceById`, `getVoiceByPollyId`, `getVoiceByGoogleName`, `getVoicesForEngine`, `validateVoiceForEngine`, `resolvePollyParams`, `resolveGoogleVoiceName`, `findBrowserVoice`.
- **Reads / depends on:** nothing — pure data + Map lookups, no React, no I/O (voice-catalog.ts:16-21).
- **Consumed by:** `src/app/api/tts/route.ts:9`, `src/app/api/tts-google/route.ts:6`, `src/components/command-palette-content.tsx:62`, `src/components/chat/voice-picker.tsx:12`, `src/components/chat/use-speech-synthesis.ts:15`, `src/components/chat/voice-settings-dialog.tsx:19`, `src/components/chat/talk-mode.tsx:22`, `src/lib/voice-settings-context.tsx:4`.
- **Behaviour notes:**
  - Curated 6: Polly Neural `Joanna`, `Matthew`; Polly Generative `Stephen`, `Ruth`; Google Chirp3-HD `en-US-Chirp3-HD-Aoede`, `en-US-Chirp3-HD-Charon` (voice-catalog.ts:61-141).
  - Extended: 5 Polly Neural (`Danielle`, `Gregory`, `Brian` gb, `Amy` gb, `Olivia` au — :145-201), 3 Google Chirp3-HD (`Puck`, `Kore`, `Fenrir` — :203-234), 4 browser voices keyed by `voiceURI` prefix (`Microsoft Aria Online`, `Microsoft Guy Online`, `com.apple.voice.premium.en-US.Samantha`, `com.apple.voice.premium.en-US.Tom` — :239-280).
  - `getDefaultVoiceId(genderPref?)`: `"male"` → `polly-neural-matthew`; everything else (including `undefined`) → `polly-neural-joanna` (voice-catalog.ts:317-320).
  - `validateVoiceForEngine` (:350-367) is the server-side allowlist: unknown id → false; engine mismatch → false; for `polly`, a missing `pollyTier` → false, and an asserted tier that disagrees with the catalog → false (:364) because sending e.g. Joanna with `tier=generative` 5xxs at AWS.
  - `findBrowserVoice` (:389-397) matches on `voiceURI.startsWith(prefix)` — never on `voice.name`, because macOS localizes display names and Linux speech-dispatcher appends `+m1`/`+f1` modifiers (:50-52, "pitfall #14").
- **Gotchas / invariants:** Three lookup Maps are built at module load (`BY_ID` :298, `BY_POLLY_VOICE_ID` :300-305, `BY_GOOGLE_NAME` :307-312) — adding a voice to `CURATED_VOICES`/`EXTENDED_VOICES` is enough; adding one anywhere else leaves it un-lookupable and un-allowlisted. Catalog is build-time static (`as const` + `ReadonlyArray`) — a change requires a rebuild. `getVoiceById` returns `undefined` for unknown ids and callers MUST fall back to `getDefaultVoiceId()` rather than 500 (:322-323). `accent: "in"` is declared in the type but no entry uses it. Guarded by `voice-catalog.test.ts`.

### `src/lib/voice-settings-context.tsx`

- **Role:** Persisted voice preferences as a module-level external store, so a returning visitor's choices apply on the first client render without a flash of defaults.
- **Exports:** types `SttEngine` (`"browser" | "transcribe"`), `TtsEngine` (`"browser" | "polly" | "google"`), `TalkSurface` (`"modal" | "view"`), `VoiceCharacterSpeed/Tone/Pause`, `VoiceCharacter`, `VoiceSettings`; `DEFAULT_VOICE_CHARACTER`; `useVoiceSettings()` → `{ settings, set, toggle }`; and (for tests / non-React callers) `DEFAULTS`, `STORAGE_KEY`, `parse`, `__resetVoiceSettingsForTest`.
- **Reads / depends on:** `react` (`useCallback`, `useSyncExternalStore`), `getVoiceById` from `@/lib/voice-catalog`, `window.localStorage`. `"use client"` (:1).
- **Consumed by:** `src/components/command-palette-content.tsx:59`, and under `src/components/chat/`: `chat-messages.tsx:11`, `use-voice-session.ts:7`, `talk-launch-button.tsx:6`, `voice-settings-dialog.tsx:18`, `use-speech-synthesis.ts:20`, `talk-mode.tsx:21`, `wake-word-controller.tsx:6`, `mic-button.tsx:6`.
- **Behaviour notes:**
  - **Fail-closed defaults** (voice-settings-context.tsx:77-88): `micEnabled: false`, `ttsEnabled: false`, `wakeWord: false`, `captions: true` (a11y), `sttEngine: "browser"`, `ttsEngine: "browser"`, `talkSurface: "modal"`, `voiceId` intentionally omitted, `voiceCharacter: { speed: "natural", tone: "neutral", pause: "normal" }` (:71-75).
  - `STORAGE_KEY = "anvilry:voice:settings"` (:90).
  - `parse` validates field-by-field with type guards (:92-158), falling back to `DEFAULTS` per field so a partial/older payload upgrades rather than throwing; a `JSON.parse` throw returns `DEFAULTS` wholesale (:155-157).
  - **ttsEngine reconciliation** (:143-148): if a valid `voiceId` is stored, the engine is taken from the catalog entry, silently overriding a stored `ttsEngine` mismatch (a bug that existed in `talk-mode.tsx` v1.7).
  - `voiceId` bound: non-empty string under 64 chars (:117-118) — defense-in-depth against a pathological localStorage payload.
  - `getServerSnapshot` returns `DEFAULTS` (:191) so SSR HTML always matches "all off"; `ensureHydrated` reads localStorage exactly once, lazily, on the first client snapshot (:172-176). Writes are immutable (`{ ...current, ...patch }`, :196) and best-effort — a quota/private-mode throw is swallowed (:199-203).
- **Gotchas / invariants:** Toggles only **record intent** — availability is still gated at the point of use by runtime capability detection; a pref being "on" never overrides "this browser can't do it" (:20-23). `voiceId` staying `undefined` (rather than being defaulted at parse time) is load-bearing: it lets the catalog default resolve at point of use and lets a later picker choice take over cleanly (:150-152). `toggle` reads `current[key]` (module state), not the React snapshot (:222). Guarded by `voice-settings-context.test.ts`. Note: there is no `src/lib/voice-settings.ts` (a name older docs used); this `.tsx` module is the real store.

### `src/lib/voice-picker-mode.ts`

- **Role:** Build-time flag choosing the picker's layout.
- **Exports:** `VoicePickerMode` (type) = `"descriptor" | "gender"`; `getVoicePickerMode()`; `VOICE_PICKER_MODE`.
- **Reads / depends on:** `NEXT_PUBLIC_VOICE_PICKER_MODE`, read once at module load (:20). Resolution is asymmetric: only the exact string `"gender"` selects gender mode; everything else → `DEFAULT_MODE = "descriptor"` (:18, :22).
- **Consumed by:** `src/components/chat/voice-picker.tsx:13`.
- **Gotchas / invariants:** `NEXT_PUBLIC_` is inlined at build time — a redeploy is required to switch (:10-13). Both modes share the same catalog; only grouping/labeling differ. Guarded by `voice-picker-mode.test.ts`.

### `src/lib/rate-limit.ts`

- **Role:** Per-IP distributed rate limiter guarding the cost-bearing routes against bot-driven AWS spend, with one independent bucket per route class.
- **Exports:** `RateLimitClass` (type) = `"chat" | "voice" | "beacon"` (rate-limit.ts:19); `isRateLimitEnabled` (const boolean); `checkRateLimit(req, cls)` → `Promise<{ ok: true } | { ok: false; retryAfter: number }>`. `cls` is a required argument so a route can never silently share another class's bucket.
- **Reads / depends on:** `@upstash/ratelimit`, `./redis` (the shared singleton), `./cron-auth` (`hasValidCronSecret`). The only direct env read is `NODE_ENV` for the module-load production warning (rate-limit.ts:62); the Upstash vars are owned by `redis.ts` and `CRON_SECRET` by `cron-auth.ts`.
- **Consumed by** (class in parentheses): `src/app/api/chat/route.ts:8,145` (`"chat"`), `src/app/api/tts/route.ts:4,70` (`"voice"`), `src/app/api/tts-google/route.ts:2,68` (`"voice"`), `src/app/api/transcribe/route.ts:8,64` (`"voice"`), `src/app/api/error/route.ts:4,102` (`"beacon"`) — import line, then call site.

**Exact budget** (`REQUESTS_PER_WINDOW = 8`, `WINDOW = "60 s"`, rate-limit.ts:22-23; built per class in `buildLimiters`, rate-limit.ts:33-46):

```ts
limiter: Ratelimit.slidingWindow(REQUESTS_PER_WINDOW, WINDOW),
prefix: KEY_PREFIX[cls],
analytics: false,
```

**8 requests per 60-second sliding window, per derived client IP, per class.** Each class is its own Upstash `Ratelimit` with its own Redis key prefix (`KEY_PREFIX`, rate-limit.ts:25-29): `chat` → `anvilry:chat` (the original prefix, kept so live counters carry over), `voice` → `anvilry:voice`, `beacon` → `anvilry:beacon`. The `voice` bucket is shared by `/api/tts`, `/api/tts-google` and `/api/transcribe`; chat and error beacons no longer share a budget with them, so a per-sentence TTS burst or an error-beacon loop cannot 429 the visitor's own chat.

**Cron bypass.** A request carrying a valid `CRON_SECRET` bearer skips the limiter entirely (`if (hasValidCronSecret(req)) return { ok: true }`, rate-limit.ts:100): the eval cron fires 12 sequential chats and would otherwise self-throttle against the 8/min budget. A wrong secret still hits the limiter, and an unset `CRON_SECRET` never bypasses (see `cron-auth.ts`).

**Fail-open behaviour**, two distinct paths:

1. **Not configured** — `limiters` is `null` when `redis` is `null`, and `checkRateLimit` returns `{ ok: true }` immediately: `if (!limiters) return { ok: true }; // not configured -> fail open` (rate-limit.ts:99).
2. **Configured but erroring** — any throw from `limiters[cls].limit()` (Upstash unreachable/timeout/5xx) is caught and downgraded to a warn + allow (rate-limit.ts:106-109):

```ts
} catch (err) {
  console.warn(`[rate-limit] check failed, failing open: ${(err as Error)?.name ?? "error"}`);
  return { ok: true };
}
```

The rationale (docblock above `checkRateLimit`, rate-limit.ts:90-93): a cost guard must never be a single point of failure for the feature it protects — going down should degrade to "no limit", not "no chat".

- **Behaviour notes:**
  - A **loud module-load warning** fires when unconfigured in production (rate-limit.ts:62-68), naming `/api/chat`, `/api/tts`, `/api/transcribe` as unprotected (it does not name `/api/tts-google` or `/api/error`, which are equally unprotected in that state). Local dev stays quiet.
  - `retryAfter = Math.max(1, Math.ceil((reset - Date.now()) / 1000))` (rate-limit.ts:104).
  - **IP derivation is a security control** (`clientIp`, rate-limit.ts:74-80): `x-vercel-forwarded-for` FIRST segment (platform-set, unspoofable) → else `x-forwarded-for` **LAST** segment → else `x-real-ip` → else `"anonymous"`. Taking the last XFF segment rather than the first is what prevents rate-limit bypass via rotating spoofed headers (docblock at rate-limit.ts:70-73).
- **Gotchas / invariants:** Buckets are independent per class but **shared within a class** (all three `voice` routes draw from one budget). `clientIp` is duplicated on purpose in `telemetry/with-trace.ts:63`, `src/app/api/visit/route.ts:26` and, since the API-policy round, `src/lib/public-api-limit.ts:135` (see that entry); a fix to one must be mirrored — and that mirroring is *enforced*: `src/lib/client-ip-consistency.test.ts` discovers every `clientIp` definition under `src/` and fails on an unreviewed copy, then asserts each copy reads `x-vercel-forwarded-for` before `x-forwarded-for` and resolves XFF with a reviewed **last**-segment form (its `COPIES` list, `client-ip-consistency.test.ts:26-31`, has four entries). The public API has a separate in-memory budget in `public-api-limit.ts`; this module's 8-per-60-s Redis-backed budget covers only the chat, voice and beacon routes and is unchanged. `rate-limit.test.ts` covers module-load configuration (one limiter per class with separate prefixes), the happy path, IP precedence, fail-open, per-class isolation and the cron bypass. The comment above `clientIp` in `with-trace.ts` still points at the pre-fix location of `clientIp` in `rate-limit.ts` (lines 48-53; it is now at 74-80).

### `src/lib/public-api-limit.ts`
- **Role:** The per-client request budget of the public API (the `/api/v1` routes, `/api/resume.json`, `/api/github/stats`, the MCP endpoint, the Markdown twins and the discovery files), enforced in `src/proxy.ts`. A fixed-window counter held in memory on purpose: the routes it guards are free, read-only (the one POST, the batch endpoint, only runs the API's own GETs) and mostly cached, so the limit exists to be honest and to stop a runaway loop, not to protect spend (docblock `:3-13`).
- **Exports:** `LimitDecision` (type, `:15-21`: `allowed`, `limit`, `remaining`, `resetSeconds`); `createWindowLimiter({ requests, windowSeconds, maxKeys?, now? })` (`:39-96`) → `{ hit(key): LimitDecision, size(): number }` (`:66-95`); `publicApiLimiter` (`:99-102`, the process-wide instance, sized from `RATE_LIMIT_POLICY`); `rateLimitHeaders(decision)` (`:112-127`); `publicApiClientKey(req)` (`:143-145`).
- **Reads / depends on:** `RATE_LIMIT_POLICY` from `@/lib/api-policy` (`:1`). No Redis, no env vars.
- **Consumed by:** `src/proxy.ts` only (import `proxy.ts:10`; `publicApiLimiter.hit(publicApiClientKey(req))` at `proxy.ts:156`, `rateLimitHeaders(decision)` at `proxy.ts:157`).
- **Behaviour notes:**
  - `hit(key)` (`:67-93`) starts a bucket `{ count: 1, resetAt: at + windowMs }` when the client has no live one and otherwise increments (`:77-79`); `allowed` while `count <= requests` (`:85`), `remaining = max(0, requests - count)` (`:87`), `resetSeconds = max(1, ceil((resetAt - at) / 1000))` (`:88-91`). The 301st request in a window is refused.
  - Memory is bounded two ways. A cap: at most 10,000 tracked clients (`DEFAULT_MAX_KEYS`, `:36`); when a new client arrives at the cap, `prune()` (`:57-64`) sweeps the expired buckets first and then drops the oldest insertions until there is room (`:59-63`). A sweep: `hit()` also calls `sweepExpired()` (`:50-55`) at the first request after a full window has passed since the last sweep (`lastSweepAt`, `:48`; `:69-71`), so a client that never returns leaves memory at most once per window, at a request and never on a timer (about once a minute while the instance handles requests), and every counter disappears when the instance restarts. That is exactly what `/privacy` promises (`src/app/privacy/page.tsx:130-135`), and `public-api-limit.test.ts` pins it (`:45`). A new window re-inserts the key so the `Map` order tracks the window start, not every hit (`:80-82`).
  - `rateLimitHeaders()` returns `RateLimit-Policy: "default";q=300;w=60` and `RateLimit: "default";r=<remaining>;t=<seconds>` (the structured fields of draft-ietf-httpapi-ratelimit-headers), `RateLimit-Limit`, `RateLimit-Remaining` and `RateLimit-Reset` (the names earlier drafts used, same numbers) and, on a refusal only, `Retry-After` (`:112-127`).
  - **Its own `clientIp` copy** (`:135-141`): `x-vercel-forwarded-for` first segment → else `x-forwarded-for` **last** segment → else `x-real-ip` → else `"anonymous"`. It is the fourth reviewed copy (with `rate-limit.ts`, `telemetry/with-trace.ts` and `src/app/api/visit/route.ts`), duplicated on purpose so this module does not import the Redis-backed limiter (docblock `:129-134`).
- **Gotchas / invariants:** The count is **per server instance**, not global (docblock `:12`); the published policy says so (the last sentence of `RATE_LIMIT_POLICY_TEXT`), and so do `/developers` and the OpenAPI description. Keeping it out of Redis also means a crawler cannot burn the Upstash command quota the chat cost guard depends on (docblock `:8-10`), and `privacy-facts.test.ts:45-52` fails if this file ever mentions Redis or Upstash, because `/privacy` promises the counter never leaves server memory. The proxy spends the budget only after it has answered the early cases that must not count: a wrong `API-Version` (400, `versionRejection()`, `src/proxy.ts:114-124`), an `OPTIONS` preflight and a method the path does not take (405), all decided before `publicApiLimiter.hit` (`src/proxy.ts:128-154`). The methods a path takes come from `allowedMethods()` in `public-api-paths.ts`: GET, HEAD and OPTIONS for every public path, POST and OPTIONS for `/api/v1/batch` alone (the MCP path is left to its own route). **A batch counts as ONE request**: the limiter is hit once, when the POST arrives, so even a batch the route then refuses with 400 or 413 has spent one request, and the operations inside a batch are run in process by `src/lib/batch.ts` and never pass through the proxy again, so none is a second hit (`RATE_LIMIT_POLICY_TEXT` says so in its fourth entry). What bounds the traffic one call can pull is therefore not this limiter but the rule that a batch may name each operation once (at most 25 distinct GETs) and the 1 MiB cap on the answer (see 03, `batch.ts`). The chat, voice and beacon limiter in `rate-limit.ts` is separate and unchanged. Guarded by `public-api-limit.test.ts` (9 tests: the window limiter including the sweep of clients that never return, the headers, the client key) and `public-api-paths.test.ts`.

### `src/lib/redis.ts`

- **Role:** The single Upstash Redis client, shared by rate limiting, telemetry emit, the FAQ cache, cron routes, visit/error tracking, and the admin dashboard.
- **Exports:** `redis: Redis | null`; `isRedisConfigured(): boolean`.
- **Reads / depends on:** `@upstash/redis`; env `UPSTASH_REDIS_REST_URL` (:26) and `UPSTASH_REDIS_REST_TOKEN` (:27). Client constructed only when both are present (:36).
- **Consumed by:** `src/lib/rate-limit.ts:3`, `src/lib/telemetry/emit.ts:1`, `src/lib/chat-cache.ts:2`, `src/instrumentation.ts:96` (dynamic import; stamps `anvilry:corpus:built_at`), `src/app/admin/telemetry/page.tsx:17`, `src/app/api/visit/route.ts:3`, `src/app/api/error/route.ts:8`, and the five cron routes (`content-audit`, `github-sync`, `seo-audit`, `health-check`, `eval`).
- **Behaviour notes:** Construction is wrapped in try/catch (:35-39) because the SDK throws a **synchronous `UrlError`** for an invalid URL scheme (`redis://`, bare hostname, trailing newline from env injection); without the guard a malformed `UPSTASH_REDIS_REST_URL` would crash every API route cold start, since this module is transitively imported by `rate-limit.ts`, `emit.ts`, and `with-trace.ts` (:29-33). On that failure it logs `[redis] Invalid Upstash configuration` and leaves `redis` null.
- **Gotchas / invariants:** Deliberately does **not** throw on missing creds — a hard throw here would kill `next build` on any environment without Upstash creds at build time (:21-23). The all-or-nothing posture is intentional: either every Redis-backed feature is configured or none are, "no half-on state" (:15-16). Every caller MUST null-guard.

### `src/lib/admin-auth.ts`

- **Role:** The one HTTP Basic credential check for the admin surface, applied at three call sites: the proxy, route handlers (`requireAdmin`), and the telemetry page.
- **Exports:** `isAdminAuthorized(header: string | null): boolean` (admin-auth.ts:24); `requireAdmin(req)` → `{ ok: true } | Response` (:48).
- **Reads / depends on:** `node:crypto` (`timingSafeEqual`, `createHash`); env `ADMIN_PASSWORD` (:25).
- **Consumed by:** `src/proxy.ts:4,174` (first-filter gate: the `/admin` branch of `proxy()`, `src/proxy.ts:173-182`; the matcher's first entry is `/admin/:path*`, `src/proxy.ts:43`, in the config at `:41`); `src/app/admin/telemetry/page.tsx:470` (re-checks the `Authorization` header itself and calls `notFound()` when unauthorized, so the proxy is the first filter, not the only gate); `requireAdmin` by `src/app/api/admin/faq-cache/purge/route.ts:33`. Next 16 proxies run on the Node.js runtime, so the proxy imports `node:crypto`-based code directly — there is no separate Edge re-implementation any more.
- **Behaviour notes:**
  - `ADMIN_PASSWORD` unset → **deny everything** and `console.warn` without leaking the reason to the client (:25-31). The comment says "log once" but nothing dedupes it, so it warns on every call. There is no default password.
  - Requires an `Authorization: Basic …` prefix (:33), base64-decodes (:37), and accepts both `password` (no colon) and `anything:password` forms so `curl -u admin:pw` and `-u :pw` both work (:41). With a colon, everything after the FIRST colon is the password (`split(":").slice(1).join(":")`), so colons in passwords survive.
  - `constantTimeEqual` (:55-59) SHA-256s both sides and `timingSafeEqual`s the digests — the hash is what makes the buffers equal-length, dodging `timingSafeEqual`'s throw-on-length-mismatch.
  - `unauthorized()` (:61-69) returns 401 with `WWW-Authenticate: Basic realm="anvilry"` and `Cache-Control: no-store`.
- **Gotchas / invariants:** Do not "optimize" `constantTimeEqual` back to `===`. The purge route lives under `/api/admin`: since the API-policy round the proxy matcher does include `/api/:path*`, so the proxy runs for it, but the proxy's admin gate only matches `/admin` and `/admin/*` (`src/proxy.ts:173`) and `/api/admin/*` is not a public-API path, so it relies solely on `requireAdmin` (it is deliberately not rate-limited either). Guarded by `admin-auth.test.ts`.

### `src/lib/cron-auth.ts`

- **Role:** Fail-closed bearer check for Vercel cron invocations.
- **Exports:** `hasValidCronSecret(req)` (cron-auth.ts:15); `unauthorizedUnlessCron(req)` → `Response | null` (:23) — `null` when authorised, else the standard 401 JSON every cron route returns.
- **Reads / depends on:** `node:crypto`; env `CRON_SECRET` (:16).
- **Consumed by:** `src/lib/rate-limit.ts` (`checkRateLimit` bypass); `unauthorizedUnlessCron` by all five cron routes (`content-audit`, `eval`, `github-sync`, `health-check`, `seo-audit`).
- **Behaviour notes:** An unset/empty `CRON_SECRET`, or a missing `Authorization` header, never authorises (:18). Both the header and `Bearer ${secret}` are hashed with SHA-256 before `timingSafeEqual`, so the compare is constant-time and length-independent (:3-6, :19).
- **Gotchas / invariants:** Guarded by `cron-auth.test.ts`. The eval cron forwards the same header on its internal `/api/chat` calls so the rate-limit bypass applies.

### `src/lib/chat-cache.ts`

- **Role:** Upstash-backed full-response cache for first-turn `/api/chat` questions — an exact tier (SHA-256 of the normalized question) plus an optional semantic tier — so repeated FAQs skip Bedrock. An entry can also store the reasoning summary its answer was streamed with; only an exact-tier hit replays it.
- **Exports:** types `FaqCacheEntry` (optional `reasoning`, :104), `FaqCacheHit`, `FaqCachePurgeResult`; constants `FAQ_CACHE_TTL_SECONDS` (24 * 60 * 60, :68), `FAQ_CACHE_INDEX_CAP` (500, :71), `TRIM_SAMPLE_EVERY` (20, :77), `MAX_CACHEABLE_ANSWER_CHARS` (4000, :84), `MAX_CACHEABLE_REASONING_CHARS` (4000, :90), `MAX_REASONING_QUESTION_CHARS` (200, :96); functions `normalizeQuestion`, `faqCacheKey`, `isSemanticMatchEnabled`, `isFaqCacheEnabled`, `faqCacheGet`, `faqCacheSemanticGet`, `faqCacheSet(question, answer, model, costUsd, finishReason, reasoning?)`, `faqCachePurge`.
- **Reads / depends on:** `@/lib/redis`, `@/lib/telemetry/emit` and `redact` (for `server.error` events on cache failures), `stripControlBytes` from `@/lib/llm-trace`, and `./faq-embeddings` via dynamic `import()` (semantic tier only). Env: `FAQ_CACHE_ENABLED` (kill switch, default on; `!== "false"`, :160), `FAQ_CACHE_SEMANTIC_MATCH` (`=== "true"`, :152) and `VERCEL_DEPLOYMENT_ID` (the corpus tag, :194).
- **Consumed by:** `src/app/api/chat/route.ts` (read at :302-303, skipped when the request carries `x-chat-skip-cache`, which the eval cron sends, :288, write-through via `void faqCacheSet(...)` from the `onAttempt` handler (skipped when `attempt.fell_back`: an answer from a fallback rung is never cached, `route.ts:470`; the sixth argument is `attempt.reasoningText`, `route.ts:478`), `chat.cache` telemetry emitted per lookup (a hit also carries the boolean `reasoning_replayed`, `route.ts:341`, never the text), and the hit response: on an exact-tier hit with `EXTENDED_THINKING` on and a stored summary, `THINKING_SENTINEL` + summary + `THINKING_END` + answer + U+001E + trace frame, the framing of a live stream (`route.ts:313-318, 356-358`), which the Chat view settles on as a collapsed "Thought for a moment" toggle (the body arrives at once, `src/components/chat/chat-messages.tsx:260`)); `src/app/api/admin/faq-cache/purge/route.ts` (`faqCachePurge`).
- **Behaviour notes:**
  - Redis keys: entries at `anvilry:chat:cache:<sha256 hex>` (`ENTRY_PREFIX`, :57), a sorted-set index `anvilry:chat:cache:index` (`INDEX_KEY`, :58, score = `cachedAt`), and the stamp `anvilry:corpus:built_at` (`CORPUS_BUILT_AT_KEY`, :59), which is the corpus tag only where the host gives no deployment id. No raw question text is stored, with one exception in spirit (module header, :35-39): the `reasoning` summary is model prose that can quote or paraphrase the question, so it is kept only when the normalized question is at most 200 characters and replayed only on an exact-tier hit; the key is derived from `normalizeQuestion` (lowercase, trim, collapse whitespace, strip trailing `? ! . , ; :` via a linear loop, not a regex).
  - **Corpus tagging.** Each entry records `corpusBuiltAt`; a lookup is a hit only if it equals the current tag, and "both null" counts as a match (`isSameCorpusBuild`, :211-219). The current tag is the running process's own deployment id, `process.env.VERCEL_DEPLOYMENT_ID || null` (`ownDeploymentTag`, :193-195), so an entry is a hit only for the deployment that wrote it: a deploy or a rollback never serves another deployment's answers, a preview and production never serve each other's entries, a late write from an instance of the previous deployment is tagged with that deployment, and a cold start or a new instance of the same deployment changes nothing. The key is one per question, so there is one slot per question and the later write replaces the earlier whichever deployment made it: a rolled-back deployment regains only the questions nobody has answered since, and a preview that answers production's question replaces production's entry (served to nobody but itself). Only when the host gives no id (unset or empty) does the tag fall back to the stamp `src/instrumentation.ts` writes (`redis.set("anvilry:corpus:built_at", Date.now()…, { ex: 7 * 24 * 3600 })`, at `src/instrumentation.ts:98`, production only), which is rewritten on EVERY production process start (`register()` runs once per server process, `src/instrumentation.ts:4`), so there every start retires earlier entries. The stamp is also what `/admin/telemetry` shows as "Corpus age": the time of the last process start, not of the last deploy.
  - `faqCacheGet` reads with one `MGET` (:273-276): the entry key alone when a deployment id is the tag, the entry and the stamp when it is not, billed as a single Upstash command either way; on a tag match the hit's stored `reasoning` is re-normalized by `withReplayableReasoning` (:281) through `replayableReasoning` (:173-179; control bytes stripped, trimmed, 1..4000 characters, else dropped), because Redis is a trust boundary.
  - **Write gate** (`faqCacheSet`): only `finishReason === "end_turn"` (:361), answer passed through `stripControlBytes` + `trim`, length 1..4000 (:363-365); the optional sixth argument `reasoning` is stored on the entry only if it survives `replayableReasoning` (dropped when unusable) and the normalized question is at most 200 characters (:371-374), the answer being cached either way, and a summary over 4000 characters logs its length, never its text, with `console.warn` (:375-383). `SET … ex 86400` then `ZADD` to the index (:394-395); on `cachedAt % TRIM_SAMPLE_EVERY === 0` it trims by score (older than the TTL) and by rank (`-(FAQ_CACHE_INDEX_CAP + 1)`) (:402-409).
  - **Semantic tier** (`faqCacheSemanticGet`): no-op unless `FAQ_CACHE_SEMANTIC_MATCH=true`. Embeds the normalized question, `ZRANGE`s the whole index, one `MGET` of every entry, then picks the best cosine similarity at or above `SIMILARITY_THRESHOLD = 0.92` (:298) among entries that carry an embedding and match the current corpus tag. The embedding is written back to the entry after the base write, only if `cachedAt` still matches (:415-438), so the base exact-match write is never blocked by it. The returned hit is a copy with `reasoning` deleted (:326-329), typed `Omit<FaqCacheEntry, "reasoning">` (:124), so a semantic hit can never carry a reasoning summary.
  - **Purge** (`faqCachePurge`, :465-485): `DEL` + `ZREM`; returns `purged`, `not_found` (still success, idempotent) or `error` (route maps it to 503). Deliberately not gated on `isFaqCacheEnabled()`.
  - Redis failures in `faqCacheGet`, `faqCacheSemanticGet`, `faqCacheSet` and `faqCachePurge` are swallowed and reported through `emitCacheError` (:235-253) as a `server.error` event with `attrs.source = "chat-cache"` whose message `withoutCommandEcho` (:225-228) cuts at the Upstash ", command was:" echo (for a failed `SET` that echo is the whole entry, answer and reasoning included) and caps at 300 characters. Two paths are not: a failed read of the stamp (the fallback of `getCurrentCorpusBuildTag`, :200-209; it is never read where a deployment id exists) silently yields `null`, and a failed embedding write-back only `console.warn`s (:439-445). The cache fails open to a miss.
- **Gotchas / invariants:** The gate checks completion integrity, not content safety — a jailbreak that finishes with `end_turn` would be cached, bounded by the 24 h TTL, corpus tagging and the admin purge route; the stored reasoning summary is model text that can quote the question, kept the same 24 h and shown only to an identical (exact-tier) question. Both index trims run only when `cachedAt % 20 === 0` (sampled deterministically off the millisecond timestamp, not a counter), so trim frequency is uneven and stale index members can linger (the semantic scan skips `null` MGET results). The semantic write-back has a residual GET-then-SET race: a purge landing between the check and the `SET` can resurrect the entry. Guarded by `chat-cache.test.ts`.

### `src/lib/faq-embeddings.ts`

- **Role:** Embedding helper for the semantic cache tier.
- **Exports:** `embedText(text): Promise<number[] | null>` (:32); `cosineSimilarity(a, b)` (:72, pure; returns 0 for mismatched lengths, empty vectors or a zero denominator).
- **Reads / depends on:** `@aws-sdk/client-bedrock-runtime` (`BedrockRuntimeClient`, `InvokeModelCommand`) and `bedrockCreds()` from `@/lib/llm`.
- **Consumed by:** `src/lib/chat-cache.ts` only, through dynamic import.
- **Behaviour notes:** Uses raw Bedrock `InvokeModel` (not `makeClient()`, which is the Anthropic SDK) with `modelId = "amazon.titan-embed-text-v2:0"`, `dimensions: 512`, `normalize: true` (:20-21, :48-55). The call is bounded by `AbortSignal.timeout(EMBED_TIMEOUT_MS)` with `EMBED_TIMEOUT_MS = 5_000` (:28, :57) because the AWS SDK's default request timeout is disabled. A new `BedrockRuntimeClient` is constructed on every call.
- **Gotchas / invariants:** Never throws — any failure or missing credentials returns `null`, and the semantic tier degrades to a miss. Guarded by `faq-embeddings.test.ts`.

### `src/lib/telemetry/schema.ts`

- **Role:** The type-level contract every telemetry producer and consumer imports: envelope schema, PII redaction, salted IP hashing. Pure data — no I/O, no globals, no clock reads (:20-23).
- **Exports:** `KIND_LITERALS`, `KindLiteral`, `TelemetryEventSchema`, `TelemetryEvent`, `redact(text)`, `hashIp(ip, salt)`.
- **Reads / depends on:** `node:crypto` (`createHash`), `zod`. Reads no env itself — the salt is passed in by the caller.
- **Consumed by:** `src/lib/telemetry/with-trace.ts:3` (`hashIp`, `redact`, types); `src/app/admin/telemetry/page.tsx:18` (`KIND_LITERALS`, `TelemetryEvent`); `redact` in `src/lib/chat-cache.ts:4` and `src/app/api/chat/route.ts:11`, `api/tts/route.ts:12`, `api/tts-google/route.ts:9`, `api/transcribe/route.ts:11`, `api/error/route.ts:7`.

**Event schema** (`TelemetryEventSchema`, schema.ts:71-81). Envelope fields, with per-kind detail pushed into `attrs`:

| Field | Type | Required | Cite |
|---|---|---|---|
| `ts` | non-negative int (epoch ms) | yes | :72 |
| `traceId` | string, min 1 | yes | :73 |
| `spanId` | string, min 1 | yes | :74 |
| `parentSpanId` | string, min 1 | optional | :75 |
| `kind` | enum of `KIND_LITERALS` | yes | :76 |
| `route` | string, min 1 | optional | :77 |
| `level` | `"info" \| "warn" \| "error"` | yes | :78 (literals at :56) |
| `message` | string | optional | :79 |
| `attrs` | `z.record(z.string(), z.unknown())` — opaque | yes | :80 |

The 8 `kind` literals (`KIND_LITERALS`, schema.ts:37-50): `http.request`, `llm.attempt`, `tts.request`, `transcribe.request`, `client.error`, `server.error`, `budget.tick`, `chat.cache`. `chat.cache` is the FAQ-cache hit/miss span, deliberately separate from `llm.attempt` because a cache hit has zero real LLM usage and would corrupt the dashboard's cache-hit-rate and cost tiles; the route emits it per cache lookup with `attrs.outcome`/`tier` (plus `saved_usd`/`model`/`reasoning_replayed` on a hit, the last a boolean and never the summary text, and `similarity` on a semantic hit). `chat-cache.ts` itself emits `server.error` (not `chat.cache`) when a Redis operation fails.

- **Behaviour notes:**
  - `attrs` is loose on purpose (:13-18): each emit site knows its own kind's shape; tightening into a discriminated union here would couple the schema to every caller.
  - `redact` order is **load-bearing** (:101-110): `EMAIL_RE` (:88) first so `user@example.com` becomes `[email]` before the local part can match the token regex; then `TOKEN_RE` = `\b[A-Za-z0-9_-]{32,}\b` → `[redacted-token]` (:93); then `DIGIT_RUN_RE` = `\b\d{12,19}\b` → `[redacted-num]` (:98). The 32-char token floor is chosen so UUIDs and trace ids are not scrubbed (:90-92).
  - `hashIp(ip, salt)` (:129-135) returns the literal `"anonymous"` when the salt is falsy OR the ip is empty/already `"anonymous"`; otherwise `sha256(salt + ip)` truncated to **16 hex chars** (~64 bits).
- **Gotchas / invariants:** Adding a `kind` requires updating `KIND_LITERALS` **and** the dashboard's kind filter (:35-36) — the union is what makes the orphan a type error. No-salt → no fingerprinting, by design (:30-32). Guarded by `schema.test.ts` (accept/reject/redact suites; pins the eight kinds).

### `src/lib/telemetry/emit.ts`

- **Role:** The dual-sink, fire-and-forget telemetry writer.
- **Exports:** `emit(event: TelemetryEvent): void`.
- **Reads / depends on:** `redis` from `@/lib/redis`; `TelemetryEvent` type. No env reads.
- **Consumed by:** `src/lib/telemetry/with-trace.ts:2`; `src/lib/chat-cache.ts:3` (`server.error` on cache failures); directly by `src/app/api/chat/route.ts:10`, `api/tts/route.ts:11`, `api/tts-google/route.ts:8`, `api/transcribe/route.ts:10`, `api/error/route.ts:6`.

**Both sinks:**

1. **Vercel Runtime Logs — always, and the declared SOURCE OF TRUTH** (emit.ts:61): `console.log("[trace]", JSON.stringify(event))`. The `[trace]` prefix is the documented grep handle (`vercel logs | grep '\[trace\]'` → jq). Wrapped in try/catch anyway so a throwing custom `console.log` can't take the request down (:60-65) — and crucially it does **not** early-return on that failure, so sink 2 still runs.
2. **Upstash Redis sorted set — best-effort decoration** (emit.ts:67-94). Guarded by `if (!redis) return` (emit.ts:68). One sorted set **per kind**: key `anvilry:trace:${event.kind}` (:70), `ZADD` with `score: event.ts` and the JSON event as the member (:76-77), plus a `ZREMRANGEBYSCORE key 0 cutoff` (:86-87) that runs on a sampled subset of calls.

**Retention: 7 days.** `SEVEN_DAYS_MS = 7 * 86_400_000` (emit.ts:42); `cutoff = event.ts - SEVEN_DAYS_MS` (:72). The window is deliberate — long enough to debug a stale prod incident, short enough for the Upstash free tier (header comment, :12-19). Trimming is *piggybacked on writes* and **sampled 1-in-20**: `TRIM_SAMPLE_EVERY = 20` (:54), gate `event.ts % TRIM_SAMPLE_EVERY === 0` (:85). The sample is stateless — derived from the millisecond timestamp rather than a counter or `Math.random()` — because a per-request trim cost (2-4 `emit()` calls per `/api/chat` request) was a measured contributor to exhausting Upstash's free-tier command quota. A kind that stops receiving events is never trimmed again.

- **Behaviour notes:** `emit` returns `void`, **not** `Promise<void>`, even though ZADD is async (:22-28) — awaiting would couple request latency to Upstash availability. Both Redis promises get explicit `.catch()` handlers that log `[telemetry] redis sink failed: <err.name>` (:78-83, :88-93); without them the un-awaited rejections would surface as runtime process warnings (:74-75).
- **Gotchas / invariants:** `emit` does **no redaction** — the caller must redact before calling, because only the call site knows what's PII-safe for its kind (:30-35). "Garbage in → garbage stored." Per-kind keys keep dashboard reads cheap (only the `llm.attempt` set is pulled, not the firehose). Guarded by `emit.test.ts` (uses the `vi.hoisted` + `vi.mock` pattern to stub the `@/lib/redis` singleton at the import boundary, :37-39).

### `src/lib/telemetry/with-trace.ts`

- **Role:** The observability wrapper that five `/api/*` routes use (chat, tts, tts-google, transcribe and error; the `/api/v1` routes and the other public routes are not traced): one request = one traceId, exactly one emitted span, response header stamped, errors observed and re-thrown.
- **Exports:** `TraceCtx` (type); `withTrace(req, route, handler)`.
- **Reads / depends on:** `node:crypto` (`createHash`), `emit`, `hashIp`/`redact`/types from schema, and a **lazy `require("next/server")`** for `after` (:11). Env: `TELEMETRY_IP_SALT` (:157).
- **Consumed by:** `src/app/api/chat/route.ts:9`, `api/tts/route.ts:10`, `api/tts-google/route.ts:7`, `api/transcribe/route.ts:9`, `api/error/route.ts:5`.

**The wrapper contract:**

| Guarantee | Mechanism | Cite |
|---|---|---|
| One traceId per request | `crypto.randomUUID()`, with a `Date.now()-Math.random()` fallback for runtimes lacking it | :148-155 |
| Propagated to the client | `x-anvilry-trace-id` header set on a reconstructed Response | :207 |
| Exactly ONE span | `http.request` on any returned Response, `server.error` on an uncaught throw | :214-221, :231-243 |
| Never swallows | the error is re-thrown after emission — "withTrace is an OBSERVER; never a SWALLOWER" | :244-246 |
| Never blocks | `afterSafeEmit` schedules via `next/server`'s `after` so emission happens post-stream (zero TTFB cost), falling back to synchronous emit when `after` throws (outside request scope / tests) | :7-17, :212-213 |
| Never throws into the route | `safeEmit` swallows sync throws and, defensively, any returned thenable | :95-106 |
| Route can enrich | `ctx.attrs(extra)` merges into the auto span (`extraAttrs = { ...extraAttrs, ...extra }` — immutable per-call) | :171-173 |
| Streaming preserved | Response reconstructed as `new Response(res.body, { status, statusText, headers })` — the body stream is passed through, never buffered | :200-206 |
| 5xx auto-escalates | `level = res.status >= 500 ? "error" : "info"` | :211 |

Every emitted event carries `attrs: { ipHash, uaHash, ...attrs }` plus `latency_ms` and `session_id` (:191, :216-219). Envelope `ts` is `startedAt` (request start), not emit time (:185).

- **Behaviour notes:**
  - `clientIp` (:63-73) is **duplicated verbatim** from `rate-limit.ts` rather than shared — deliberate, so observability and the cost guard stay independently swappable (:56-62). Same precedence: `x-vercel-forwarded-for` first segment → `x-forwarded-for` LAST segment → `x-real-ip` → `"anonymous"`.
  - `uaHash` is `hashIp(user-agent, salt)` — the same helper reused on the UA string (:159).
  - `sessionId` (:115-126): first 12 hex of `sha256(ipHash + ":" + uaHash + ":" + "YYYY-MM-DD")`; returns `"anonymous"` with no salt. The date component means sessions roll at UTC midnight.
  - `awsRequestIdOf` (:82-88) lifts `err.$metadata.requestId` (AWS SDK v3 shape) into `attrs.err.awsRequestId` so one trace id correlates Vercel logs ↔ CloudWatch ↔ an AWS ticket. Absent (not null) for non-AWS errors.
  - Error attrs pass both `message` and `stack` through `redact` (:237-238).
  - Chosen over a proxy/middleware layer because a Next 16 Proxy (Node runtime by default) runs before the route and never sees the response body or the route's own errors, and cannot enrich the span without a second roundtrip (header comment, :28-33). No route exports `runtime` (the export is rejected under `cacheComponents: true`), so the cost-bearing routes run on Next's default Node.js runtime.
- **Gotchas / invariants:** The `require("next/server")` is intentional (an ESM `import` would force test suites to stub `next/server`); the eslint disable at :10 is load-bearing. `safeEmit`'s thenable branch (:98-101) is currently dead code — `emit` returns `void` — but is the guard if `emit`'s signature ever becomes async. Reconstructing the Response is required because headers on `Response.json(...)` are guarded/immutable in some runtimes (:35-40). Guarded by `with-trace.test.ts`.

### `src/lib/telemetry/beacon.ts`

- **Role:** The ONE client-side egress for browser errors — every React boundary, window listener, and unhandledrejection funnels through it.
- **Exports:** `ErrorBeaconPayload` (type); `sendErrorBeacon(payload): void`.
- **Reads / depends on:** `navigator.sendBeacon`, `fetch`, `Blob`. No imports, no env.
- **Consumed by:** dynamically imported (never statically) at `src/instrumentation-client.ts:59`, `src/app/error.tsx:64`, `src/app/global-error.tsx:57`. The server counterpart `src/app/api/error/route.ts` documents this module as its load-bearing client contract (header comment and payload schema) and rate-limits it in its own `beacon` bucket.
- **Behaviour notes:**
  - `BEACON_URL = "/api/error"` — hard-coded, not env-configurable, because CSP `connect-src 'self'` would block any other origin and a configurable value would be a footgun (:46-52).
  - Payload `source` enum (:42): `"boundary" | "global-boundary" | "window" | "unhandledrejection" | "react19"`; optional `level: "error" | "warn"`, `stack`, `url`, `userAgent`, `componentStack`.
  - SSR bail: returns early if `window` or `navigator` is undefined (:69).
  - Primary path is `sendBeacon` with the body wrapped in a `Blob` of type `application/json` (:72, :77-80) — `sendBeacon` defaults to `text/plain` and refuses `application/*` unless the payload is a Blob. `sendBeacon` is preferred over `fetch` because it survives `pagehide`/`unload`, which is exactly when a fatal error happens (:12-17).
  - Fallback is `fetch(..., { keepalive: true })`, `void`-ed and with a `.catch()` (:88-95). The `.catch` is required: an unhandled rejection would re-fire `window.addEventListener("unhandledrejection")` and recurse straight back into this function (:85-87).
  - Outer try/catch swallows everything (:96-98).
- **Gotchas / invariants:** Returns `void` deliberately — callers live in synchronous render/event paths where a Promise would invite unhandled-rejection recursion (:60-63). A `sendBeacon` returning `false` (queue full) falls through to fetch rather than returning. Guarded by `beacon.dom.test.ts` (happy-dom project).

### `src/lib/scroll/*` — the two stick-to-bottom implementations

**Why both exist.** They are a live A/B "bake-off" between build and buy, running behind a runtime flag with a shared type contract, so the measured winner can become the default with no call-site change (types.ts:2-9, scroll-flags.tsx:20). `ScrollMetric` (types.ts:15-26) is the dev-only comparison instrument: `missedBottomPx`, `falseDepin`, `snapLatencyMs`, tagged with `surface` and `engine`.

**The flag that chooses between them:** `ScrollEngine` = `"custom" | "library"` (types.ts:11), resolved by `useScrollEngine()` and consumed at `use-auto-scroll.ts:21`. Precedence (resolve-flag.ts:4-8): `?scroll=` URL param > `localStorage["anvilry.scroll.engine"]` > default. **`DEFAULT_ENGINE = "custom"`** (scroll-flags.tsx:21) — the in-repo engine is what ships today. A second, orthogonal flag `ScrollMode` = `"bottom-pin" | "message-top"` uses `?scrollmode=` / `localStorage["anvilry.scroll.mode"]`, default `"bottom-pin"` (scroll-flags.tsx:22, :25). Invalid values at any layer are skipped and the next layer consulted, so a hand-typed bad param cannot wedge the UI (resolve-flag.ts:10-11, 13-15).

#### `src/lib/scroll/use-auto-scroll.ts`
- **Role:** Engine-agnostic entry point.
- **Exports:** `useAutoScroll(opts?)` → `UseAutoScroll`.
- **Consumed by:** `src/components/ask-portfolio.tsx:14`, `src/components/chat/chat-messages.tsx:12`, `src/components/game/terminal/terminal.tsx:7`.
- **Behaviour notes:** BOTH engine hooks are called unconditionally every render (:25-29) — required by the rules of hooks — and each is handed `enabled: callerEnabled && engine === "<its own>"` so the inactive engine attaches no observers/listeners (:24-29). The return is `engine === "library" ? library : custom` (:30), i.e. `custom` is the else-branch default.
- **Gotchas / invariants:** Do not make either hook call conditional. `chat-messages.tsx:374` destructures `anchorRef`, which only the custom engine provides — under `?scroll=library` it is `undefined` (see below).

#### `src/lib/scroll/use-stick-to-bottom-custom.ts`
- **Role:** The in-repo engine — intent-flag + ResizeObserver + programmatic-guard design.
- **Exports:** `useStickToBottomCustom(opts?)`.
- **Behaviour notes:**
  - Fixes two named failure modes of a naive per-frame distance check (:6-16): **DE-PIN TRAP** — follow is gated on a persisted intent flag `pinnedRef` (:53) written ONLY by genuine user scrolls, so content growth never re-evaluates the threshold; **STALE HEIGHT** — a `ResizeObserver` on the inner content wrapper drives the snap so it fires when `dynamic(ssr:false)` markdown finally paints, which a `[messages]`-dep effect cannot see.
  - Magic values: `PROGRAMMATIC_WINDOW_MS = 150` (:29), `MESSAGE_TOP_OFFSET_PX = 12` (:30), default `threshold = 120` px (:33).
  - `snap()` (:61-93) stamps `performance.now()` before writing `scrollTop`; in `message-top` mode it targets `anchor.offsetTop - 12` clamped to `[0, scrollHeight - clientHeight]` (:73-74), else `scrollTop = scrollHeight` (:76). It then sets `isAtBottom` true directly (:81) because the resulting scroll event falls inside the guard window.
  - `handleScroll` (:103-112) is the ONLY place intent changes: it returns early if `now - programmaticScrollAtRef.current < 150` (:108), then sets `pinnedRef = dist <= threshold` (:110) and `isAtBottom = dist <= 1` (:111). Two different thresholds — 120px for re-pin intent, 1px for the geometric jump-button state.
  - `handleResize` (:116-126) follows only if `grew && pinnedRef.current`; `grew` is `height >= lastHeightRef.current` (`>=`, so an unchanged height still counts as growth). The snap is deferred through `requestAnimationFrame` (:125) to dodge the "ResizeObserver loop" warning and read true post-layout height.
  - React 19 callback refs with cleanup (:130-160): `scrollRef` attaches a `{ passive: true }` scroll listener; `contentRef` constructs the `ResizeObserver` (skipped entirely when `ResizeObserver` is undefined, :148) and re-arms `lastHeightRef = 0` so the first observe-snap fires (:149).
  - `anchorRef` (:158-160) is a plain setter ref for the newest user message.
  - Live config is mirrored into a single `cfg` ref in an effect (:47-49) so handler identities stay stable and listeners never re-attach; it is never written during render (React 19 ref discipline, :37-39).
- **Gotchas / invariants:** `pinnedRef` is the load-bearing flag (:53) — routing content-growth through the threshold check would reintroduce the de-pin trap. The `message-top` `offsetTop` math assumes the content wrapper is normally positioned inside the scroller (:70-72); a `position: relative` intermediate would break it. Guarded by `use-stick-to-bottom-custom.dom.test.tsx` (7 assertions, happy-dom).

#### `src/lib/scroll/use-stick-to-bottom-library.ts`
- **Role:** Adapter over the `use-stick-to-bottom` npm package (`^1.1.6`).
- **Exports:** `useStickToBottomLibrary(opts?)`.
- **Behaviour notes:** Configured `{ resize: "instant", initial: "instant" }` (:23) — the library's velocity-spring smooth follow is deliberately opted out of, because a per-token chase animation lags behind the stream (:14-17). `scrollRef`/`contentRef` are wrapped so a disabled engine attaches nothing (:28-33). The library owns user-vs-programmatic discrimination, ResizeObserver, and scroll anchoring internally — which is exactly the surface being A/B'd.
- **Gotchas / invariants:** **`message-top` mode is NOT supported here** and no `anchorRef` is returned (:18-20, :25-38) — the adapter silently behaves as bottom-pin. The bake-off therefore only compares engines on bottom-pin. Guarded by `use-stick-to-bottom-library.dom.test.tsx` (4 assertions).

#### `src/lib/scroll/scroll-flags.tsx`
- **Role:** The runtime flag store + the mount-time URL/localStorage reader.
- **Exports:** `setScrollEngine`, `setScrollMode`, `ScrollFlagsSync`, `useScrollEngine`, `useScrollMode`, `ENGINES`, `MODES`, `DEFAULT_ENGINE`, `DEFAULT_MODE`.
- **Consumed by:** `src/components/providers.tsx:8`, mounted as `<ScrollFlagsSync>{children}</ScrollFlagsSync>` at `providers.tsx:56`. `useScrollEngine` is consumed by `use-auto-scroll.ts:3`.
- **Behaviour notes:** Snapshots are **cached** (`snapshot` :35, `SERVER_SNAPSHOT` :36) and only replaced inside `emit()` (:38-41) because `useSyncExternalStore` compares by identity — returning a fresh object per call warns ("should be cached to avoid an infinite loop") and re-renders forever (:31-34). `getServerSnapshot` returns the constant defaults (:49) so SSR HTML matches; the persisted/URL value is applied AFTER mount (:13-15). `readStored`/`writeStored` swallow storage exceptions (private mode) (:51-67). `ScrollFlagsReader` (:107-113) is `Suspense`-wrapped in a leaf because `useSearchParams` forces client rendering up to the nearest boundary on a prerendered route (:102-105); it renders `null`.
- **Gotchas / invariants:** `setScrollEngine`/`setScrollMode` early-return on an unchanged value (:70, :77) so no spurious emit fires. These are described as dev/bake-off conveniences, **not** user-facing settings (:15).

#### `src/lib/scroll/types.ts` / `src/lib/scroll/resolve-flag.ts`
- `types.ts` is type-only and imported by all four scroll implementation files (no runtime output). `UseAutoScroll` (:47-63) is the shared contract: `scrollRef`, `contentRef`, `isAtBottom`, `scrollToBottom`, and optional `anchorRef`. `UseAutoScrollOptions` (:28-41) documents the per-surface thresholds — chat ~120, terminal ~32 (:30) — and `enabled` (the floating widget passes `open`).
- `resolve-flag.ts` exports the generic `resolveFlag(allowed, { param, stored, fallback })` (:12-21), extracted from the React store purely so it is unit-testable in the fast node environment (:1-2). Guarded by `resolve-flag.test.ts` (4 assertions). It has no importer other than `scroll-flags.tsx:5`.

### `src/lib/use-media-query.ts`

- **Role:** SSR-safe media-query subscription, plus a memoized WebGL capability probe used to decide whether to mount an R3F Canvas at all.
- **Exports:** `useMediaQuery(query)`; `useWebGLSupported()`.
- **Reads / depends on:** `react` (`useSyncExternalStore`), `window.matchMedia`, `document.createElement`.
- **Consumed by:** `useMediaQuery` — `src/components/chat/header-orb-trigger.tsx:8`, `chat/voice-orb.tsx:6`, `hero-graph/index.tsx:6`, `game/build-graph.tsx:7`, `hero-avatar/index.tsx:6`, `view-hint.tsx:7`, `src/app/resume/page.tsx:11`. `useWebGLSupported` — `chat/voice-orb.tsx:6`, `hero-graph/index.tsx:6`, `game/build-graph.tsx:7`.
- **Behaviour notes:** `useMediaQuery` server snapshot is `false` (mobile-first / no-WebGL default) (:15). `useWebGLSupported` (:28-47) probes once per session into a module-level `webglSupport` cache (:19, :32), trying `webgl2` → `webgl` → `experimental-webgl` on a throwaway canvas; any throw → `false` (:40-43); server snapshot `false` (:45). Its subscribe is a no-op (`() => () => {}`, :30) — the value never changes after the probe.
- **Gotchas / invariants:** The probe exists because R3F surfaces a failed context as an async unhandledRejection that React error boundaries **cannot** catch (:21-26) — so the Canvas must be skipped entirely, not caught. `useMediaQuery`'s client snapshot calls `window.matchMedia(query).matches` on every read (:14) and its subscribe touches `window` unguarded, so it is client-only in practice (the server snapshot covers SSR).

### `src/lib/use-reduced-motion.ts`

- **Role:** Native `prefers-reduced-motion` hook, written to avoid importing `motion/react` (and its ~140KB bundle) just for this (:3-6).
- **Exports:** `useReducedMotion(): boolean`.
- **Consumed by:** `src/components/ui/reveal.tsx:4`, `ui/skeleton.tsx:3`, `hero-graph/scene-physics.tsx:7`, `hero-graph/index.tsx:5`, `hero-avatar/index.tsx:5`.
- **Behaviour notes:** Unlike the other hooks in this file set, this one uses `useState` with a lazy initializer that reads `matchMedia` when `window` exists (:9-14), plus an effect that subscribes to `change` (:15-21). SSR returns `false`.
- **Gotchas / invariants:** This is the one motion/media hook that is *not* `useSyncExternalStore`-based, so it renders once with the initializer value and can hydrate-mismatch if the server and client disagree — the initializer guards `window` but the server always yields `false`.

## Coverage

- `src/lib/llm.ts`
- `src/lib/llm-pricing.ts`
- `src/lib/llm-trace.ts`
- `src/lib/llm-sdk-mode.ts`
- `src/lib/agent-trace.ts`
- `src/lib/voice-catalog.ts`
- `src/lib/voice-picker-mode.ts`
- `src/lib/voice-settings-context.tsx`
- `src/lib/rate-limit.ts`
- `src/lib/public-api-limit.ts`
- `src/lib/redis.ts`
- `src/lib/admin-auth.ts`
- `src/lib/cron-auth.ts`
- `src/lib/chat-cache.ts`
- `src/lib/faq-embeddings.ts`
- `src/lib/r3f.ts`
- `src/lib/use-media-query.ts`
- `src/lib/use-mounted.ts`
- `src/lib/use-reduced-motion.ts`
- `src/lib/telemetry/schema.ts`
- `src/lib/telemetry/emit.ts`
- `src/lib/telemetry/with-trace.ts`
- `src/lib/telemetry/beacon.ts`
- `src/lib/scroll/types.ts`
- `src/lib/scroll/resolve-flag.ts`
- `src/lib/scroll/scroll-flags.tsx`
- `src/lib/scroll/use-auto-scroll.ts`
- `src/lib/scroll/use-stick-to-bottom-custom.ts`
- `src/lib/scroll/use-stick-to-bottom-library.ts`

Table-only (trivial, fully covered in "At a glance"):
- `src/lib/r3f.ts` — pure re-export barrel; named exports only (no wildcards) to avoid collisions between fiber/drei/postprocessing (r3f.ts:11-13). Exists so bundlers see ONE module-graph node for the R3F universe and hoist a shared chunk instead of emitting duplicate ~873KB chunks per async `import()` boundary (r3f.ts:5-10). `three` is the only namespace re-export (`export * as THREE`, r3f.ts:21).
- `src/lib/use-mounted.ts` — 16 lines; `useSyncExternalStore(emptySubscribe, () => true, () => false)` (use-mounted.ts:11-15). Consumed by `view-switcher.tsx:12`, `ui/reveal.tsx:6`, `game/glass-box-demo.tsx:7`.
- `src/lib/scroll/types.ts` — type-only (see Detail note under the scroll section).

**Not in this index (no source file):** `case-study-depth.ts` — does not exist; only `src/lib/case-study-depth.test.ts` is present.
