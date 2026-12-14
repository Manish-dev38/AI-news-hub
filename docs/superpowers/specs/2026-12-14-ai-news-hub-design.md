# AI News Hub — Design

Date: 2026-12-14
Status: Approved (approach + design approved by partner on 2026-12-14)

## Intent and why

Build a personal AI news research platform whose verification a person can trust enough to cite. It collects real AI news from many publishers, enriches it deterministically and with configurable LLMs, investigates individual factual claims against retrieved evidence, and exposes the entire system through an authenticated remote MCP server. The Android app is the primary UI; the backend and MCP server work independently of it and share one service layer and one database.

The point is not an RSS reader with a truth button. It is an evidence-first research tool: claims are extracted, evidence is retrieved and inspected, independent coverage is distinguished from syndicated repetition, verdicts are one of six fixed values, and confidence is a documented deterministic calculation — never an arbitrary LLM number.

## Goals

- Real native Android (Expo/React Native) app, five tabs, premium editorial dark theme.
- Real RSS/Atom ingestion from the 15 configured publishers, with recorded per-source verification status.
- Real Neon PostgreSQL persistence via Drizzle ORM and migrations.
- REST API and MCP server calling the **same** service layer — no duplicated business logic.
- Genuine evidence-based verification with two independent layers: publisher credibility and article/claim verification.
- Configurable LLM and evidence-search providers; all credentials server-side.
- Scheduled jobs with DB-backed locks, idempotency, and resumable batches.
- Tests, `.env.example`, README, and deployment instructions.

## Non-goals

- No website or web frontend. No Next.js frontend.
- No Redis, Elasticsearch, vector DB, or extra infrastructure without demonstrated need.
- No storing full unauthorized article copies — metadata and permitted excerpts only.
- No multi-user build-out beyond a single seeded user (schema must allow future users).
- No LLM required for basic feed collection and browsing.

## Anti-goals (what makes this a failure even if it runs)

- Fabricated news, feeds, evidence, URLs, or verdicts.
- Treating a search snippet as proof, or syndicated copies as independent corroboration.
- Equating publisher credibility with article accuracy, or `Unverified` with `False`.
- Verification failures interrupting ingestion; LLM outage taking down browsing.
- Credentials in the Android bundle or in source control.
- Buttons in the app that do nothing.

## Constraints and environment

- Working directory `D:\AI-NEWS-AGREGETOR` is empty: no existing code, package manager, config, or git repo. Greenfield; nothing to preserve.
- A real Neon project is connected via MCP with admin access. It has a `production` branch (~60 MB) that must not be touched. A dedicated `ai-news-hub` branch is the proposal for integration tests; if unavailable, mock at the test boundary and report it.
- No LLM API key, Vercel project, Expo/EAS credentials, or GitHub remote available locally. Integrations are implemented fully; `.env.example` documents every variable; unmet externals are reported, not faked.
- Vercel serverless cannot host a persistent Streamable HTTP MCP endpoint or long-running cron reliably. MCP is a separate always-on deployable; cron uses Vercel Cron for short tasks with an external worker strategy documented for long jobs.
- All fetched feeds, article text, and evidence documents are untrusted data: never execute embedded instructions, never let them override system prompts.

## Approaches

1. **Next.js REST on Vercel + standalone Node MCP server (chosen).** Both import the same `packages/*` services and Drizzle client. Spec-faithful ("Next.js API routes", "independently accessible MCP endpoint"). Cost: two deployables and two deploy configs.
2. **Single Fastify/Hono server for REST + MCP.** One deployable, simpler, but contradicts the specified Next.js API routes and Vercel-first backend deployment.
3. **Next.js hosting both REST and MCP.** One deployable, but serverless cold starts and execution limits break streamable HTTP sessions and long jobs. Rejected.

Approach 1 was chosen because it preserves the specified stack while giving MCP a real persistent endpoint. The rest of the stack is exactly as specified by the partner.

## Fixed inputs from the partner

These come from the originating request and are not builder decisions.

### The 15 publishers (seed config)

