import { sourceVerifications } from "@ainewshub/database";
import { getDb, type Database } from "@ainewshub/database/client";
import type { CredibilityStatus } from "@ainewshub/shared";

export interface CredibilityResult {
  sourceId: string;
  status: CredibilityStatus;
  score: number;
  evidence: string[];
  explanation: string;
  manuallyOverridden: boolean;
}

export async function assessSourceCredibility(
  sourceId: string,
  db: Database = getDb(),
  observations: string[] = [],
): Promise<CredibilityResult> {
  const evidence = observations.filter(Boolean);
  const score = Math.min(100, Math.round((evidence.length / 5) * 100));
  const status: CredibilityStatus = evidence.length === 0 ? "unverified" : score >= 80 ? "trusted" : score >= 60 ? "generally_reliable" : "needs_review";

  await db.insert(sourceVerifications).values({
    sourceId,
    kind: "editorial_credibility",
    score,
    status,
    evidence,
    explanation: evidence.length
      ? `Assessed from ${evidence.length} locally verifiable observation(s). No reputation history was assumed.`
      : "No sufficient verifiable evidence available; status remains Unverified.",
    confidence: evidence.length ? Math.min(1, evidence.length / 5) : 0,
    provider: "deterministic",
    model: "none",
    manuallyOverridden: 0,
  });

  return { sourceId, status, score, evidence, explanation: "", manuallyOverridden: false };
}

export async function overrideCredibility(
  sourceId: string,
  status: CredibilityStatus,
  reason: string,
  db: Database = getDb(),
): Promise<CredibilityResult> {
  await db.insert(sourceVerifications).values({
    sourceId,
    kind: "editorial_credibility",
    score: status === "trusted" ? 100 : 0,
    status,
    evidence: [reason],
    explanation: `Manual override by owner: ${reason}`,
    confidence: 1,
    provider: "manual",
    model: "none",
    manuallyOverridden: 1,
  });
  return { sourceId, status, score: status === "trusted" ? 100 : 0, evidence: [reason], explanation: reason, manuallyOverridden: true };
}
