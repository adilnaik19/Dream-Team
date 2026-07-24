import { Player } from '@prisma/client';
import { EnginePlayer } from '../engine';

/** Convert a persisted Player row into the shape the engine expects. */
export function toEnginePlayer(player: Player): EnginePlayer {
  return {
    id: player.id,
    name: player.name,
    team: player.team,
    role: player.role,
    credits: player.credits,
    selectionPct: player.selectionPct,
    captainPct: player.captainPct,
    viceCaptainPct: player.viceCaptainPct,
    projectedPoints: player.projectedPoints,
    recentForm: player.recentForm,
    battingOrder: player.battingOrder,
    expectedOvers: player.expectedOvers,
    riskRating: player.riskRating,
    isLocked: player.isLocked,
    isExcluded: player.isExcluded,
  };
}

export function toEnginePlayers(players: Player[]): EnginePlayer[] {
  return players.map(toEnginePlayer);
}
