import { test } from 'node:test';
import assert from 'node:assert/strict';
import { playersToCsv } from './export-players.mjs';

const player = {
  id: 101, name: 'Taylor "T" Smith', team: 'Grand Valley, State', position: 'QB',
  number: 12, passingYards: 800, rushingYards: -15, receivingYards: 0, touchdowns: 3
};

test('exports season and player fields with CSV escaping and signed yards', () => {
  const csv = playersToCsv({ season: 2026, players: [player] });
  assert.equal(csv,
    'season,id,name,team,position,number,passingYards,rushingYards,receivingYards,touchdowns,sourceUrl\r\n' +
    '2026,101,"Taylor ""T"" Smith","Grand Valley, State",QB,12,800,-15,0,3,\r\n');
});

test('rejects duplicate IDs, missing stats, and invalid source URLs', () => {
  assert.throws(() => playersToCsv({ season: 2026, players: [player, player] }), /unique positive integer id/);
  assert.throws(() => playersToCsv({ season: 2026, players: [{ ...player, touchdowns: undefined }] }), /touchdowns/);
  assert.throws(() => playersToCsv({ season: 2026, players: [{ ...player, sourceUrl: 'http://example.com' }] }), /HTTPS/);
});

test('accepts a future season and preserves the source URL', () => {
  const csv = playersToCsv({ season: 2027, players: [{ ...player, sourceUrl: 'https://example.com/player' }] });
  assert.match(csv, /\r\n2027,101,/);
  assert.match(csv, /https:\/\/example\.com\/player\r\n$/);
});
