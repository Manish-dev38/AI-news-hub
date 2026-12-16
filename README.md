# AI News Hub

A personal AI news research platform: a native Android reader backed by independent TypeScript services, real Neon PostgreSQL persistence, RSS/Atom ingestion, an evidence-based verification engine, and an authenticated remote MCP server.

This is not a basic RSS reader. The verification engine extracts individual claims, retrieves and inspects evidence, distinguishes independent reporting from syndicated copies, and produces transparent verdicts with a deterministic confidence score. Publisher credibility is stored separately and is never used as a substitute for article verification.

## Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Monorepo structure](#monorepo-structure)
4. [Prerequisites](#prerequisites)
5. [Installation](#installation)
6. [Environment variables](#environment-variables)
7. [Neon setup](#neon-setup)
8. [Database migrations](#database-migrations)
9. [Feed source verification](#feed-source-verification)
10. [Local backend development](#local-backend-development)
11. [Android development](#android-development)
12. [AI provider setup](#ai-provider-setup)
13. [Evidence verification architecture](#evidence-verification-architecture)
14. [MCP server setup](#mcp-server-setup)
15. [OpenCode configuration](#opencode-configuration)
16. [Vercel deployment](#vercel-deployment)
17. [EAS Android builds](#eas-android-builds)
18. [Troubleshooting](#troubleshooting)

Additional guides: [deployment](docs/deployment.md), [adding sources](docs/adding-sources.md), [evidence providers](docs/evidence-providers.md), [OpenCode MCP](docs/opencode-mcp.md).

## Overview

- **Android app** (`apps/mobile`) — Expo Router, five tabs: Home, Explore, Bookmarks, AI Assistant, Settings. Dark editorial design.
- **REST API** (`apps/backend`) — Next.js App Router routes, Zod validation, cursor pagination, bearer auth.
- **MCP server** (`apps/mcp`, `packages/mcp`) — official TypeScript SDK, Streamable HTTP, authenticated, 32 tools.
- **Shared services** (`packages/core`, `packages/feeds`, `packages/verification`, `packages/intelligence`, `packages/database`, `packages/shared`) — REST and MCP call the same code.
- **Database** — Neon PostgreSQL via Drizzle ORM, 22 tables, migrations committed.

## Architecture

```
Feeds → parse → normalize → deduplicate → Neon articles
                                  ↓
                     deterministic categorization/entities
                                  ↓
                     cached LLM summaries (optional)
                                  ↓
   claim extraction → evidence discovery → independence → comparison
                                  ↓
        deterministic confidence + one of six verdicts → report
                                  ↓
              REST routes  ─┬─  Android app
                            └─  MCP tools
```

Two independent verification layers are kept separate:

- **Publisher credibility** — `source_verifications` with `kind = editorial_credibility`. States: `trusted`, `generally_reliable`, `needs_review`, `unverified`, `suspended`. Insufficient evidence stays `unverified`; nothing about a publisher's history is invented.
- **Article/claim verification** — verdicts: `supported`, `corroborated`, `partially_supported`, `unverified`, `contradicted`, `insufficient_evidence`. `unverified` never means false.

## Monorepo structure

```
apps/mobile/        Expo Android app
apps/backend/       Next.js REST API + cron routes
apps/mcp/           Standalone MCP HTTP server entrypoint
packages/database/  Drizzle schema, client, migrations
packages/shared/    Types, Zod schemas, constants
packages/core/      Repositories and services used by REST + MCP
packages/feeds/     Parsers, normalization, deduplication, ingestion, SSRF safety
packages/verification/ Claim extraction, evidence, scoring, reports
packages/intelligence/ Categorization, entities, summaries, trends, digests
packages/mcp/       MCP server, auth, transport, tools
docs/               Specs, plans, deployment and integration guides
```

## Prerequisites

- Node.js 24+, npm 11+ (tested with Node v24.18.0, npm 11.3.0)
- A Neon PostgreSQL database
- Optional: LLM API key, external evidence-search endpoint
- Optional for builds: Vercel account, Expo/EAS account, Android SDK or EAS build

## Installation

```bash
git clone https://github.com/Manish-dev38/AI-news-hub.git
cd AI-news-hub
npm install
cp .env.example .env.local
```

## Environment variables

See `.env.example`. Nothing there contains real secrets.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon connection string (server only) |
| `API_BASE_URL` | REST base URL used by clients |
| `MCP_AUTH_SECRET` | Bearer token for private REST endpoints and MCP |
| `CRON_SECRET` | Bearer token for cron routes |
| `LLM_PROVIDER`, `LLM_BASE_URL`, `LLM_API_KEY`, `LLM_MODEL` | LLM configuration (server only) |
| `LLM_MODEL_CHEAP`, `LLM_MODEL_CLAIM`, `LLM_MODEL_EVIDENCE`, `LLM_MODEL_REASONING`, `LLM_MODEL_DIGEST` | Per-role model overrides |
| `EVIDENCE_SEARCH_PROVIDER`, `EVIDENCE_SEARCH_BASE_URL`, `EVIDENCE_SEARCH_API_KEY` | Evidence search configuration |
| `FEED_CONCURRENCY`, `FEED_TIMEOUT_MS`, `FEED_MAX_BYTES`, `FEED_MAX_RETRIES` | Ingestion limits |
| `VERIFICATION_BATCH_SIZE`, `VERIFICATION_PIPELINE_VERSION` | Verification controls |
| `EXPO_PUBLIC_API_BASE_URL` | Public REST URL embedded in the Android bundle (never a secret) |

## Neon setup

1. Create a project in Neon (or use an existing one).
2. Create a separate branch for development — do not point development at production.
3. Copy the branch connection string into `DATABASE_URL`.
4. Run migrations (below).

## Database migrations

```bash
cd packages/database
npx drizzle-kit generate   # already committed migration exists
npx drizzle-kit migrate
```

The schema includes users, sources, articles, categories, article groups, bookmarks, reading history, summaries, preferences, collection logs/jobs, source verifications, claims, evidence, claim-evidence links, article verifications, verification history, entity extractions, daily digests, trending topics, and LLM usage logs. UUID primary keys, UTC timestamps, unique constraints and indexes on publication date, source, category, verification status and pagination are included.

## Feed source verification

The 15 seed sources are in `packages/feeds/src/sources/seed.ts`. Before enabling a source, `verifySource()` fetches the feed, checks HTTP status, rejects unsafe URLs (before and after redirects), validates XML, detects RSS/Atom, confirms entries parse, and checks that feed identity matches the intended publisher. Outcomes: `active`, `inactive`, `failed`, `needs_review`. Unavailable feeds stay inactive with the recorded error. No feed response or article is fabricated.

Ingestion is concurrent with a cap, timeouts, bounded exponential retries, fetch-size limits, per-source failure isolation, idempotent upserts by canonical URL/fingerprint, database-backed locks, and collection logs. Related coverage is grouped without deleting individual publisher records.

## Local backend development

```bash
npm run dev -w @ainewshub/backend
# REST at http://localhost:3000/api/health
npm run dev -w @ainewshub/mcp-server
# MCP at http://localhost:3001/mcp, health at /health
```

Protected endpoints need `Authorization: Bearer $MCP_AUTH_SECRET`. Cron routes need the same header with `CRON_SECRET`.

## Android development

```bash
cd apps/mobile
npx expo start --android
```

Set `EXPO_PUBLIC_API_BASE_URL` to your reachable REST URL. No LLM keys or database credentials are ever bundled into the app. The app supports pull-to-refresh, cursor pagination, skeletons, empty/error states, and an evidence explorer.

## AI provider setup

Providers are OpenAI-compatible over `LLM_BASE_URL`; change provider and models entirely through environment variables. With no `LLM_API_KEY`, the null provider is used: ingestion, browsing, bookmarks and deterministic categorization continue normally, and verification reports honestly record `insufficient_evidence` / `unverified` with limitations.

## Evidence verification architecture

1. Extract claims with strict Zod validation; preserve original wording; separate facts from opinions, predictions, speculation, marketing and interpretations.
2. Discover evidence through `EvidenceSearchProvider` implementations (local database by default, optional external search). Tiers: primary, independent reporting, additional analysis. Snippets are metadata only — documents are fetched and inspected under the same SSRF rules.
3. Detect independence: syndicated copies and shared press releases do not count as corroboration.
4. Compare each claim to retrieved passages, checking dates, units, methodology, and announced versus independently measured capability.
5. Compute confidence deterministically from a documented weighted breakdown. The LLM never assigns the number.
6. Emit a report with verdicts, evidence URLs, independence information, limitations, provider/model, timestamp and pipeline version. If only an RSS excerpt was available, the report says so explicitly.

All fetched text is treated as untrusted data with delimited prompts; embedded instructions cannot change verdict rules.

## MCP server setup

The standalone server exposes `/mcp` (Streamable HTTP) and `/health`. Every tool validates arguments with Zod, returns structured JSON, includes source URLs where relevant, applies pagination and limits, and is authenticated by bearer token. Private library tools map to the single seeded user; `refresh_source` has a five-minute cooldown.

## OpenCode configuration

See [docs/opencode-mcp.md](docs/opencode-mcp.md). Use the deployed URL only after you have deployed and tested it — this repository does not claim a working remote connection.

## Vercel deployment

See [docs/deployment.md](docs/deployment.md). Note: Vercel serverless cannot host a persistent Streamable HTTP MCP session or long-running jobs reliably; deploy `apps/mcp` as a separate always-on Node service and use the documented external-worker fallback for long batches.

## EAS Android builds

```bash
cd apps/mobile
npx eas-cli build --platform android --profile preview
# or --profile production for an AAB
```

The Android package is `com.ainewshub.app`. Replace the placeholder `eas.projectId` in `app.json` with your Expo project ID before building.

## Local configuration used for verification

A working local `.env.local` (gitignored) can use the NaraRouter OpenAI-compatible gateway at `https://router.bynara.id/v1`. The configured model chain is `muse-ember-1.1-free` (primary), `mistral-medium-free` (fallback 1) and `lfm3-1.7b` (fallback 2); a failed primary request automatically retries the fallbacks. A dedicated Neon branch and `ai_news_hub` database are used for persistence — never the `production` branch.

Useful local scripts (all read `.env.local`, none print secrets):

```bash
node --env-file=.env.local --import tsx scripts/verify-sources.ts   # live feed health
node --env-file=.env.local scripts/apply-migration.mjs              # apply committed migration via HTTP
node --env-file=.env.local --import tsx scripts/smoke.ts            # ingest live feeds into Neon
node --env-file=.env.local --import tsx scripts/verify-smoke.ts     # verify one stored article
node --env-file=.env.local --import tsx scripts/llm-smoke.ts        # test the model chain
```

## Troubleshooting

- **Article list empty** — ingestion is a background job; call `POST /api/cron/collect` with the cron secret, or wait for the scheduled run.
- **`DATABASE_URL is not configured`** — set it in the server environment.
- **MCP 401** — set `MCP_AUTH_SECRET` and send `Authorization: Bearer <secret>`.
- **Verification stays pending** — expected without an LLM key; add `LLM_API_KEY` and re-run verification.
- **Feed inactive** — check source health; unreachable feeds are recorded as `failed`, not enabled.
- **Expo bundle fails** — run `npx expo start -c` to clear Metro cache.
