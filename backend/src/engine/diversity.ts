import { TeamScoreBreakdown } from './scoring';
import { TeamCategory } from './types';

/**
 * Thresholds used to bucket teams into diversity categories. Tuned for the
 * 0-100 ownership scale and a typical 0-10 risk-rating scale.
 */
const SELECTION_HIGH = 60; // avg ownership above this => "safe"/popular
const SELECTION_LOW = 40; // avg ownership below this => "differential"
const RISK_HIGH = 4.2; // avg risk rating above this => "high risk"
const RISK_LOW = 3.2; // avg risk rating below this => "low risk"

/**
 * Classify a team into its primary diversity category based on its ownership and
 * risk metrics. The ordering matters: the most specific/aggressive buckets win.
 */
export function classifyTeam(metrics: TeamScoreBreakdown): TeamCategory {
  const { avgSelectionPct, riskScore, differentialScore } = metrics;

  // Grand-league: aggressive, low-owned, higher variance punts.
  if (avgSelectionPct < SELECTION_LOW && riskScore >= RISK_HIGH) {
    return 'GRAND_LEAGUE';
  }
  if (differentialScore >= 100 - SELECTION_LOW) {
    return 'DIFFERENTIAL';
  }
  if (avgSelectionPct >= SELECTION_HIGH && riskScore <= RISK_LOW) {
    return 'SAFE';
  }
  if (riskScore >= RISK_HIGH) {
    return 'HIGH_RISK';
  }
  if (riskScore <= RISK_LOW) {
    return 'LOW_RISK';
  }
  return 'BALANCED';
}

/**
 * Whether a team matches a requested category focus. When no focus is provided
 * every team qualifies.
 */
export function matchesCategory(
  category: TeamCategory | undefined,
  metrics: TeamScoreBreakdown,
): boolean {
  if (!category) return true;
  const actual = classifyTeam(metrics);
  if (actual === category) return true;

  // Allow overlap for the broader risk buckets so category-targeted runs still
  // return enough teams.
  if (category === 'HIGH_RISK') return metrics.riskScore >= RISK_HIGH;
  if (category === 'LOW_RISK') return metrics.riskScore <= RISK_LOW;
  if (category === 'SAFE') return metrics.avgSelectionPct >= SELECTION_HIGH;
  if (category === 'DIFFERENTIAL') return metrics.avgSelectionPct < SELECTION_LOW;
  return false;
}

export const ALL_CATEGORIES: readonly TeamCategory[] = [
  'SAFE',
  'BALANCED',
  'DIFFERENTIAL',
  'GRAND_LEAGUE',
  'HIGH_RISK',
  'LOW_RISK',
];
