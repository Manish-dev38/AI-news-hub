import { z } from "zod";
import { getLLMProvider } from "@ainewshub/core";
import { buildDailyDigest } from "@ainewshub/intelligence";
import { listNews } from "@ainewshub/core";
import { handle, ok } from "../../../src/http";

const DigestQuery = z.object({ limit: z.coerce.number().int().min(1).max(100).default(50) });

export async function GET(request: Request): Promise<Response> {
  return handle(async () => {
    const { limit } = DigestQuery.parse(Object.fromEntries(new URL(request.url).searchParams));
    const { items } = await listNews({ limit });
    return ok(buildDailyDigest(items, getLLMProvider("digest")));
  });
}
