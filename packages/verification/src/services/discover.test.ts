import { describe, expect, it, vi } from "vitest";
import { discoverEvidence } from "./discover";
import type { EvidenceSearchProvider } from "../providers/evidence";

function provider(name: string, hits: unknown[], fetchResult: unknown): EvidenceSearchProvider {
  return {
    name,
    search: vi.fn().mockResolvedValue(hits),
    fetch: vi.fn().mockResolvedValue(fetchResult),
  } as never;
}

const doc = (url: string, tier: 1 | 2 | 3) => ({
  url,
  canonicalUrl: url,
  title: "Evidence",
  text: "Full document text",
  retrievedAt: "2026-12-14T00:00:00.000Z",
  accessible: true,
  tier,
});

describe("evidence discovery", () => {
  it("ranks Tier 1 primary evidence ahead of Tier 2 reporting", async () => {
    const primary = provider("database", [{ url: "https://official.test/a", title: "Announcement", snippet: "snippet", tier: 1 }], doc("https://official.test/a", 1));
    const secondary = provider("external", [{ url: "https://news.test/b", title: "Report", snippet: "snippet", tier: 2 }], doc("https://news.test/b", 2));
    const results = await discoverEvidence({ claim: "a model was released", entities: [] }, [secondary, primary]);
    expect(results[0].tier).toBe(1);
  });

  it("never returns a search snippet as an inspected document", async () => {
    const searchOnly = provider("database", [{ url: "https://official.test/a", title: "Announcement", snippet: "a snippet", tier: 1 }], null);
    expect(await discoverEvidence({ claim: "x", entities: [] }, [searchOnly])).toEqual([]);
  });

  it("records an inaccessible document explicitly", async () => {
    const unavailable = provider("database", [{ url: "https://official.test/a", title: "Announcement", snippet: "", tier: 1 }], {
      ...doc("https://official.test/a", 1),
      text: "",
      accessible: false,
      error: "Document unavailable or inaccessible",
    });
    const results = await discoverEvidence({ claim: "x", entities: [] }, [unavailable]);
    expect(results[0].accessible).toBe(false);
    expect(results[0].error).toMatch(/unavailable/i);
  });
});
