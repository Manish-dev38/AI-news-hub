import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { canonicalUrl, contentFingerprint, normalizeTimestamp } from "../normalization/index";
import { parseFeed } from "./feed";

const fixture = (name: string) => readFileSync(new URL(`../fixtures/${name}`, import.meta.url), "utf8");

describe("feed parsing", () => {
  it("parses RSS entries with UTC timestamps", async () => {
    const feed = await parseFeed(fixture("rss.xml"));
    expect(feed.format).toBe("rss");
    expect(feed.title).toBe("OpenAI News");
    expect(feed.items).toHaveLength(2);
    expect(feed.items[0].publishedAt.toISOString()).toBe("2026-12-14T04:30:00.000Z");
  });

  it("parses arXiv entries that use dc:date instead of pubDate", async () => {
    const feed = await parseFeed(fixture("arxiv.xml"));
    expect(feed.items).toHaveLength(1);
    expect(feed.items[0].publishedAt.toISOString()).toBe("2026-12-15T05:00:00.000Z");
  });

  it("parses Atom entries", async () => {
    const feed = await parseFeed(fixture("atom.xml"));
    expect(feed.format).toBe("atom");
    expect(feed.items).toHaveLength(1);
    expect(feed.items[0].title).toBe("Atom post");
  });

  it("rejects entity expansion without exposing file contents", async () => {
    await expect(parseFeed(fixture("hostile.xml"))).rejects.toThrow(/unsafe/i);
  });
});

describe("normalization", () => {
  it("normalizes an offset timestamp to UTC", () => {
    expect(normalizeTimestamp("2026-12-14T10:00:00+05:30").toISOString()).toBe("2026-12-14T04:30:00.000Z");
  });

  it("prefers a permalink guid over the feed URL", () => {
    expect(canonicalUrl({ guid: "https://example.com/a", isPermaLink: true, link: "https://example.com/a" }, "https://example.com/feed")).toBe("https://example.com/a");
  });

  it("produces a stable fingerprint regardless of field order", () => {
    const a = { title: "t", originalUrl: "https://example.com/a", publishedAt: new Date("2026-12-14T00:00:00Z") };
    const b = { publishedAt: new Date("2026-12-14T00:00:00Z"), originalUrl: "https://example.com/a", title: "t" };
    expect(contentFingerprint(a)).toBe(contentFingerprint(b));
  });
});
