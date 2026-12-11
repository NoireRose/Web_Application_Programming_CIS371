// Run with a Google Cloud CLI access token from a project editor/owner.
// Uses create-only preconditions so existing catalog entries cannot be overwritten.
import { readFile } from 'node:fs/promises';
const project = process.argv[2];
const token = process.env.GOOGLE_ACCESS_TOKEN;
if (!project || !token) { console.error('Usage: GOOGLE_ACCESS_TOKEN="$(gcloud auth print-access-token)" node scripts/seed-players.mjs PROJECT_ID'); process.exit(1); }
const players = JSON.parse(await readFile(new URL('./sample-players.json', import.meta.url), 'utf8'));
for (const player of players) {
  const fields = Object.fromEntries(Object.entries(player).map(([key, value]) => [key, typeof value === 'number' ? { integerValue: String(value) } : { stringValue: value }]));
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(project)}/databases/(default)/documents/players/${player.id}?currentDocument.exists=false`;
  const response = await fetch(url, { method: 'PATCH', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields }) });
  if (response.ok) console.log(`Created player ${player.id}`);
  else { console.error(`Player ${player.id}: ${response.status} ${await response.text()}`); process.exitCode = 1; }
}
