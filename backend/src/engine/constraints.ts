import {
  ConstraintViolation,
  DEFAULT_SCORING_WEIGHTS,
  EnginePlayer,
  GenerationConfig,
  PartialGenerationConfig,
  PLAYER_ROLES,
  PlayerRole,
  RoleBounds,
  RoleCounts,
  TeamBounds,
  TeamSide,
} from './types';

export const DEFAULT_SQUAD_SIZE = 11;
export const DEFAULT_MAX_CREDITS = 100;

const DEFAULT_ROLE_BOUNDS: RoleBounds = {
  WK: { min: 1, max: 8 },
  BAT: { min: 1, max: 8 },
  AR: { min: 1, max: 8 },
  BOWL: { min: 1, max: 8 },
};

const DEFAULT_TEAM_BOUNDS: TeamBounds = {
  A: { min: 1, max: 10 },
  B: { min: 1, max: 10 },
};

/**
 * Merge a partial, user-supplied config with engine defaults to produce a fully
 * populated {@link GenerationConfig}.
 */
export function normalizeConfig(partial: PartialGenerationConfig = {}): GenerationConfig {
  const squadSize = partial.squadSize ?? DEFAULT_SQUAD_SIZE;
  return {
    squadSize,
    minCredits: partial.minCredits ?? 0,
    maxCredits: partial.maxCredits ?? DEFAULT_MAX_CREDITS,
    roleBounds: {
      WK: { ...DEFAULT_ROLE_BOUNDS.WK, ...partial.roleBounds?.WK },
      BAT: { ...DEFAULT_ROLE_BOUNDS.BAT, ...partial.roleBounds?.BAT },
      AR: { ...DEFAULT_ROLE_BOUNDS.AR, ...partial.roleBounds?.AR },
      BOWL: { ...DEFAULT_ROLE_BOUNDS.BOWL, ...partial.roleBounds?.BOWL },
    },
    teamBounds: {
      A: { ...DEFAULT_TEAM_BOUNDS.A, ...partial.teamBounds?.A },
      B: { ...DEFAULT_TEAM_BOUNDS.B, ...partial.teamBounds?.B },
    },
    lockedPlayerIds: partial.lockedPlayerIds ?? [],
    excludedPlayerIds: partial.excludedPlayerIds ?? [],
    minSelectionPct: partial.minSelectionPct ?? 0,
    maxSelectionPct: partial.maxSelectionPct ?? 100,
    maxCommonPlayers: partial.maxCommonPlayers ?? squadSize,
    captainCandidateIds: partial.captainCandidateIds,
    viceCaptainCandidateIds: partial.viceCaptainCandidateIds,
    expandCaptaincy: partial.expandCaptaincy ?? false,
    count: partial.count ?? 20,
    category: partial.category,
    scoringWeights: { ...DEFAULT_SCORING_WEIGHTS, ...partial.scoringWeights },
    seed: partial.seed,
    venueBias: partial.venueBias ?? 0,
  };
}

export function emptyRoleCounts(): RoleCounts {
  return { WK: 0, BAT: 0, AR: 0, BOWL: 0 };
}

/**
 * Validate that a fully-built XI satisfies every hard constraint. Returns the
 * list of violations (empty when the team is legal).
 */
export function validateTeam(
  players: EnginePlayer[],
  config: GenerationConfig,
): ConstraintViolation[] {
  const violations: ConstraintViolation[] = [];

  if (players.length !== config.squadSize) {
    violations.push({
      code: 'SQUAD_SIZE',
      message: `Team must have exactly ${config.squadSize} players, got ${players.length}.`,
    });
  }

  const credits = players.reduce((sum, p) => sum + p.credits, 0);
  if (credits > config.maxCredits + 1e-9) {
    violations.push({
      code: 'CREDITS_MAX',
      message: `Credits ${credits.toFixed(1)} exceed maximum ${config.maxCredits}.`,
    });
  }
  if (credits < config.minCredits - 1e-9) {
    violations.push({
      code: 'CREDITS_MIN',
      message: `Credits ${credits.toFixed(1)} below minimum ${config.minCredits}.`,
    });
  }

  const roleCounts = emptyRoleCounts();
  const teamCounts: Record<TeamSide, number> = { A: 0, B: 0 };
  for (const p of players) {
    roleCounts[p.role] += 1;
    teamCounts[p.team] += 1;
  }

  for (const role of PLAYER_ROLES) {
    const bound = config.roleBounds[role];
    if (roleCounts[role] < bound.min || roleCounts[role] > bound.max) {
      violations.push({
        code: `ROLE_${role}`,
        message: `${role} count ${roleCounts[role]} outside [${bound.min}, ${bound.max}].`,
      });
    }
  }

  for (const side of ['A', 'B'] as TeamSide[]) {
    const bound = config.teamBounds[side];
    if (teamCounts[side] < bound.min || teamCounts[side] > bound.max) {
      violations.push({
        code: `TEAM_${side}`,
        message: `Team ${side} count ${teamCounts[side]} outside [${bound.min}, ${bound.max}].`,
      });
    }
  }

  const ids = new Set(players.map((p) => p.id));
  if (ids.size !== players.length) {
    violations.push({ code: 'DUPLICATE_PLAYER', message: 'Duplicate player in team.' });
  }

  for (const lockedId of config.lockedPlayerIds) {
    if (!ids.has(lockedId)) {
      violations.push({
        code: 'LOCK_MISSING',
        message: `Locked player ${lockedId} is missing from team.`,
      });
    }
  }
  for (const excludedId of config.excludedPlayerIds) {
    if (ids.has(excludedId)) {
      violations.push({
        code: 'EXCLUDE_PRESENT',
        message: `Excluded player ${excludedId} is present in team.`,
      });
    }
  }

  return violations;
}

