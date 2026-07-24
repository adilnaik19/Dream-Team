import { z } from 'zod';

const rangeSchema = z.object({
  min: z.number().int().min(0).max(11),
  max: z.number().int().min(0).max(11),
});

export const scoringWeightsSchema = z
  .object({
    projectedPoints: z.number(),
    recentForm: z.number(),
    selectionPct: z.number(),
    differentialPct: z.number(),
    battingPosition: z.number(),
    bowlingOpportunity: z.number(),
    venueBias: z.number(),
  })
  .partial();

export const generationConfigSchema = z
  .object({
    squadSize: z.number().int().min(1).max(11).optional(),
    minCredits: z.number().min(0).max(200).optional(),
    maxCredits: z.number().min(0).max(200).optional(),
    roleBounds: z
      .object({ WK: rangeSchema, BAT: rangeSchema, AR: rangeSchema, BOWL: rangeSchema })
      .partial()
      .optional(),
    teamBounds: z.object({ A: rangeSchema, B: rangeSchema }).partial().optional(),
    lockedPlayerIds: z.array(z.string()).max(11).optional(),
    excludedPlayerIds: z.array(z.string()).optional(),
    minSelectionPct: z.number().min(0).max(100).optional(),
    maxSelectionPct: z.number().min(0).max(100).optional(),
    maxCommonPlayers: z.number().int().min(0).max(11).optional(),
    captainCandidateIds: z.array(z.string()).optional(),
    viceCaptainCandidateIds: z.array(z.string()).optional(),
    expandCaptaincy: z.boolean().optional(),
    count: z.number().int().min(1).max(100_000).optional(),
    category: z
      .enum(['SAFE', 'BALANCED', 'DIFFERENTIAL', 'GRAND_LEAGUE', 'HIGH_RISK', 'LOW_RISK'])
      .optional(),
    scoringWeights: scoringWeightsSchema.optional(),
    seed: z.number().optional(),
  })
  .strict();

export const generateRequestSchema = z.object({
  matchId: z.string().min(1),
  /** When true (default), persist teams and return a job id; otherwise run inline. */
  async: z.boolean().optional(),
  config: generationConfigSchema.default({}),
});

export const filterRequestSchema = z.object({
  jobId: z.string().min(1),
  category: z
    .enum(['SAFE', 'BALANCED', 'DIFFERENTIAL', 'GRAND_LEAGUE', 'HIGH_RISK', 'LOW_RISK'])
    .optional(),
  minCredits: z.coerce.number().optional(),
  maxCredits: z.coerce.number().optional(),
  minScore: z.coerce.number().optional(),
  minProjectedPoints: z.coerce.number().optional(),
  captainId: z.string().optional(),
  viceCaptainId: z.string().optional(),
  includesPlayerId: z.string().optional(),
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(500).optional(),
});

export const exportRequestSchema = z.object({
  jobId: z.string().min(1),
  format: z.enum(['csv', 'excel', 'json', 'pdf']),
  limit: z.coerce.number().int().min(1).max(100_000).optional(),
});

export const registerSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(80),
  password: z.string().min(8).max(128),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const idParamSchema = z.object({ id: z.string().min(1) });
export const matchQuerySchema = z.object({ matchId: z.string().min(1) });

export type GenerateRequest = z.infer<typeof generateRequestSchema>;
export type FilterRequest = z.infer<typeof filterRequestSchema>;
export type ExportRequest = z.infer<typeof exportRequestSchema>;
