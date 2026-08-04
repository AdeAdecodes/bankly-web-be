/**
 * Step 3: seed the recovered documents into MongoDB.
 *
 *   PAYLOAD_CONFIG_PATH=dist/payload.config.js node scripts/recovery/3-seed.js [outDir] [--commit]
 *
 * Without --commit it runs as a dry run and writes no data.
 *
 * The archived pages were rendered by Payload at depth > 0, so relationship
 * fields arrive as fully populated objects rather than ObjectIds. This script
 * walks each document, lifts those nested objects out into their own
 * collections, and puts back a plain id reference.
 *
 * Documents are written through Payload's own mongoose models with the
 * original _id preserved. That keeps every relationship intact without having
 * to remap ids, at the cost of bypassing Payload's field validation and hooks
 * -- acceptable here because the data came out of Payload in the first place.
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const payload = require('payload');

const OUT = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : '/tmp/recover';
const COMMIT = process.argv.includes('--commit');

// Crawl labels -> real collection slugs from payload.config.
const CRAWL_TO_SLUG = {
  pages: 'pages',
  'blog-posts': 'blog-posts',
  helpArticles: 'help-articles',
  helpTopics: 'help-topics',
  openings: 'openings',
};

// Field name -> collection the populated object belongs to.
const FIELD_TO_SLUG = {
  author: 'users',
  handler: 'users',
  role: 'user-roles',
  category: 'blogPostCategories',
  topic: 'help-topics',
  parent: 'pages',
  header: 'headers',
  footer: 'footers',
  photo: 'media',
  ref: 'media',
  icon: 'media',
  logo: 'media',
  image: 'media',
};

// Parents before children.
const INSERT_ORDER = [
  'user-roles',
  'users',
  'media',
  'forms',
  'blogPostCategories',
  'help-topics',
  'headers',
  'footers',
  'openings',
  'help-articles',
  'blog-posts',
  'pages',
];

const OBJECT_ID = /^[0-9a-f]{24}$/i;
const collected = new Map(); // slug -> Map(id -> doc)

function stash(slug, doc) {
  if (!collected.has(slug)) collected.set(slug, new Map());
  const bucket = collected.get(slug);
  // Keep the richest copy seen; later pages may populate more deeply.
  const prev = bucket.get(doc.id);
  if (!prev || JSON.stringify(doc).length > JSON.stringify(prev).length) bucket.set(doc.id, doc);
}

/** A Form Builder form. Detected by shape, since it also arrives under `ref`. */
function isForm(value) {
  return Array.isArray(value.fields) && typeof value.submitButtonLabel !== 'undefined';
}

/** A populated relationship, as opposed to an embedded block or array row. */
function isPopulatedRelation(value, fieldName) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  if (!value.id || !OBJECT_ID.test(String(value.id))) return false;
  if (value.filename && value.mimeType) return true; // media, whatever it's called
  if (isForm(value)) return true;
  if (!FIELD_TO_SLUG[fieldName]) return false;
  // Embedded rows carry an id but no timestamps.
  return Boolean(value.createdAt || value.updatedAt);
}

// `ref` means media inside a media group but a form inside a form block, so
// shape has to win over the field name here.
function slugFor(value, fieldName) {
  if (value.filename && value.mimeType) return 'media';
  if (isForm(value)) return 'forms';
  return FIELD_TO_SLUG[fieldName];
}

/** Replace populated relations with ids, recursing into everything else. */
function normalize(value, fieldName) {
  if (Array.isArray(value)) return value.map((v) => normalize(v, fieldName));
  if (!value || typeof value !== 'object') return value;

  if (isPopulatedRelation(value, fieldName)) {
    const slug = slugFor(value, fieldName);
    const nested = {};
    for (const [k, v] of Object.entries(value)) nested[k] = normalize(v, k);
    stash(slug, nested);
    return value.id;
  }

  const out = {};
  for (const [k, v] of Object.entries(value)) out[k] = normalize(v, k);
  return out;
}

// ---- load the crawl output -------------------------------------------------

const docsRoot = path.join(OUT, 'docs');
for (const label of fs.readdirSync(docsRoot)) {
  const slug = CRAWL_TO_SLUG[label];
  if (!slug) {
    console.warn(`skipping unknown crawl label: ${label}`);
    continue;
  }
  for (const file of fs.readdirSync(path.join(docsRoot, label))) {
    const { doc } = JSON.parse(fs.readFileSync(path.join(docsRoot, label, file), 'utf8'));
    const normalized = {};
    for (const [k, v] of Object.entries(doc)) normalized[k] = normalize(v, k);
    stash(slug, normalized);
  }
}

// Media files we actually hold bytes for; anything else would 404.
const mediaDir = path.join(OUT, 'media');
const haveFiles = new Set(fs.existsSync(mediaDir) ? fs.readdirSync(mediaDir) : []);

console.log('\ncollected from archive:');
for (const slug of INSERT_ORDER) {
  const n = collected.get(slug)?.size || 0;
  if (n) console.log(`  ${slug.padEnd(20)} ${n}`);
}

const mediaDocs = collected.get('media');
if (mediaDocs) {
  const missing = [...mediaDocs.values()].filter((m) => !haveFiles.has(m.filename));
  console.log(`\nmedia docs without a recovered file: ${missing.length} (will still be inserted)`);
}

if (!COMMIT) {
  console.log('\nDRY RUN -- pass --commit to write. Nothing was inserted.');
  process.exit(0);
}

// ---- write ----------------------------------------------------------------

(async () => {
  await payload.init({
    secret: process.env.PAYLOAD_SECRET,
    mongoURL: process.env.MONGODB_URI,
    local: true,
  });

  const summary = {};

  for (const slug of INSERT_ORDER) {
    const bucket = collected.get(slug);
    if (!bucket || !bucket.size) continue;

    const collection = payload.collections[slug];
    if (!collection) {
      console.error(`  ! no such collection in payload config: ${slug}`);
      continue;
    }
    const Model = collection.Model;

    let inserted = 0;
    let skipped = 0;
    let failed = 0;

    for (const doc of bucket.values()) {
      const { id, ...rest } = doc;
      // Only blog-posts has drafts enabled; _status is meaningless elsewhere.
      if (slug !== 'blog-posts') delete rest._status;

      try {
        if (await Model.exists({ _id: id })) {
          skipped++;
          continue;
        }
        await Model.collection.insertOne({ _id: toObjectId(id), ...rest });
        inserted++;
      } catch (err) {
        failed++;
        console.error(`  ! ${slug}/${id}: ${err.message.split('\n')[0]}`);
      }
    }

    summary[slug] = { inserted, skipped, failed };
    console.log(`  ${slug.padEnd(20)} inserted=${inserted} skipped=${skipped} failed=${failed}`);
  }

  fs.writeFileSync(path.join(OUT, 'seed-summary.json'), JSON.stringify(summary, null, 2));
  console.log('\ndone');
  process.exit(0);
})();

function toObjectId(id) {
  const { Types } = require('mongoose');
  return new Types.ObjectId(String(id));
}
