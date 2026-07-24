'use client';

import { useMemo, useState } from 'react';
import type { Player } from '@/lib/types';
import { RoleBadge } from './ui/Badges';

interface PlayerPoolProps {
  players: Player[];
  teamALabel: string;
  teamBLabel: string;
  locked: Set<string>;
  excluded: Set<string>;
  onToggleLock: (id: string) => void;
  onToggleExclude: (id: string) => void;
}

export function PlayerPool({
  players,
  teamALabel,
  teamBLabel,
  locked,
  excluded,
  onToggleLock,
  onToggleExclude,
}: PlayerPoolProps) {
  const [filter, setFilter] = useState('');

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return players;
    return players.filter(
      (p) => p.name.toLowerCase().includes(q) || p.role.toLowerCase().includes(q),
    );
  }, [players, filter]);

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">
          Playing XI Pool <span className="text-slate-500">({players.length})</span>
        </h2>
        <input
          className="input max-w-[200px]"
          placeholder="Search players…"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>

      <div className="max-h-[520px] overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-surface-raised text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="px-2 py-2">Player</th>
              <th className="px-2 py-2">Role</th>
              <th className="px-2 py-2 text-right">Cr</th>
              <th className="px-2 py-2 text-right">Sel%</th>
              <th className="px-2 py-2 text-right">Pts</th>
              <th className="px-2 py-2 text-center">Lock</th>
              <th className="px-2 py-2 text-center">Excl</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => {
              const isLocked = locked.has(p.id);
              const isExcluded = excluded.has(p.id);
              return (
                <tr
                  key={p.id}
                  className={`border-t border-surface-border/60 transition-colors hover:bg-surface-overlay/50 ${
                    isExcluded ? 'opacity-40' : ''
                  }`}
                >
                  <td className="px-2 py-2">
                    <div className="font-medium text-slate-100">{p.name}</div>
                    <div className="text-xs text-slate-500">
                      {p.team === 'A' ? teamALabel : teamBLabel}
                    </div>
                  </td>
                  <td className="px-2 py-2">
                    <RoleBadge role={p.role} />
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">{p.credits.toFixed(1)}</td>
                  <td className="px-2 py-2 text-right tabular-nums text-slate-400">
                    {p.selectionPct}%
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">{p.projectedPoints}</td>
                  <td className="px-2 py-2 text-center">
                    <button
                      className={`badge ${isLocked ? 'bg-accent-green/20 text-accent-green' : 'bg-surface-overlay text-slate-500'}`}
                      onClick={() => onToggleLock(p.id)}
                      aria-label="Toggle lock"
                    >
                      {isLocked ? '🔒' : '○'}
                    </button>
                  </td>
                  <td className="px-2 py-2 text-center">
                    <button
                      className={`badge ${isExcluded ? 'bg-accent-red/20 text-accent-red' : 'bg-surface-overlay text-slate-500'}`}
                      onClick={() => onToggleExclude(p.id)}
                      aria-label="Toggle exclude"
                    >
                      {isExcluded ? '✕' : '○'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
