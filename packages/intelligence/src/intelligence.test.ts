import { describe, expect, it, vi } from "vitest";
import { buildDailyDigest, categorize, computeTrends, extractEntities, summarizeArticle } from "./index";
import type { Article } from "@ainewshub/shared";

const article = (title: string, excerpt = "Short excerpt"): Article => ({
  id: "00000000-0000-4000-8000-000000000001",
  sourceId: "00000000-0000-4000-8000-000000000002",
  title,
  originalUrl: "https://example.com/a",
  publishedAt: "2026-12-14T00:00:00.000Z",
  excerpt,
});

describe("intelligence engine", () => {
  it("categorizes by keyword without an LLM", () => {
    expect(categorize(article("OpenAI releases new model with longer context"))).toContain("ai-models-releases");
    expect(categorize(article("Startup raises funding for AI agents"))).toContain("ai-funding");
  });

  it("extracts companies and models deterministically", () => {
    const entities = extractEntities(article("Google DeepMind introduces Gemini 3"));
    expect(entities.some((e) => e.name === "Google DeepMind" && e.kind === "company")).toBe(true);
    expect(entities.some((e) => e.name === "Gemini 3" && e.kind === "model")).toBe(true);
  });

  it("builds a digest with no LLM provider", () => {
    const digest = buildDailyDigest([article("A new model"), article("A research paper")], null);
    expect(digest.sections.length).toBeGreaterThan(0);
  });

  it("computes trends from repeated topics", () => {
    const trends = computeTrends([article("Gemini 3 launched"), article("Gemini 3 benchmarks")]);
    expect(trends.some((t) => t.label.toLowerCase().includes("gemini"))).toBe(true);
  });

  it("caches a summarized article so the LLM is called once", async () => {
    const generateText = vi.fn().mockResolvedValue({ text: "summary", available: true, provider: "x", model: "y" });
    const provider = {
      generateText,
      summarize: generateText,
      available: true,
      name: "x",
      model: "y",
    } as never;
    const cache = new Map<string, string>();
    await summarizeArticle(article("t", "e"), provider, cache);
    await summarizeArticle(article("t", "e"), provider, cache);
    expect(generateText).toHaveBeenCalledTimes(1);
  });
});
