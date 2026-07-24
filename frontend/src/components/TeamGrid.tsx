'use client';

import { useMemo, useState } from 'react';
import type { GeneratedTeam, Player } from '@/lib/types';
import { TeamCard } from './TeamCard';

interface TeamGridProps {
  teams: GeneratedTeam[];
  playersById: Map<string, Player>;
  teamALabel: string;
  teamBLabel: string;
}

const PAGE = 24;

export function TeamGrid({ teams, playersById, teamALabel, teamBLabel }: TeamGridProps) {
  const [query, setQuery] = useState('');
  const [visible, setVisible] = useState(PAGE);
  const [sort, setSort] = useState<'score' | 'projected' | 'credits' | 'risk'>('score');

  const referenceIds = useMemo(() => (teams[0] ? new Set(teams[0].playerIds) : undefined), [teams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = teams;
    if (q) {
      list = teams.filter((t) => {
        const names = t.playerIds
          .map((id) => playersById.get(id)?.name.toLowerCase() ?? '')
          .join(' ');
        const cap = playersById.get(t.captainId)?.name.toLowerCase() ?? '';
        const vc = playersById.get(t.viceCaptainId)?.name.toLowerCase() ?? '';
        return (
          names.includes(q) ||
          cap.includes(q) ||
          vc.includes(q) ||
          t.category.toLowerCase().includes(q) ||
          String(t.credits).includes(q) ||
          String(Math.round(t.projectedPoints)).includes(q)
        );
      });
    }
    const sorted = [...list].sort((a, b) => {
      switch (sort) {
        case 'projected':
          return b.projectedPoints - a.projectedPoints;
        case 'credits':
          return b.credits - a.credits;
        case 'risk':
          return a.riskScore - b.riskScore;
        default:
          return b.score - a.score;
      }
    });
    return sorted;
  }, [teams, query, sort, playersById]);

  const shown = filtered.slice(0, visible);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          className="input max-w-sm"
          placeholder="Search by player, captain, credit, score…"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setVisible(PAGE);
          }}
        />
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">{filtered.length} teams</span>
          <select
            className="input w-auto"
            value={sort}
            onChange={(e) => setSort(e.target.value as typeof sort)}
          >
            <option value="score">Sort: Score</option>
            <option value="projected">Sort: Projected</option>
            <option value="credits">Sort: Credits</option>
            <option value="risk">Sort: Lowest risk</option>
          </select>
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="card p-10 text-center text-slate-500">
          No teams to show. Adjust the filters and generate.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {shown.map((team, i) => (
            <TeamCard
              key={team.fingerprint}
              team={team}
              rank={filtered.indexOf(team) + 1}
              playersById={playersById}
              teamALabel={teamALabel}
              teamBLabel={teamBLabel}
              referenceIds={i === 0 && !query ? undefined : referenceIds}
            />
          ))}
        </div>
      )}

      {visible < filtered.length && (
        <div className="flex justify-center">
          <button className="btn-ghost" onClick={() => setVisible((v) => v + PAGE)}>
            Load more ({filtered.length - visible} remaining)
          </button>
        </div>
      )}
    </div>
  );
}
