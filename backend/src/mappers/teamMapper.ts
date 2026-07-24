import { Prisma } from '@prisma/client';
import { GeneratedTeam } from '../engine';

/** Convert an engine-produced team into a persistable row. */
export function toFantasyTeamInput(
  team: GeneratedTeam,
  jobId: string,
  matchId: string,
): Prisma.FantasyTeamCreateManyInput {
  return {
    jobId,
    matchId,
    playerIds: team.playerIds,
    captainId: team.captainId,
    viceCaptainId: team.viceCaptainId,
    credits: team.credits,
    projectedPoints: team.projectedPoints,
    score: team.score,
    teamACount: team.teamACount,
    teamBCount: team.teamBCount,
    wkCount: team.roleCounts.WK,
    batCount: team.roleCounts.BAT,
    arCount: team.roleCounts.AR,
    bowlCount: team.roleCounts.BOWL,
    riskScore: team.riskScore,
    category: team.category,
    fingerprint: team.fingerprint,
  };
}
