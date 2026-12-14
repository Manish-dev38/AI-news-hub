export interface DuplicateCandidate {
  canonicalUrl?: string | null;
  normalizedUrl?: string | null;
  fingerprint?: string | null;
  title: string;
  sourceId: string;
}

export type DuplicateClassification = "duplicate" | "related" | "new";

const TRACKING_PARAMS = new Set(["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "fbclid", "gclid", "ref"]);

export function normalizeUrl(input: string): string {
  const url = new URL(input);
  url.hash = "";
  url.protocol = "https:";
  url.hostname = url.hostname.toLowerCase().replace(/^www\./, "");
  for (const key of [...url.searchParams.keys()]) {
    if (TRACKING_PARAMS.has(key.toLowerCase())) url.searchParams.delete(key);
  }
  return `${url.hostname}${url.pathname.replace(/\/$/, "")}${url.search}`.replace(/\/$/, "");
}

function tokens(title: string): Set<string> {
  const stop = new Set(["the", "a", "an", "of", "to", "in", "and", "for", "with", "on", "is", "its", "new"]);
  return new Set(
    title
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((word) => word.length > 2 && !stop.has(word)),
  );
}

export function classifyDuplicate(incoming: DuplicateCandidate, existing: DuplicateCandidate): DuplicateClassification {
  if (incoming.canonicalUrl && incoming.canonicalUrl === existing.canonicalUrl) return "duplicate";
  const left = incoming.normalizedUrl ?? (incoming.canonicalUrl ? normalizeUrl(incoming.canonicalUrl) : "");
  const right = existing.normalizedUrl ?? (existing.canonicalUrl ? normalizeUrl(existing.canonicalUrl) : "");
  if (left && left === right) return "duplicate";
  if (incoming.fingerprint && incoming.fingerprint === existing.fingerprint) return "duplicate";

  const a = tokens(incoming.title);
  const b = tokens(existing.title);
  const overlap = [...a].filter((word) => b.has(word)).length;
  const union = new Set([...a, ...b]).size;
  return union > 0 && overlap / union >= 0.5 ? "related" : "new";
}

export interface RelatedGroup {
  topic: string;
  sourceIds: string[];
  articleKeys: string[];
}

export function groupRelated(candidates: DuplicateCandidate[]): RelatedGroup[] {
  const groups: RelatedGroup[] = [];
  for (const candidate of candidates) {
    const key = candidate.canonicalUrl ?? candidate.normalizedUrl ?? candidate.title;
    const match = groups.find((group) =>
      group.articleKeys.some((existingKey) => {
        const existing = candidates.find((c) => (c.canonicalUrl ?? c.normalizedUrl ?? c.title) === existingKey);
        return existing ? classifyDuplicate(candidate, existing) === "related" : false;
      }),
    );
    if (match) {
      match.sourceIds.push(candidate.sourceId);
      match.articleKeys.push(key);
    } else {
      groups.push({ topic: candidate.title, sourceIds: [candidate.sourceId], articleKeys: [key] });
    }
  }
  return groups;
}
