import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';
import { playersToCsv } from './export-players.mjs';

const teams = [
  ['Grand Valley State', 'https://gvsulakers.com/sports/football/stats'],
  ['Davenport', 'https://dupanthers.com/sports/football/stats'],
  ['Michigan Tech', 'https://michigantechhuskies.com/sports/football/stats'],
  ['Northern Michigan', 'https://nmuwildcats.com/sports/football/stats'],
  ['Roosevelt', 'https://rooseveltlakers.com/sports/football/stats'],
  ['Saginaw Valley State', 'https://svsucardinals.com/sports/football/stats'],
  ['Wayne State', 'https://wsuathletics.com/sports/football/stats']
];

const clean = value => value.replace(/\s+/g, ' ').trim();
const keyName = value => clean(value).toLowerCase();

function playerId(team, name) {
  const hash = createHash('sha256').update(`${team}\0${keyName(name)}`).digest('hex');
  return parseInt(hash.slice(0, 12), 16) + 1;
}

function playerRecord(team, roster, season, sourceUrl) {
  if (!roster.position) console.warn(`${team}: position unavailable for ${roster.name}.`);
  if (roster.number === '') console.warn(`${team}: jersey number unavailable for ${roster.name}.`);
  return {
    id: playerId(team, roster.name), season, name: roster.name, team,
    position: roster.position || 'Unknown', number: roster.number,
    passingYards: 0, rushingYards: 0, receivingYards: 0, touchdowns: 0, sourceUrl
  };
}

function number(text, context) {
  const value = clean(text).replace(/,/g, '');
  if (!/^-?\d+$/.test(value)) throw new Error(`${context}: invalid integer "${value}".`);
  return Number(value);
}

function sidearmRoster(html) {
  const $ = load(html);
  const roster = new Map();
  $('li.sidearm-roster-player').each((_, item) => {
    const node = $(item);
    const id = node.attr('data-player-id');
    const name = clean(node.find('.sidearm-roster-player-name a').first().text());
    const position = clean(node.find('.sidearm-roster-player-position-long-short').first().text()) ||
      clean(node.find('.sidearm-roster-player-position .text-bold').first().text());
    const jersey = clean(node.find('.sidearm-roster-player-jersey-number').first().text());
    if (id && name && (jersey === '' || /^\d+$/.test(jersey))) {
      if (roster.has(id)) throw new Error(`Duplicate roster ID ${id}.`);
      roster.set(id, { name, position, number: jersey === '' ? '' : Number(jersey) });
    }
  });
  if (!roster.size) throw new Error('No Sidearm roster entries found.');
  return roster;
}

export function parseSidearm(statsHtml, rosterHtml, team, sourceUrl) {
  const $ = load(statsHtml);
  const title = clean($('h1, h2').map((_, el) => $(el).text()).get().join(' '));
  const match = title.match(/\b(\d{4})\s+Football\s+Cumulative Statistics\b/i);
  if (!match) throw new Error(`${team}: cannot determine statistics season.`);
  const season = Number(match[1]);
  const roster = sidearmRoster(rosterHtml);
  const records = new Map();
  const sections = [
    ['individual-offense-passing', 'YDS', 'ATT', 'passingYards'],
    ['individual-offense-rushing', 'Net', 'ATT', 'rushingYards'],
    ['individual-offense-receiving', 'YDS', 'NO', 'receivingYards'],
    ['individual-scoring', 'TD', 'TD', 'touchdowns']
  ];

  for (const [section, valueLabel, activityLabel, field] of sections) {
    const table = $(`#${section} table`).first();
    if (!table.length) throw new Error(`${team}: missing ${section} table.`);
    table.find('tbody tr').each((_, row) => {
      const node = $(row);
      const anchor = node.find('th a[data-player-id]').first();
      let id = anchor.attr('data-player-id');
      const label = clean(node.find('th').first().find('a, span.hide-on-medium-down').first().text());
      if (!id && (!label || /^(team|total|opponents?)$/i.test(label))) return;
      const value = number(node.find(`td[data-label="${valueLabel}"]`).first().text(), `${team} ${section} ${id}`);
      const activity = number(node.find(`td[data-label="${activityLabel}"]`).first().text(), `${team} ${section} ${id}`);
      if (activity === 0 && value === 0) return;
      let person = id ? roster.get(id) : undefined;
      if (!person) {
        const parts = label.split(',');
        const name = clean(parts.length === 2 ? `${parts[1]} ${parts[0]}` : label);
        const firstCell = node.children('td').first();
        const jersey = firstCell.attr('data-label') ? '' : clean(firstCell.text());
        const candidates = [...roster.entries()].filter(([, entry]) => keyName(entry.name) === keyName(name) &&
          (!jersey || String(entry.number) === jersey));
        if (candidates.length > 1) throw new Error(`${team}: ambiguous roster match for ${name}.`);
        if (candidates.length === 1) {
          [id, person] = candidates[0];
        } else {
          if (!name) throw new Error(`${team}: unnamed player in ${section}.`);
          id = `unlinked:${keyName(name)}`;
          person = { name, position: '', number: /^\d+$/.test(jersey) ? Number(jersey) : '' };
          console.warn(`${team}: ${name} is not linked to the ${season} roster.`);
        }
      }
      let player = records.get(id);
      if (!player) {
        player = playerRecord(team, person, season, sourceUrl);
        records.set(id, player);
      }
      if (player[field] !== 0 && player[field] !== value) {
        throw new Error(`${team}: conflicting ${field} rows for ${person.name}.`);
      }
      player[field] = value;
    });
  }
  if (!records.size) throw new Error(`${team}: no individual statistics found.`);
  return { season, players: [...records.values()] };
}

