import { EnginePlayer, PlayerRole, TeamSide } from '../types';

type Tuple = [
  string,
  TeamSide,
  PlayerRole,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
];

const raw: Tuple[] = [
  ['Rohit', 'A', 'BAT', 9.5, 78, 22, 14, 62, 8.1, 1, 0, 3],
  ['Gill', 'A', 'BAT', 9, 71, 15, 16, 58, 7.6, 2, 0, 3],
  ['Kohli', 'A', 'BAT', 10, 88, 34, 22, 70, 8.6, 3, 0, 2],
  ['Iyer', 'A', 'BAT', 8.5, 55, 6, 9, 48, 6.9, 4, 0, 4],
  ['Rahul', 'A', 'WK', 9, 66, 10, 12, 54, 7.4, 5, 0, 3],
  ['Hardik', 'A', 'AR', 9.5, 82, 18, 20, 65, 7.9, 6, 7, 4],
  ['Jadeja', 'A', 'AR', 9, 74, 9, 14, 59, 7.7, 7, 10, 3],
  ['Kuldeep', 'A', 'BOWL', 8.5, 61, 5, 8, 52, 7.8, 9, 10, 4],
  ['Bumrah', 'A', 'BOWL', 9.5, 85, 12, 15, 63, 8.4, 10, 10, 2],
  ['Shami', 'A', 'BOWL', 8.5, 57, 4, 6, 50, 7.5, 11, 10, 4],
  ['Siraj', 'A', 'BOWL', 8, 44, 3, 5, 45, 7.1, 8, 9, 5],
  ['Warner', 'B', 'BAT', 9, 69, 12, 13, 56, 7.5, 1, 0, 4],
  ['Head', 'B', 'BAT', 9, 72, 16, 15, 60, 8.0, 2, 3, 4],
  ['Marsh', 'B', 'AR', 9, 64, 10, 12, 57, 7.6, 3, 5, 4],
  ['Smith', 'B', 'BAT', 9.5, 76, 17, 16, 61, 7.9, 4, 0, 3],
  ['Marnus', 'B', 'BAT', 8.5, 48, 5, 7, 47, 6.8, 5, 0, 5],
  ['Inglis', 'B', 'WK', 8, 42, 4, 6, 44, 6.9, 6, 0, 5],
  ['Maxwell', 'B', 'AR', 9.5, 79, 19, 18, 64, 8.2, 7, 8, 5],
  ['Cummins', 'B', 'BOWL', 9, 67, 8, 11, 55, 7.7, 8, 10, 3],
  ['Starc', 'B', 'BOWL', 9, 63, 7, 9, 54, 7.6, 9, 10, 4],
  ['Zampa', 'B', 'BOWL', 8.5, 58, 6, 8, 51, 7.8, 10, 10, 4],
  ['Hazlewood', 'B', 'BOWL', 8.5, 52, 4, 6, 49, 7.4, 11, 10, 4],
];

export function samplePlayers(): EnginePlayer[] {
  return raw.map((r, i) => ({
    id: `p${i}`,
    name: r[0],
    team: r[1],
    role: r[2],
    credits: r[3],
    selectionPct: r[4],
    captainPct: r[5],
    viceCaptainPct: r[6],
    projectedPoints: r[7],
    recentForm: r[8],
    battingOrder: r[9],
    expectedOvers: r[10],
    riskRating: r[11],
    isLocked: false,
    isExcluded: false,
  }));
}