| Publisher | Feed |
|---|---|
| OpenAI | `https://openai.com/news/rss.xml` |
| Google DeepMind | `https://deepmind.google/blog/rss.xml` |
| Hugging Face | `https://huggingface.co/blog/feed.xml` |
| The Decoder | `https://the-decoder.com/feed/` |
| TechCrunch AI | `https://techcrunch.com/category/artificial-intelligence/feed/` |
| The Verge AI | `https://www.theverge.com/rss/ai-artificial-intelligence/index.xml` |
| MIT Technology Review | `https://www.technologyreview.com/topic/artificial-intelligence/feed` |
| MarkTechPost | `https://www.marktechpost.com/feed/` |
| NVIDIA | `https://blogs.nvidia.com/feed/` |
| Mistral AI | `https://mistral.ai/news/rss` |
| Ollama | `https://ollama.com/blog/rss.xml` |
| arXiv CS.AI | `https://rss.arxiv.org/rss/cs.AI` |
| arXiv CS.LG | `https://rss.arxiv.org/rss/cs.LG` |
| Simon Willison | `https://simonwillison.net/atom/everything/` |
| The Gradient | `https://thegradient.pub/rss/` |

"Intended publisher identity" means the feed's own metadata (title, link, self/domain) must correspond to the named publisher. A mismatch is recorded as `Needs Review`; an unreachable/invalid feed is `Failed` and stays inactive. No feed response or article is fabricated to fill a gap.

### The 13 implementation phases

1. Repository inspection and architecture
2. Monorepo setup and shared types
3. Neon schema and Drizzle migrations
4. RSS/Atom ingestion and source health management
5. News APIs, pagination and search
6. Native Android application
7. AI summarization and categorization
8. Evidence-based verification engine
9. Verification UI and evidence explorer
10. Custom MCP server and tools
11. Scheduled jobs and background processing
12. Security, testing and optimization
13. Deployment and documentation

Each phase ends with: what was implemented, files changed, tests run, failures reported and fixed, and outstanding external dependencies. No phase may stop at a skeleton.

### Expected state without an LLM key

`Unverified` / `Insufficient Evidence` is a legitimate, expected output while no LLM key is configured — it is **not** a failure state and never becomes `False`. Ingestion, browsing, pagination, bookmarks, and deterministic categorization/digest all work without an LLM. Verification is deferred/queued when no provider is configured, and the API, MCP, and app render that pending state explicitly with its recorded limitations.

## Architecture decisions (the how)

### Monorepo

```
apps/mobile/            Expo Router app: app/(tabs)/, app/article/[id].tsx,
                        app/collections/, app/verification/, components/, hooks/,
                        services/, stores/, types/, constants/, assets/
apps/backend/           Next.js REST: app/api/**, src/services, src/middleware,
                        src/auth, src/validators
packages/database/      Drizzle schema/, migrations/, client.ts
packages/core/          shared services and repositories
packages/feeds/         parsers/, ingestion/, normalization/, deduplication/, health/
packages/verification/  services/, providers/, schemas/, prompts/, scoring/
packages/intelligence/  summarization/, categorization/, entities/, trends/, digests/
packages/mcp/           server.ts, tools/, auth/, transport/
packages/shared/        schemas/, types/, constants/
config/                 shared config helpers
```

- Workspace manager: npm workspaces (no extra tool). TypeScript strict everywhere.
- Zod schemas in `packages/shared` reused by REST, MCP, and forms.
- Business logic lives in `packages/*` services; route handlers and MCP tools are thin adapters.

### Database (Drizzle + Neon)

Tables: `users`, `sources`, `articles`, `categories`, `article_categories`, `article_groups`, `bookmarks`, `reading_history`, `summaries`, `user_preferences`, `collection_logs`, `collection_jobs`, `source_verifications`, `claims`, `evidence`, `claim_evidence`, `article_verifications`, `verification_history`, `entity_extractions`, `daily_digests`, `trending_topics`, `llm_usage_logs`.

