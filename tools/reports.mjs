#!/usr/bin/env node
// ⚑ word reports from Learn words, grouped by word, for the word list maintainer.
// Reads the create-only `reports` collection (see firestore.rules) with the Firestore REST API, so no packages are needed.
//   node tools/reports.mjs --project my-firebase-project --token "$(gcloud auth print-access-token)"
//   node tools/reports.mjs --emulator            # the local Firestore emulator (project demo-bq), as in tools/sync-check.sh
// Options: --json (print the groups as JSON), --since YYYY-MM-DD (only reports from that day on)
// Each line: how many families flagged the word, the word, its list, first and last day, then its current meaning and
// sentence from the app, so the fix can be made in js/spelling/ right away.
import { BUILTIN_LISTS, loadMeanings } from '../js/spelling/words.js';

const args = process.argv.slice(2);
const opt = name => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? null : args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : true;
};

// Every report (the list endpoint pages through 300 at a time).
async function fetchAll({ url, token, since }) {
  const out = [];
  let page = '';
  do {
    const res = await fetch(`${url}?pageSize=300${page ? `&pageToken=${encodeURIComponent(page)}` : ''}`, { headers: { Authorization: `Bearer ${token}` } });
    if (res.status === 404) break;
    if (!res.ok) throw new Error(`Firestore said ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const data = await res.json();
    for (const d of data.documents || []) {
      const f = d.fields || {};
      out.push({ w: f.w?.stringValue, list: f.list?.stringValue, day: f.day?.stringValue });
    }
    page = data.nextPageToken || '';
  } while (page);
  return out.filter(r => r.w && r.list && (!since || r.day >= since));
}

// Pure: reports -> [{ w, list, count, first, last }], most reported first.
export function groupReports(reports) {
  const groups = new Map();
  for (const r of reports) {
    const k = `${r.list}\u0000${r.w}`;
    const g = groups.get(k) || { w: r.w, list: r.list, count: 0, first: r.day, last: r.day };
    g.count++;
    if (r.day < g.first) g.first = r.day;
    if (r.day > g.last) g.last = r.day;
    groups.set(k, g);
  }
  return [...groups.values()].sort((a, b) => b.count - a.count || a.list.localeCompare(b.list) || a.w.localeCompare(b.w));
}

async function main() {
  const emulator = !!opt('emulator');
  const project = emulator ? (opt('project') || 'demo-bq') : opt('project');
  const token = emulator ? 'owner' : opt('token');
  const since = opt('since');
  if (!project || !token) {
    console.error('Usage: node tools/reports.mjs --project <firebase project id> --token "$(gcloud auth print-access-token)"\n       node tools/reports.mjs --emulator');
    process.exit(2);
  }
  const base = emulator ? 'http://127.0.0.1:8080/v1' : 'https://firestore.googleapis.com/v1';
  const url = `${base}/projects/${project}/databases/(default)/documents/reports`;
  const groups = groupReports(await fetchAll({ url, token, since }));
  for (const g of groups) {
    const list = BUILTIN_LISTS.find(l => l.id === g.list);
    if (list) await loadMeanings(list);
    const w = list?.words.find(x => x.w === g.w);
    Object.assign(g, { listName: list?.name || g.list, def: w?.def || '', sent: w?.sent || '' });
  }
  if (opt('json')) return console.log(JSON.stringify(groups, null, 2));
  if (!groups.length) return console.log('No reports yet.');
  console.log(`${groups.length} reported word(s), ${groups.reduce((n, g) => n + g.count, 0)} report(s)${since ? ` since ${since}` : ''}:\n`);
  for (const g of groups) {
    console.log(`${String(g.count).padStart(3)}×  ${g.w}  (${g.listName}, ${g.first === g.last ? g.first : `${g.first} to ${g.last}`})`);
    if (g.def) console.log(`      meaning:  ${g.def}`);
    if (g.sent) console.log(`      sentence: ${g.sent}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(e => { console.error(e.message); process.exit(1); });
