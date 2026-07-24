import { Prisma, TeamCategory } from '@prisma/client';
import { prisma } from '../config/prisma';
import { PaginationParams } from '../utils/pagination';

export interface TeamFilter {
  jobId: string;
  category?: TeamCategory;
  minCredits?: number;
  maxCredits?: number;
  minScore?: number;
  minProjectedPoints?: number;
  captainId?: string;
  viceCaptainId?: string;
  includesPlayerId?: string;
}

function buildWhere(filter: TeamFilter): Prisma.FantasyTeamWhereInput {
  const where: Prisma.FantasyTeamWhereInput = { jobId: filter.jobId };
  if (filter.category) where.category = filter.category;
  if (filter.captainId) where.captainId = filter.captainId;
  if (filter.viceCaptainId) where.viceCaptainId = filter.viceCaptainId;
  if (filter.includesPlayerId) where.playerIds = { has: filter.includesPlayerId };
  if (filter.minCredits !== undefined || filter.maxCredits !== undefined) {
    where.credits = {};
    if (filter.minCredits !== undefined) where.credits.gte = filter.minCredits;
    if (filter.maxCredits !== undefined) where.credits.lte = filter.maxCredits;
  }
  if (filter.minScore !== undefined) where.score = { gte: filter.minScore };
  if (filter.minProjectedPoints !== undefined) {
    where.projectedPoints = { gte: filter.minProjectedPoints };
  }
  return where;
}

export const teamRepository = {
  /** Bulk insert generated teams, skipping duplicates by (jobId, fingerprint). */
  async bulkCreate(teams: Prisma.FantasyTeamCreateManyInput[]): Promise<number> {
    if (teams.length === 0) return 0;
    const result = await prisma.fantasyTeam.createMany({ data: teams, skipDuplicates: true });
    return result.count;
  },

  async findPaged(filter: TeamFilter, pagination: PaginationParams) {
    const where = buildWhere(filter);
    const [data, total] = await Promise.all([
      prisma.fantasyTeam.findMany({
        where,
        orderBy: { score: 'desc' },
        skip: pagination.skip,
        take: pagination.take,
      }),
      prisma.fantasyTeam.count({ where }),
    ]);
    return { data, total };
  },

  findById(id: string) {
    return prisma.fantasyTeam.findUnique({ where: { id } });
  },

  /** Async cursor stream for exporting very large result sets without OOM. */
  async *streamByJob(jobId: string, batchSize = 1000) {
    let cursor: string | undefined;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const batch = await prisma.fantasyTeam.findMany({
        where: { jobId },
        orderBy: { score: 'desc' },
        take: batchSize,
        ...(cursor ? { skip: 1, cursor: { id: cursor } } : {}),
      });
      if (batch.length === 0) break;
      for (const team of batch) yield team;
      cursor = batch[batch.length - 1].id;
      if (batch.length < batchSize) break;
    }
  },

  countByJob(jobId: string) {
    return prisma.fantasyTeam.count({ where: { jobId } });
  },

  async categoryBreakdown(jobId: string) {
    const grouped = await prisma.fantasyTeam.groupBy({
      by: ['category'],
      where: { jobId },
      _count: { _all: true },
    });
    return grouped.map((g) => ({ category: g.category, count: g._count._all }));
  },
};
