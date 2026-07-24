import { EnginePlayer, GenerationConfig, ScoringWeights } from './types';

/**
 * The captain scores 2x and the vice-captain 1.5x. We express this as extra
 * points on top of the base sum: +1.0x for captain, +0.5x for vice-captain.
 */
export const CAPTAIN_MULTIPLIER = 2;
export const VICE_CAPTAIN_MULTIPLIER = 1.5;

/** Differential is the inverse of ownership: lowly-owned players are differential. */
export function differentialPct(player: EnginePlayer): number {
  return Math.max(0, 100 - player.selectionPct);
}

/** A batting-position bonus: top-order batters contribute more strike value. */
function battingBonus(player: EnginePlayer): number {
  if (player.battingOrder <= 0) return 0;
  // Order 1 -> 1.0, order 11 -> ~0.0
  return Math.max(0, (12 - player.battingOrder) / 11);
}

/** A bowling-opportunity bonus scaled by expected overs (max 10). */
function bowlingBonus(player: EnginePlayer): number {
  return Math.min(player.expectedOvers, 10) / 10;
}

/**
 * Base per-player contribution (excludes captaincy multipliers). Weighted sum of
 * projected points, recent form, ownership signals, batting and bowling roles.
 */
export function basePlayerScore(player: EnginePlayer, weights: ScoringWeights): number {
  return (
    weights.projectedPoints * player.projectedPoints +
    weights.recentForm * player.recentForm +
    weights.selectionPct * player.selectionPct +
    weights.differentialPct * differentialPct(player) +
    weights.battingPosition * battingBonus(player) * 10 +
    weights.bowlingOpportunity * bowlingBonus(player) * 10
  );
}

export interface TeamScoreBreakdown {
  score: number;
  projectedPoints: number;
  riskScore: number;
  avgSelectionPct: number;
  differentialScore: number;
}

/**
 * Score a full XI given a captain and vice-captain. Returns the composite score
 * plus the metrics used for ranking and diversity classification.
 */
export function scoreTeam(
  players: EnginePlayer[],
  captainId: string,
  viceCaptainId: string,
  config: GenerationConfig,
): TeamScoreBreakdown {
  const weights = config.scoringWeights;
  let base = 0;
  let projected = 0;
  let risk = 0;
  let selection = 0;
  let differential = 0;

  for (const p of players) {
    base += basePlayerScore(p, weights);
    projected += p.projectedPoints;
    risk += p.riskRating;
    selection += p.selectionPct;
    differential += differentialPct(p);

    if (p.id === captainId) {
      base += basePlayerScore(p, weights) * (CAPTAIN_MULTIPLIER - 1);
      projected += p.projectedPoints * (CAPTAIN_MULTIPLIER - 1);
    } else if (p.id === viceCaptainId) {
      base += basePlayerScore(p, weights) * (VICE_CAPTAIN_MULTIPLIER - 1);
      projected += p.projectedPoints * (VICE_CAPTAIN_MULTIPLIER - 1);
    }
  }

  // Venue bias is a team-wide multiplicative nudge.
  const venueAdjusted = base * (1 + weights.venueBias * 0.01 * config.venueBias);

  return {
    score: Number(venueAdjusted.toFixed(4)),
    projectedPoints: Number(projected.toFixed(2)),
    riskScore: Number((risk / players.length).toFixed(3)),
    avgSelectionPct: Number((selection / players.length).toFixed(2)),
    differentialScore: Number((differential / players.length).toFixed(2)),
  };
}
