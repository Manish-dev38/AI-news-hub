import { randomUUID } from "node:crypto";
import type { LLMProvider } from "@ainewshub/core";
import type { Article, Claim } from "@ainewshub/shared";
import { CLAIM_SYSTEM_PROMPT, claimPrompt } from "../prompts/claims";
import { ClaimBatchSchema } from "../schemas/claim";

export async function extractClaims(article: Article, llm: LLMProvider): Promise<Claim[]> {
  if (!llm.available) return [];
  const result = await llm.generateStructured(
    ClaimBatchSchema,
    claimPrompt(article.title, article.excerpt ?? ""),
    { system: CLAIM_SYSTEM_PROMPT },
  );
  if (!result.data) return [];
  const validated = ClaimBatchSchema.safeParse(result.data);
  if (!validated.success) return [];
  return validated.data.claims.map((claim) => ({
    id: randomUUID(),
    articleId: article.id,
    originalText: claim.originalText,
    normalized: claim.normalized,
    category: claim.category,
    type: claim.type,
    entities: claim.entities,
    numbersAndUnits: claim.numbersAndUnits,
    dates: claim.dates,
    importance: claim.importance,
    extractionConfidence: claim.extractionConfidence,
  }));
}
