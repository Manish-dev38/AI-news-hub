import { describe, expect, it } from "vitest";
import type { EvidenceDocument } from "@ainewshub/shared";
import { assessIndependence } from "./independence";

const doc = (url: string, excerpt: string, tier: 1 | 2 | 3 = 2): EvidenceDocument => ({
  url,
  canonicalUrl: url,
  title: url,
  text: excerpt,
  retrievedAt: "2026-12-14T00:00:00.000Z",
  accessible: true,
  tier,
});

describe("evidence independence", () => {
  it("does not count syndicated copies as independent", () => {
    const result = assessIndependence([
      doc("https://company.test/announcement", "Acme released model X.", 1),
      doc("https://news-a.test/story", "Acme released model X, according to a company press release."),
      doc("https://news-b.test/story", "Acme released model X, according to the same press release."),
    ]);
    expect(result.independentCount).toBe(1);
    expect(result.primaryCount).toBe(1);
    expect(result.syndicatedUrls).toHaveLength(2);
  });

  it("counts genuinely independent reporting separately", () => {
    const result = assessIndependence([
      doc("https://a.test/story", "Independent tests show model X scores 90."),
      doc("https://b.test/story", "Separate benchmark put model X at 88."),
    ]);
    expect(result.independentCount).toBe(2);
  });

  it("deduplicates identical canonical URLs", () => {
    const result = assessIndependence([
      doc("https://a.test/story", "One report."),
      doc("https://a.test/story?utm_source=x", "One report."),
    ]);
    expect(result.independentCount).toBe(1);
  });
});