export function parseFerris(statsText, rosterHtml) {
  const seasonMatch = statsText.match(/\b(\d{4})-\d{2}\s+Football Statistics\s*-\s*Ferris State/i);
  if (!seasonMatch) throw new Error('Ferris State: cannot determine statistics season.');
  const season = Number(seasonMatch[1]);
  const $ = load(rosterHtml);
  const rosterSeason = clean($('h1').first().text()).match(/\b(\d{4})-\d{2}\s+Football Statistics/i);
  if (!rosterSeason || Number(rosterSeason[1]) !== season) {
    throw new Error('Ferris State: roster and statistics seasons do not match.');
  }
  const roster = new Map();
  $('#roster tbody tr').each((_, row) => {
    const cells = $(row).find('td');
    const name = clean(cells.eq(1).text());
    const position = clean(cells.eq(2).text());
    const jersey = clean(cells.eq(0).text());
    if (name && /^\d+[A-Za-z]?$/.test(jersey)) {
      const key = `${keyName(name)}\0${jersey.toLowerCase()}`;
      if (roster.has(key)) throw new Error(`Ferris State: duplicate roster entry ${name} #${jersey}.`);
      roster.set(key, { name, position, number: /^\d+$/.test(jersey) ? Number(jersey) : jersey });
    }
  });
  if (!roster.size) throw new Error('Ferris State: no roster entries found.');
  const sourceUrl = `https://www.ferrisstatebulldogs.com/sports/fball/${season}-${String((season + 1) % 100).padStart(2, '0')}/teams/ferrisst`;
  const records = new Map();
  const sections = {
    Passing: ['passingYards', 'YDS', 'CMP-ATT-INT'],
    Rushing: ['rushingYards', 'NET', 'ATT'],
    Receiving: ['receivingYards', 'YDS', 'REC'],
    Scoring: ['touchdowns', null, null]
  };
  const completed = new Set();
  let section;
  let headers;
  for (const line of statsText.split(/\r?\n/)) {
    const text = line.trim();
    if (Object.hasOwn(sections, text)) {
      section = text;
      headers = undefined;
      continue;
    }
    if (!section) continue;
    const parts = line.split('\t').map(clean);
    if (parts[0] === 'No.' && parts[1] === 'Player') {
      headers = parts.map(value => value.toUpperCase());
      continue;
    }
    if (parts[0] === 'Totals' || parts[0] === 'Opponent') {
      if (!headers) throw new Error(`Ferris State: missing ${section} table header.`);
      completed.add(section);
      section = undefined;
      continue;
    }
    if (!headers || !/^\d+[A-Za-z]?$/.test(parts[0] || '')) continue;
    const name = parts[1].replace(/\.+$/, '').trim();
    const [field, valueLabel, activityLabel] = sections[section];
    const get = label => {
      const i = headers.indexOf(label);
      if (i < 0) throw new Error(`Ferris State: missing ${label} in ${section}.`);
      return parts[i];
    };
    let value;
    let active;
    if (section === 'Scoring') {
      value = ['RUSH', 'REC', 'KR', 'PR', 'INT', 'FUM'].reduce((sum, label) => {
        const raw = get(label);
        return sum + (raw === '-' ? 0 : number(raw, `Ferris State ${section} ${name}`));
      }, 0);
      active = value !== 0;
    } else {
      const raw = get(valueLabel);
      const activity = get(activityLabel);
      if (raw === '-' && /^-+$/.test(activity)) continue;
      value = number(raw, `Ferris State ${section} ${name}`);
      if (section === 'Passing') {
        const attempts = activity.match(/^(\d+)-(\d+)-(\d+)$/);
        if (!attempts) throw new Error(`Ferris State: invalid passing attempts for ${name}.`);
        active = Number(attempts[2]) > 0;
      } else {
        active = number(activity, `Ferris State ${section} ${name}`) !== 0 || value !== 0;
      }
    }
    if (!active && value === 0) continue;
    const key = `${keyName(name)}\0${parts[0].toLowerCase()}`;
    const person = roster.get(key);
    if (!person) throw new Error(`Ferris State: ${name} #${parts[0]} is missing from the roster.`);
    let player = records.get(key);
    if (!player) {
      player = playerRecord('Ferris State', person, season, sourceUrl);
      records.set(key, player);
    }
    player[field] = value;
  }
  for (const section of Object.keys(sections)) {
    if (!completed.has(section)) throw new Error(`Ferris State: missing or incomplete ${section} statistics.`);
  }
  if (!records.size) throw new Error('Ferris State: no individual statistics found.');
  return { season, players: [...records.values()] };
}

