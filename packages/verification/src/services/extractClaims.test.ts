import { randomUUID } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import type { LLMProvider } from "@ainewshub/core";
import { NullProvider } from "@ainewshub/core";
import type { Article } from "@ainewshub/shared";
import { extractClaims } from "./extractClaims";

const article: Article = {
  id: "00000000-0000-4000-8000-000000000001",
  sourceId: "00000000-0000-4000-8000-000000000002",
  title: "Acme releases model",
  originalUrl: "https://example.com/a",
  publishedAt: "2026-12-14T00:00:00.000Z",
  excerpt: "Acme released a new model supporting 1M tokens. It is the best model ever.",
};

function providerReturning(claims: unknown[]): LLMProvider {
  return {
    name: "mock",
    model: "mock",
    available: true,
    generateText: vi.fn(),
    summarize: vi.fn(),
    analyzeEvidence: vi.fn(),
    extractClaims: vi.fn(),
    generateStructured: vi.fn().mockResolvedValue({ data: { claims }, available: true, provider: "mock", model: "mock" }),
  } as never;
}

describe("claim extraction", () => {
  it("does not promote an opinion to a fact", async () => {
    const llm = providerReturning([
      { originalText: "Acme released a new model", normalized: "Acme released a new model", category: "release", type: "fact", entities: ["Acme"], numbersAndUnits: [], dates: [], importance: 1, extractionConfidence: 0.9 },
      { originalText: "It is the best model ever", normalized: "It is the best model ever", category: "opinion", type: "opinion", entities: [], numbersAndUnits: [], dates: [], importance: 0.1, extractionConfidence: 0.8 },
    ]);
    const claims = await extractClaims(article, llm);
    expect(claims).toHaveLength(2);
    expect(claims.find((c) => c.originalText.includes("best"))?.type).toBe("opinion");
    expect(claims.every((c) => c.articleId === article.id)).toBe(true);
  });

  it("returns no claims when no LLM is configured", async () => {
    expect(await extractClaims(article, new NullProvider())).toEqual([]);
  });

  it("accepts a real model response that omits metadata fields", async () => {
    const llm = providerReturning([
      { originalText: "Acme released a new model", type: "fact", classification: "fact" },
    ]);
    const claims = await extractClaims(article, llm);
    expect(claims).toHaveLength(1);
    expect(claims[0].normalized).toBe("Acme released a new model");
    expect(claims[0].entities).toEqual([]);
  });

  it("drops malformed structured output instead of trusting it", async () => {
    const llm = providerReturning([{ type: "definitely_true" }]);
    expect(await extractClaims(article, llm)).toEqual([]);
  });
});
