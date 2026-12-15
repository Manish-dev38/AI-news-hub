import type { EvidenceDocument, EvidenceHit } from "@ainewshub/shared";
import type { EvidenceQuery, EvidenceSearchProvider } from "../providers/evidence";

export function getEvidenceProviders(providers: EvidenceSearchProvider[]): EvidenceSearchProvider[] {
  return providers;
}

export async function discoverEvidence(
  query: EvidenceQuery,
  providers: EvidenceSearchProvider[],
  fetchLimit = 5,
  onHits?: (hits: EvidenceHit[]) => void,
): Promise<EvidenceDocument[]> {
  const found: { hit: EvidenceHit; provider: EvidenceSearchProvider }[] = [];
  for (const provider of providers) {
    for (const hit of await provider.search(query.claim)) found.push({ hit, provider });
  }
  for (const url of query.officialUrls ?? []) {
    if (!providers[0]) continue;
    found.push({ hit: { url, title: url, snippet: "", tier: 1, publisher: "official" }, provider: providers[0] });
  }

  onHits?.(found.map((entry) => entry.hit));
  const seen = new Set<string>();
  const unique = found
    .filter(({ hit }) => {
      if (seen.has(hit.url)) return false;
      seen.add(hit.url);
      return true;
    })
    .sort((a, b) => a.hit.tier - b.hit.tier)
    .slice(0, fetchLimit);

  const documents = await Promise.all(
    unique.map(async ({ hit, provider }) => {
      const document = await provider.fetch(hit.url);
      if (!document) return null;
      return { ...document, tier: hit.tier, publisher: document.publisher ?? hit.publisher } as EvidenceDocument;
    }),
  );
  return documents.filter((doc): doc is EvidenceDocument => doc !== null);
}
