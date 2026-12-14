import { describe, expect, it, vi } from "vitest";
import { articlesRepo } from "./articles";
import { decodeCursor, encodeCursor } from "./pagination";

describe("cursor pagination", () => {
  it("round trips a cursor without losing the timestamp or id", () => {
    const cursor = { publishedAt: "2026-12-14T04:30:00.000Z", id: "abc" };
    expect(decodeCursor(encodeCursor(cursor))).toEqual(cursor);
  });

  it("ignores a malformed cursor instead of throwing", () => {
    expect(decodeCursor("not-a-cursor")).toBeNull();
    expect(decodeCursor("")).toBeNull();
  });
});

describe("articlesRepo", () => {
  it("upserts without ever deleting another publisher's rows", async () => {
    const onConflictDoUpdate = vi.fn().mockResolvedValue([]);
    const values = vi.fn().mockReturnValue({ onConflictDoUpdate });
    const fakeDb = { insert: vi.fn().mockReturnValue({ values }), delete: vi.fn() } as never;

    const result = await articlesRepo.upsertMany(
      [
        {
          sourceId: "s1",
          title: "t",
          originalUrl: "https://example.com/a",
          publishedAt: new Date("2026-12-14T00:00:00Z"),
        },
      ],
      fakeDb,
    );

    expect(result.inserted).toBe(1);
    expect(onConflictDoUpdate).toHaveBeenCalledTimes(1);
    expect((fakeDb as { delete: unknown }).delete).not.toHaveBeenCalled();
  });

  it("fetches one extra row to decide whether a next page exists", async () => {
    const row = (id: string, publishedAt: string) => ({
      id,
      sourceId: "00000000-0000-4000-8000-000000000002",
      groupId: null,
      title: "t",
      originalUrl: `https://example.com/${id}`,
      canonicalUrl: null,
      normalizedUrl: null,
      fingerprint: null,
      author: null,
      excerpt: null,
      thumbnailUrl: null,
      language: null,
      publishedAt: new Date(publishedAt),
      createdAt: new Date(publishedAt),
    });
    const limit = vi.fn().mockResolvedValue([
      row("a", "2026-12-14T00:00:00Z"),
      row("b", "2026-12-13T00:00:00Z"),
    ]);
    const orderBy = vi.fn().mockReturnValue({ limit });
    const where = vi.fn().mockReturnValue({ orderBy });
    const from = vi.fn().mockReturnValue({ where });
    const fakeDb = { select: vi.fn().mockReturnValue({ from }) } as never;

    const page = await articlesRepo.list({ limit: 1 }, fakeDb);

    expect(limit).toHaveBeenCalledWith(2);
    expect(page.items).toHaveLength(1);
    expect(page.nextCursor).toBeTruthy();
  });
});
