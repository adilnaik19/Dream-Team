import { prisma } from '../config/prisma';
import { teamRepository } from '../repositories/teamRepository';

/**
 * Aggregate statistics for a completed generation job, powering the dashboard
 * charts (role distribution, team split, credit usage, C/VC exposure).
 */
export const statsService = {
  async jobStats(jobId: string) {
    const total = await teamRepository.countByJob(jobId);
    if (total === 0) {
      return { total: 0, categories: [], captains: [], viceCaptains: [], playerExposure: [] };
    }

    const [categories, aggregates] = await Promise.all([
      teamRepository.categoryBreakdown(jobId),
      prisma.fantasyTeam.aggregate({
        where: { jobId },
        _avg: { credits: true, projectedPoints: true, score: true, riskScore: true },
        _max: { credits: true, projectedPoints: true, score: true },
        _min: { credits: true, projectedPoints: true, score: true },
      }),
    ]);

    const [captains, viceCaptains] = await Promise.all([
      prisma.fantasyTeam.groupBy({
        by: ['captainId'],
        where: { jobId },
        _count: { _all: true },
        orderBy: { _count: { captainId: 'desc' } },
        take: 15,
      }),
      prisma.fantasyTeam.groupBy({
        by: ['viceCaptainId'],
        where: { jobId },
        _count: { _all: true },
        orderBy: { _count: { viceCaptainId: 'desc' } },
        take: 15,
      }),
    ]);

    return {
      total,
      averages: aggregates._avg,
      max: aggregates._max,
      min: aggregates._min,
      categories,
      captains: captains.map((c) => ({
        playerId: c.captainId,
        count: c._count._all,
        exposure: Number(((c._count._all / total) * 100).toFixed(1)),
      })),
      viceCaptains: viceCaptains.map((c) => ({
        playerId: c.viceCaptainId,
        count: c._count._all,
        exposure: Number(((c._count._all / total) * 100).toFixed(1)),
      })),
    };
  },
};
