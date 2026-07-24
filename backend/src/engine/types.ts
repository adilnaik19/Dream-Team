/**
 * Pure-logic types for the team generation engine.
 *
 * This module has NO external dependencies (no Prisma, no Express) so it can be
 * unit-tested and executed in isolation, including inside worker threads.
 */

export type PlayerRole = 'WK' | 'BAT' | 'AR' | 'BOWL';
export type TeamSide = 'A' | 'B';

export const PLAYER_ROLES: readonly PlayerRole[] = ['WK', 'BAT', 'AR', 'BOWL'] as const;
export const TEAM_SIDES: readonly TeamSide[] = ['A', 'B'] as const;

export type TeamCategory =
  'SAFE' | 'BALANCED' | 'DIFFERENTIAL' | 'GRAND_LEAGUE' | 'HIGH_RISK' | 'LOW_RISK';

/** A player as consumed by the engine. */
export interface EnginePlayer {
  id: string;
  name: string;
  team: TeamSide;
  role: PlayerRole;
  credits: number;
  selectionPct: number;
  captainPct: number;
  viceCaptainPct: number;
  projectedPoints: number;
  recentForm: number;
  battingOrder: number;
  expectedOvers: number;
  riskRating: number;
  isLocked: boolean;
  isExcluded: boolean;
}

export interface Range {
  min: number;
  max: number;
}

export interface RoleBounds {
  WK: Range;
  BAT: Range;
  AR: Range;
  BOWL: Range;
}

export interface TeamBounds {
  A: Range;
  B: Range;
}

export interface ScoringWeights {
  projectedPoints: number;
  recentForm: number;
  selectionPct: number;
  differentialPct: number;
  battingPosition: number;
  bowlingOpportunity: number;
  venueBias: number;
}

export const DEFAULT_SCORING_WEIGHTS: ScoringWeights = {
  projectedPoints: 1,
  recentForm: 2,
  selectionPct: 0.15,
  differentialPct: 0.1,
  battingPosition: 0.5,
  bowlingOpportunity: 0.4,
  venueBias: 3,
};

/** User-supplied configuration for a generation run. */
export interface GenerationConfig {
  squadSize: number;
  minCredits: number;
  maxCredits: number;
  roleBounds: RoleBounds;
  teamBounds: TeamBounds;
  lockedPlayerIds: string[];
  excludedPlayerIds: string[];
  /** Differential / selection% window applied to non-locked players. */
  minSelectionPct: number;
  maxSelectionPct: number;
  /** Maximum number of players two generated teams may share. */
  maxCommonPlayers: number;
  /** Optional restriction of who may captain / vice-captain. */
  captainCandidateIds?: string[];
  viceCaptainCandidateIds?: string[];
  /** When true, expand every legal (C, VC) pair for each XI. */
  expandCaptaincy: boolean;
  /** Hard cap on number of teams to return. */
  count: number;
  /** Optional category focus; when omitted a diverse mix is produced. */
  category?: TeamCategory;
  scoringWeights: ScoringWeights;
  /** Deterministic seed for reproducible sampling. */
  seed?: number;
  /** Match-level venue bias, forwarded into scoring. */
  venueBias: number;
}

export type PartialGenerationConfig = Partial<
  Omit<GenerationConfig, 'roleBounds' | 'teamBounds' | 'scoringWeights'>
> & {
  roleBounds?: Partial<RoleBounds>;
  teamBounds?: Partial<TeamBounds>;
  scoringWeights?: Partial<ScoringWeights>;
};

export interface RoleCounts {
  WK: number;
  BAT: number;
  AR: number;
  BOWL: number;
}

/** A generated XI plus its captaincy, metrics and category. */
export interface GeneratedTeam {
  playerIds: string[];
  captainId: string;
  viceCaptainId: string;
  credits: number;
  projectedPoints: number;
  score: number;
  teamACount: number;
  teamBCount: number;
  roleCounts: RoleCounts;
  riskScore: number;
  avgSelectionPct: number;
  differentialScore: number;
  category: TeamCategory;
  fingerprint: string;
}

export interface GenerationResult {
  teams: GeneratedTeam[];
  totalGenerated: number;
  totalExplored: number;
  truncated: boolean;
  elapsedMs: number;
}

export interface ConstraintViolation {
  code: string;
  message: string;
}
