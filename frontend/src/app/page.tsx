'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import type { GenerationConfig, GenerationResult, Match, Player } from '@/lib/types';
import { fmt } from '@/lib/format';
import { LoginGate } from '@/components/LoginGate';
import { Navbar } from '@/components/Navbar';
import { MatchHeader } from '@/components/MatchHeader';
import { FilterPanel } from '@/components/FilterPanel';
import { PlayerPool } from '@/components/PlayerPool';
import { TeamGrid } from '@/components/TeamGrid';
import { Charts } from '@/components/Charts';
import { ExportButtons } from '@/components/ExportButtons';
import { StatCard } from '@/components/ui/StatCard';

export default function Home() {
  return (
    <LoginGate>
      <Navbar />
      <Dashboard />
    </LoginGate>
  );
}

function Dashboard() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [matchId, setMatchId] = useState<string>('');
  const [match, setMatch] = useState<Match | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);

  const [config, setConfig] = useState<GenerationConfig>({ count: 30, maxCommonPlayers: 9 });
  const [locked, setLocked] = useState<Set<string>>(new Set());
  const [excluded, setExcluded] = useState<Set<string>>(new Set());

  const [result, setResult] = useState<GenerationResult | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load matches once.
  useEffect(() => {
    api
      .listMatches()
      .then((res) => {
        setMatches(res.data);
        if (res.data[0]) setMatchId(res.data[0].id);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load matches'));
  }, []);

  // Load selected match + players.
  useEffect(() => {
    if (!matchId) return;
    setResult(null);
    setLocked(new Set());
    setExcluded(new Set());
    Promise.all([api.getMatch(matchId), api.listPlayers(matchId)])
      .then(([m, p]) => {
        setMatch(m.data);
        setPlayers(p.data);
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load match'));
  }, [matchId]);

  const playersById = useMemo(() => new Map(players.map((p) => [p.id, p])), [players]);

  const toggle = (setter: typeof setLocked) => (id: string) =>
    setter((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const onGenerate = useCallback(async () => {
    if (!matchId) return;
    setGenerating(true);
    setError(null);
    try {
      const res = await api.generate(matchId, {
        ...config,
        lockedPlayerIds: [...locked],
        excludedPlayerIds: [...excluded],
      });
      setResult(res.data);
    } catch (e) {
      if (e instanceof ApiError) {
        const detail = Array.isArray(e.details)
          ? ` (${e.details.map((d: { message: string }) => d.message).join('; ')})`
          : '';
        setError(`${e.message}${detail}`);
      } else {
        setError(e instanceof Error ? e.message : 'Generation failed');
      }
      setResult(null);
    } finally {
      setGenerating(false);
    }
  }, [matchId, config, locked, excluded]);

  const teams = result?.teams ?? [];

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-6">
      {matches.length > 1 && (
        <select
          className="input max-w-xs"
          value={matchId}
          onChange={(e) => setMatchId(e.target.value)}
        >
          {matches.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      )}

      {match && <MatchHeader match={match} />}

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="Players" value={players.length} hint="Confirmed Playing XI" />
        <StatCard
          label="Teams Generated"
          value={result?.totalGenerated ?? 0}
          accent="text-brand-hover"
          hint={
            result ? `${result.totalExplored.toLocaleString()} nodes explored` : 'Not generated yet'
          }
        />
        <StatCard
          label="Top Score"
          value={teams[0] ? fmt(teams[0].score, 1) : '—'}
          accent="text-accent-green"
        />
        <StatCard
          label="Gen Time"
          value={result ? `${result.elapsedMs} ms` : '—'}
          accent="text-accent-purple"
          hint={result?.truncated ? 'Capped at requested count' : undefined}
        />
      </div>

      {error && (
        <div className="card border-accent-red/40 bg-accent-red/10 p-4 text-sm text-accent-red">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_1fr]">
        <div className="space-y-6">
          {match && (
            <FilterPanel
              config={config}
              teamALabel={match.teamA}
              teamBLabel={match.teamB}
              lockedCount={locked.size}
              excludedCount={excluded.size}
              generating={generating}
              onChange={(patch) => setConfig((c) => ({ ...c, ...patch }))}
              onGenerate={onGenerate}
            />
          )}
        </div>

        <div className="space-y-6">
          {match && (
            <PlayerPool
              players={players}
              teamALabel={match.teamA}
              teamBLabel={match.teamB}
              locked={locked}
              excluded={excluded}
              onToggleLock={toggle(setLocked)}
              onToggleExclude={toggle(setExcluded)}
            />
          )}

          {teams.length > 0 && (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Generated Teams</h2>
                <ExportButtons teams={teams} playersById={playersById} />
              </div>
              <Charts teams={teams} playersById={playersById} />
              {match && (
                <TeamGrid
                  teams={teams}
                  playersById={playersById}
                  teamALabel={match.teamA}
                  teamBLabel={match.teamB}
                />
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
