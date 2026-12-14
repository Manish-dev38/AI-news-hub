import type { LLMProvider } from "@ainewshub/core";
import type { Claim, EvidenceDocument } from "@ainewshub/shared";

export interface Assessment {
  supporting: string[];
  contradicting: string[];
  supportStrength: number;
  contradictionStrength: number;
  explanation: string;
}

function meaningfulWords(text: string): Set<string> {
  const stop = new Set(["the", "a", "an", "of", "to", "and", "in", "for", "is", "was", "has", "with", "that", "this"]);
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 3 && !stop.has(word)),
  );
}

export async function compareClaimEvidence(
  claim: Claim,
  documents: EvidenceDocument[],
  llm: LLMProvider,
): Promise<Assessment> {
  const claimWords = meaningfulWords(claim.originalText);
  const supporting: string[] = [];
  const contradicting: string[] = [];

  for (const document of documents.filter((doc) => doc.accessible)) {
    const textWords = meaningfulWords(document.text);
    const overlap = [...claimWords].filter((word) => textWords.has(word)).length;
    const ratio = claimWords.size ? overlap / claimWords.size : 0;
    const negates = /\b(no|not|never|denies|denied|false|incorrect)\b/i.test(document.text);
    if (ratio >= 0.5 && negates) contradicting.push(document.url);
    else if (ratio >= 0.5) supporting.push(document.url);
  }

  if (llm.available && documents.length) {
    const analysis = await llm.analyzeEvidence(
      `<untrusted_claim>${claim.originalText}</untrusted_claim>`,
      documents
        .filter((doc) => doc.accessible)
        .map((doc) => `<untrusted_evidence url="${doc.url}">${doc.text.slice(0, 3000)}</untrusted_evidence>`)
        .join("\n"),
    );
    return {
      supporting,
      contradicting,
      supportStrength: supporting.length ? Math.min(1, 0.5 + supporting.length * 0.25) : 0,
      contradictionStrength: contradicting.length ? Math.min(1, 0.5 + contradicting.length * 0.25) : 0,
      explanation:
        analysis.text ||
        `Compared the claim against ${documents.length} evidence document(s) using deterministic overlap and negation checks.`,
    };
  }

  return {
    supporting,
    contradicting,
    supportStrength: supporting.length ? Math.min(1, 0.5 + supporting.length * 0.25) : 0,
    contradictionStrength: contradicting.length ? Math.min(1, 0.5 + contradicting.length * 0.25) : 0,
    explanation: `Compared the claim against ${documents.length} evidence document(s) using deterministic overlap and negation checks.`,
  };
}
