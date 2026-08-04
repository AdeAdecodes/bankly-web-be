// Step 1: pull every archived bankly.ng page from the Wayback Machine and
// extract the Payload document embedded in __NEXT_DATA__ by the old SSR site.
//
//   node scripts/recovery/1-crawl.mjs [outDir]
//
// Writes <outDir>/docs/<collection>/<id>.json plus a crawl-report.json.

import { execFile } from 'child_process';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';

// Node's fetch cannot reach web.archive.org from this environment
// (EHOSTUNREACH), so shell out to curl, which routes fine.
const execFileAsync = promisify(execFile);

const OUT = process.argv[2] || '/tmp/recover';
// The archive rate-limits hard: 4 workers with no delay got us throttled into
// DNS resolution failures. Keep it slow and resumable instead.
const CONCURRENCY = 2;
const RETRIES = 5;
const DELAY_MS = 1500;

// pageProps key -> target collection slug
const PROP_TO_COLLECTION = {
  page: 'pages',
  post: 'blog-posts',
  article: 'helpArticles',
  topic: 'helpTopics',
  opening: 'openings',
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fetchText(url, label) {
  for (let attempt = 1; attempt <= RETRIES; attempt++) {
    try {
      const { stdout } = await execFileAsync(
        'curl',
        ['-sSL', '--max-time', '120', '-w', '\n%{http_code}', '-A', 'bankly-content-recovery/1.0', url],
        { maxBuffer: 200 * 1024 * 1024 },
      );
      const cut = stdout.lastIndexOf('\n');
      const status = Number(stdout.slice(cut + 1));
      const body = stdout.slice(0, cut);
      if (status === 429 || status >= 500) throw new Error(`http ${status}`);
      if (status !== 200) return null;
      return body;
    } catch (err) {
      if (attempt === RETRIES) {
        console.error(`  ! ${label}: ${String(err.message).split('\n')[0]}`);
        return null;
      }
      // Throttling shows up as DNS failure; back off generously.
      await sleep(3000 * attempt * attempt);
    }
  }
}

async function listArchivedPages() {
  const url =
    'http://web.archive.org/cdx/search/cdx?url=bankly.ng&matchType=domain' +
    '&output=json&collapse=urlkey&filter=statuscode:200&filter=mimetype:text/html&limit=1000';
  const rows = JSON.parse(await fetchText(url, 'cdx'));
  // Keep the newest snapshot per path, on the bare bankly.ng host only.
  const newest = new Map();
  for (const [, timestamp, original] of rows.slice(1)) {
    const m = original.match(/^https?:\/\/(?:www\.)?bankly\.ng(\/[^?]*)?/);
    if (!m) continue;
    const route = (m[1] || '/').replace(/\/$/, '') || '/';
    if (/_next|\.(js|css|png|jpe?g|svg|ico|txt|xml)$/i.test(route)) continue;
    if (timestamp < '2023') continue; // pre-Payload site
    const prev = newest.get(route);
    if (!prev || timestamp > prev) newest.set(route, timestamp);
  }
  return [...newest.entries()].map(([route, timestamp]) => ({ route, timestamp }));
}

function extractDoc(html) {
  const m = html.match(/id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) return null;
  let data;
  try {
    data = JSON.parse(m[1]);
  } catch {
    return null;
  }
  const props = data?.props?.pageProps;
  if (!props) return null;
  for (const [key, collection] of Object.entries(PROP_TO_COLLECTION)) {
    const doc = props[key];
    if (doc && typeof doc === 'object' && doc.id) return { collection, doc };
  }
  return null;
}

const allTargets = await listArchivedPages();

// Resume: skip routes already captured in a previous run.
const donePath = path.join(OUT, 'done-routes.json');
const done = new Set(fs.existsSync(donePath) ? JSON.parse(fs.readFileSync(donePath, 'utf8')) : []);
const targets = allTargets.filter((t) => !done.has(t.route));
console.log(`${allTargets.length} archived routes (2023+); ${done.size} already done, ${targets.length} to fetch`);

const report = { ok: [], empty: [], failed: [] };
let cursor = 0;

const persistDone = () => {
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(donePath, JSON.stringify([...done], null, 2));
};

async function worker(n) {
  while (cursor < targets.length) {
    const { route, timestamp } = targets[cursor++];
    // `id_` asks the archive for the original page, not its rewritten copy.
    const url = `https://web.archive.org/web/${timestamp}id_/https://bankly.ng${route === '/' ? '/' : route}`;
    await sleep(DELAY_MS);
    const html = await fetchText(url, route);
    if (!html) {
      report.failed.push(route);
      continue;
    }
    const found = extractDoc(html);
    if (!found) {
      report.empty.push(route);
      done.add(route); // nothing to extract; no point retrying
      continue;
    }
    const dir = path.join(OUT, 'docs', found.collection);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, `${found.doc.id}.json`),
      JSON.stringify({ route, timestamp, doc: found.doc }, null, 2),
    );
    report.ok.push({ route, collection: found.collection, id: found.doc.id });
    done.add(route);
    if (report.ok.length % 5 === 0) {
      persistDone();
      console.log(`  ${report.ok.length} extracted this run (${done.size} total)...`);
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, (_, i) => worker(i)));

persistDone();
fs.writeFileSync(path.join(OUT, 'crawl-report.json'), JSON.stringify(report, null, 2));

const byCollection = {};
for (const r of report.ok) byCollection[r.collection] = (byCollection[r.collection] || 0) + 1;
console.log('\nextracted:', byCollection);
console.log(`no __NEXT_DATA__: ${report.empty.length}, failed: ${report.failed.length}`);
