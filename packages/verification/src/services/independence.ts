import type { EvidenceDocument } from "@ainewshub/shared";

export interface IndependenceReport {
  independentCount: number;
  primaryCount: number;
  syndicatedUrls: string[];
  sharedSources: string[];
  reasons: string[];
}

const SYNDICATION_MARKERS = /press release|syndicated|according to the same|republished|wire report/i;

function canonical(url: string): string {
  try {
    const parsed = new URL(url);
    for (const key of [...parsed.searchParams.keys()]) {
      if (key.toLowerCase().startsWith("utm_")) parsed.searchParams.delete(key);
    }
    return `${parsed.hostname}${parsed.pathname}`.replace(/\/$/, "");
  } catch {
    return url;
  }
}

export function assessIndependence(documents: EvidenceDocument[]): IndependenceReport {
  const seen = new Set<string>();
  const unique = documents.filter((doc) => {
    const key = canonical(doc.canonicalUrl || doc.url);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const syndicated = unique.filter((doc) => SYNDICATION_MARKERS.test(doc.text));
  const primary = unique.filter((doc) => doc.tier === 1);
  const reasons: string[] = [];
  if (syndicated.length) reasons.push("Some coverage repeats a shared press release and is not independent");
  if (primary.length) reasons.push(`${primary.length} primary-source document(s) examined`);

  return {
    independentCount: unique.length - syndicated.length,
    primaryCount: primary.length,
    syndicatedUrls: syndicated.map((doc) => doc.url),
    sharedSources: [...new Set(syndicated.map((doc) => doc.publisher ?? "unknown"))],
    reasons,
  };
}
