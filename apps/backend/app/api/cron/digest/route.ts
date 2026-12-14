import { runDigestJob } from "@ainewshub/core";
import { requireCron } from "../../../../src/cronAuth";
import { handle, ok } from "../../../../src/http";

export async function POST(request: Request): Promise<Response> {
  return handle(async () => {
    requireCron(request);
    return ok(await runDigestJob());
  });
}

export const GET = POST;
