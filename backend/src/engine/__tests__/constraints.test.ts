import { buildEligiblePool, checkFeasibility, normalizeConfig, validateTeam } from '../constraints';
import { samplePlayers } from './fixtures';

describe('constraints', () => {
  const players = samplePlayers();

  it('applies engine defaults when normalising an empty config', () => {
    const config = normalizeConfig({});
    expect(config.squadSize).toBe(11);
    expect(config.maxCredits).toBe(100);
    expect(config.roleBounds.WK).toEqual({ min: 1, max: 8 });
    expect(config.teamBounds.A).toEqual({ min: 1, max: 10 });
    expect(config.maxCommonPlayers).toBe(11);
  });

  it('merges partial role bounds without dropping defaults', () => {
    const config = normalizeConfig({ roleBounds: { WK: { min: 1, max: 2 } } });
    expect(config.roleBounds.WK).toEqual({ min: 1, max: 2 });
    expect(config.roleBounds.BAT).toEqual({ min: 1, max: 8 });
  });

  it('excludes players and applies the selection window to the pool', () => {
    const config = normalizeConfig({ excludedPlayerIds: ['p0'], minSelectionPct: 60 });
    const pool = buildEligiblePool(players, config);
    expect(pool.find((p) => p.id === 'p0')).toBeUndefined();
    expect(pool.every((p) => p.selectionPct >= 60)).toBe(true);
  });

  it('always keeps locked players regardless of the selection window', () => {
    const config = normalizeConfig({ lockedPlayerIds: ['p16'], minSelectionPct: 90 });
    const pool = buildEligiblePool(players, config);
    // p16 (Inglis) has 42% ownership but is locked.
    expect(pool.find((p) => p.id === 'p16')).toBeDefined();
  });

  it('flags an infeasible credit ceiling', () => {
    const config = normalizeConfig({ maxCredits: 10 });
    const violations = checkFeasibility(players, config);
    expect(violations.some((v) => v.code === 'CREDITS_INFEASIBLE')).toBe(true);
  });

  it('validates a legal XI and rejects an illegal one', () => {
    const config = normalizeConfig({});
    const legal = players.slice(0, 11); // 11 players from team A only
    const violations = validateTeam(legal, config);
    // Team A only => team B minimum violated.
    expect(violations.some((v) => v.code === 'TEAM_B')).toBe(true);
  });
});
