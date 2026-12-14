import type { EvidenceDocument, EvidenceHit, EvidenceTier } from "@ainewshub/shared";

export interface EvidenceSearchProvider {
  readonly name: string;
  search(query: string): Promise<EvidenceHit[]>;
  fetch(url: string): Promise<EvidenceDocument | null>;
}

export interface EvidenceQuery {
  claim: string;
  entities: string[];
  officialUrls?: string[];
}

export function hit(url: string, title: string, snippet: string, tier: EvidenceTier, publisher?: string): EvidenceHit {
  return { url, title, snippet, tier, publisher };
}

export function documentFromHit(
  found: EvidenceHit,
  text: string | null,
  retrievedAt = new Date().toISOString(),
): EvidenceDocument {
  return {
    url: found.url,
    canonicalUrl: found.url,
    title: found.title,
    publisher: found.publisher,
    publishedAt: found.publishedAt,
    text: text ?? "",
    retrievedAt,
    accessible: text !== null,
    tier: found.tier,
    ...(text === null ? { error: "Document unavailable or inaccessible" } : {}),
  };
}
