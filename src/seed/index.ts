/**
 * Seed / schema-validation script (Payload Local API).
 *
 *   yarn seed
 *
 * Idempotent: documents are matched by slug/filename/title and updated in
 * place, so it can be re-run after schema changes.
 */
import dotenv from 'dotenv';
import payload from 'payload';
import { seedContent } from './content';

dotenv.config();

async function main() {
  const { PAYLOAD_SECRET, MONGODB_URI } = process.env;

  if (!PAYLOAD_SECRET || !MONGODB_URI) {
    throw new Error(
      'PAYLOAD_SECRET and MONGODB_URI must be set (see .env.example)'
    );
  }

  await payload.init({
    secret: PAYLOAD_SECRET,
    mongoURL: MONGODB_URI,
    local: true,
  });

  await seedContent();

  payload.logger.info('[seed] ✅ complete');
  process.exit(0);
}

main().catch((error) => {
  // eslint-disable-next-line no-console
  console.error(error);
  process.exit(1);
});
