import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@ainewshub/core", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@ainewshub/core")>();
  return {
    ...actual,
    listNews: vi.fn().mockResolvedValue({ items: [], nextCursor: null }),
    getArticle: vi.fn().mockResolvedValue(null),
  };
});

import { GET } from "./route";
import { GET as GET_BY_ID } from "./[id]/route";

describe("news routes", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns a bounded paging envelope", async () => {
    const response = await GET(new Request("http://localhost/api/news?limit=5"));
    const body = (await response.json()) as {
      ok: boolean;
      data: { items: unknown[]; nextCursor: string | null };
      error?: { code: string };
    };
    expect(response.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.data.items).toEqual([]);
    expect(body.data.nextCursor).toBeNull();
  });

  it("rejects an invalid limit with 400", async () => {
    const response = await GET(new Request("http://localhost/api/news?limit=1000"));
    expect(response.status).toBe(400);
    expect(((await response.json()) as { error: { code: string } }).error.code).toBe("INVALID_REQUEST");
  });

  it("returns 404 for an unknown article", async () => {
    const response = await GET_BY_ID(new Request("http://localhost/api/news/x"), {
      params: Promise.resolve({ id: "00000000-0000-4000-8000-000000000001" }),
    });
    expect(response.status).toBe(404);
  });
});