/**
 * Filter the raw pool into the players the engine is allowed to select from.
 * Excluded players are dropped; the selection% window is applied to non-locked
 * players only (locked players are always retained).
 */
export function buildEligiblePool(
  players: EnginePlayer[],
  config: GenerationConfig,
): EnginePlayer[] {
  const lockedSet = new Set(config.lockedPlayerIds);
  const excludedSet = new Set(config.excludedPlayerIds);

  return players.filter((p) => {
    if (excludedSet.has(p.id) || p.isExcluded) return false;
    if (lockedSet.has(p.id) || p.isLocked) return true;
    if (p.selectionPct < config.minSelectionPct) return false;
    if (p.selectionPct > config.maxSelectionPct) return false;
    return true;
  });
}

/**
 * Determine whether the provided pool + config can even in principle yield a
 * legal team. Returns violations describing why it is infeasible.
 */
export function checkFeasibility(
  pool: EnginePlayer[],
  config: GenerationConfig,
): ConstraintViolation[] {
  const violations: ConstraintViolation[] = [];
  const lockedSet = new Set([
    ...config.lockedPlayerIds,
    ...pool.filter((p) => p.isLocked).map((p) => p.id),
  ]);

  if (pool.length < config.squadSize) {
    violations.push({
      code: 'POOL_TOO_SMALL',
      message: `Eligible pool has ${pool.length} players, need ${config.squadSize}.`,
    });
  }

  if (lockedSet.size > config.squadSize) {
    violations.push({
      code: 'TOO_MANY_LOCKS',
      message: `${lockedSet.size} locked players exceed squad size ${config.squadSize}.`,
    });
  }

  // Sum of role minimums cannot exceed squad size, and squad size cannot exceed
  // sum of role maximums bounded by availability.
  const roleMinSum = PLAYER_ROLES.reduce((s, r) => s + config.roleBounds[r].min, 0);
  if (roleMinSum > config.squadSize) {
    violations.push({
      code: 'ROLE_MIN_INFEASIBLE',
      message: `Sum of role minimums (${roleMinSum}) exceeds squad size ${config.squadSize}.`,
    });
  }

  for (const role of PLAYER_ROLES) {
    const available = pool.filter((p) => p.role === role).length;
    if (available < config.roleBounds[role].min) {
      violations.push({
        code: `ROLE_${role}_SUPPLY`,
        message: `Only ${available} ${role} available, need ${config.roleBounds[role].min}.`,
      });
    }
  }

  const teamMinSum = config.teamBounds.A.min + config.teamBounds.B.min;
  if (teamMinSum > config.squadSize) {
    violations.push({
      code: 'TEAM_MIN_INFEASIBLE',
      message: `Sum of team minimums (${teamMinSum}) exceeds squad size ${config.squadSize}.`,
    });
  }

  const lockedPlayers = pool.filter((p) => lockedSet.has(p.id));
  const lockedCredits = lockedPlayers.reduce((s, p) => s + p.credits, 0);
  if (lockedCredits > config.maxCredits + 1e-9) {
    violations.push({
      code: 'LOCK_CREDITS',
      message: `Locked players already cost ${lockedCredits.toFixed(1)} (> ${config.maxCredits}).`,
    });
  }

  // Cheapest achievable squad: locked players + the cheapest remaining players.
  const remainingSlots = config.squadSize - lockedPlayers.length;
  if (remainingSlots >= 0) {
    const cheapest = pool
      .filter((p) => !lockedSet.has(p.id))
      .map((p) => p.credits)
      .sort((a, b) => a - b)
      .slice(0, remainingSlots)
      .reduce((s, c) => s + c, 0);
    const minTotal = lockedCredits + cheapest;
    if (minTotal > config.maxCredits + 1e-9) {
      violations.push({
        code: 'CREDITS_INFEASIBLE',
        message: `Cheapest legal squad costs ${minTotal.toFixed(1)} (> ${config.maxCredits}).`,
      });
    }
  }

  return violations;
}

export function computeRoleCounts(players: EnginePlayer[]): RoleCounts {
  const counts = emptyRoleCounts();
  for (const p of players) counts[p.role] += 1;
  return counts;
}

export function roleFromString(value: string): PlayerRole {
  if (PLAYER_ROLES.includes(value as PlayerRole)) return value as PlayerRole;
  throw new Error(`Unknown player role: ${value}`);
}
