// One-off: upload everything in ./media to the S3 bucket, preserving filenames
// (Payload stores only the filename in Mongo, so keys must match exactly).
//
// Usage, from the project root, with S3_* vars set:
//   node scripts/migrate-media.mjs

import fs from 'fs';
import path from 'path';
import { S3Client, PutObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';

// Defaults to ./media; pass a directory to upload from somewhere else.
const MEDIA_DIR = path.resolve(process.argv[2] || path.join(process.cwd(), 'media'));
const BUCKET = process.env.S3_BUCKET;
const CONCURRENCY = 8;

const TYPES = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.mp4': 'video/mp4',
};

const client = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION,
  // Backblaze's edge 302-redirects virtual-host requests for root-level
  // names like favicon.ico; path-style avoids it.
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
});

async function exists(key) {
  try {
    await client.send(new HeadObjectCommand({ Bucket: BUCKET, Key: key }));
    return true;
  } catch {
    return false;
  }
}

async function upload(filename) {
  if (await exists(filename)) return 'skipped';
  await client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: filename,
      Body: fs.createReadStream(path.join(MEDIA_DIR, filename)),
      ContentLength: fs.statSync(path.join(MEDIA_DIR, filename)).size,
      ContentType: TYPES[path.extname(filename).toLowerCase()] || 'application/octet-stream',
    }),
  );
  return 'uploaded';
}

const files = fs
  .readdirSync(MEDIA_DIR)
  .filter((f) => fs.statSync(path.join(MEDIA_DIR, f)).isFile() && !f.startsWith('.'));

console.log(`${files.length} files to process -> ${BUCKET}`);

const tally = { uploaded: 0, skipped: 0, failed: 0 };
let cursor = 0;

async function worker() {
  while (cursor < files.length) {
    const file = files[cursor++];
    try {
      tally[await upload(file)]++;
    } catch (err) {
      tally.failed++;
      console.error(`FAILED ${file}: ${err.message}`);
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, worker));

console.log(tally);
if (tally.failed > 0) process.exit(1);
