'use client';

import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { GeneratedTeam, Player } from '@/lib/types';
import { CATEGORY_LABELS } from '@/lib/format';

const PALETTE = ['#1f6feb', '#a371f7', '#2ea043', '#d29922', '#f85149', '#39c5cf'];

interface ChartsProps {
  teams: GeneratedTeam[];
  playersById: Map<string, Player>;
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card p-4">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">{title}</h3>
      <div className="h-56">{children}</div>
    </div>
  );
}

export function Charts({ teams, playersById }: ChartsProps) {
  const roleAvg = useMemo(() => {
    if (teams.length === 0) return [];
    const totals = { WK: 0, BAT: 0, AR: 0, BOWL: 0 };
    for (const t of teams) {
      totals.WK += t.roleCounts.WK;
      totals.BAT += t.roleCounts.BAT;
      totals.AR += t.roleCounts.AR;
      totals.BOWL += t.roleCounts.BOWL;
    }
    return (['WK', 'BAT', 'AR', 'BOWL'] as const).map((r) => ({
      name: r,
      value: Number((totals[r] / teams.length).toFixed(2)),
    }));
  }, [teams]);

  const splitDist = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of teams) {
      const key = `${t.teamACount}-${t.teamBCount}`;
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return [...map.entries()].sort().map(([name, value]) => ({ name, value }));
  }, [teams]);

  const creditHist = useMemo(() => {
    const buckets = new Map<string, number>();
    for (const t of teams) {
      const b = (Math.floor(t.credits * 2) / 2).toFixed(1);
      buckets.set(b, (buckets.get(b) ?? 0) + 1);
    }
    return [...buckets.entries()]
      .sort((a, b) => Number(a[0]) - Number(b[0]))
      .map(([name, value]) => ({ name, value }));
  }, [teams]);

  const categoryDist = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of teams) map.set(t.category, (map.get(t.category) ?? 0) + 1);
    return [...map.entries()].map(([name, value]) => ({
      name: CATEGORY_LABELS[name as keyof typeof CATEGORY_LABELS] ?? name,
      value,
    }));
  }, [teams]);

  const captainExposure = useMemo(
    () => exposure(teams, playersById, 'captainId'),
    [teams, playersById],
  );
  const viceExposure = useMemo(
    () => exposure(teams, playersById, 'viceCaptainId'),
    [teams, playersById],
  );

  if (teams.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
      <ChartCard title="Avg Role Distribution">
        <ResponsiveContainer>
          <BarChart data={roleAvg}>
            <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
            <YAxis stroke="#64748b" fontSize={11} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#1c2431' }} />
            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
              {roleAvg.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Team Split Distribution">
        <ResponsiveContainer>
          <BarChart data={splitDist}>
            <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
            <YAxis stroke="#64748b" fontSize={11} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#1c2431' }} />
            <Bar dataKey="value" fill="#1f6feb" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Credit Usage">
        <ResponsiveContainer>
          <BarChart data={creditHist}>
            <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
            <YAxis stroke="#64748b" fontSize={11} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#1c2431' }} />
            <Bar dataKey="value" fill="#2ea043" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Category Mix">
        <ResponsiveContainer>
          <PieChart>
            <Pie data={categoryDist} dataKey="value" nameKey="name" outerRadius={80} label>
              {categoryDist.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Captain Exposure (%)">
        <ResponsiveContainer>
          <BarChart data={captainExposure} layout="vertical" margin={{ left: 20 }}>
            <XAxis type="number" stroke="#64748b" fontSize={11} />
            <YAxis type="category" dataKey="name" stroke="#64748b" fontSize={10} width={70} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#1c2431' }} />
            <Bar dataKey="value" fill="#d29922" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Vice-Captain Exposure (%)">
        <ResponsiveContainer>
          <BarChart data={viceExposure} layout="vertical" margin={{ left: 20 }}>
            <XAxis type="number" stroke="#64748b" fontSize={11} />
            <YAxis type="category" dataKey="name" stroke="#64748b" fontSize={10} width={70} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: '#1c2431' }} />
            <Bar dataKey="value" fill="#39c5cf" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}

const tooltipStyle = {
  backgroundColor: '#161b22',
  border: '1px solid #2b3440',
  borderRadius: 8,
  color: '#e2e8f0',
  fontSize: 12,
};

function exposure(
  teams: GeneratedTeam[],
  playersById: Map<string, Player>,
  key: 'captainId' | 'viceCaptainId',
) {
  const map = new Map<string, number>();
  for (const t of teams) map.set(t[key], (map.get(t[key]) ?? 0) + 1);
  return [...map.entries()]
    .map(([id, count]) => ({
      name: playersById.get(id)?.name ?? id,
      value: Number(((count / teams.length) * 100).toFixed(1)),
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);
}