async function fetchPage(url) {
  const response = await fetch(url, {
    headers: { 'User-Agent': 'D2SpotlightStatsCollector/1.0' },
    signal: AbortSignal.timeout(30000)
  });
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.text();
}

async function collectSidearm([team, url]) {
  const stats = await fetchPage(url);
  const $ = load(stats);
  const title = clean($('h1, h2').map((_, el) => $(el).text()).get().join(' '));
  const match = title.match(/\b(\d{4})\s+Football\s+Cumulative Statistics\b/i);
  if (!match) throw new Error(`${team}: cannot determine statistics season.`);
  await delay(30000);
  const rosterUrl = new URL(`/sports/football/roster/${match[1]}`, url).href;
  const roster = await fetchPage(rosterUrl);
  return parseSidearm(stats, roster, team, new URL(`/sports/football/stats/${match[1]}`, url).href);
}

async function main() {
  const [output, statsPath, rosterPath, ...extra] = process.argv.slice(2);
  if (output === '--help' && !statsPath && !rosterPath && !extra.length) {
    console.log(`Usage: node scripts/collect-players.mjs OUTPUT.csv FERRIS_STATS.txt FERRIS_ROSTER.html

The Sidearm sites use their current season. Ferris statistics must be saved as
plain text with the Passing, Rushing, Receiving and Scoring tables, and the
Ferris roster must be a saved HTML statistics page from the same season.
Ferris is not fetched automatically because the site returned HTTP 403.
Each CSV row retains its source season. Existing output files are not overwritten.
Blank numbers and "Unknown" positions indicate unavailable roster details.
This command does not write to Firestore.`);
    return;
  }
  if (!output || !statsPath || !rosterPath || extra.length) {
    throw new Error('Usage: node scripts/collect-players.mjs OUTPUT.csv FERRIS_STATS.txt FERRIS_ROSTER.html');
  }
  const ferris = parseFerris(await readFile(statsPath, 'utf8'), await readFile(rosterPath, 'utf8'));
  const results = await Promise.all(teams.map(async team => {
    const result = await collectSidearm(team);
    console.log(`${team[0]}: ${result.players.length} players, ${result.season}`);
    return result;
  }));
  console.log(`Ferris State: ${ferris.players.length} players, ${ferris.season}`);
  const players = [...results, ferris].flatMap(result => result.players);
  const csv = playersToCsv({ season: ferris.season, players });
  await writeFile(output, csv, { encoding: 'utf8', flag: 'wx' });
  console.log(`Wrote ${players.length} players to ${output}. No Firestore data was changed.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error(`Collection failed: ${error.message}`);
    process.exitCode = 1;
  });
}
