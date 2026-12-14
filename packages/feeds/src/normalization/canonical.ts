export interface CanonicalInput {
  guid?: string | null;
  isPermaLink?: boolean | null;
  link?: string | null;
}

export function canonicalUrl(entry: CanonicalInput, feedUrl: string): string {
  const guid = entry.guid?.trim();
  if (guid && entry.isPermaLink !== false && /^https?:\/\//i.test(guid)) return guid;
  const link = entry.link?.trim();
  if (link && /^https?:\/\//i.test(link)) return link;
  return feedUrl;
}
