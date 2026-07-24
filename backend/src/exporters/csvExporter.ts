import { Writable } from 'stream';
import { ExportTeamRow } from './types';

const HEADERS = [
  'Rank',
  'Captain',
  'ViceCaptain',
  'Players',
  'Credits',
  'ProjectedPoints',
  'Score',
  'TeamSplit',
  'RoleSplit',
  'RiskScore',
  'Category',
];

function escape(value: string | number): string {
  const str = String(value);
  if (/[",\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

/** Stream rows as CSV into a writable (e.g. an Express response). */
export async function exportCsv(rows: AsyncIterable<ExportTeamRow>, out: Writable): Promise<void> {
  out.write(HEADERS.join(',') + '\n');
  for await (const row of rows) {
    const line = [
      row.rank,
      escape(row.captain),
      escape(row.viceCaptain),
      escape(row.players.join(' | ')),
      row.credits,
      row.projectedPoints,
      row.score,
      escape(row.teamSplit),
      escape(row.roleSplit),
      row.riskScore,
      row.category,
    ].join(',');
    out.write(line + '\n');
  }
}
