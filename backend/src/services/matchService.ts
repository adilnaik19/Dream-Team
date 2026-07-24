import { matchRepository } from '../repositories/matchRepository';
import { playerRepository } from '../repositories/playerRepository';
import { NotFoundError } from '../utils/errors';

export const matchService = {
  list() {
    return matchRepository.list();
  },

  async getById(id: string) {
    const match = await matchRepository.findById(id);
    if (!match) throw new NotFoundError('Match not found');
    return match;
  },

  async listPlayers(matchId: string) {
    const exists = await matchRepository.exists(matchId);
    if (!exists) throw new NotFoundError('Match not found');
    return playerRepository.listByMatch(matchId);
  },
};
