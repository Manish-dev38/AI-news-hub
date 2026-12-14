import { runVerifyBatch } from "@ainewshub/core";
import { requireCron } from "../../../../src/cronAuth";
import { handle, ok } from "../../../../src/http";

export async function POST(request: Request): Promise<Response> {
  return handle(async () => {
    requireCron(request);
    return ok(await runVerifyBatch(Number(process.env.VERIFICATION_BATCH_SIZE ?? 20)));
  });
}

export const GET = POST;
