import { normalizeConfig } from '../constraints';
import { CAPTAIN_MULTIPLIER, scoreTeam, VICE_CAPTAIN_MULTIPLIER } from '../scoring';
import { commonPlayers, fingerprint, SimilarityGuard } from '../similarity';
import { classifyTeam } from '../diversity';
import { samplePlayers } from './fixtures';

describe('scoring', () => {
  const players = samplePlayers();
  const config = normalizeConfig({});

  it('captain and vice-captain multipliers are 2x and 1.5x', () => {
    expect(CAPTAIN_MULTIPLIER).toBe(2);
    expect(VICE_CAPTAIN_MULTIPLIER).toBe(1.5);
  });

  it('a higher-projected captain increases the team score', () => {
    const xi = players.slice(0, 11);
    const withKohliCaptain = scoreTeam(xi, 'p2', 'p0', config); // Kohli 70 pp
    const withSirajCaptain = scoreTeam(xi, 'p10', 'p0', config); // Siraj 45 pp
    expect(withKohliCaptain.projectedPoints).toBeGreaterThan(withSirajCaptain.projectedPoints);
  });

  it('computes ownership and risk metrics', () => {
    const xi = players.slice(0, 11);
    const breakdown = scoreTeam(xi, 'p2', 'p0', config);
    expect(breakdown.avgSelectionPct).toBeGreaterThan(0);
    expect(breakdown.riskScore).toBeGreaterThan(0);
    expect(breakdown.differentialScore).toBeCloseTo(100 - breakdown.avgSelectionPct, 1);
  });
});

describe('similarity', () => {
  it('fingerprint is order-independent', () => {
    expect(fingerprint(['b', 'a', 'c'])).toBe(fingerprint(['c', 'b', 'a']));
  });

  it('counts common players correctly', () => {
    expect(commonPlayers(['a', 'b', 'c'], ['b', 'c', 'd'])).toBe(2);
  });

  it('guard rejects teams that are too similar or duplicated', () => {
    const guard = new SimilarityGuard(1);
    expect(guard.tryAccept(['a', 'b', 'c'])).toBe(true);
    expect(guard.tryAccept(['a', 'b', 'c'])).toBe(false); // duplicate
    expect(guard.tryAccept(['a', 'b', 'x'])).toBe(false); // shares 2 > 1
    expect(guard.tryAccept(['x', 'y', 'z'])).toBe(true); // shares 0
    expect(guard.size).toBe(2);
  });
});

describe('diversity', () => {
  it('classifies a low-owned high-risk team as aggressive', () => {
    const category = classifyTeam({
      score: 0,
      projectedPoints: 0,
      riskScore: 4.5,
      avgSelectionPct: 30,
      differentialScore: 70,
    });
    expect(['GRAND_LEAGUE', 'DIFFERENTIAL', 'HIGH_RISK']).toContain(category);
  });

  it('classifies a popular low-risk team as safe', () => {
    const category = classifyTeam({
      score: 0,
      projectedPoints: 0,
      riskScore: 3,
      avgSelectionPct: 70,
      differentialScore: 30,
    });
    expect(category).toBe('SAFE');
  });
});
