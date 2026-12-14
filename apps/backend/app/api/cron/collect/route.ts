import { runCollectJob } from "@ainewshub/core";
import { SEED_SOURCES, ingestAll } from "@ainewshub/feeds";
import { requireCron } from "../../../../src/cronAuth";
import { handle, ok } from "../../../../src/http";

export async function POST(request: Request): Promise<Response> {
  return handle(async () => {
    requireCron(request);
    const result = await runCollectJob({
      ingest: () => ingestAll(SEED_SOURCES, { fetchFeed: (url) => fetch(url, { redirect: "follow" }) }),
    });
    return ok(result);
  });
}

export const GET = POST;
