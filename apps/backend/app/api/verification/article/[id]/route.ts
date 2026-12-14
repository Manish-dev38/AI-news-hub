import { getVerificationReport, notFound, runVerificationForArticle } from "@ainewshub/core";
import { handle, ok } from "../../../../../src/http";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context): Promise<Response> {
  return handle(async () => {
    const { id } = await params;
    const report = await getVerificationReport(id);
    if (!report) throw notFound("Verification report");
    return ok(report);
  });
}

export async function POST(_request: Request, { params }: Context): Promise<Response> {
  return handle(async () => {
    const { id } = await params;
    const report = await runVerificationForArticle(id);
    return ok(report, 202);
  });
}
