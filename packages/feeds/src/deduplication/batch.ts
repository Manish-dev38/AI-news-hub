import { classifyDuplicate, normalizeUrl, type DuplicateCandidate } from "./index";
import type { NormalizedItem } from "../normalization/index";

export interface InsertGroup {
  topic: string;
  urls: string[];
}

function key(item: NormalizedItem): string {
  return item.normalizedUrl ?? normalizeUrl(item.originalUrl);
}

export function dedupeForInsert(items: NormalizedItem[]): NormalizedItem[] {
  const seenCanonical = new Set<string>();
  const seenNormalized = new Set<string>();
  const seenFingerprint = new Set<string>();
  const kept: NormalizedItem[] = [];

  for (const item of items) {
    const canonical = item.canonicalUrl ?? item.originalUrl;
    const normalized = key(item);
    const fingerprint = item.fingerprint ?? "";
    if (canonical && seenCanonical.has(canonical)) continue;
    if (normalized && seenNormalized.has(normalized)) continue;
    if (fingerprint && seenFingerprint.has(fingerprint)) continue;
    if (canonical) seenCanonical.add(canonical);
    if (normalized) seenNormalized.add(normalized);
    if (fingerprint) seenFingerprint.add(fingerprint);
    kept.push(item);
  }
  return kept;
}

export function groupForInsert(items: NormalizedItem[]): InsertGroup[] {
  const groups: InsertGroup[] = [];
  for (const item of items) {
    const candidate: DuplicateCandidate = {
      canonicalUrl: item.canonicalUrl,
      normalizedUrl: key(item),
      fingerprint: item.fingerprint,
      title: item.title,
      sourceId: item.originalUrl,
    };
    const match = groups.find((group) =>
      group.urls.some((url) => {
        const other = items.find((candidateItem) => candidateItem.originalUrl === url);
        return other
          ? classifyDuplicate(candidate, {
              canonicalUrl: other.canonicalUrl,
              normalizedUrl: key(other),
              fingerprint: other.fingerprint,
              title: other.title,
              sourceId: other.originalUrl,
            }) === "related"
          : false;
      }),
    );
    if (match) {
      match.urls.push(item.originalUrl);
    } else {
      groups.push({ topic: item.title, urls: [item.originalUrl] });
    }
  }
  return groups;
}
