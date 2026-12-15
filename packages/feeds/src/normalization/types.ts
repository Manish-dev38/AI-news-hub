export interface NormalizedItem {
  title: string;
  originalUrl: string;
  canonicalUrl: string | null;
  normalizedUrl?: string;
  publishedAt: Date;
  excerpt: string | null;
  author: string | null;
  guid?: string | null;
  isPermaLink?: boolean | null;
  link?: string | null;
  fingerprint?: string;
}

export interface NormalizedFeed {
  format: "rss" | "atom";
  title: string;
  link: string;
  items: NormalizedItem[];
}
