import { emptyRoleCounts } from './constraints';
import { EnginePlayer, GenerationConfig, PLAYER_ROLES, RoleCounts, TeamSide } from './types';

export interface GeneratorOptions {
  /** Hard cap on the number of legal XIs to emit. */
  maxTeams: number;
  /** Safety cap on explored search-tree nodes to bound worst-case time. */
  maxExplored?: number;
  /**
   * Called for every legal XI. Return `false` to stop generation early
   * (e.g. once the diversity guard has accepted enough teams).
   */
  onTeam: (players: EnginePlayer[]) => boolean;
}

export interface GeneratorStats {
  totalExplored: number;
  totalEmitted: number;
  truncated: boolean;
  prunedNodes: number;
  memoHits: number;
  /** Set once a hard stop has been requested (cap reached or callback bailed). */
  stopped: boolean;
}

interface SearchState {
  credits: number;
  roleCounts: RoleCounts;
  teamCounts: Record<TeamSide, number>;
}

/**
 * Legal-team generator using depth-first backtracking with:
 *  - Constraint propagation (role/team supply + slot accounting)
 *  - Early pruning (credit lower/upper bounds, availability checks)
 *  - Dead-state memoization (skip provably-infeasible aggregate states)
 *
 * Locked players are pre-committed so the search only fills the remaining slots.
 * The `onTeam` callback streams results so callers never need to materialise the
 * entire (potentially 100k+) result set in memory at once.
 */
export function generateLineups(
  pool: EnginePlayer[],
  config: GenerationConfig,
  options: GeneratorOptions,
): GeneratorStats {
  const stats: GeneratorStats = {
    totalExplored: 0,
    totalEmitted: 0,
    truncated: false,
    prunedNodes: 0,
    memoHits: 0,
    stopped: false,
  };

  const lockedIds = new Set(config.lockedPlayerIds);
  const locked = pool.filter((p) => lockedIds.has(p.id) || p.isLocked);
  const optional = pool
    .filter((p) => !(lockedIds.has(p.id) || p.isLocked))
    // High projected points first => strong teams surface before the cap hits.
    .sort((a, b) => b.projectedPoints - a.projectedPoints || b.credits - a.credits);

  // Seed the state with the locked players and validate they respect maxima.
  const state: SearchState = {
    credits: 0,
    roleCounts: emptyRoleCounts(),
    teamCounts: { A: 0, B: 0 },
  };
  for (const p of locked) {
    state.credits += p.credits;
    state.roleCounts[p.role] += 1;
    state.teamCounts[p.team] += 1;
  }
  if (locked.length > config.squadSize) return stats;
  if (state.credits > config.maxCredits + 1e-9) return stats;
  for (const role of PLAYER_ROLES) {
    if (state.roleCounts[role] > config.roleBounds[role].max) return stats;
  }
  for (const side of ['A', 'B'] as TeamSide[]) {
    if (state.teamCounts[side] > config.teamBounds[side].max) return stats;
  }

  const n = optional.length;

  // ---- Suffix precomputation for O(1) propagation checks ----
  // suffixRole[i][role] = count of that role in optional[i..]
  const suffixRole: RoleCounts[] = new Array(n + 1);
  const suffixTeam: Record<TeamSide, number>[] = new Array(n + 1);
  // suffixSortedCredits[i] = ascending credits of optional[i..], for a tight
  // lower bound on the cost of filling the remaining slots.
  const suffixSortedCredits: number[][] = new Array(n + 1);

  suffixRole[n] = emptyRoleCounts();
  suffixTeam[n] = { A: 0, B: 0 };
  suffixSortedCredits[n] = [];
  for (let i = n - 1; i >= 0; i--) {
    const p = optional[i];
    suffixRole[i] = { ...suffixRole[i + 1] };
    suffixRole[i][p.role] += 1;
    suffixTeam[i] = { ...suffixTeam[i + 1] };
    suffixTeam[i][p.team] += 1;
    // Insertion into the sorted suffix credit list.
    const next = suffixSortedCredits[i + 1];
    const merged = new Array<number>(next.length + 1);
    let inserted = false;
    let k = 0;
    for (let j = 0; j < next.length; j++) {
      if (!inserted && p.credits <= next[j]) {
        merged[k++] = p.credits;
        inserted = true;
      }
      merged[k++] = next[j];
    }
    if (!inserted) merged[k] = p.credits;
    suffixSortedCredits[i] = merged;
  }

  const minCreditsForK = (index: number, k: number): number => {
    if (k <= 0) return 0;
    const arr = suffixSortedCredits[index];
    let sum = 0;
    for (let j = 0; j < k && j < arr.length; j++) sum += arr[j];
    return sum;
  };

  const maxExplored = options.maxExplored ?? Number.MAX_SAFE_INTEGER;
  const chosen: EnginePlayer[] = [];
  const deadStates = new Set<string>();

  const stateKey = (index: number, slotsNeeded: number): string => {
    // Quantise credits to 0.5 (fantasy credits are half-steps) to widen hits.
    const c = Math.round(state.credits * 2);
    return `${index}|${slotsNeeded}|${c}|${state.roleCounts.WK}${state.roleCounts.BAT}${state.roleCounts.AR}${state.roleCounts.BOWL}|${state.teamCounts.A}${state.teamCounts.B}`;
  };

  /**
   * Returns the number of legal completions found in this subtree, and whether
   * the subtree was fully explored (i.e. not cut short by the emit cap). Only
   * fully-explored, zero-completion states are memoised as dead.
   */
  const search = (index: number): { completions: number; fullyExplored: boolean } => {
    if (stats.stopped) return { completions: 0, fullyExplored: false };
    stats.totalExplored += 1;
    if (stats.totalExplored > maxExplored) {
      stats.truncated = true;
      stats.stopped = true;
      return { completions: 0, fullyExplored: false };
    }

    const selectedCount = locked.length + chosen.length;
    const slotsNeeded = config.squadSize - selectedCount;

    if (slotsNeeded === 0) {
      // Complete team — maxima were enforced on the way down; verify minima.
      if (!satisfiesMinima(state, config)) return { completions: 0, fullyExplored: true };
      if (state.credits < config.minCredits - 1e-9) return { completions: 0, fullyExplored: true };
      const team = [...locked, ...chosen];
      stats.totalEmitted += 1;
      const keepGoing = options.onTeam(team);
      if (!keepGoing || stats.totalEmitted >= options.maxTeams) {
        stats.truncated = true;
        stats.stopped = true;
        return { completions: 1, fullyExplored: false };
      }
      return { completions: 1, fullyExplored: true };
    }

    const remaining = n - index;
    if (remaining < slotsNeeded) {
      stats.prunedNodes += 1;
      return { completions: 0, fullyExplored: true };
    }

    // ---- Propagation pruning ----
    if (!canStillSatisfy(state, config, suffixRole[index], suffixTeam[index], slotsNeeded)) {
      stats.prunedNodes += 1;
      return { completions: 0, fullyExplored: true };
    }
    // Credit lower bound: cheapest way to fill remaining slots.
    if (state.credits + minCreditsForK(index, slotsNeeded) > config.maxCredits + 1e-9) {
      stats.prunedNodes += 1;
      return { completions: 0, fullyExplored: true };
    }

    const key = stateKey(index, slotsNeeded);
    if (deadStates.has(key)) {
      stats.memoHits += 1;
      return { completions: 0, fullyExplored: true };
    }

    let completions = 0;
    let fullyExplored = true;

    // Branch 1: include optional[index] if it respects maxima and credits.
    const p = optional[index];
    if (canAdd(state, config, p)) {
      applyPlayer(state, p, 1);
      chosen.push(p);
      const res = search(index + 1);
      completions += res.completions;
      fullyExplored = fullyExplored && res.fullyExplored;
      chosen.pop();
      applyPlayer(state, p, -1);
      if (stats.stopped) return { completions, fullyExplored: false };
    }

    // Branch 2: skip optional[index].
    const res2 = search(index + 1);
    completions += res2.completions;
    fullyExplored = fullyExplored && res2.fullyExplored;
    if (stats.stopped) return { completions, fullyExplored: false };

    if (fullyExplored && completions === 0) {
      deadStates.add(key);
    }
    return { completions, fullyExplored };
  };

  search(0);
  return stats;
}

