'use client';

import type { GeneratedTeam, Player } from '@/lib/types';
import { fmt } from '@/lib/format';
import { CategoryBadge, RoleBadge } from './ui/Badges';

interface TeamCardProps {
  team: GeneratedTeam;
  rank: number;
  playersById: Map<string, Player>;
  teamALabel: string;
  teamBLabel: string;
  /** Optional reference team to compute common / differential players against. */
  referenceIds?: Set<string>;
}

export function TeamCard({
  team,
  rank,
  playersById,
  teamALabel,
  teamBLabel,
  referenceIds,
}: TeamCardProps) {
  const captain = playersById.get(team.captainId);
  const vice = playersById.get(team.viceCaptainId);
  const roster = team.playerIds
    .map((id) => playersById.get(id))
    .filter((p): p is Player => Boolean(p))
    .sort((a, b) => b.projectedPoints - a.projectedPoints);

  let common: number | null = null;
  if (referenceIds) {
    common = team.playerIds.filter((id) => referenceIds.has(id)).length;
  }

  return (
    <div className="card animate-fade-in p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-500">#{rank}</span>
          <CategoryBadge category={team.category} />
        </div>
        <div className="text-right">
          <div className="text-lg font-bold text-white">{fmt(team.score, 1)}</div>
          <div className="text-xs text-slate-500">score</div>
        </div>
      </div>

      <div className="mb-3 grid grid-cols-2 gap-2 text-sm">
        <Kv
          label="Captain (2×)"
          value={captain?.name ?? team.captainId}
          accent="text-accent-amber"
        />
        <Kv
          label="Vice (1.5×)"
          value={vice?.name ?? team.viceCaptainId}
          accent="text-accent-cyan"
        />
        <Kv label="Projected" value={fmt(team.projectedPoints, 1)} />
        <Kv label="Credits" value={fmt(team.credits, 1)} />
      </div>

      <div className="mb-3 flex flex-wrap gap-2 text-xs">
        <span className="badge bg-surface-overlay text-slate-300">
          {teamALabel} {team.teamACount}–{team.teamBCount} {teamBLabel}
        </span>
        <span className="badge bg-surface-overlay text-slate-300">
          WK {team.roleCounts.WK} · BAT {team.roleCounts.BAT} · AR {team.roleCounts.AR} · BOWL{' '}
          {team.roleCounts.BOWL}
        </span>
        <span className="badge bg-surface-overlay text-slate-300">
          Risk {fmt(team.riskScore, 1)}
        </span>
        {common !== null && (
          <span className="badge bg-brand/15 text-brand-hover">
            {common} common · {11 - common} diff
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {roster.map((p) => {
          const isC = p.id === team.captainId;
          const isVc = p.id === team.viceCaptainId;
          return (
            <span
              key={p.id}
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs ${
                isC
                  ? 'border-accent-amber/40 bg-accent-amber/10 text-accent-amber'
                  : isVc
                    ? 'border-accent-cyan/40 bg-accent-cyan/10 text-accent-cyan'
                    : 'border-surface-border bg-surface text-slate-300'
              }`}
            >
              <RoleBadge role={p.role} />
              {p.name}
              {isC && <b>C</b>}
              {isVc && <b>VC</b>}
            </span>
          );
        })}
      </div>
    </div>
  );
}

function Kv({
  label,
  value,
  accent = 'text-slate-100',
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div>
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`font-medium ${accent}`}>{value}</div>
    </div>
  );
}
