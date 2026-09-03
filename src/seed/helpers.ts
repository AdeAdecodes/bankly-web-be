import fs from 'fs';
import path from 'path';
import payload from 'payload';
import { Config } from '../payload-types';

type CollectionSlug = keyof Config['collections'];
type GlobalSlug = keyof Config['globals'];
type Doc<C extends CollectionSlug> = Config['collections'][C];

/** Seed payload for a slug-matched document: everything Payload doesn't own. */
export type SeedDoc<C extends CollectionSlug> = Omit<
  Doc<C>,
  'id' | 'createdAt' | 'updatedAt' | 'slug' | '_status'
>;

export const ASSETS_DIR =
  process.env.SEED_ASSETS_DIR ||
  (process.env.SEED_CASA_DIR
    ? path.join(process.env.SEED_CASA_DIR, 'assets')
    : path.resolve(process.cwd(), '../casa-web/assets'));

const MIME_BY_EXT: Record<string, string> = {
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
};

export function log(message: string) {
  payload.logger.info(`[seed] ${message}`);
}

/**
 * Upload a casa-web asset into the Media collection once (matched by filename).
 * Builds the file object explicitly so SVGs (which `file-type` cannot sniff)
 * get the right mimetype.
 */
export async function upsertMedia(
  filename: string,
  alt: string
): Promise<string> {
  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: filename } },
    limit: 1,
    depth: 0,
  });

  if (existing.docs[0]) {
    return String(existing.docs[0].id);
  }

  const filePath = path.join(ASSETS_DIR, filename);

  if (!fs.existsSync(filePath)) {
    throw new Error(
      `Seed asset not found: ${filePath} (set SEED_ASSETS_DIR to the casa-web/assets folder)`
    );
  }

  const data = fs.readFileSync(filePath);
  const ext = path.extname(filename).toLowerCase();

  const doc = await payload.create({
    collection: 'media',
    data: { alt },
    file: {
      data,
      name: filename,
      size: data.byteLength,
      mimetype: MIME_BY_EXT[ext] || 'application/octet-stream',
    },
  });

  log(`uploaded media ${filename}`);
  return String(doc.id);
}

type UpsertOptions = {
  /** Collection has `versions.drafts` enabled → force published state. */
  drafts?: boolean;
};

/**
 * Create or update a document matched by `slug`. `data` is type-checked
 * against the generated Payload types for that collection.
 */
export async function upsertBySlug<C extends CollectionSlug>(
  collection: C,
  slug: string,
  data: SeedDoc<C>,
  { drafts = false }: UpsertOptions = {}
): Promise<string> {
  const payloadData = drafts
    ? { ...data, slug, _status: 'published' }
    : { ...data, slug };

  const existing = await payload.find({
    collection,
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
  });

  if (existing.docs[0]) {
    const doc = await payload.update({
      collection,
      id: String(existing.docs[0].id),
      // validated at this function's boundary via SeedDoc<C>
      data: payloadData as any,
      draft: false,
      depth: 0,
    });
    log(`updated ${collection}/${slug}`);
    return String(doc.id);
  }

  const doc = await payload.create({
    collection,
    data: payloadData as any,
    draft: false,
    depth: 0,
  });
  log(`created ${collection}/${slug}`);
  return String(doc.id);
}

/** Create or update a document matched by an arbitrary text field. */
export async function upsertByField<
  C extends CollectionSlug,
  F extends keyof Doc<C> & string
>(
  collection: C,
  field: F,
  value: string,
  data: Omit<Doc<C>, 'id' | 'createdAt' | 'updatedAt' | F>
): Promise<string> {
  const existing = await payload.find({
    collection,
    where: { [field]: { equals: value } },
    limit: 1,
    depth: 0,
  });

  if (existing.docs[0]) {
    const doc = await payload.update({
      collection,
      id: String(existing.docs[0].id),
      data: { ...data, [field]: value } as any,
      depth: 0,
    });
    log(`updated ${collection} "${value}"`);
    return String(doc.id);
  }

  const doc = await payload.create({
    collection,
    data: { ...data, [field]: value } as any,
    depth: 0,
  });
  log(`created ${collection} "${value}"`);
  return String(doc.id);
}

export async function setGlobal<G extends GlobalSlug>(
  slug: G,
  data: Omit<Config['globals'][G], 'id'>
) {
  await payload.updateGlobal({ slug, data: data as any, depth: 0 });
  log(`updated global ${slug}`);
}

// --- Action (link) builders matching ActionField's data shape ----------------

type Decoration = {
  variant?: 'text' | 'contained' | 'outlined';
  color?: 'inherit' | 'primary' | 'secondary' | 'white';
};

type LinkableCollection = 'pages' | 'consular-services' | 'news-articles';

export const customLink = (
  url: string,
  extra: { label?: string; newTab?: boolean; decoration?: Decoration } = {}
) => ({
  type: 'custom' as const,
  url,
  newTab: extra.newTab ?? /^https?:/.test(url),
  ...(extra.label ? { label: extra.label } : {}),
  ...(extra.decoration ? { decoration: extra.decoration } : {}),
});

export const refLink = <R extends LinkableCollection>(
  relationTo: R,
  id: string,
  extra: { label?: string; section?: string; decoration?: Decoration } = {}
) => ({
  type: 'reference' as const,
  reference: { value: { relationTo, value: id } },
  newTab: false,
  ...(extra.section ? { section: extra.section } : {}),
  ...(extra.label ? { label: extra.label } : {}),
  ...(extra.decoration ? { decoration: extra.decoration } : {}),
});

/** Wraps an action in the `{ enabled, value }` shape produced by OptionalField. */
export const optional = <T>(value: T) => ({ enabled: true, value });
