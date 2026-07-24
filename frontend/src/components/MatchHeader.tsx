import type { Match } from '@/lib/types';

export function MatchHeader({ match }: { match: Match }) {
  return (
    <div className="card overflow-hidden">
      <div className="bg-gradient-to-r from-brand-muted/40 to-accent-purple/20 px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-slate-300">
              {match.matchType} • {match.status}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-white">
              {match.teamA} <span className="text-slate-400">vs</span> {match.teamB}
            </h1>
          </div>
          <div className="flex items-center gap-3 text-4xl font-black text-white/90">
            <span>{match.teamA.slice(0, 3).toUpperCase()}</span>
            <span className="text-slate-500 text-xl">×</span>
            <span>{match.teamB.slice(0, 3).toUpperCase()}</span>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-px bg-surface-border sm:grid-cols-3">
        <Info label="Venue" value={match.venue} />
        <Info label="Toss" value={match.toss ?? 'Not announced'} />
        <Info label="Start" value={new Date(match.startTime).toLocaleString()} />
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface-raised px-6 py-3">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-0.5 text-sm text-slate-200">{value}</p>
    </div>
  );
}
