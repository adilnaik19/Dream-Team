'use client';

import type { GeneratedTeam, Player } from '@/lib/types';

interface ExportButtonsProps {
  teams: GeneratedTeam[];
  playersById: Map<string, Player>;
}

function rowsFor(teams: GeneratedTeam[], playersById: Map<string, Player>) {
  const name = (id: string) => playersById.get(id)?.name ?? id;
  return teams.map((t, i) => ({
    rank: i + 1,
    captain: name(t.captainId),
    viceCaptain: name(t.viceCaptainId),
    players: t.playerIds.map(name),
    credits: t.credits,
    projectedPoints: t.projectedPoints,
    score: t.score,
    teamSplit: `${t.teamACount}-${t.teamBCount}`,
    roleSplit: `WK:${t.roleCounts.WK} BAT:${t.roleCounts.BAT} AR:${t.roleCounts.AR} BOWL:${t.roleCounts.BOWL}`,
    riskScore: t.riskScore,
    category: t.category,
  }));
}

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ExportButtons({ teams, playersById }: ExportButtonsProps) {
  const disabled = teams.length === 0;

  const exportCsv = () => {
    const rows = rowsFor(teams, playersById);
    const headers = [
      'Rank',
      'Captain',
      'ViceCaptain',
      'Players',
      'Credits',
      'ProjectedPoints',
      'Score',
      'TeamSplit',
      'RoleSplit',
      'RiskScore',
      'Category',
    ];
    const esc = (v: string | number) => {
      const s = String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const body = rows
      .map((r) =>
        [
          r.rank,
          esc(r.captain),
          esc(r.viceCaptain),
          esc(r.players.join(' | ')),
          r.credits,
          r.projectedPoints,
          r.score,
          r.teamSplit,
          r.roleSplit,
          r.riskScore,
          r.category,
        ].join(','),
      )
      .join('\n');
    download('dream-team.csv', headers.join(',') + '\n' + body, 'text/csv');
  };

  const exportJson = () => {
    download(
      'dream-team.json',
      JSON.stringify(rowsFor(teams, playersById), null, 2),
      'application/json',
    );
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-slate-500">Export:</span>
      <button className="btn-ghost px-3 py-1.5 text-xs" onClick={exportCsv} disabled={disabled}>
        CSV
      </button>
      <button className="btn-ghost px-3 py-1.5 text-xs" onClick={exportJson} disabled={disabled}>
        JSON
      </button>
      <span
        className="text-xs text-slate-600"
        title="Excel and PDF export are available via the backend /export endpoint on persisted async jobs."
      >
        Excel / PDF via API
      </span>
    </div>
  );
}
