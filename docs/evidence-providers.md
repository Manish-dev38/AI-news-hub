# Evidence search providers

`EvidenceSearchProvider` has two methods:

```ts
interface EvidenceSearchProvider {
  name: string;
  search(query: string): Promise<EvidenceHit[]>;
  fetch(url: string): Promise<EvidenceDocument | null>;
}
```

## Built-in providers

- **database** (default, `EVIDENCE_SEARCH_PROVIDER=database`) — searches stored articles and retrieves official URLs. Requires no external key. Works out of the box.
- **external** — enable with `EVIDENCE_SEARCH_BASE_URL` and `EVIDENCE_SEARCH_API_KEY`. Calls `<base>/search?q=...` with a bearer token, then fetches each URL directly. No vendor is hardcoded.

## Adding a provider

1. Create a file in `packages/verification/src/providers/` implementing the interface. Apply `assertSafeUrl()` before every fetch.
2. Return `EvidenceDocument` objects with `accessible: false` and an error for documents that cannot be retrieved. Never invent a URL or a quote.
3. Register it in `packages/core/src/services/verificationRunner.ts` when building the provider list.
4. Add a unit test with a deterministic fixture. Mock only at the fetch boundary.

## Evidence tiers

1. **Primary** — official announcements, papers, docs, model cards, release notes, benchmark methodology.
2. **Independent reporting** — established publications and attributable journalism.
3. **Additional** — expert analysis, technical discussion, independent benchmarks.

Discovery sorts by tier, de-duplicates canonical URLs, and fetches a bounded number of documents. Search snippets are metadata only and are never treated as inspected evidence.

## Independence rules

Multiple outlets repeating the same press release are not independent. `assessIndependence()` groups by canonical URL and detects syndication markers, records `syndicatedUrls`, `sharedSources`, `primaryCount` and `independentCount`, and the confidence calculation uses the independent count rather than raw document count.
