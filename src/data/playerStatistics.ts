import type { Player } from '../types/Player';

export const playerStatistics = [
  { key: 'gamesPlayed', label: 'Games played', direction: 'none' },
  { key: 'passingAttempts', label: 'Pass attempts', direction: 'higher' },
  { key: 'passingCompletions', label: 'Pass completions', direction: 'higher' },
  { key: 'passingYards', label: 'Passing yards', direction: 'higher' },
  { key: 'passingTouchdowns', label: 'Passing TDs', direction: 'higher' },
  { key: 'interceptions', label: 'Interceptions thrown', direction: 'lower' },
  { key: 'rushingAttempts', label: 'Rush attempts', direction: 'higher' },
  { key: 'rushingYards', label: 'Rushing yards', direction: 'higher' },
  { key: 'rushingTouchdowns', label: 'Rushing TDs', direction: 'higher' },
  { key: 'receptions', label: 'Receptions', direction: 'higher' },
  { key: 'receivingYards', label: 'Receiving yards', direction: 'higher' },
  { key: 'receivingTouchdowns', label: 'Receiving TDs', direction: 'higher' },
  { key: 'touchdowns', label: 'Total TDs', direction: 'higher' },
] as const satisfies ReadonlyArray<{ key: keyof Player; label: string; direction: 'higher' | 'lower' | 'none' }>;

export function availableStatistics(...players: Player[]) {
  return playerStatistics.filter(stat => players.some(player => player[stat.key] != null));
}

export function isBetterStatistic(value: number | null | undefined, other: number | null | undefined, direction: 'higher' | 'lower' | 'none') {
  if (value == null || other == null || direction === 'none') return false;
  return direction === 'higher' ? value > other : value < other;
}
