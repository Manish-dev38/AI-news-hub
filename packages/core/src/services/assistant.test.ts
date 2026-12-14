import { describe, expect, it, vi } from "vitest";
import type { Article } from "@ainewshub/shared";
import { chat } from "./assistant";

const article: Article = {
  id: "00000000-0000-4000-8000-000000000001",
  sourceId: "00000000-0000-4000-8000-000000000002",
  title: "Acme releases model X",
  originalUrl: "https://example.com/acme-model-x",
  publishedAt: "2026-12-14T00:00:00.000Z",
  excerpt: "A new model was released.",
};

describe("assistant", () => {
  it("cites only URLs from retrieved backend records", async () => {
    const result = await chat([{ role: "user", content: "What happened today?" }], "user-1", {
      listArticles: async () => [article],
      llm: null,
    });
    expect(result.citations).toEqual([{ articleId: article.id, url: article.originalUrl }]);
    expect(result.answer).toContain(article.title);
  });

  it("never fabricates a headline when there is no data", async () => {
    const result = await chat([{ role: "user", content: "What happened today?" }], "user-1", {
      listArticles: async () => [],
      llm: null,
    });
    expect(result.answer).toMatch(/no (news|data|articles)/i);
    expect(result.citations).toEqual([]);
  });

  it("does not let the LLM invent citations", async () => {
    const llm = {
      available: true,
      name: "mock",
      model: "mock",
      generateText: vi.fn().mockResolvedValue({ text: "See https://invented.example.com", available: true, provider: "mock", model: "mock" }),
    } as never;
    const result = await chat([{ role: "user", content: "?" }], "user-1", {
      listArticles: async () => [article],
      llm,
    });
    expect(result.citations.every((c) => c.url === article.originalUrl)).toBe(true);
  });
});
