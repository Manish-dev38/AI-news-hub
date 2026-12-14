import { getSourceVerifications } from "@ainewshub/core";
import { handle, ok } from "../../../../src/http";

export async function GET(request: Request): Promise<Response> {
  return handle(async () => {
    const sourceId = new URL(request.url).searchParams.get("sourceId");
    return ok(sourceId ? await getSourceVerifications(sourceId) : []);
  });
}
