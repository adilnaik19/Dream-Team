export type TeamSide = 'A' | 'B';
export type PlayerRole = 'WK' | 'BAT' | 'AR' | 'BOWL';
export type TeamCategory =
  'SAFE' | 'BALANCED' | 'DIFFERENTIAL' | 'GRAND_LEAGUE' | 'HIGH_RISK' | 'LOW_RISK';

export interface Player {
  id: string;
  matchId: string;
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
  bowlingType?: string | null;
  expectedOvers: number;
  riskRating: number;
  isLocked: boolean;
  isExcluded: boolean;
}

export interface Match {
  id: string;
  name: string;
  teamA: string;
  teamB: string;
  venue: string;
  toss?: string | null;
  matchType: string;
  startTime: string;
  status: string;
  venueBias: number;
  players?: Player[];
  _count?: { players: number };
}

export interface RoleCounts {
  WK: number;
  BAT: number;
  AR: number;
  BOWL: number;
}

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

export interface Range {
  min: number;
  max: number;
}

export interface GenerationConfig {
  count?: number;
  minCredits?: number;
  maxCredits?: number;
  roleBounds?: Partial<Record<PlayerRole, Range>>;
  teamBounds?: Partial<Record<TeamSide, Range>>;
  lockedPlayerIds?: string[];
  excludedPlayerIds?: string[];
  minSelectionPct?: number;
  maxSelectionPct?: number;
  maxCommonPlayers?: number;
  expandCaptaincy?: boolean;
  category?: TeamCategory;
}

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  role: string;
}
