import type { LLMProvider } from "@ainewshub/core";
import type { Article, Claim, ClaimVerdict, EvidenceDocument, VerificationReport, Verdict } from "@ainewshub/shared";
import type { EvidenceSearchProvider } from "../providers/evidence";
import { extractClaims } from "./extractClaims";
import { discoverEvidence } from "./discover";
import { assessIndependence } from "./independence";
import { compareClaimEvidence } from "./compare";
import { calculateConfidence } from "../scoring/confidence";
import { classifyVerdict } from "../scoring/verdict";
import { buildReport } from "./report";

export interface VerifyArticleDeps {
  article: Article;
  claimLlm: LLMProvider;
  evidenceLlm: LLMProvider;
  providers: EvidenceSearchProvider[];
  officialUrls?: string[];
}

function overall(verdicts: Verdict[]): Verdict {
  if (!verdicts.length) return "insufficient_evidence";
  if (verdicts.includes("contradicted")) return "contradicted";
  if (verdicts.every((v) => v === "corroborated")) return "corroborated";
  if (verdicts.includes("supported")) return "supported";
  if (verdicts.includes("partially_supported")) return "partially_supported";
  if (verdicts.every((v) => v === "insufficient_evidence")) return "insufficient_evidence";
  return "unverified";
}

export async function verifyArticle(articleId: string, deps: VerifyArticleDeps): Promise<VerificationReport> {
  const { article, claimLlm, evidenceLlm, providers } = deps;
  const claims: Claim[] = await extractClaims(article, claimLlm);
  const limitations = [
    "Verification is based on the RSS excerpt, not the complete article.",
    ...(claimLlm.available ? [] : ["No LLM provider is configured; no claims were extracted."]),
  ];

  if (!claims.length) {
    return buildReport({
      articleId,
      status: "insufficient_evidence",
      confidence: calculateConfidence({
        relevance: 0,
        quality: 0,
        primaryAvailable: false,
        independentCount: 0,
        contradictions: 0,
        sourceReliability: 0,
        freshness: 0,
        contentComplete: false,
      }),
      claimVerdicts: [],
      evidence: { examined: [], metadataOnly: [], unavailable: [], publisherStatements: [], independentFindings: [] },
      explanation: "No factual claims could be extracted from the available excerpt.",
      limitations,
      provider: claimLlm.name,
      model: claimLlm.model,
    });
  }

  const claimVerdicts: ClaimVerdict[] = [];
  const examined = new Set<string>();
  const unavailable = new Set<string>();
  const allHits = new Set<string>();
  const publisherStatements = new Set<string>();
  const independentFindings = new Set<string>();

  for (const claim of claims) {
    const documents: EvidenceDocument[] = await discoverEvidence(
      { claim: claim.originalText, entities: claim.entities, officialUrls: deps.officialUrls },
      providers,
      5,
      (hits) => hits.forEach((hit) => allHits.add(hit.url)),
    );
    const independence = assessIndependence(documents);
    for (const document of documents) {
      if (document.accessible) {
        examined.add(document.url);
        if (document.tier === 1) publisherStatements.add(document.url);
        else if (!independence.syndicatedUrls.includes(document.url)) independentFindings.add(document.url);
      } else unavailable.add(document.url);
    }
    const assessment = await compareClaimEvidence(claim, documents, evidenceLlm);
    const verdict = classifyVerdict({
      evidenceAvailable: documents.some((doc) => doc.accessible),
      supportStrength: assessment.supportStrength,
      contradictionStrength: assessment.contradictionStrength,
      independentSupport: independence.independentCount > 1,
      partial: assessment.supportStrength > 0 && assessment.supportStrength < 0.6,
    });
    const confidence = calculateConfidence({
      relevance: documents.length ? Math.min(1, documents.filter((d) => d.accessible).length / 2) : 0,
      quality: documents.length ? Math.min(1, documents.filter((d) => d.tier === 1).length) : 0,
      primaryAvailable: independence.primaryCount > 0,
      independentCount: independence.independentCount,
      contradictions: assessment.contradicting.length,
      sourceReliability: independence.primaryCount > 0 ? 0.8 : 0.4,
      freshness: 1,
      contentComplete: false,
    });
    claimVerdicts.push({
      claimId: claim.id,
      verdict,
      confidence: confidence.score,
      supportingEvidence: assessment.supporting,
      contradictingEvidence: assessment.contradicting,
      explanation: assessment.explanation,
      independence: {
        independentCount: independence.independentCount,
        primaryCount: independence.primaryCount,
        syndicatedUrls: independence.syndicatedUrls,
      },
    });
  }

  const aggregateConfidence = calculateConfidence({
    relevance: claimVerdicts.length ? Math.min(1, examined.size / 2) : 0,
    quality: claimVerdicts.some((v) => v.independence.primaryCount > 0) ? 1 : 0,
    primaryAvailable: claimVerdicts.some((v) => v.independence.primaryCount > 0),
    independentCount: Math.max(0, ...claimVerdicts.map((v) => v.independence.independentCount)),
    contradictions: claimVerdicts.filter((v) => v.verdict === "contradicted").length,
    sourceReliability: 0.6,
    freshness: 1,
    contentComplete: false,
  });

  return buildReport({
    articleId,
    status: overall(claimVerdicts.map((v) => v.verdict)),
    confidence: aggregateConfidence,
    claimVerdicts,
    evidence: {
      examined: [...examined],
      metadataOnly: [...allHits].filter((url) => !examined.has(url)),
      unavailable: [...unavailable],
      publisherStatements: [...publisherStatements],
      independentFindings: [...independentFindings],
    },
    explanation: `Examined ${examined.size} evidence document(s) across ${claimVerdicts.length} claim(s).`,
    limitations,
    provider: evidenceLlm.name,
    model: evidenceLlm.model,
  });
}
