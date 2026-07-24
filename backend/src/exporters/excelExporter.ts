import { Writable } from 'stream';
import ExcelJS from 'exceljs';
import { ExportMeta, ExportTeamRow } from './types';

/** Stream rows into an .xlsx workbook using ExcelJS' streaming writer. */
export async function exportExcel(
  rows: AsyncIterable<ExportTeamRow>,
  out: Writable,
  meta: ExportMeta,
): Promise<void> {
  const workbook = new ExcelJS.stream.xlsx.WorkbookWriter({ stream: out, useStyles: true });
  const sheet = workbook.addWorksheet('Teams');

  sheet.columns = [
    { header: 'Rank', key: 'rank', width: 8 },
    { header: 'Captain', key: 'captain', width: 22 },
    { header: 'Vice Captain', key: 'viceCaptain', width: 22 },
    { header: 'Players', key: 'players', width: 80 },
    { header: 'Credits', key: 'credits', width: 10 },
    { header: 'Projected Points', key: 'projectedPoints', width: 16 },
    { header: 'Score', key: 'score', width: 12 },
    { header: 'Team Split', key: 'teamSplit', width: 12 },
    { header: 'Role Split', key: 'roleSplit', width: 20 },
    { header: 'Risk', key: 'riskScore', width: 8 },
    { header: 'Category', key: 'category', width: 16 },
  ];
  sheet.getRow(1).font = { bold: true };

  for await (const row of rows) {
    sheet
      .addRow({
        rank: row.rank,
        captain: row.captain,
        viceCaptain: row.viceCaptain,
        players: row.players.join(' | '),
        credits: row.credits,
        projectedPoints: row.projectedPoints,
        score: row.score,
        teamSplit: row.teamSplit,
        roleSplit: row.roleSplit,
        riskScore: row.riskScore,
        category: row.category,
      })
      .commit();
  }

  const infoSheet = workbook.addWorksheet('Info');
  infoSheet.addRow(['Match', meta.matchName]);
  infoSheet.addRow(['Job Id', meta.jobId]);
  infoSheet.addRow(['Generated At', meta.generatedAt]);
  infoSheet.addRow(['Total Teams', meta.total]);

  await workbook.commit();
}
