import { describe, expect, it, vi } from "vitest";
import { getArticle, listNews, searchNews } from "./news";

const row = (id: string) => ({
  id,
  sourceId: "00000000-0000-4000-8000-000000000002",
  groupId: null,
  title: `Article ${id}`,
  originalUrl: `https://example.com/${id}`,
  canonicalUrl: null,
  normalizedUrl: null,
  fingerprint: null,
  author: null,
  excerpt: "excerpt",
  thumbnailUrl: null,
  language: null,
  publishedAt: new Date("2026-12-14T00:00:00Z"),
  createdAt: new Date("2026-12-14T00:00:00Z"),
});

function fakeDb(rows: unknown[]) {
  const limit = vi.fn().mockResolvedValue(rows);
  const orderBy = vi.fn().mockReturnValue({ limit });
  const where = vi.fn().mockReturnValue({ orderBy, limit });
  const from = vi.fn().mockReturnValue({ where });
  return { db: { select: vi.fn().mockReturnValue({ from }) } as never, limit, where };
}

describe("news services", () => {
  it("returns a bounded page with a cursor", async () => {
    const { db, limit } = fakeDb([row("a"), row("b")]);
    const page = await listNews({ limit: 1 }, db);
    expect(limit).toHaveBeenCalledWith(2);
    expect(page.items).toHaveLength(1);
    expect(page.nextCursor).toBeTruthy();
  });

  it("looks up an article by id", async () => {
    const { db } = fakeDb([row("a")]);
    expect((await getArticle("a", db))?.title).toBe("Article a");
  });

  it("searches by keyword", async () => {
    const { db, where } = fakeDb([row("a")]);
    const results = await searchNews({ query: "model", limit: 5 }, db);
    expect(results.items).toHaveLength(1);
    expect(where).toHaveBeenCalled();
  });
});
