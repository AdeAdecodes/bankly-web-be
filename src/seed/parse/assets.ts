/**
 * Discovers every image/video the casa-web pages reference (with the alt text
 * used in the HTML) and uploads them into Media once, keyed by filename.
 */
import fs from 'fs';
import path from 'path';
import { log, upsertMedia } from '../helpers';
import { report } from '../report';
import { ASSETS_DIR, assetName, CASA_ROOT, clean, loadHtml } from './dom';

export type AssetRegistry = {
  id: (filename: string) => string | undefined;
  /** Uploads (or reuses) a single extra asset on demand. */
  ensure: (filename: string, alt: string) => Promise<string | undefined>;
  filenames: string[];
};

type Discovered = { alts: Set<string>; where: Set<string> };

const MEDIA_EXT = /\.(jpe?g|png|gif|webp|svg|mp4|webm)$/i;

export function listHtmlFiles(): string[] {
  const top = fs
    .readdirSync(CASA_ROOT)
    .filter((f) => f.endsWith('.html'))
    .map((f) => f);
  const news = fs
    .readdirSync(path.join(CASA_ROOT, 'news'))
    .map((d) => path.join('news', d, 'index.html'))
    .filter((f) => fs.existsSync(path.join(CASA_ROOT, f)));
  return [...top, path.join('news', 'index.html'), ...news].filter(
    (f, i, a) => a.indexOf(f) === i
  );
}

export function discoverAssets(): Map<string, Discovered> {
  const found = new Map<string, Discovered>();
  const add = (
    src: string | undefined,
    alt: string | undefined,
    where: string
  ) => {
    const name = assetName(src);
    if (!name || !MEDIA_EXT.test(name)) return;
    const entry = found.get(name) ?? { alts: new Set(), where: new Set() };
    if (clean(alt)) entry.alts.add(clean(alt));
    entry.where.add(where);
    found.set(name, entry);
  };

  for (const file of listHtmlFiles()) {
    const $ = loadHtml(file);
    const where = file.replace(/\/index\.html$/, '').replace(/\.html$/, '');
    $('img').each((_, el) => add($(el).attr('src'), $(el).attr('alt'), where));
    $('video').each((_, el) => {
      add($(el).attr('poster'), $(el).attr('aria-label'), where);
      $(el)
        .find('source')
        .each((_, s) =>
          add(
            $(s).attr('src') || $(s).attr('data-src'),
            $(el).attr('aria-label'),
            where
          )
        );
    });
    const html = fs.readFileSync(path.join(CASA_ROOT, file), 'utf8');
    for (const match of html.matchAll(
      /url\(['"]?(?:\.\.\/|\/)?assets\/([^'")]+)['"]?\)/g
    )) {
      add(`assets/${match[1]}`, '', `${where} (css)`);
    }
  }

  return found;
}

/** Human alt fallback from a filename: `about-city-port-harcourt.jpg` → "About city port harcourt". */
function altFromFilename(filename: string) {
  const base = path
    .basename(filename)
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[-_]+/g, ' ');
  return base.charAt(0).toUpperCase() + base.slice(1);
}

export async function buildAssetRegistry(): Promise<AssetRegistry> {
  const discovered = discoverAssets();
  const ids = new Map<string, string>();

  for (const [name, { alts, where }] of [...discovered.entries()].sort()) {
    const file = path.join(ASSETS_DIR, name);
    if (!fs.existsSync(file)) {
      report.add(
        'Assets',
        `\`assets/${name}\` is referenced by ${[...where].join(
          ', '
        )} but does not exist in casa-web/assets — image left empty.`
      );
      continue;
    }
    const alt =
      [...alts].sort((a, b) => b.length - a.length)[0] || altFromFilename(name);
    if (!alts.size) {
      report.add(
        'Assets',
        `\`assets/${name}\` has no alt text in the reference HTML — using "${alt}".`
      );
    }
    ids.set(name, await upsertMedia(name, alt));
  }

  log(`asset registry: ${ids.size} media documents`);

  return {
    id: (filename) => ids.get(filename.replace(/^\/?assets\//, '')),
    ensure: async (filename, alt) => {
      const existing = ids.get(filename);
      if (existing) return existing;
      if (!fs.existsSync(path.join(ASSETS_DIR, filename))) return undefined;
      const id = await upsertMedia(filename, alt);
      ids.set(filename, id);
      return id;
    },
    filenames: [...ids.keys()],
  };
}
