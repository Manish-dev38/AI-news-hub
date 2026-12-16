# Deployment

## Neon

1. Create a Neon project and a branch dedicated to this app (never point development at production).
2. Set `DATABASE_URL` to that branch's pooled connection string.
3. Apply migrations: `cd packages/database && npx drizzle-kit migrate`.
4. Seed the single user row (UUID `00000000-0000-4000-8000-000000000001`) if you want foreign keys on private tables to resolve.

## Vercel (REST + cron)

- Import the repository, set the root directory to `apps/backend` or keep the monorepo root and set the build command to `npm run build -w @ainewshub/backend`.
- Add all server environment variables from `.env.example`.
- Cron is defined in `apps/backend/vercel.json`: digest at 02:30 UTC (08:00 Asia/Kolkata), collection at 03:00 UTC, verification at 04:00 UTC. Vercel sends `Authorization: Bearer $CRON_SECRET`; the routes verify it. Vercel Hobby accounts allow only once-per-day cron expressions; the 30-minute collection cadence from the design requires a Pro plan or an external worker.
- Execution limits: Vercel's serverless functions are not suitable for long-running batches. `runVerifyBatch` and `runCollectJob` are idempotent, DB-locked and resumable; split work into small batches or move them to an external worker.

## MCP server (independent, always-on)

- Deploy `apps/mcp` as a Node service (Fly.io, Railway, Render, a small VM, or a container).
- Build the workspace TypeScript and start with `node apps/mcp/dist/index.js` (or run via `tsx`).
- Set `MCP_AUTH_SECRET`, `DATABASE_URL` and any LLM/evidence variables. The MCP server must have the same secrets and database as the REST API.
- Expose `/mcp` for Streamable HTTP and `/health` for health checks. Terminate TLS in front of it.
- Do not publish a client config pointing at a URL you have not deployed and tested.

## Android

- Create an Expo project, copy its project ID into `apps/mobile/app.json` under `expo.extra.eas.projectId`.
- Set `EXPO_PUBLIC_API_BASE_URL` at build time to the deployed REST URL.
- `eas build --platform android --profile preview` produces an APK for testing; `--profile production` produces an AAB for the Play Store.
- Generate a real app icon and splash screen before publishing; placeholders are included only so the bundle builds.

## GitHub

The repository remote is `https://github.com/Manish-dev38/AI-news-hub.git`. Work happens on branch `ai-news-hub`; merge into `main` only when ready.
