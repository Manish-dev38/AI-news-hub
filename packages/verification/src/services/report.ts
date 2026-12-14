import type { ClaimVerdict, VerificationReport, Verdict } from "@ainewshub/shared";
import { VERIFICATION_PIPELINE_VERSION } from "@ainewshub/shared";

export interface ReportInput {
  articleId: string;
  status: Verdict;
  confidence: VerificationReport["confidence"];
  claimVerdicts: ClaimVerdict[];
  evidence: VerificationReport["evidence"];
  explanation: string;
  limitations: string[];
  provider: string;
  model: string;
}

export function buildReport(input: ReportInput): VerificationReport {
  return {
    articleId: input.articleId,
    status: input.status,
    confidence: input.confidence,
    claims: input.claimVerdicts,
    evidence: input.evidence,
    explanation: input.explanation,
    limitations: input.limitations,
    verifiedAt: new Date().toISOString(),
    provider: input.provider,
    model: input.model,
    pipelineVersion: VERIFICATION_PIPELINE_VERSION,
  };
}
