import { EnginePlayer, GenerationConfig } from './types';

export interface CaptaincyPair {
  captainId: string;
  viceCaptainId: string;
  /** Heuristic weight from captain%/vice-captain% ownership, used for ranking. */
  weight: number;
}

/**
 * Generate every legal (captain, vice-captain) pair for an XI. The captain and
 * vice-captain must be different players and, when candidate lists are supplied,
 * must belong to them.
 */
export function generateCaptaincyPairs(
  players: EnginePlayer[],
  config: GenerationConfig,
): CaptaincyPair[] {
  const captainSet = config.captainCandidateIds ? new Set(config.captainCandidateIds) : null;
  const viceSet = config.viceCaptainCandidateIds ? new Set(config.viceCaptainCandidateIds) : null;

  const captains = players.filter((p) => !captainSet || captainSet.has(p.id));
  const vices = players.filter((p) => !viceSet || viceSet.has(p.id));

  const pairs: CaptaincyPair[] = [];
  for (const c of captains) {
    for (const v of vices) {
      if (c.id === v.id) continue;
      pairs.push({
        captainId: c.id,
        viceCaptainId: v.id,
        weight: c.captainPct * 2 + v.viceCaptainPct,
      });
    }
  }
  return pairs;
}

/**
 * Pick the single best captaincy pair for an XI using ownership tendencies as a
 * heuristic (highest captain% as C, next-best vice-captain% as VC).
 */
export function bestCaptaincyPair(
  players: EnginePlayer[],
  config: GenerationConfig,
): CaptaincyPair {
  const pairs = generateCaptaincyPairs(players, config);
  if (pairs.length === 0) {
    // Degenerate fallback: use the two highest projected scorers.
    const sorted = [...players].sort((a, b) => b.projectedPoints - a.projectedPoints);
    return { captainId: sorted[0].id, viceCaptainId: sorted[1].id, weight: 0 };
  }
  return pairs.reduce((best, p) => (p.weight > best.weight ? p : best), pairs[0]);
}

/**
 * Return up to `limit` captaincy pairs ranked by heuristic weight. Used when the
 * config asks to expand captaincy combinations for a single XI.
 */
export function topCaptaincyPairs(
  players: EnginePlayer[],
  config: GenerationConfig,
  limit: number,
): CaptaincyPair[] {
  return generateCaptaincyPairs(players, config)
    .sort((a, b) => b.weight - a.weight)
    .slice(0, Math.max(1, limit));
}
