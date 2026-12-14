import type { Verdict } from "@ainewshub/shared";

export interface VerdictInput {
  evidenceAvailable?: boolean;
  supportStrength?: number;
  contradictionStrength?: number;
  independentSupport?: boolean;
  partial?: boolean;
}

export function classifyVerdict(input: VerdictInput): Verdict {
  if (!input.evidenceAvailable) return "insufficient_evidence";
  if ((input.contradictionStrength ?? 0) >= 0.6) return "contradicted";
  const support = input.supportStrength ?? 0;
  if (support >= 0.6 && input.independentSupport) return "corroborated";
  if (support >= 0.6) return "supported";
  if (input.partial) return "partially_supported";
  return "unverified";
}
