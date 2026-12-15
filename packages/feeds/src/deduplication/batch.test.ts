import { describe, expect, it } from "vitest";
import type { NormalizedItem } from "../normalization/index";
import { dedupeForInsert, groupForInsert } from "./batch";

const item = (url: string, fingerprint: string, title: string): NormalizedItem => ({
  title,
  originalUrl: url,
  canonicalUrl: url,
  publishedAt: new Date("2026-12-15T00:00:00Z"),
  excerpt: null,
  author: null,
  fingerprint,
});

describe("ingestion deduplication", () => {
  it("drops duplicate canonical URLs within one feed batch", () => {
    const items = [item("https://a.test/x", "f1", "Story"), item("https://a.test/x", "f1", "Story")];
    expect(dedupeForInsert(items)).toHaveLength(1);
  });

  it("drops duplicate fingerprints even when URLs differ", () => {
    const items = [item("https://a.test/x", "same", "Story"), item("https://b.test/y", "same", "Story")];
    expect(dedupeForInsert(items)).toHaveLength(1);
  });

  it("groups related coverage without merging publisher records", () => {
    const items = [
      item("https://a.test/x", "f1", "OpenAI releases a new model"),
      item("https://b.test/y", "f2", "OpenAI launches new model"),
      item("https://c.test/z", "f3", "Robot vacuum launched"),
    ];
    const groups = groupForInsert(dedupeForInsert(items));
    expect(groups).toHaveLength(2);
    expect(groups[0].urls).toHaveLength(2);
  });
});
