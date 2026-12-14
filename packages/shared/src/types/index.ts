export type SourceStatus = "active" | "inactive" | "failed" | "needs_review";
export type Verdict =
  | "supported"
  | "corroborated"
  | "partially_supported"
  | "unverified"
  | "contradicted"
  | "insufficient_evidence";
export type CredibilityStatus =
  | "trusted"
  | "generally_reliable"
  | "needs_review"
  | "unverified"
  | "suspended";
export type ClaimType =
  | "fact"
  | "opinion"
  | "prediction"
  | "speculation"
  | "marketing"
  | "interpretation";
export type LlmRole = "cheap" | "claim" | "evidence" | "reasoning" | "digest";
export type EvidenceTier = 1 | 2 | 3;

export interface User {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
}

export interface Source {
  id: string;
  name: string;
  url: string;
  status: SourceStatus;
  format?: "rss" | "atom" | null;
  lastAttemptedAt?: string | null;
  lastSuccessfulAt?: string | null;
  lastError?: string | null;
  createdAt?: string;
}

export interface Article {
  id: string;
  sourceId: string;
  title: string;
  originalUrl: string;
  publishedAt: string;
  canonicalUrl?: string | null;
  normalizedUrl?: string | null;
  fingerprint?: string | null;
  author?: string | null;
  excerpt?: string | null;
  thumbnailUrl?: string | null;
  language?: string | null;
  createdAt?: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
}

export interface Claim {
  id: string;
  articleId: string;
  originalText: string;
  normalized: string;
  category: string;
  type: ClaimType;
  entities: string[];
  numbersAndUnits: string[];
  dates: string[];
  importance: number;
  extractionConfidence: number;
}

export interface EvidenceHit {
  url: string;
  title: string;
  publisher?: string;
  publishedAt?: string;
  snippet: string;
  tier: EvidenceTier;
}

export interface EvidenceDocument {
  url: string;
  canonicalUrl: string;
  title: string;
  publisher?: string;
  publishedAt?: string;
  text: string;
  retrievedAt: string;
  accessible: boolean;
  tier: EvidenceTier;
  error?: string;
}

export interface ClaimVerdict {
  claimId: string;
  verdict: Verdict;
  confidence: number;
  supportingEvidence: string[];
  contradictingEvidence: string[];
  explanation: string;
  independence: {
    independentCount: number;
    primaryCount: number;
    syndicatedUrls: string[];
  };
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

export interface EntityExtraction {
  id: string;
  articleId: string;
  name: string;
  kind: "company" | "model" | "product" | "person" | "paper" | "other";
  confidence: number;
}

export interface DailyDigest {
  id: string;
  date: string;
  headline: string;
  sections: { title: string; articleIds: string[]; summary: string }[];
  generatedAt: string;
}

export interface TrendingTopic {
  id: string;
  label: string;
  count: number;
  articleIds: string[];
  computedAt: string;
}

export interface Paginated<T> {
  items: T[];
  nextCursor: string | null;
}

export type ApiResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string } };
