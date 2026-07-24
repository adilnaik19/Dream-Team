import { bestCaptaincyPair, generateCaptaincyPairs } from './captain';
import {
  buildEligiblePool,
  checkFeasibility,
  computeRoleCounts,
  normalizeConfig,
} from './constraints';
import { classifyTeam, matchesCategory } from './diversity';
import { generateLineups } from './generator';
import { scoreTeam } from './scoring';
import { fingerprint, SimilarityGuard } from './similarity';
import {
  ConstraintViolation,
  EnginePlayer,
  GeneratedTeam,
  GenerationConfig,
  GenerationResult,
  PartialGenerationConfig,
  TeamSide,
} from './types';

/** Safety caps so a pathological request cannot run unbounded. */
const SCAN_TEAM_CAP = 2_000_000;
const EXPLORE_NODE_CAP = 8_000_000;

export class EngineError extends Error {
  constructor(
    message: string,
    public readonly violations: ConstraintViolation[],
  ) {
    super(message);
    this.name = 'EngineError';
  }
}

/**
 * Generate, validate, score, diversify and rank fantasy teams for a match.
 *
 * The pipeline is:
 *   1. Normalise config and build the eligible pool (locks/excludes/filters).
 *   2. Reject infeasible requests up front.
 *   3. Backtrack to enumerate legal XIs (streamed via callback).
 *   4. Enforce team-similarity diversity as teams arrive.
 *   5. Attach captaincy (best pair, or every legal pair when expanding).
 *   6. Score, classify by category, and filter to any requested focus.
 *   7. Rank by score and truncate to the requested count.
 */
export function generateTeams(
  players: EnginePlayer[],
  partialConfig: PartialGenerationConfig = {},
): GenerationResult {
  const start = Date.now();
  const config = normalizeConfig(partialConfig);
  const pool = buildEligiblePool(players, config);

  const feasibility = checkFeasibility(pool, config);
  if (feasibility.length > 0) {
    throw new EngineError('Request is infeasible under the given constraints', feasibility);
  }

  const guard = new SimilarityGuard(config.maxCommonPlayers);
  const results: GeneratedTeam[] = [];
  const count = Math.min(config.count, SCAN_TEAM_CAP);

  const stats = generateLineups(pool, config, {
    maxTeams: SCAN_TEAM_CAP,
    maxExplored: EXPLORE_NODE_CAP,
    onTeam: (teamPlayers) => {
      const ids = teamPlayers.map((p) => p.id);
      if (!guard.tryAccept(ids)) return true; // too similar / duplicate; keep searching

      const built = buildTeamsForXI(teamPlayers, config);
      for (const team of built) {
        results.push(team);
        if (results.length >= count) return false;
      }
      return results.length < count;
    },
  });

  results.sort((a, b) => b.score - a.score);
  const truncated = stats.truncated || results.length >= count;

  return {
    teams: results.slice(0, config.count),
    totalGenerated: results.length,
    totalExplored: stats.totalExplored,
    truncated,
    elapsedMs: Date.now() - start,
  };
}

/**
 * Build one or more {@link GeneratedTeam} records for a single legal XI. When
 * `expandCaptaincy` is set, every legal (C, VC) pair produces a distinct team;
 * otherwise a single best-heuristic pair is used.
 */
function buildTeamsForXI(teamPlayers: EnginePlayer[], config: GenerationConfig): GeneratedTeam[] {
  const ids = teamPlayers.map((p) => p.id);
  const credits = Number(teamPlayers.reduce((s, p) => s + p.credits, 0).toFixed(2));
  const roleCounts = computeRoleCounts(teamPlayers);
  const teamCounts: Record<TeamSide, number> = { A: 0, B: 0 };
  for (const p of teamPlayers) teamCounts[p.team] += 1;

  const pairs = config.expandCaptaincy
    ? generateCaptaincyPairs(teamPlayers, config)
    : [bestCaptaincyPair(teamPlayers, config)];

  const teams: GeneratedTeam[] = [];
  for (const pair of pairs) {
    const metrics = scoreTeam(teamPlayers, pair.captainId, pair.viceCaptainId, config);
    if (!matchesCategory(config.category, metrics)) continue;
    teams.push({
      playerIds: ids,
      captainId: pair.captainId,
      viceCaptainId: pair.viceCaptainId,
      credits,
      projectedPoints: metrics.projectedPoints,
      score: metrics.score,
      teamACount: teamCounts.A,
      teamBCount: teamCounts.B,
      roleCounts,
      riskScore: metrics.riskScore,
      avgSelectionPct: metrics.avgSelectionPct,
      differentialScore: metrics.differentialScore,
      category: classifyTeam(metrics),
      fingerprint: fingerprintWithCaptaincy(ids, pair.captainId, pair.viceCaptainId),
    });
  }
  return teams;
}

/** Fingerprint includes captaincy so C/VC variants of one XI stay distinct. */
function fingerprintWithCaptaincy(ids: string[], captainId: string, viceCaptainId: string): string {
  return `${fingerprint(ids)}#C:${captainId}#VC:${viceCaptainId}`;
}

export * from './types';
export { buildEligiblePool, checkFeasibility, normalizeConfig, validateTeam } from './constraints';
export { scoreTeam } from './scoring';
export { classifyTeam, matchesCategory, ALL_CATEGORIES } from './diversity';
export { generateCaptaincyPairs, bestCaptaincyPair } from './captain';
export { SimilarityGuard, fingerprint, commonPlayers } from './similarity';
export { generateLineups } from './generator';
