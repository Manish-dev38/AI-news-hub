import { describe, expect, it } from "vitest";
import { newsTools } from "./news";

const tool = (name: string) => newsTools.find((candidate) => candidate.name === name)!;

describe("MCP news tools", () => {
  it("registers all seven news retrieval tools", () => {
    expect(newsTools.map((candidate) => candidate.name)).toEqual([
      "get_latest_news",
      "search_news",
      "get_news_by_source",
      "get_news_by_category",
      "get_trending_topics",
      "get_related_articles",
      "get_article_details",
    ]);
  });

  it("rejects invalid pagination arguments with Zod", () => {
    expect(tool("get_latest_news").schema.safeParse({ limit: 1000 }).success).toBe(false);
    expect(tool("get_latest_news").schema.safeParse({ limit: 5 }).success).toBe(true);
  });

  it("requires a query for search", () => {
    expect(tool("search_news").schema.safeParse({}).success).toBe(false);
  });
});
