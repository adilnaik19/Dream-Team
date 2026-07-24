import { prisma } from '../config/prisma';

export const matchRepository = {
  list() {
    return prisma.match.findMany({
      orderBy: { startTime: 'asc' },
      include: { _count: { select: { players: true } } },
    });
  },

  findById(id: string) {
    return prisma.match.findUnique({
      where: { id },
      include: { players: { orderBy: [{ team: 'asc' }, { battingOrder: 'asc' }] } },
    });
  },

  exists(id: string) {
    return prisma.match.count({ where: { id } }).then((c) => c > 0);
  },
};
