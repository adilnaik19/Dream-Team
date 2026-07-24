import { Writable } from 'stream';
import { FantasyTeam } from '@prisma/client';
import { exportCsv } from '../exporters/csvExporter';
import { exportExcel } from '../exporters/excelExporter';
import { exportJson } from '../exporters/jsonExporter';
import { exportPdf } from '../exporters/pdfExporter';
import { ExportMeta, ExportTeamRow } from '../exporters/types';
import { jobRepository } from '../repositories/jobRepository';
import { matchRepository } from '../repositories/matchRepository';
import { teamRepository } from '../repositories/teamRepository';
import { NotFoundError } from '../utils/errors';

export type ExportFormat = 'csv' | 'excel' | 'json' | 'pdf';

const CONTENT_TYPES: Record<ExportFormat, string> = {
  csv: 'text/csv; charset=utf-8',
  excel: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  json: 'application/json; charset=utf-8',
  pdf: 'application/pdf',
};

const EXTENSIONS: Record<ExportFormat, string> = {
  csv: 'csv',
  excel: 'xlsx',
  json: 'json',
  pdf: 'pdf',
};

export const exportService = {
  contentType(format: ExportFormat): string {
    return CONTENT_TYPES[format];
  },

  filename(format: ExportFormat, jobId: string): string {
    return `dream-team-${jobId}.${EXTENSIONS[format]}`;
  },

  /** Stream a job's teams to `out` in the requested format. */
  async streamExport(
    jobId: string,
    format: ExportFormat,
    limit: number | undefined,
    out: Writable,
  ): Promise<void> {
    const job = await jobRepository.findById(jobId);
    if (!job) throw new NotFoundError('Job not found');
    const match = await matchRepository.findById(job.matchId);
    if (!match) throw new NotFoundError('Match not found');

    const nameById = new Map(match.players.map((p) => [p.id, p.name]));
    const total = await teamRepository.countByJob(jobId);
    const meta: ExportMeta = {
      matchName: match.name,
      generatedAt: new Date().toISOString(),
      jobId,
      total: limit ? Math.min(limit, total) : total,
    };

    const rows = this.toRows(jobId, nameById, limit);

    switch (format) {
      case 'csv':
        return exportCsv(rows, out);
      case 'json':
        return exportJson(rows, out, meta);
      case 'excel':
        return exportExcel(rows, out, meta);
      case 'pdf':
        return exportPdf(rows, out, meta);
      default:
        throw new NotFoundError(`Unsupported format ${format}`);
    }
  },

  /** Denormalise persisted teams into human-readable export rows. */
  async *toRows(
    jobId: string,
    nameById: Map<string, string>,
    limit?: number,
  ): AsyncGenerator<ExportTeamRow> {
    let rank = 0;
    for await (const team of teamRepository.streamByJob(jobId)) {
      rank += 1;
      if (limit && rank > limit) break;
      yield this.rowFromTeam(team, rank, nameById);
    }
  },

  rowFromTeam(team: FantasyTeam, rank: number, nameById: Map<string, string>): ExportTeamRow {
    const resolve = (id: string) => nameById.get(id) ?? id;
    return {
      rank,
      captain: resolve(team.captainId),
      viceCaptain: resolve(team.viceCaptainId),
      players: team.playerIds.map(resolve),
      credits: team.credits,
      projectedPoints: team.projectedPoints,
      score: team.score,
      teamSplit: `${team.teamACount}-${team.teamBCount}`,
      roleSplit: `WK:${team.wkCount} BAT:${team.batCount} AR:${team.arCount} BOWL:${team.bowlCount}`,
      riskScore: team.riskScore,
      category: team.category,
    };
  },
};
