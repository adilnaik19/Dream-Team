import { CATEGORY_COLORS, CATEGORY_LABELS, ROLE_COLORS } from '@/lib/format';
import type { PlayerRole, TeamCategory } from '@/lib/types';

export function CategoryBadge({ category }: { category: TeamCategory }) {
  return <span className={`badge ${CATEGORY_COLORS[category]}`}>{CATEGORY_LABELS[category]}</span>;
}

export function RoleBadge({ role }: { role: PlayerRole }) {
  return (
    <span className={`badge ${ROLE_COLORS[role] ?? 'bg-surface-overlay text-slate-300'}`}>
      {role}
    </span>
  );
}

export function TeamBadge({ side, label }: { side: 'A' | 'B'; label?: string }) {
  const color = side === 'A' ? 'bg-brand/15 text-brand-hover' : 'bg-accent-red/15 text-accent-red';
  return <span className={`badge ${color}`}>{label ?? `Team ${side}`}</span>;
}
