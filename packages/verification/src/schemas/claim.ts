import { z } from "zod";

export const ClaimTypeSchema = z.enum(["fact", "opinion", "prediction", "speculation", "marketing", "interpretation"]);

export const ExtractedClaimSchema = z
  .object({
    originalText: z.string().min(1),
    normalized: z.string().min(1).optional(),
    category: z.string().min(1).default("general"),
    type: ClaimTypeSchema.default("fact"),
    entities: z.array(z.string()).default([]),
    numbersAndUnits: z.array(z.string()).default([]),
    dates: z.array(z.string()).default([]),
    importance: z.number().min(0).max(1).default(0.5),
    extractionConfidence: z.number().min(0).max(1).default(0.7),
  })
  .transform((claim) => ({ ...claim, normalized: claim.normalized ?? claim.originalText }));

export const ClaimBatchSchema = z.object({ claims: z.array(ExtractedClaimSchema) });

export type ExtractedClaim = z.infer<typeof ExtractedClaimSchema>;
