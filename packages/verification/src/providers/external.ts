import type { EvidenceDocument, EvidenceHit } from "@ainewshub/shared";
import { assertSafeUrl } from "@ainewshub/feeds";
import { documentFromHit, type EvidenceSearchProvider } from "./evidence";

export function createExternalEvidenceProvider(): EvidenceSearchProvider | null {
  const baseUrl = process.env.EVIDENCE_SEARCH_BASE_URL;
  const apiKey = process.env.EVIDENCE_SEARCH_API_KEY;
  if (!baseUrl || !apiKey) return null;
  return {
    name: "external",
    async search(query: string): Promise<EvidenceHit[]> {
      const url = new URL("/search", baseUrl);
      url.searchParams.set("q", query);
      const response = await fetch(url, { headers: { authorization: `Bearer ${apiKey}` } });
      if (!response.ok) return [];
      const payload = (await response.json()) as { results?: EvidenceHit[] };
      return payload.results ?? [];
    },
    async fetch(url: string): Promise<EvidenceDocument | null> {
      try {
        await assertSafeUrl(url);
        const response = await fetch(url, { redirect: "follow" });
        if (!response.ok) {
          return documentFromHit({ url, title: url, snippet: "", tier: 3 }, null);
        }
        return documentFromHit({ url, title: url, snippet: "", tier: 3 }, (await response.text()).slice(0, 20000));
      } catch {
        return documentFromHit({ url, title: url, snippet: "", tier: 3 }, null);
      }
    },
  };
}
