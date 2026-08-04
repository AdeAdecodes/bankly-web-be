// Step 2: make sure every media file referenced by the recovered documents
// actually exists. Files still present in the repo's media/ dir are reused;
// the rest are pulled from the Wayback Machine's copy of the old CMS host.
//
//   node scripts/recovery/2-media.mjs [outDir]
//
// Writes recovered files into <outDir>/media/ and a media-coverage.json report.

import { execFile } from 'child_process';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);
const OUT = process.argv[2] || '/tmp/recover';
const LOCAL_MEDIA = path.resolve(process.cwd(), 'media');
const DEST = path.join(OUT, 'media');
const HOSTS = ['admin.bankly.ng', 'admin.bankly.wbcstaging.com'];
const CONCURRENCY = 2;
const DELAY_MS = 1200;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function curl(args, label) {
  for (let attempt = 1; attempt <= 5; attempt++) {
    try {
      const { stdout } = await execFileAsync('curl', args, { maxBuffer: 300 * 1024 * 1024 });
      return stdout;
    } catch (err) {
      if (attempt === 5) {
        console.error(`  ! ${label}: ${String(err.message).split('\n')[0]}`);
        return null;
      }
      await sleep(3000 * attempt * attempt);
    }
  }
}

// One CDX sweep per host beats 100+ individual lookups.
async function buildArchiveIndex() {
  const index = new Map(); // lowercased filename -> {timestamp, original}
  for (const host of HOSTS) {
    const url =
      `http://web.archive.org/cdx/search/cdx?url=${host}/media*` +
      `&output=json&collapse=urlkey&filter=statuscode:200&limit=5000`;
    const raw = await curl(['-sS', '--max-time', '180', url], `cdx ${host}`);
    if (!raw) continue;
    let rows;
    try {
      rows = JSON.parse(raw);
    } catch {
      continue;
    }
    for (const [, timestamp, original] of rows.slice(1)) {
      const name = decodeURIComponent(original.split('/media/')[1] || '').split('?')[0];
      if (!name) continue;
      const key = name.toLowerCase();
      const prev = index.get(key);
      if (!prev || timestamp > prev.timestamp) index.set(key, { timestamp, original });
    }
    console.log(`  ${host}: ${rows.length - 1} archived media entries`);
  }
  return index;
}

const manifest = JSON.parse(fs.readFileSync(path.join(OUT, 'media-manifest.json'), 'utf8'));
fs.mkdirSync(DEST, { recursive: true });

console.log('building archive index...');
const index = await buildArchiveIndex();
console.log(`archive index: ${index.size} distinct filenames\n`);

const report = { fromRepo: [], fromArchive: [], unrecoverable: [] };
const needed = [];

for (const m of manifest) {
  const dest = path.join(DEST, m.filename);
  if (fs.existsSync(dest)) {
    report.fromArchive.push(m.filename); // already fetched by an earlier run
    continue;
  }
  const local = path.join(LOCAL_MEDIA, m.filename);
  if (fs.existsSync(local)) {
    fs.copyFileSync(local, dest);
    report.fromRepo.push(m.filename);
    continue;
  }
  needed.push(m);
}

console.log(`${report.fromRepo.length} reused from repo, ${needed.length} to download`);

let cursor = 0;
async function worker() {
  while (cursor < needed.length) {
    const m = needed[cursor++];
    const hit = index.get(m.filename.toLowerCase());
    if (!hit) {
      report.unrecoverable.push(m.filename);
      continue;
    }
    await sleep(DELAY_MS);
    const dest = path.join(DEST, m.filename);
    // id_ fetches the raw original bytes, not an archive-wrapped page.
    const url = `https://web.archive.org/web/${hit.timestamp}id_/${hit.original}`;
    const out = await curl(
      ['-sSL', '--max-time', '300', '-o', dest, '-w', '%{http_code}', url],
      m.filename,
    );
    if (out !== '200' || !fs.existsSync(dest) || fs.statSync(dest).size === 0) {
      if (fs.existsSync(dest)) fs.unlinkSync(dest);
      report.unrecoverable.push(m.filename);
      continue;
    }
    report.fromArchive.push(m.filename);
    if (report.fromArchive.length % 10 === 0) console.log(`  ${report.fromArchive.length} downloaded...`);
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, worker));

fs.writeFileSync(path.join(OUT, 'media-coverage.json'), JSON.stringify(report, null, 2));
console.log('\nreused from repo:  ', report.fromRepo.length);
console.log('pulled from archive:', report.fromArchive.length);
console.log('unrecoverable:     ', report.unrecoverable.length);
if (report.unrecoverable.length) console.log('  ', report.unrecoverable.slice(0, 10).join(', '));
