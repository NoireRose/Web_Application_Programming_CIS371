import type { Player } from '../types/Player';

function numberField(value: unknown): number | null | undefined {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value === 'number' && Number.isSafeInteger(value)) return value;
  if (typeof value === 'string' && /^-?(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(value.trim())) {
    const parsed = Number(value.replace(/,/g, ''));
    if (Number.isSafeInteger(parsed)) return parsed;
  }
  return undefined;
}

export function firestorePlayer(id: string, data: Record<string, unknown>): Player | null {
  const name = data.name ?? data.Name;
  const team = data.team ?? data.Team;
  const position = data.position ?? data.Position;
  if (typeof name !== 'string' || typeof team !== 'string' || typeof position !== 'string') return null;

  const number = numberField(data.number);
  const passingYards = numberField(data.passingYards ?? data['Pass Yds']);
  const rushingYards = numberField(data.rushingYards ?? data['Rush Yds']);
  const receivingYards = numberField(data.receivingYards ?? data['Rec Yds']);
  const gamesPlayed = numberField(data.gamesPlayed ?? data.G);
  const passingAttempts = numberField(data.passingAttempts ?? data['Pass Att']);
  const passingCompletions = numberField(data.passingCompletions ?? data['Pass Com']);
  const passingTouchdowns = numberField(data.passingTouchdowns ?? data['Pass TD']);
  const interceptions = numberField(data.interceptions ?? data.Int);
  const rushingAttempts = numberField(data.rushingAttempts ?? data.Rush);
  const rushingTouchdowns = numberField(data.rushingTouchdowns ?? data['Rush TD']);
  const receptions = numberField(data.receptions ?? data.Rec);
  const receivingTouchdowns = numberField(data.receivingTouchdowns ?? data['Rec TD']);
  let touchdowns = numberField(data.touchdowns);
  if (touchdowns === null) {
    if (passingTouchdowns != null && rushingTouchdowns != null && receivingTouchdowns != null) {
      touchdowns = passingTouchdowns + rushingTouchdowns + receivingTouchdowns;
    }
  }
  if (number === undefined || passingYards === undefined || rushingYards === undefined ||
      receivingYards === undefined || touchdowns === undefined ||
      [gamesPlayed, passingAttempts, passingCompletions, passingTouchdowns, interceptions,
        rushingAttempts, rushingTouchdowns, receptions, receivingTouchdowns].some(value => value === undefined)) return null;
  return {
    id, name, team, position, number, passingYards, rushingYards, receivingYards, touchdowns,
    gamesPlayed, passingAttempts, passingCompletions, passingTouchdowns, interceptions,
    rushingAttempts, rushingTouchdowns, receptions, receivingTouchdowns
  };
}
