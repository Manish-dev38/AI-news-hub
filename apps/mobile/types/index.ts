export interface Article {
  id: string;
  sourceId: string;
  title: string;
  originalUrl: string;
  publishedAt: string;
  canonicalUrl?: string | null;
  excerpt?: string | null;
  thumbnailUrl?: string | null;
  author?: string | null;
}

export interface Paginated<T> {
  items: T[];
  nextCursor: string | null;
}

export interface TrendingTopic {
  id: string;
  label: string;
  count: number;
  articleIds: string[];
}

export type Verdict =
  | "supported"
  | "corroborated"
  | "partially_supported"
  | "unverified"
  | "contradicted"
  | "insufficient_evidence";

export interface ClaimVerdict {
  claimId: string;
  verdict: Verdict;
  confidence: number;
  supportingEvidence: string[];
  contradictingEvidence: string[];
  explanation: string;
}

export interface VerificationReport {
  articleId: string;
  status: Verdict;
  confidence: { score: number; breakdown: Record<string, number> };
  claims: ClaimVerdict[];
  evidence: {
    examined: string[];
    metadataOnly: string[];
    unavailable: string[];
    publisherStatements: string[];
    independentFindings: string[];
  };
  explanation: string;
  limitations: string[];
  verifiedAt: string;
  provider: string;
  model: string;
  pipelineVersion: string;
}
