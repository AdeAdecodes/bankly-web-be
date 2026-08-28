/**
 * casa-web news → NewsArticle seed documents. Metadata comes from
 * assets/news-data.js (the site's own source of truth for order/category);
 * the body comes from each article's HTML.
 */
import fs from 'fs';
import path from 'path';
import { NEWS_CATEGORIES } from '../../constants';
import type { SeedDoc } from '../helpers';
import { report } from '../report';
import { AssetRegistry } from './assets';
import {
  assetName,
  CASA_ROOT,
  childrenToSlate,
  clean,
  loadHtml,
  SlateContext,
  textOf,
} from './dom';

export type ArticleSeed = SeedDoc<'news-articles'> & { slug: string };

type RawArticle = {
  slug: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  image?: string;
  imageAlt?: string;
  author?: string;
  tags?: string[];
  published?: boolean;
};

/** Reads `var ARTICLES = [...]` out of assets/news-data.js. */
export function readNewsData(): RawArticle[] {
  const source = fs.readFileSync(
    path.join(CASA_ROOT, 'assets', 'news-data.js'),
    'utf8'
  );
  const match = source.match(/var ARTICLES = (\[[\s\S]*?\]);\s*\n/);
  if (!match) throw new Error('news-data.js: ARTICLES array not found');
  // Trusted local file; the array literal is plain JS object syntax.
  return new Function(`return ${match[1]}`)() as RawArticle[];
}

const CATEGORY_BY_LABEL = new Map(
  NEWS_CATEGORIES.map((c) => [c.label.toLowerCase(), c.value])
);

export function parseArticles(assets: AssetRegistry): ArticleSeed[] {
  return readNewsData()
    .filter((raw) => raw.published !== false)
    .map((raw) => parseArticle(raw, assets));
}

function parseArticle(raw: RawArticle, assets: AssetRegistry): ArticleSeed {
  const sectionName = `News: ${raw.slug}`;
  const ctx: SlateContext = {
    mediaId: (src) => assets.id(src),
    anchorBase: `/news/${raw.slug}`,
    warn: (message) => report.add(sectionName, message),
  };

  const $ = loadHtml(path.join('news', raw.slug, 'index.html'));
  const bodyEl = $('.article-content')[0];
  const body = bodyEl ? childrenToSlate($, bodyEl, ctx) : [];
  if (!body.length)
    report.add(sectionName, 'Article body is empty in the reference HTML.');

  const category = CATEGORY_BY_LABEL.get(clean(raw.category).toLowerCase()) as
    | ArticleSeed['category']
    | undefined;
  if (!category)
    report.add(
      sectionName,
      `Unknown category "${raw.category}" — defaulted to Announcements.`
    );

  const coverName =
    assetName(raw.image) ?? assetName($('.nw-article-img img').attr('src'));
  const coverImage = coverName ? assets.id(coverName) : undefined;
  if (coverName && !coverImage) {
    report.add(
      sectionName,
      `Cover image \`assets/${coverName}\` is missing from the reference assets — cover left empty.`
    );
  }

  const author =
    raw.author ||
    textOf($('.nw-article-meta span').not('.sep').first()) ||
    undefined;
  const dateTime = $('.nw-article-meta time').attr('datetime') || raw.date;

  return {
    slug: raw.slug,
    title: raw.title,
    publishedDate: new Date(`${dateTime}T00:00:00.000Z`).toISOString(),
    category: category ?? 'announcements',
    author,
    tags: raw.tags?.join(', ') || undefined,
    excerpt: raw.excerpt,
    coverImage,
    body,
    meta: { title: raw.title, description: raw.excerpt },
  };
}
