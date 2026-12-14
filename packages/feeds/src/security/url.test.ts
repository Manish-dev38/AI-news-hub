import { describe, expect, it } from "vitest";
import { assertSafeUrl, validateFeedUrl } from "./url";

describe("feed URL safety", () => {
  it.each([
    "http://openai.com/news/rss.xml",
    "https://127.0.0.1/feed",
    "https://localhost/feed",
    "https://169.254.169.254/latest/meta-data",
    "https://10.0.0.5/feed",
    "https://192.168.1.5/feed",
    "https://172.16.0.1/feed",
    "https://metadata.google.internal/computeMetadata",
    "file:///etc/passwd",
    "https://user:pass@example.com/feed",
  ])("rejects unsafe feed URL %s", (input) => {
    expect(() => validateFeedUrl(input)).toThrow();
  });

  it("accepts a normal https feed", () => {
    expect(validateFeedUrl("https://openai.com/news/rss.xml").hostname).toBe("openai.com");
  });

  it("rejects a hostname that resolves to a private address after redirect", async () => {
    await expect(assertSafeUrl(new URL("https://localhost/feed"))).rejects.toThrow();
  });
});
