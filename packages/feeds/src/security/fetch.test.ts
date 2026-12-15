import { describe, expect, it, vi } from "vitest";
import { safeFetch } from "./fetch";

describe("redirect-aware safe fetch", () => {
  it("rejects a redirect to a metadata endpoint", async () => {
    const fetchImpl = vi.fn(async (url: string | URL) => {
      if (String(url).includes("good")) {
        return new Response(null, { status: 302, headers: { location: "http://169.254.169.254/latest/meta-data" } });
      }
      return new Response("secret", { status: 200 });
    });
    await expect(safeFetch("https://example.com/good", fetchImpl)).rejects.toThrow(/private|metadata|https/i);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("allows a safe redirect chain and returns the final response", async () => {
    const fetchImpl = vi.fn(async (url: string | URL) => {
      if (String(url).includes("first")) {
        return new Response(null, { status: 301, headers: { location: "https://example.com/final" } });
      }
      return new Response("ok", { status: 200 });
    });
    const response = await safeFetch("https://example.com/first", fetchImpl);
    expect(await response.text()).toBe("ok");
  });

  it("enforces the configured size limit while reading the body", async () => {
    const fetchImpl = vi.fn(async () => new Response("x".repeat(2048), { status: 200 }));
    await expect(safeFetch("https://example.com/big", fetchImpl, { maxBytes: 100 })).rejects.toThrow(/size/i);
  });
});