function canAdd(state: SearchState, config: GenerationConfig, p: EnginePlayer): boolean {
  if (state.credits + p.credits > config.maxCredits + 1e-9) return false;
  if (state.roleCounts[p.role] + 1 > config.roleBounds[p.role].max) return false;
  if (state.teamCounts[p.team] + 1 > config.teamBounds[p.team].max) return false;
  return true;
}

function applyPlayer(state: SearchState, p: EnginePlayer, sign: 1 | -1): void {
  state.credits += sign * p.credits;
  state.roleCounts[p.role] += sign;
  state.teamCounts[p.team] += sign;
}

function satisfiesMinima(state: SearchState, config: GenerationConfig): boolean {
  for (const role of PLAYER_ROLES) {
    if (state.roleCounts[role] < config.roleBounds[role].min) return false;
  }
  for (const side of ['A', 'B'] as TeamSide[]) {
    if (state.teamCounts[side] < config.teamBounds[side].min) return false;
  }
  return true;
}

/**
 * Constraint propagation: can the remaining role/team minima still be met given
 * the players available in the suffix and the number of slots left?
 */
function canStillSatisfy(
  state: SearchState,
  config: GenerationConfig,
  suffixRole: RoleCounts,
  suffixTeam: Record<TeamSide, number>,
  slotsNeeded: number,
): boolean {
  let requiredMin = 0;
  for (const role of PLAYER_ROLES) {
    const deficit = Math.max(0, config.roleBounds[role].min - state.roleCounts[role]);
    if (deficit > suffixRole[role]) return false; // not enough of this role left
    requiredMin += deficit;
  }
  for (const side of ['A', 'B'] as TeamSide[]) {
    const deficit = Math.max(0, config.teamBounds[side].min - state.teamCounts[side]);
    if (deficit > suffixTeam[side]) return false;
  }
  // Team-min deficits are counted against the same slots as role-min deficits,
  // so the binding lower bound is the max of the two, not their sum.
  const teamRequired =
    Math.max(0, config.teamBounds.A.min - state.teamCounts.A) +
    Math.max(0, config.teamBounds.B.min - state.teamCounts.B);
  if (Math.max(requiredMin, teamRequired) > slotsNeeded) return false;

  // Upper-bound headroom: the remaining slots must be fillable without breaching
  // any role maximum given what is still available.
  let maxCapacity = 0;
  for (const role of PLAYER_ROLES) {
    const headroom = config.roleBounds[role].max - state.roleCounts[role];
    maxCapacity += Math.min(headroom, suffixRole[role]);
  }
  if (maxCapacity < slotsNeeded) return false;

  return true;
}

export type { SearchState };
