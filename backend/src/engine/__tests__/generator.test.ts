import { generateTeams, EngineError, validateTeam, normalizeConfig } from '../index';
import { samplePlayers } from './fixtures';

describe('generateTeams', () => {
  const players = samplePlayers();

  it('produces the requested number of legal teams', () => {
    const result = generateTeams(players, { count: 50 });
    expect(result.teams).toHaveLength(50);
    const config = normalizeConfig({});
    for (const team of result.teams) {
      const teamPlayers = team.playerIds.map((id) => players.find((p) => p.id === id)!);
      expect(validateTeam(teamPlayers, config)).toHaveLength(0);
    }
  });

  it('ranks teams by score in descending order', () => {
    const result = generateTeams(players, { count: 30 });
    for (let i = 1; i < result.teams.length; i++) {
      expect(result.teams[i - 1].score).toBeGreaterThanOrEqual(result.teams[i].score);
    }
  });

  it('honours locked and excluded players', () => {
    const result = generateTeams(players, {
      count: 15,
      lockedPlayerIds: ['p2'],
      excludedPlayerIds: ['p8'],
    });
    expect(result.teams.every((t) => t.playerIds.includes('p2'))).toBe(true);
    expect(result.teams.every((t) => !t.playerIds.includes('p8'))).toBe(true);
  });

  it('enforces the team-similarity ceiling', () => {
    const result = generateTeams(players, { count: 20, maxCommonPlayers: 6 });
    for (let i = 0; i < result.teams.length; i++) {
      for (let j = i + 1; j < result.teams.length; j++) {
        const a = new Set(result.teams[i].playerIds);
        const common = result.teams[j].playerIds.filter((id) => a.has(id)).length;
        expect(common).toBeLessThanOrEqual(6);
      }
    }
  });

  it('never assigns the same player as captain and vice-captain', () => {
    const result = generateTeams(players, { count: 40, expandCaptaincy: true });
    expect(result.teams.every((t) => t.captainId !== t.viceCaptainId)).toBe(true);
  });

  it('respects custom role bounds', () => {
    const result = generateTeams(players, {
      count: 25,
      roleBounds: { WK: { min: 1, max: 1 }, BOWL: { min: 3, max: 5 } },
    });
    for (const t of result.teams) {
      expect(t.roleCounts.WK).toBe(1);
      expect(t.roleCounts.BOWL).toBeGreaterThanOrEqual(3);
      expect(t.roleCounts.BOWL).toBeLessThanOrEqual(5);
    }
  });

  it('throws EngineError for infeasible constraints', () => {
    expect(() => generateTeams(players, { count: 5, maxCredits: 10 })).toThrow(EngineError);
  });
});
