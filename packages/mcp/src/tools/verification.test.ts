import { describe, expect, it } from "vitest";
import { libraryTools } from "./library";
import { sourceTools } from "./sources";
import { verificationTools } from "./verification";

const names = (tools: { name: string }[]) => tools.map((tool) => tool.name);

describe("MCP private and verification tools", () => {
  it("registers all personal library tools", () => {
    expect(names(libraryTools)).toEqual([
      "save_article",
      "get_saved_articles",
      "mark_article_read",
      "search_saved_articles",
    ]);
  });

  it("registers all source management tools", () => {
    expect(names(sourceTools)).toEqual([
      "list_sources",
      "get_source_status",
      "refresh_source",
      "get_collection_stats",
    ]);
  });

  it("registers all verification tools", () => {
    expect(names(verificationTools)).toEqual([
      "verify_article",
      "get_article_verification",
      "get_claims",
      "get_claim_evidence",
      "search_evidence",
      "get_source_credibility",
      "verify_source",
      "get_unverified_news",
      "get_contradicted_news",
      "get_verification_report",
      "get_verification_statistics",
    ]);
  });

  it("validates tool arguments with Zod", () => {
    const save = libraryTools.find((tool) => tool.name === "save_article")!;
    expect(save.schema.safeParse({ articleId: "not-a-uuid" }).success).toBe(false);
    expect(save.schema.safeParse({ articleId: "00000000-0000-4000-8000-000000000001" }).success).toBe(true);
  });
});
