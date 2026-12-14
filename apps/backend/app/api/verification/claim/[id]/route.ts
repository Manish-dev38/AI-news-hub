import { getClaim, getClaimEvidence, notFound } from "@ainewshub/core";
import { handle, ok } from "../../../../../src/http";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }): Promise<Response> {
  return handle(async () => {
    const { id } = await params;
    const claim = await getClaim(id);
    if (!claim) throw notFound("Claim");
    return ok({ claim, evidence: await getClaimEvidence(id) });
  });
}
