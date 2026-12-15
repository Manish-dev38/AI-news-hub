import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { eq } from "drizzle-orm";
import { articles, sources } from "@ainewshub/database";
import { getDb } from "@ainewshub/database/client";
import { SEED_SOURCES, ingestAll } from "@ainewshub/feeds";

async function main(): Promise<void> {
  const db = getDb();
  const health = JSON.parse(readFileSync("docs/source-health.json", "utf8")) as {
    results: { source: string; status: string }[];
  };
  const statusMap = new Map(health.results.map((result) => [result.source, result.status]));
  const ids = new Map<string, string>();

  for (const source of SEED_SOURCES) {
    const existing = await db.select().from(sources).where(eq(sources.url, source.url)).limit(1);
    const id = existing[0]?.id ?? randomUUID();
    ids.set(source.url, id);
    if (!existing.length) {
      await db.insert(sources).values({
        id,
        name: source.name,
        url: source.url,
        homepageUrl: source.homepage,
        status: statusMap.get(source.name) ?? "inactive",
      });
    }
  }

  const active = SEED_SOURCES.filter((source) => statusMap.get(source.name) === "active");
  const summary = await ingestAll(active, {
    fetchFeed: (url) => fetch(url),
    resolveSourceId: async (source) => ids.get(source.url)!,
    maxRetries: 1,
  });
  console.log("ingestion", {
    activeSources: active.length,
    succeeded: summary.succeeded.length,
    failed: summary.failed.length,
    articlesInserted: summary.articlesInserted,
  });
  const rows = await db.select({ title: articles.title }).from(articles).limit(3);
  console.log("sample articles", rows.map((row) => row.title));
}

void main();
