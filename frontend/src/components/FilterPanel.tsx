'use client';

import type { GenerationConfig, PlayerRole, TeamCategory, TeamSide } from '@/lib/types';
import { CATEGORY_LABELS } from '@/lib/format';

interface FilterPanelProps {
  config: GenerationConfig;
  teamALabel: string;
  teamBLabel: string;
  lockedCount: number;
  excludedCount: number;
  generating: boolean;
  onChange: (patch: Partial<GenerationConfig>) => void;
  onGenerate: () => void;
}

const ROLES: PlayerRole[] = ['WK', 'BAT', 'AR', 'BOWL'];
const CATEGORIES: (TeamCategory | 'ANY')[] = [
  'ANY',
  'SAFE',
  'BALANCED',
  'DIFFERENTIAL',
  'GRAND_LEAGUE',
  'HIGH_RISK',
  'LOW_RISK',
];

export function FilterPanel({
  config,
  teamALabel,
  teamBLabel,
  lockedCount,
  excludedCount,
  generating,
  onChange,
  onGenerate,
}: FilterPanelProps) {
  const setRole = (role: PlayerRole, key: 'min' | 'max', value: number) => {
    const roleBounds = { ...(config.roleBounds ?? {}) };
    roleBounds[role] = { min: 1, max: 8, ...(roleBounds[role] ?? {}), [key]: value };
    onChange({ roleBounds });
  };

  const setTeam = (side: TeamSide, key: 'min' | 'max', value: number) => {
    const teamBounds = { ...(config.teamBounds ?? {}) };
    teamBounds[side] = { min: 1, max: 10, ...(teamBounds[side] ?? {}), [key]: value };
    onChange({ teamBounds });
  };

  const num = (v: string) => (v === '' ? undefined : Number(v));

  return (
    <div className="card space-y-5 p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-300">Filters</h2>
        <span className="text-xs text-slate-500">
          {lockedCount} locked • {excludedCount} excluded
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Teams to generate">
          <input
            type="number"
            className="input"
            min={1}
            max={100000}
            value={config.count ?? 20}
            onChange={(e) => onChange({ count: Number(e.target.value) })}
          />
        </Field>
        <Field label="Max common players">
          <input
            type="number"
            className="input"
            min={0}
            max={11}
            value={config.maxCommonPlayers ?? 11}
            onChange={(e) => onChange({ maxCommonPlayers: Number(e.target.value) })}
          />
        </Field>
      </div>

      <div>
        <label className="label">Credit range</label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            className="input"
            placeholder="Min"
            value={config.minCredits ?? ''}
            onChange={(e) => onChange({ minCredits: num(e.target.value) })}
          />
          <span className="text-slate-500">–</span>
          <input
            type="number"
            className="input"
            placeholder="100"
            value={config.maxCredits ?? ''}
            onChange={(e) => onChange({ maxCredits: num(e.target.value) })}
          />
        </div>
      </div>

      <div>
        <label className="label">Role bounds (min–max)</label>
        <div className="space-y-2">
          {ROLES.map((role) => (
            <div key={role} className="flex items-center gap-2">
              <span className="w-12 text-xs font-medium text-slate-400">{role}</span>
              <input
                type="number"
                className="input"
                min={0}
                max={11}
                value={config.roleBounds?.[role]?.min ?? 1}
                onChange={(e) => setRole(role, 'min', Number(e.target.value))}
              />
              <span className="text-slate-500">–</span>
              <input
                type="number"
                className="input"
                min={0}
                max={11}
                value={config.roleBounds?.[role]?.max ?? 8}
                onChange={(e) => setRole(role, 'max', Number(e.target.value))}
              />
            </div>
          ))}
        </div>
      </div>

      <div>
        <label className="label">Team split (min–max)</label>
        {(['A', 'B'] as TeamSide[]).map((side) => (
          <div key={side} className="mb-2 flex items-center gap-2">
            <span className="w-20 truncate text-xs font-medium text-slate-400">
              {side === 'A' ? teamALabel : teamBLabel}
            </span>
            <input
              type="number"
              className="input"
              min={0}
              max={11}
              value={config.teamBounds?.[side]?.min ?? 1}
              onChange={(e) => setTeam(side, 'min', Number(e.target.value))}
            />
            <span className="text-slate-500">–</span>
            <input
              type="number"
              className="input"
              min={0}
              max={11}
              value={config.teamBounds?.[side]?.max ?? 10}
              onChange={(e) => setTeam(side, 'max', Number(e.target.value))}
            />
          </div>
        ))}
      </div>

      <div>
        <label className="label">Selection % window</label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            className="input"
            placeholder="0"
            value={config.minSelectionPct ?? ''}
            onChange={(e) => onChange({ minSelectionPct: num(e.target.value) })}
          />
          <span className="text-slate-500">–</span>
          <input
            type="number"
            className="input"
            placeholder="100"
            value={config.maxSelectionPct ?? ''}
            onChange={(e) => onChange({ maxSelectionPct: num(e.target.value) })}
          />
        </div>
      </div>

      <div>
        <label className="label">Diversity focus</label>
        <select
          className="input"
          value={config.category ?? 'ANY'}
          onChange={(e) =>
            onChange({
              category: e.target.value === 'ANY' ? undefined : (e.target.value as TeamCategory),
            })
          }
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c === 'ANY' ? 'Any (mixed)' : CATEGORY_LABELS[c]}
            </option>
          ))}
        </select>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-surface-border bg-surface"
          checked={config.expandCaptaincy ?? false}
          onChange={(e) => onChange({ expandCaptaincy: e.target.checked })}
        />
        Expand every Captain / Vice-Captain pair
      </label>

      <button className="btn-primary w-full" onClick={onGenerate} disabled={generating}>
        {generating ? 'Generating…' : 'Generate Teams'}
      </button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}
