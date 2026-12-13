import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFerris, parseSidearm } from './collect-players.mjs';
import { playersToCsv } from './export-players.mjs';

const row = (id, fields) => `<tr><th><a data-player-id="${id}">Player</a></th>${Object.entries(fields)
  .map(([label, value]) => `<td data-label="${label}">${value}</td>`).join('')}</tr>`;
const section = (name, rows) => `<div id="${name}"><table><tbody>${rows}</tbody></table></div>`;
const stats = `<h1>2026 Football Cumulative Statistics</h1>
  ${section('individual-offense-passing', row('1', { YDS: 100, ATT: 10 }))}
  ${section('individual-offense-rushing', row('1', { Net: -4, ATT: 2 }))}
  ${section('individual-offense-receiving', row('2', { YDS: 0, NO: 0 }))}
  ${section('individual-scoring', row('1', { TD: 2 }) + row('3', { TD: 1 }))}`;
const roster = `<ul>
  <li class="sidearm-roster-player" data-player-id="1"><div class="sidearm-roster-player-name"><a>Alex Smith</a></div>
    <span class="sidearm-roster-player-position-long-short">QB</span><span class="sidearm-roster-player-jersey-number">12</span></li>
  <li class="sidearm-roster-player" data-player-id="2"><div class="sidearm-roster-player-name"><a>Unused Player</a></div>
    <span class="sidearm-roster-player-position-long-short">WR</span><span class="sidearm-roster-player-jersey-number">1</span></li>
  <li class="sidearm-roster-player" data-player-id="3"><div class="sidearm-roster-player-name"><a>Sam Jones</a></div>
    <span class="sidearm-roster-player-position-long-short">DB</span><span class="sidearm-roster-player-jersey-number">1</span></li>
</ul>`;

test('joins Sidearm statistics by player ID and excludes players without relevant stats', () => {
  const result = parseSidearm(stats, roster, 'Example', 'https://example.com/stats');
  assert.equal(result.season, 2026);
  assert.deepEqual(result.players.map(p => [p.name, p.passingYards, p.rushingYards, p.touchdowns]),
    [['Alex Smith', 100, -4, 2], ['Sam Jones', 0, 0, 1]]);
});

test('rejects missing tables and marks unmatched active players explicitly', () => {
  assert.throws(() => parseSidearm(stats.replace('individual-scoring', 'missing'), roster, 'Example', 'https://example.com'),
    /missing individual-scoring/);
  const missingRoster = roster.replace(/<li class="sidearm-roster-player" data-player-id="1">[\s\S]*?<\/li>/, '');
  const result = parseSidearm(stats, missingRoster, 'Example', 'https://example.com');
  assert.equal(result.players[0].position, 'Unknown');
  assert.equal(result.players[0].number, '');
});

const ferrisRoster = `<h1>2026-27 Football Statistics - Ferris State</h1><div id="roster"><table><tbody>
  <tr><td>9D</td><td>Pat Smith</td><td>DB</td></tr>
  <tr><td>2</td><td>Alex Smith</td><td>QB</td></tr>
</tbody></table></div>`;
const ferrisStats = `2026-27 Football Statistics - Ferris State
Passing
No.\tPlayer\tGP\tCMP-ATT-INT\tPCT\tYDS\tTD
2\tAlex Smith.....\t2\t3-5-0\t60%\t20\t1
Totals\t2
Rushing
No.\tPlayer\tGP\tAtt\tGain\tLoss\tNet
2\tAlex Smith.....\t2\t2\t0\t3\t-3
Totals\t2
Receiving
No.\tPlayer\tGP\tREC\tYDS
Totals\t2
Scoring
No.\tPlayer\tPTS\tRUSH\tREC\tKR\tPR\tINT\tFUM
9D\tPat Smith......\t6\t-\t-\t-\t-\t1\t-
Totals\t6`;

test('parses Ferris scoring touchdowns and preserves lettered jersey numbers', () => {
  const result = parseFerris(ferrisStats, ferrisRoster);
  assert.deepEqual(result.players.map(p => [p.name, p.number, p.passingYards, p.rushingYards, p.touchdowns]),
    [['Alex Smith', 2, 20, -3, 0], ['Pat Smith', '9D', 0, 0, 1]]);
  const csv = playersToCsv({ season: 2025, players: result.players });
  assert.match(csv, /2026,.*Pat Smith,Ferris State,DB,9D,0,0,0,1,/);
  assert.throws(() => parseFerris(ferrisStats.replace('Scoring\n', 'Other\n'), ferrisRoster), /missing or incomplete Scoring/);
});
