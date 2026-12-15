import { assertSafeUrl, validateFeedUrl } from "./url";

export type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

export interface SafeFetchOptions {
  timeoutMs?: number;
  maxBytes?: number;
  maxRedirects?: number;
}

const REDIRECTS = new Set([301, 302, 303, 307, 308]);

export async function safeFetch(
  input: string | URL,
  fetchImpl: FetchLike = fetch,
  options: SafeFetchOptions = {},
): Promise<Response> {
  const timeoutMs = options.timeoutMs ?? Number(process.env.FEED_TIMEOUT_MS ?? 15_000);
  const maxBytes = options.maxBytes ?? Number(process.env.FEED_MAX_BYTES ?? 5 * 1024 * 1024);
  const maxRedirects = options.maxRedirects ?? 5;

  let url = validateFeedUrl(input);
  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    await assertSafeUrl(url);
    const response = await fetchImpl(url.toString(), {
      redirect: "manual",
      signal: AbortSignal.timeout(timeoutMs),
      headers: { "user-agent": "AI-News-Hub/1.0" },
    });

    if (REDIRECTS.has(response.status)) {
      const location = response.headers.get("location");
      if (!location) throw new Error("Redirect without a location header");
      url = validateFeedUrl(new URL(location, url).toString());
      continue;
    }
    if (!response.ok) return response;

    const reader = response.body?.getReader();
    if (!reader) {
      const text = await response.text();
      if (Buffer.byteLength(text, "utf8") > maxBytes) throw new Error("Response exceeds the maximum allowed size");
      return new Response(text, { status: response.status, headers: response.headers });
    }

    const chunks: Uint8Array[] = [];
    let total = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new Error("Response exceeds the maximum allowed size");
      }
      chunks.push(value);
    }
    return new Response(Buffer.concat(chunks.map((chunk) => Buffer.from(chunk))), {
      status: response.status,
      headers: response.headers,
    });
  }
  throw new Error("Too many redirects");
}
