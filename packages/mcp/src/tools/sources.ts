import { z } from "zod";
import { sourcesRepo } from "@ainewshub/core";
import { SEED_SOURCES, ingestAll } from "@ainewshub/feeds";
import { failed, structured, type ToolDefinition } from "./shared";

const lastRefresh = new Map<string, number>();
const COOLDOWN_MS = 5 * 60 * 1000;

async function safe(handler: () => Promise<unknown>) {
  try {
    return structured(await handler());
  } catch (error) {
    return failed(error);
  }
}

export const sourceTools: ToolDefinition[] = [
  {
    name: "list_sources",
    description: "List all configured news sources and their health status.",
    schema: z.object({}),
    handler: () => safe(async () => (await sourcesRepo.list()).length ? sourcesRepo.list() : SEED_SOURCES.map((source) => ({ ...source, status: "inactive" }))),
  },
  {
    name: "get_source_status",
    description: "Get the health status of one source.",
    schema: z.object({ sourceId: z.string().uuid() }),
    handler: (args) => safe(async () => (await sourcesRepo.list()).find((source) => source.id === args.sourceId) ?? { error: "Source not found" }),
  },
  {
    name: "refresh_source",
    description: "Refresh one source's feed (rate limited to once per five minutes).",
    schema: z.object({ url: z.string().url() }),
    handler: (args) => safe(async () => {
      const now = Date.now();
      const previous = lastRefresh.get(args.url) ?? 0;
      if (now - previous < COOLDOWN_MS) return { skipped: true, reason: "cooldown" };
      lastRefresh.set(args.url, now);
      const result = await ingestAll([{ name: args.url, url: args.url, homepage: args.url }], {
        fetchFeed: (url) => fetch(url, { redirect: "follow" }),
        maxRetries: 1,
      });
      return result;
    }),
  },
  {
    name: "get_collection_stats",
    description: "Get recent collection statistics.",
    schema: z.object({}),
    handler: () => safe(async () => {
      const { collectionLogs } = await import("@ainewshub/database");
      const { getDb } = await import("@ainewshub/database/client");
      return (await getDb().select().from(collectionLogs).limit(20)).map((row) => ({
        status: row.status,
        articlesFound: row.articlesFound,
        articlesInserted: row.articlesInserted,
        error: row.error,
      }));
    }),
  },
];
