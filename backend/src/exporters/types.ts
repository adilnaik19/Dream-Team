import { TeamCategory } from '@prisma/client';

/** A denormalised, human-readable team row used by every exporter. */
export interface ExportTeamRow {
  rank: number;
  captain: string;
  viceCaptain: string;
  players: string[];
  credits: number;
  projectedPoints: number;
  score: number;
  teamSplit: string;
  roleSplit: string;
  riskScore: number;
  category: TeamCategory;
}

export interface ExportMeta {
  matchName: string;
  generatedAt: string;
  jobId: string;
  total: number;
}
