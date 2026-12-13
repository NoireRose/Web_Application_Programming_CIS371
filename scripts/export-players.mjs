import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const columns = [
  'season', 'id', 'name', 'team', 'position', 'number',
  'passingYards', 'rushingYards', 'receivingYards', 'touchdowns', 'sourceUrl'
];

function csvCell(value) {
  const text = value === undefined ? '' : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function playersToCsv(data) {
  if (!data || !Number.isInteger(data.season) || data.season < 1900 || data.season > 9999) {
    throw new Error('The dataset must have a four-digit season.');
  }
  if (!Array.isArray(data.players) || data.players.length === 0) {
    throw new Error('The dataset must contain a non-empty players array.');
  }

  const ids = new Set();
  const rows = [columns.join(',')];
  for (const [index, player] of data.players.entries()) {
    const label = `Player ${index + 1}`;
    if (!player || typeof player !== 'object' || Array.isArray(player)) {
      throw new Error(`${label} must be an object.`);
    }
    if (!Number.isSafeInteger(player.id) || player.id < 1 || ids.has(player.id)) {
      throw new Error(`${label} must have a unique positive integer id.`);
    }
    ids.add(player.id);
    if (player.season !== undefined &&
        (!Number.isInteger(player.season) || player.season < 1900 || player.season > 9999)) {
      throw new Error(`${label} has an invalid season.`);
    }
    for (const field of ['name', 'team', 'position']) {
      if (typeof player[field] !== 'string' || !player[field].trim()) {
        throw new Error(`${label} must have a non-empty ${field}.`);
      }
    }
    if (player.number !== '' && !(Number.isSafeInteger(player.number) && player.number >= 0) &&
        !(typeof player.number === 'string' && /^\d+[A-Za-z]?$/.test(player.number))) {
      throw new Error(`${label} has an invalid number.`);
    }
    for (const field of ['passingYards', 'rushingYards', 'receivingYards', 'touchdowns']) {
      if (!Number.isSafeInteger(player[field]) ||
          (field === 'touchdowns' && player[field] < 0)) {
        throw new Error(`${label} has an invalid ${field}.`);
      }
    }
    if (player.sourceUrl !== undefined) {
      let url;
      try {
        url = new URL(player.sourceUrl);
      } catch {
        throw new Error(`${label} has an invalid sourceUrl.`);
      }
      if (url.protocol !== 'https:') throw new Error(`${label} sourceUrl must use HTTPS.`);
    }

    rows.push(columns.map(column => csvCell(column === 'season' ? (player.season ?? data.season) : player[column])).join(','));
  }
  return `${rows.join('\r\n')}\r\n`;
}

async function main() {
  const [input, output, ...extra] = process.argv.slice(2);
  if (!input || !output || extra.length) {
    throw new Error('Usage: node scripts/export-players.mjs INPUT.json OUTPUT.csv');
  }
  const data = JSON.parse(await readFile(input, 'utf8'));
  const csv = playersToCsv(data);
  await writeFile(output, csv, { encoding: 'utf8', flag: 'wx' });
  console.log(`Exported ${data.players.length} players for ${data.season} to ${output}.`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error(`Export failed: ${error.message}`);
    process.exitCode = 1;
  });
}
