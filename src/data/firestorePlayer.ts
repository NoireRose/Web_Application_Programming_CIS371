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
  let touchdowns = numberField(data.touchdowns);
  if (touchdowns === null) {
    const passing = numberField(data['Pass TD']);
    const rushing = numberField(data['Rush TD']);
    const receiving = numberField(data['Rec TD']);
    if (passing === undefined || rushing === undefined || receiving === undefined) return null;
    if (passing !== null && rushing !== null && receiving !== null) touchdowns = passing + rushing + receiving;
  }
  if (number === undefined || passingYards === undefined || rushingYards === undefined ||
      receivingYards === undefined || touchdowns === undefined) return null;
  return { id, name, team, position, number, passingYards, rushingYards, receivingYards, touchdowns };
}
