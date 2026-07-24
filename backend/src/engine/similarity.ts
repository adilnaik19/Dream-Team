/**
 * Team-similarity utilities. A team is identified by the sorted set of its
 * player ids (its "fingerprint"). Two teams are considered too similar when
 * they share more than `maxCommonPlayers` players.
 */

export function fingerprint(playerIds: string[]): string {
  return [...playerIds].sort().join('|');
}

/** Number of players shared by two teams. */
export function commonPlayers(a: string[], b: string[]): number {
  const setA = new Set(a);
  let common = 0;
  for (const id of b) if (setA.has(id)) common += 1;
  return common;
}

/**
 * A rolling diversity guard. Accepts a team only if it does not share more than
 * `maxCommonPlayers` players with any previously accepted team.
 */
export class SimilarityGuard {
  private readonly accepted: Set<string>[] = [];
  private readonly seenFingerprints = new Set<string>();

  constructor(private readonly maxCommonPlayers: number) {}

  /** Returns true and records the team when it is sufficiently different. */
  tryAccept(playerIds: string[]): boolean {
    const fp = fingerprint(playerIds);
    if (this.seenFingerprints.has(fp)) return false;

    const candidate = new Set(playerIds);
    for (const existing of this.accepted) {
      let common = 0;
      for (const id of candidate) if (existing.has(id)) common += 1;
      if (common > this.maxCommonPlayers) return false;
    }

    this.accepted.push(candidate);
    this.seenFingerprints.add(fp);
    return true;
  }

  get size(): number {
    return this.accepted.length;
  }
}
