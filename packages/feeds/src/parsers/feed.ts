import Parser from "rss-parser";
import { canonicalUrl, contentFingerprint, normalizeTimestamp } from "../normalization/index";
import type { NormalizedFeed } from "../normalization/index";

const MAX_FEED_BYTES = 5 * 1024 * 1024;

export async function parseFeed(xml: string): Promise<NormalizedFeed> {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) {
    throw new Error("Unsafe XML: DTD and entity declarations are not allowed");
  }
  if (Buffer.byteLength(xml, "utf8") > MAX_FEED_BYTES) {
    throw new Error("Feed exceeds the maximum allowed size");
  }

  const parsed = await new Parser().parseString(xml);
  const format: NormalizedFeed["format"] = /<feed[\s>]/i.test(xml) ? "atom" : "rss";
  const feedUrl = parsed.link ?? "";

  const items = parsed.items.map((item) => {
    const publishedAt = normalizeTimestamp(item.isoDate ?? item.pubDate ?? (item as { published?: string }).published);
    const originalUrl = canonicalUrl(
      { guid: item.guid, isPermaLink: item.isPermaLink, link: item.link },
      feedUrl,
    );
    const title = item.title?.trim() || "Untitled";
    return {
      title,
      originalUrl,
      canonicalUrl: originalUrl,
      publishedAt,
      excerpt: item.contentSnippet?.trim() ?? item.content?.trim() ?? null,
      author: item.creator ?? item.author ?? null,
      guid: item.guid ?? null,
      isPermaLink: item.isPermaLink ?? null,
      link: item.link ?? null,
      fingerprint: contentFingerprint({ title, originalUrl, publishedAt }),
    };
  });

  return { format, title: parsed.title ?? "", link: feedUrl, items };
}
