import { z } from "zod";

export const ClaimTypeSchema = z.enum(["fact", "opinion", "prediction", "speculation", "marketing", "interpretation"]);

export const ExtractedClaimSchema = z.object({
  originalText: z.string().min(1),
  normalized: z.string().min(1),
  category: z.string().min(1),
  type: ClaimTypeSchema,
  entities: z.array(z.string()),
  numbersAndUnits: z.array(z.string()),
  dates: z.array(z.string()),
  importance: z.number().min(0).max(1),
  extractionConfidence: z.number().min(0).max(1),
});

export const ClaimBatchSchema = z.object({ claims: z.array(ExtractedClaimSchema) });

export type ExtractedClaim = z.infer<typeof ExtractedClaimSchema>;
