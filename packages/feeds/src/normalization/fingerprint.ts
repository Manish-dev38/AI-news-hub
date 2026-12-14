import { createHash } from "node:crypto";

export interface FingerprintInput {
  title: string;
  originalUrl: string;
  publishedAt: Date;
}

export function contentFingerprint(item: FingerprintInput): string {
  const canonical = JSON.stringify({
    title: item.title.trim().toLowerCase().replace(/\s+/g, " "),
    url: item.originalUrl.trim().toLowerCase(),
    date: item.publishedAt.toISOString().slice(0, 10),
  });
  return createHash("sha256").update(canonical).digest("hex");
}
