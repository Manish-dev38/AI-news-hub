import { getVerificationStatistics } from "@ainewshub/core";
import { handle, ok } from "../../../../src/http";

export async function GET(): Promise<Response> {
  return handle(async () => ok(await getVerificationStatistics()));
}
