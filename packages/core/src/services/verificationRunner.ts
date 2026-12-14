import { createDatabaseEvidenceProvider, createExternalEvidenceProvider, verifyArticle } from "@ainewshub/verification";
import { getLLMProvider } from "./llm";
import { getArticle } from "./news";
import { verificationRepo } from "../repositories/verification";
import { notFound } from "./errors";

export async function getVerificationReport(articleId: string) {
  return verificationRepo.get(articleId);
}

export async function runVerificationForArticle(articleId: string) {
  const article = await getArticle(articleId);
  if (!article) throw notFound("Article");

  const providers = [createDatabaseEvidenceProvider()];
  const external = createExternalEvidenceProvider();
  if (external) providers.push(external);

  const report = await verifyArticle(articleId, {
    article,
    claimLlm: getLLMProvider("claim"),
    evidenceLlm: getLLMProvider("evidence"),
    providers,
    officialUrls: [article.originalUrl],
  });
  await verificationRepo.save(report);
  return report;
}
