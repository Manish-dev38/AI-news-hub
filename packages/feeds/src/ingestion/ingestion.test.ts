import { describe, expect, it, vi } from "vitest";
import type { SeedSource } from "../sources/seed";
import { ingestAll, verifySource } from "./ingest";

const rss = (title: string) =>
  `<?xml version="1.0"?><rss version="2.0"><channel><title>${title}</title><link>https://example.com</link><description>d</description><item><title>Post</title><link>https://example.com/post</link><pubDate>Mon, 14 Dec 2026 10:00:00 GMT</pubDate><description>Excerpt</description></item></channel></rss>`;

const sources: SeedSource[] = [
  { name: "OpenAI", url: "https://openai.com/news/rss.xml", homepage: "https://openai.com" },
  { name: "DeepMind", url: "https://deepmind.google/blog/rss.xml", homepage: "https://deepmind.google" },
  { name: "Ollama", url: "https://ollama.com/blog/rss.xml", homepage: "https://ollama.com" },
];

function fakeDb() {
  const onConflictDoUpdate = vi.fn().mockResolvedValue(undefined);
  const onConflictDoNothing = vi.fn().mockResolvedValue(undefined);
  const values = vi.fn().mockReturnValue({ onConflictDoUpdate, onConflictDoNothing });
  const insert = vi.fn().mockReturnValue({ values });
  return {
    db: { insert, select: vi.fn(), update: vi.fn(), delete: vi.fn(), transaction: vi.fn() } as never,
    insert,
  };
}

describe("ingestion", () => {
  it("isolates a source failure so the other feeds still ingest", async () => {
    const fetchFeed = vi.fn(async (url: string) => {
      if (url.includes("deepmind")) throw new Error("network down");
      return new Response(rss("OpenAI News"), { status: 200 });
    });
    const { db } = fakeDb();
    const result = await ingestAll(sources, { fetchFeed, db, maxRetries: 0 });

    expect(result.succeeded).toHaveLength(2);
    expect(result.failed).toHaveLength(1);
    expect(result.failed[0].error).toMatch(/network down/);
  });

  it("is idempotent when the same feed is ingested twice", async () => {
    const fetchFeed = vi.fn(async () => new Response(rss("OpenAI News"), { status: 200 }));
    const { db } = fakeDb();
    const first = await ingestAll([sources[0]], { fetchFeed, db, maxRetries: 0 });
    const second = await ingestAll([sources[0]], { fetchFeed, db, maxRetries: 0 });
    expect(first.succeeded).toHaveLength(1);
    expect(second.succeeded).toHaveLength(1);
    expect(second.articlesInserted).toBe(first.articlesInserted);
  });

  it("records an identity mismatch as needs_review", async () => {
    const result = await verifySource(sources[0], async () => new Response(rss("Unrelated Publisher"), { status: 200 }));
    expect(result.status).toBe("needs_review");
    expect(result.reason).toMatch(/identity/i);
  });

  it("marks a valid feed with no entries as needs_review rather than failed", async () => {
    const emptyFeed = `<?xml version="1.0"?><rss version="2.0"><channel><title>arXiv updates</title><link>https://rss.arxiv.org/rss/cs.AI</link><description>d</description></channel></rss>`;
    const result = await verifySource(sources[0], async () => new Response(emptyFeed, { status: 200 }));
    expect(result.status).toBe("needs_review");
  });

  it("records an unreachable feed as failed and keeps it inactive", async () => {
    const result = await verifySource(sources[0], async () => {
      throw new Error("timeout");
    });
    expect(result.status).toBe("failed");
  });
});
