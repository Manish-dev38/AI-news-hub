import { lookup } from "node:dns/promises";

const BLOCKED_NAMES = new Set([
  "localhost",
  "metadata",
  "metadata.google.internal",
  "instance-data",
]);

export function isBlockedIp(address: string): boolean {
  const ip = address.toLowerCase().replace(/^\[|\]$/g, "").replace(/^::ffff:/, "");
  if (ip === "::1" || ip === "0:0:0:0:0:0:0:1" || ip === "0.0.0.0") return true;
  const parts = ip.split(".").map(Number);
  if (parts.length === 4 && parts.every((p) => Number.isInteger(p) && p >= 0 && p <= 255)) {
    const [a, b] = parts;
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  }
  if (ip.startsWith("fc") || ip.startsWith("fd") || ip.startsWith("fe80")) return true;
  return false;
}

export function validateFeedUrl(input: string | URL): URL {
  const url = input instanceof URL ? new URL(input.toString()) : new URL(input);
  if (url.protocol !== "https:") throw new Error("Only https feed URLs are allowed");
  if (url.username || url.password) throw new Error("Feed URLs must not contain credentials");
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (BLOCKED_NAMES.has(host) || host.endsWith(".localhost") || host.endsWith(".internal")) {
    throw new Error("Internal hostnames are not allowed");
  }
  if (isBlockedIp(host)) throw new Error("Private or metadata IP addresses are not allowed");
  return url;
}

export async function assertSafeUrl(input: string | URL): Promise<URL> {
  const url = validateFeedUrl(input);
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "");
  if (!isBlockedIp(host)) {
    const addresses = await lookup(host, { all: true });
    if (addresses.some((a) => isBlockedIp(a.address))) {
      throw new Error("Feed host resolves to a private address");
    }
  }
  return url;
}
