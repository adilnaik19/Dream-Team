import { TeamCategory } from './types';

export const CATEGORY_LABELS: Record<TeamCategory, string> = {
  SAFE: 'Safe',
  BALANCED: 'Balanced',
  DIFFERENTIAL: 'Differential',
  GRAND_LEAGUE: 'Grand League',
  HIGH_RISK: 'High Risk',
  LOW_RISK: 'Low Risk',
};

export const CATEGORY_COLORS: Record<TeamCategory, string> = {
  SAFE: 'bg-accent-green/15 text-accent-green',
  BALANCED: 'bg-brand/15 text-brand-hover',
  DIFFERENTIAL: 'bg-accent-purple/15 text-accent-purple',
  GRAND_LEAGUE: 'bg-accent-amber/15 text-accent-amber',
  HIGH_RISK: 'bg-accent-red/15 text-accent-red',
  LOW_RISK: 'bg-accent-cyan/15 text-accent-cyan',
};

export const ROLE_COLORS: Record<string, string> = {
  WK: 'bg-accent-amber/15 text-accent-amber',
  BAT: 'bg-brand/15 text-brand-hover',
  AR: 'bg-accent-purple/15 text-accent-purple',
  BOWL: 'bg-accent-green/15 text-accent-green',
};

export function fmt(value: number, digits = 1): string {
  return Number.isFinite(value) ? value.toFixed(digits) : '-';
}