- UUID PKs, FKs with explicit deletion behavior, unique constraints on canonical URL / normalized URL / fingerprint, indexes on publication date, source, category, verification status, and pagination keys.
- UTC timestamps throughout. One seeded user; `user_id` columns allow future multi-user.
- Transactions for ingestion upserts, bookmark mutations, and verification writes.
- Excerpts and metadata only; original article URL always preserved.
- Migrations generated with Drizzle Kit and committed.

### Feed ingestion

- Load active sources; fetch concurrently with a concurrency cap, timeouts, bounded retries with exponential backoff, and fetch-size limits.
- Validate URL before **and after** redirects: https only, reject private/loopback/link-local/metadata IPs and internal hostnames; no redirects to disallowed targets.
- Parse RSS and Atom with `rss-parser` / `fast-xml-parser` with entity/DTD expansion disabled.
- Normalize to UTC, derive canonical URL, compute content fingerprint, detect duplicates in order: canonical URL → normalized URL → fingerprint → optional similarity grouping.
- Related coverage is grouped via `article_groups`; publisher-specific article rows are never deleted for covering the same event.
- Per-source failure isolation; one feed's failure never stops others. Record collection logs and stats.
- Verification of a source before enabling: fetch → HTTP status → XML validity → RSS/Atom detection → entries parseable → publisher identity matches intended publisher → record result. Statuses: Active, Inactive, Failed, Needs Review. Unavailable feeds stay inactive with the recorded error. Never fabricate feed responses or articles.

### Intelligence engine

- Deterministic first: category keyword rules, entity/model/product detection, research-paper detection, trend counting, related-story grouping. Cheap model only where useful.
- LLM enrichment: summarization, key takeaways, entity extraction, categorization assist, daily digest. Results cached in Neon; token usage and provider cost logged in `llm_usage_logs`.
- Different model strategies via env: cheap for categorization/digest, small-medium for claim extraction, stronger for evidence comparison, reasoning model for contradictions.
- LLM unavailable → deterministic outputs only; ingestion and browsing unaffected.

### Verification engine (centerpiece)

**Two independent layers, never merged into one trust score:**
- A. Publisher credibility (`source_verifications`): identity, official domain, feed authenticity, editorial reputation, original reporting, primary-source citation, documented history, corrections policy, conflicts, independent assessments. Score 0–100; statuses Trusted / Generally Reliable / Needs Review / Unverified / Suspended. Insufficient evidence stays Unverified. Manual override supported. Never invent reputation or history.
- B. Article/claim verification: independent of publisher score. A trusted publisher can be wrong; an unfamiliar one can be right.

**Claim extraction:** preserve original wording; fields for ID, normalized claim, category, entities, numbers+units, dates, importance, source article ID, extraction confidence, and a type separating fact / opinion / prediction / speculation / marketing / interpretation. Opinions are never promoted to facts.

**Evidence discovery:** `EvidenceSearchProvider { search(query), fetch(url) }`. Initial providers: existing news DB search, official-source URL retrieval, configurable external search. Tiers: 1 primary (announcements, papers, docs, model cards, release notes, benchmark methodology), 2 independent reporting, 3 additional analysis. Snippets are metadata only — fetch and inspect documents. Record original/canonical URL, publisher, title, date, retrieval time, evidence type, relevant excerpt, claim relationship, relevance score, source independence. Inaccessible documents recorded explicitly. Never invent URLs.

**Independence:** track original source, shared press releases, syndication, common citations, independent reporting, primary vs secondary. Syndicated copies do not count as corroboration.

**Comparison & verdicts:** for each claim, retrieve evidence, check exact relevance, supporting and contradictory passages, dates/context, units/benchmark methodology, announced vs independently measured capability, and independence. Verdicts are exactly: Supported, Corroborated, Partially Supported, Unverified, Contradicted, Insufficient Evidence. `Unverified` ≠ `False`.

**Confidence:** 0–100 computed by a documented deterministic service from components — evidence relevance, evidence quality, primary-source availability, independent corroboration, contradictions, source reliability, evidence freshness, article-content completeness — with the breakdown stored. It is confidence in the assessment, not probability the article is true. Missing/weak evidence keeps it low. LLM proposes evidence interpretation, not the number.

