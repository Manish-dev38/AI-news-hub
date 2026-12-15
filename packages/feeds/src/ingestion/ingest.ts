import { createHash } from "node:crypto";
import { articlesRepo } from "@ainewshub/core";
import { logsRepo } from "@ainewshub/core";
import type { Database } from "@ainewshub/database/client";
import { getDb } from "@ainewshub/database/client";
import type { SeedSource } from "../sources/seed";
import { parseFeed } from "../parsers/feed";
import { assertSafeUrl } from "../security/url";
import type { NormalizedItem } from "../normalization/index";

export type FetchFeed = (url: string) => Promise<Response>;

export interface IngestDeps {
  fetchFeed: FetchFeed;
  db?: Database;
  maxRetries?: number;
  concurrency?: number;
  resolveSourceId?: (source: SeedSource) => Promise<string>;
  onEnrichArticle?: (articleId: string) => void;
}

export interface SourceResult {
  source: string;
  articlesFound: number;
  articlesInserted: number;
  error?: string;
}

export interface IngestionSummary {
  succeeded: SourceResult[];
  failed: SourceResult[];
  articlesInserted: number;
}

const defaultSourceId = (source: SeedSource) =>
  `00000000-0000-4000-8000-${createHash("sha1").update(source.url).digest("hex").slice(0, 12)}`;

async function fetchWithRetry(fetchFeed: FetchFeed, url: string, retries: number): Promise<Response> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      await assertSafeUrl(url);
      const response = await fetchFeed(url);
      if (!response.ok) throw new Error(`Feed returned HTTP ${response.status}`);
      if (response.url) await assertSafeUrl(response.url);
      return response;
    } catch (error) {
      lastError = error;
      if (attempt < retries) await new Promise((resolve) => setTimeout(resolve, 2 ** attempt * 100));
    }
  }
  throw lastError;
}

export async function ingestAll(sources: SeedSource[], deps: IngestDeps): Promise<IngestionSummary> {
  const limit = deps.concurrency ?? Number(process.env.FEED_CONCURRENCY ?? 4);
  const db = deps.db ?? getDb();
  const queue = [...sources];
  const workers = Array.from({ length: Math.min(limit, queue.length || 1) }, async () => {
    const results: SourceResult[] = [];
    while (queue.length) {
      const source = queue.shift();
      if (!source) continue;
      try {
        const response = await fetchWithRetry(deps.fetchFeed, source.url, deps.maxRetries ?? 2);
        const xml = await response.text();
        const feed = await parseFeed(xml);
        const sourceId = deps.resolveSourceId ? await deps.resolveSourceId(source) : defaultSourceId(source);
        const insert = toInserts(feed.items, sourceId);
        await articlesRepo.upsertMany(insert, db);
        await logsRepo.record(
          {
            sourceId: sourceId as never,
            status: "ok",
            articlesFound: feed.items.length,
            articlesInserted: insert.length,
          },
          db,
        );
        results.push({ source: source.name, articlesFound: feed.items.length, articlesInserted: insert.length });
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        results.push({ source: source.name, articlesFound: 0, articlesInserted: 0, error: message });
        try {
          await logsRepo.record({ status: "failed", articlesFound: 0, articlesInserted: 0, error: message }, db);
        } catch {
          // logging failures must not stop ingestion
        }
      }
    }
    return results;
  });
  const all = (await Promise.all(workers)).flat();
  return {
    succeeded: all.filter((r) => !r.error),
    failed: all.filter((r) => r.error),
    articlesInserted: all.reduce((sum, r) => sum + r.articlesInserted, 0),
  };
}

function toInserts(items: NormalizedItem[], sourceId: string) {
  return items.map((item) => ({
    sourceId,
    title: item.title,
    originalUrl: item.originalUrl,
    canonicalUrl: item.canonicalUrl,
    normalizedUrl: item.originalUrl,
    fingerprint: item.fingerprint ?? null,
    author: item.author,
    excerpt: item.excerpt,
    publishedAt: item.publishedAt,
  }));
}

export interface SourceVerification {
  status: "active" | "inactive" | "failed" | "needs_review";
  reason: string;
}

export async function verifySource(source: SeedSource, fetchFeed: FetchFeed): Promise<SourceVerification> {
  try {
    await assertSafeUrl(source.url);
    const response = await fetchFeed(source.url);
    if (!response.ok) return { status: "failed", reason: `HTTP ${response.status}` };
    const xml = await response.text();
    const feed = await parseFeed(xml);
    if (!feed.items.length) {
      return { status: "needs_review", reason: "Feed is valid but currently contains no entries" };
    }
    const expected = source.name
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .find((token) => token.length >= 3 && token !== "the");
    const actual = `${feed.title} ${feed.link}`.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (!expected || !actual.includes(expected)) {
      return { status: "needs_review", reason: "Feed identity does not match the intended publisher" };
    }
    return { status: "active", reason: "Feed reachable, valid XML, entries parsed, identity matches" };
  } catch (error) {
    return { status: "failed", reason: error instanceof Error ? error.message : String(error) };
  }
}
