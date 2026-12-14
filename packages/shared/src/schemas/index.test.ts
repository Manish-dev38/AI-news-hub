import { describe, expect, it } from "vitest";
import { ArticleSchema, ClaimSchema, SourceSchema } from "./index";

describe("shared schemas", () => {
  it("rejects an article missing originalUrl", () => {
    expect(ArticleSchema.safeParse({ title: "x" }).success).toBe(false);
  });

  it("accepts a complete article and keeps the original URL", () => {
    const article = {
      id: "00000000-0000-4000-8000-000000000001",
      sourceId: "00000000-0000-4000-8000-000000000002",
      title: "A new model",
      originalUrl: "https://example.com/post",
      publishedAt: "2026-12-14T00:00:00.000Z",
      excerpt: "Short excerpt",
    };
    const parsed = ArticleSchema.parse(article);
    expect(parsed.originalUrl).toBe("https://example.com/post");
  });

  it("rejects a claim with an invalid type", () => {
    expect(ClaimSchema.safeParse({ type: "definitely_true" }).success).toBe(false);
  });

  it("rejects a source with an unknown status", () => {
    expect(SourceSchema.safeParse({ status: "active-ish" }).success).toBe(false);
  });
});
