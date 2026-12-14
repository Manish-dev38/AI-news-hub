import type { SeedSource } from "../sources/seed";
import type { FetchFeed, SourceVerification } from "./ingest";
import { verifySource } from "./ingest";

export async function checkAllSources(
  sources: SeedSource[],
  fetchFeed: FetchFeed,
): Promise<{ source: string; result: SourceVerification }[]> {
  const results = [];
  for (const source of sources) {
    results.push({ source: source.name, result: await verifySource(source, fetchFeed) });
  }
  return results;
}
