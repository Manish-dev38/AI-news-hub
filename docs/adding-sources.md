# Adding news sources

1. Add an entry to `SEED_SOURCES` in `packages/feeds/src/sources/seed.ts` with the exact publisher name, feed URL and homepage.
2. Validate the URL with `validateFeedUrl()` — https only, no credentials, no private/loopback/link-local/metadata hosts. `assertSafeUrl()` also resolves DNS and re-checks after redirects.
3. Run the verification step before enabling the source:

```ts
import { verifySource } from "@ainewshub/feeds";
const result = await verifySource(source, (url) => fetch(url, { redirect: "follow" }));
// result.status: active | inactive | failed | needs_review
```

4. Insert the source row with its verification result. If the result is `failed` or `needs_review`, keep status `inactive` and store the error.
5. Add an admin route or MCP tool call to edit the feed URL, enable/disable the source and view health; the existing `list_sources`, `get_source_status` and `refresh_source` tools cover the basics.
6. Respect the publisher's terms and copyright. Store only metadata and permitted excerpts — never full article bodies.

## Editing an existing source

Update the URL in `seed.ts` or via an admin route, re-run `verifySource`, and write the status and error to the `sources` row. `lastAttemptedAt` and `lastSuccessfulAt` are UTC timestamps. A source must not become `active` solely because it exists in the seed list.

## Health fields

- `status`: active / inactive / failed / needs_review
- `lastAttemptedAt`, `lastSuccessfulAt`, `lastError`
- collection logs in `collection_logs` with counts and errors