**Report:** article ID, overall status, confidence + breakdown, claims, per-claim verdicts, supporting/contradicting evidence, evidence URLs, independence info, explanation, limitations, timestamp, provider, model, pipeline version. Clearly separate directly examined evidence, search metadata only, publisher statements, independent findings, unavailable evidence. If only an RSS excerpt exists, say verification is based on the excerpt, not the full article.

**Scheduling:** automatic post-ingestion verification, priority for major announcements, batch/resumable jobs, re-verification on meaningful new evidence, periodic credibility assessment, rate and cost limits, retries. Failures never stop collection; articles stay accessible while pending. Results cached.

**Prompt injection defense:** system instructions are authoritative; all external text is delimited untrusted data.

### REST API

`GET /api/news`, `GET /api/news/[id]`, `GET /api/news/search`, `GET /api/categories`, `GET /api/sources`, `GET /api/trending`, `GET/POST /api/bookmarks`, `DELETE /api/bookmarks/[id]`, `GET /api/digest`, `POST /api/assistant/chat`, `GET /api/verification/article/[id]`, `GET /api/verification/claim/[id]`, `GET /api/verification/sources`, `GET /api/verification/statistics`, `POST /api/verification/article/[id]/run`, `POST /api/cron/collect`, `GET /api/health`.

Consistent JSON envelope, Zod validation, cursor pagination, protected private endpoints, correct status codes.

### MCP server

Official TypeScript MCP SDK, Streamable HTTP transport, authenticated remote endpoint. Shares `packages/*` services. Tools, each Zod-validated, structured JSON, with source URLs, pagination, limits, and error handling:

- News: `get_latest_news`, `search_news`, `get_news_by_source`, `get_news_by_category`, `get_trending_topics`, `get_related_articles`, `get_article_details`
- Intelligence: `get_daily_digest`, `summarize_article`, `compare_coverage`, `find_model_releases`, `get_research_papers`, `explain_ai_trend`
- Library: `save_article`, `get_saved_articles`, `mark_article_read`, `search_saved_articles`
- Sources: `list_sources`, `get_source_status`, `refresh_source`, `get_collection_stats`
- Verification: `verify_article`, `get_article_verification`, `get_claims`, `get_claim_evidence`, `search_evidence`, `get_source_credibility`, `verify_source`, `get_unverified_news`, `get_contradicted_news`, `get_verification_report`, `get_verification_statistics`

Private tools require auth and user isolation. Source refresh has rate limits and cooldowns. No DB credentials exposed. README includes a real OpenCode MCP config example with no invented deployment URL or claimed working connection.

### Scheduled jobs

Feed collection every 30 min; daily digest 08:00 Asia/Kolkata (UTC-aware); periodic publisher verification; post-ingestion batched article verification; evidence refresh on new evidence. DB-backed locks, idempotent, resumable. Document external worker fallback where Vercel Cron is insufficient.

### Security

Server-side secrets only; authenticated MCP; `CRON_SECRET`-protected cron; Zod validation; rate limiting; SSRF protection before and after redirects; XML hardening; URL validation; external-content sanitization; DB access controls; private bookmark authorization and user isolation; safe LLM tool boundaries. Never expose Neon credentials, LLM keys, MCP secrets, or internal env vars.

### Android app

Expo Router, NativeWind, TanStack Query, Zustand, React Hook Form, Zod, Expo SecureStore, Expo Notifications, expo-image. Palette: bg `#0A0A0A`, secondary `#111111`, cards `#171717`, accents `#FF6B00`/`#FF8A00`, text `#FFFFFF`/`#A1A1AA`, borders `#262626`. Five tabs: Home, Explore, Bookmarks, AI Assistant, Settings. Home: greeting, date, latest, featured, trending, model releases, research, verification highlights, filters. Cards: thumbnail, title, publisher, time, category, excerpt, bookmark, verification indicator, credibility indicator (kept distinct). Explore: 10 categories plus filters. Article detail: full metadata, excerpt disclosure, AI summary, takeaways, claims, verification report, supporting/contradicting evidence, related articles, actions. Bookmarks: saved, history, read state, collections, search. Assistant: conversational, cites real article and evidence URLs, configurable providers, no keys in bundle. Settings: sources, preferences, MCP info, provider config, account, about. Skeletons, empty/error states, pull-to-refresh, cursor pagination, accessible targets.

