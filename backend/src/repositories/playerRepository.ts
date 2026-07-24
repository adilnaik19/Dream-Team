import { prisma } from '../config/prisma';

export const playerRepository = {
  listByMatch(matchId: string) {
    return prisma.player.findMany({
      where: { matchId },
      orderBy: [{ team: 'asc' }, { battingOrder: 'asc' }],
    });
  },

  findByIds(ids: string[]) {
    return prisma.player.findMany({ where: { id: { in: ids } } });
  },

  updateFlags(id: string, data: { isLocked?: boolean; isExcluded?: boolean }) {
    return prisma.player.update({ where: { id }, data });
  },
};
