// Retry specific routes across several snapshots. Some snapshots are
// redirects or error pages with no __NEXT_DATA__, so the newest capture of a
// route is not always the usable one.
//
//   node scripts/recovery/1b-retry.mjs <outDir> <route> [route...]

import { execFile } from 'child_process';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);
const OUT = process.argv[2];
const ROUTES = process.argv.slice(3);

const PROP_TO_COLLECTION = {
  page: 'pages',
  post: 'blog-posts',
  article: 'helpArticles',
  topic: 'helpTopics',
  opening: 'openings',
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function curlText(url) {
  try {
    const { stdout } = await execFileAsync(
      'curl',
      ['-sSL', '--max-time', '120', '-w', '\n%{http_code}', url],
      { maxBuffer: 200 * 1024 * 1024 },
    );
    const cut = stdout.lastIndexOf('\n');
    return Number(stdout.slice(cut + 1)) === 200 ? stdout.slice(0, cut) : null;
  } catch {
    return null;
  }
}

async function snapshots(route) {
  const raw = await curlText(
    `http://web.archive.org/cdx/search/cdx?url=bankly.ng${route}` +
      `&output=json&filter=statuscode:200&filter=mimetype:text/html&limit=25`,
  );
  if (!raw) return [];
  try {
    // Newest first: most likely to hold the final version of the content.
    return JSON.parse(raw).slice(1).map((r) => r[1]).reverse();
  } catch {
    return [];
  }
}

function extractDoc(html) {
  const m = html.match(/id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) return null;
  let props;
  try {
    props = JSON.parse(m[1])?.props?.pageProps;
  } catch {
    return null;
  }
  if (!props) return null;
  for (const [key, collection] of Object.entries(PROP_TO_COLLECTION)) {
    const doc = props[key];
    if (doc && typeof doc === 'object' && doc.id) return { collection, doc };
  }
  return null;
}

for (const route of ROUTES) {
  const stamps = await snapshots(route);
  console.log(`${route}: trying ${stamps.length} snapshots`);
  let saved = false;
  for (const ts of stamps) {
    await sleep(1500);
    const html = await curlText(`https://web.archive.org/web/${ts}id_/https://bankly.ng${route}`);
    if (!html) continue;
    const found = extractDoc(html);
    if (!found) continue;
    const dir = path.join(OUT, 'docs', found.collection);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, `${found.doc.id}.json`),
      JSON.stringify({ route, timestamp: ts, doc: found.doc }, null, 2),
    );
    console.log(`  OK ${ts} -> ${found.collection}/${found.doc.id} (${found.doc.title || ''})`);
    saved = true;
    break;
  }
  if (!saved) console.log('  no snapshot contained a document');
}