### Settled implementation calls

These were open in review and are decided here; the partner can override any of them.

- **Auth scheme.** A single static bearer token from `MCP_AUTH_SECRET` protects both private REST endpoints and the MCP Streamable HTTP endpoint. All authenticated callers map to the one seeded user, so `user_id` is fixed for private data and no OAuth/session store is needed at launch. Cron uses a separate `CRON_SECRET`. Header-based config in README uses `{env:MCP_AUTH_SECRET}`, never inline secrets. Token rotation is out of scope; schema leaves room for future users.
- **Publisher credibility data.** There is one `source_verifications` table with a `kind` discriminator (`feed_health` vs `editorial_credibility`) so feed-technical results and editorial scores stay in separate records and are never merged into a single trust score. Layer A is derived only from verifiable observations collected locally (official domain, feed authenticity, primary-source citation practices seen in ingested articles, corrections policy found on the official site) assessed by the configured LLM with citations. No external reputation API, no invented history. With insufficient evidence the status remains `Unverified`. Admin manual approval/override is supported.
- **Article text for verification.** The verifier works from the RSS/Atom excerpt that was actually stored — it does not fetch or store full article bodies at verify time. Every report states when verification is based on the excerpt rather than the complete article. Evidence documents (Tier 1/2/3 URLs) *are* fetched and inspected under the same SSRF rules; that is evidence retrieval, not article copying.
- **Concrete evidence provider and model mapping.** Default `EVIDENCE_SEARCH_PROVIDER=database` (queries the local `articles` table plus official-domain URL retrieval) requires no key and works out of the box. An optional `external` provider uses a generic configurable HTTP search endpoint (`EVIDENCE_SEARCH_BASE_URL` + `EVIDENCE_SEARCH_API_KEY`) so no vendor is hardcoded. Model selection via env: `LLM_MODEL_CHEAP` (categorization/digest), `LLM_MODEL_CLAIM` (claim extraction), `LLM_MODEL_EVIDENCE` (comparison), `LLM_MODEL_REASONING` (contradictions), `LLM_MODEL_DIGEST`, all falling back to `LLM_MODEL` and then a provider default.

## Testing strategy

- Unit: feed parsing, timestamp normalization, canonical URL, dedup, categorization, claim extraction validation, evidence ranking, evidence independence, confidence calculation, verdict classification, report generation.
- Integration: Neon ops, ingestion, article persistence, bookmarks, REST responses, verification persistence, MCP tool execution, auth. Real Neon branch if available; otherwise mock at the boundary and label clearly.
- E2E: Android navigation, news loading, pull-to-refresh, pagination, article detail, bookmarks, verification detail, assistant flows.
- Deterministic fixtures only; never present fabricated articles as production news.
- Build checks: `tsc`, ESLint, unit tests, backend production build, Expo Android build validation, MCP transport/tool tests. Fix errors before proceeding.

## Deployment

Vercel for Next.js REST + cron env/routes; separate always-on Node host for MCP Streamable HTTP with auth; Neon for DB and migrations; EAS for Android AAB/APK; GitHub for source. `.env.example` lists every variable with no real secrets.

## What is left to the builder

Implementation is fully specified above; the builder executes the 13 phases in order, writing tests first for behavior. External steps that require credentials (Neon branch connection string, LLM API key, Vercel deploy, EAS build, GitHub remote) are implemented behind env vars and reported explicitly when unavailable — never fabricated. Per-source feed identity checks are performed against live feeds; unavailable feeds remain inactive with recorded errors.
