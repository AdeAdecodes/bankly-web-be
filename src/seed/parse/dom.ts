/**
 * Cheerio helpers + a generic HTML → Payload (Slate) rich-text converter used
 * by the casa-web migration parsers.
 */
import * as cheerio from 'cheerio';
import type { AnyNode, Cheerio, CheerioAPI, Element } from 'cheerio';
import fs from 'fs';
import path from 'path';
import { SERVICE_SLUGS } from './slugs';

export const CASA_ROOT =
  process.env.SEED_CASA_DIR || path.resolve(process.cwd(), '../casa-web');

export const ASSETS_DIR = path.join(CASA_ROOT, 'assets');

export type SlateNode = Record<string, unknown>;
export type Leaf = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
};

export type SlateContext = {
  /** filename (relative to assets/) → Media id */
  mediaId: (src: string) => string | undefined;
  /** Rewrites same-page `#anchor` hrefs to absolute paths. */
  anchorBase?: string;
  /** Called when the converter drops something worth reporting. */
  warn?: (message: string) => void;
};

export function loadHtml(relativePath: string): CheerioAPI {
  const file = path.join(CASA_ROOT, relativePath);
  return cheerio.load(fs.readFileSync(file, 'utf8'));
}

export function clean(text: string | undefined | null): string {
  return (text || '').replace(/\s+/g, ' ').trim();
}

export function textOf($el: Cheerio<AnyNode>): string {
  return clean($el.text());
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[’'"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** `assets/foo.jpg`, `/assets/foo.jpg`, `../assets/foo.jpg` → `foo.jpg` */
export function assetName(src: string | undefined): string | undefined {
  if (!src || /^https?:/i.test(src) || src.startsWith('data:'))
    return undefined;
  const match = src.match(/assets\/(.+)$/);
  return match ? match[1] : undefined;
}

/** Legacy static hrefs (`tourist-visa.html`, `/news/x/`, `#anchor`) → site paths. */
export function normaliseHref(
  href: string | undefined,
  ctx: SlateContext
): string {
  const raw = (href || '').trim();
  if (!raw || raw === '#') return '';
  if (/^(https?:|mailto:|tel:)/i.test(raw)) return raw;

  if (raw.startsWith('#')) {
    return ctx.anchorBase ? `${ctx.anchorBase}${raw}` : raw;
  }

  const [pathPart, hash = ''] = raw.split('#');
  const fragment = hash ? `#${hash}` : '';
  const file = pathPart.replace(/^\.?\//, '');

  if (file === '' || file === 'index.html') return `/${fragment}`;

  const news = file.match(/^news\/([^/]+)\/?(?:index\.html)?$/);
  if (news) return `/news/${news[1]}${fragment}`;
  if (file === 'news/' || file === 'news' || file === 'news/index.html') {
    return `/news${fragment}`;
  }

  const page = file.match(/^([a-z0-9-]+)\.html$/i);
  if (page) {
    const slug = page[1].toLowerCase();
    return SERVICE_SLUGS.has(slug)
      ? `/services/${slug}${fragment}`
      : `/${slug}${fragment}`;
  }

  return raw;
}

// -----------------------------------------------------------------------------
// HTML → Slate
// -----------------------------------------------------------------------------

const SKIP_TAGS = new Set([
  'svg',
  'path',
  'script',
  'style',
  'noscript',
  'template',
  'input',
  'select',
  'textarea',
  'iframe',
]);

const SKIP_CLASSES = [
  'visa-progress',
  'etc-progress',
  'doc-progress',
  'an-slide-dots',
  'an-slide-nav',
  'an-tabbar',
  'an-ph-cap',
  'visa-copy',
  'sr-only',
  'ep-daypills',
  'an-video-play',
  'ci',
  'ti-ci',
  'pi',
  'an-stat-i',
  'an-hl-i',
  'an-gov-i',
  'an-ind-i',
  'an-xcard-i',
  'ico',
  'di',
];

const KICKER_CLASSES = [
  'k',
  'an-k',
  'lbl',
  'tag',
  'ti-uses-lbl',
  'ep-note',
  'ti-cat',
  'ti-ext',
];

const HEADING_MAP: Record<string, string> = {
  h1: 'h2',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'h5',
  h6: 'h6',
};

const INLINE_TAGS = new Set([
  'a',
  'b',
  'strong',
  'i',
  'em',
  'u',
  'span',
  'small',
  'time',
  'label',
  'sup',
  'sub',
  'abbr',
  'code',
  'mark',
  'br',
  'font',
]);

function hasClass(el: Element, classes: string[]) {
  const own = (el.attribs?.class || '').split(/\s+/);
  return classes.some((c) => own.includes(c));
}

function isSkipped(el: Element) {
  return SKIP_TAGS.has(el.tagName) || hasClass(el, SKIP_CLASSES);
}

/** Convert an element's *children* into block-level Slate nodes. */
export function childrenToSlate(
  $: CheerioAPI,
  el: AnyNode,
  ctx: SlateContext
): SlateNode[] {
  const blocks: SlateNode[] = [];
  let inline: (Leaf | SlateNode)[] = [];

  const flush = () => {
    const paragraph = makeParagraph(inline);
    if (paragraph) blocks.push(paragraph);
    inline = [];
  };

  const children = (el as Element).children ?? [];

  for (const child of children) {
    if (child.type === 'text') {
      inline.push(...inlineFromNode($, child, ctx, {}));
      continue;
    }
    if (child.type !== 'tag') continue;

    const tag = child as Element;
    if (isSkipped(tag)) continue;

    if (INLINE_TAGS.has(tag.tagName)) {
      inline.push(...inlineFromNode($, tag, ctx, {}));
      continue;
    }

    flush();
    blocks.push(...blockFromElement($, tag, ctx));
  }

  flush();
  return blocks;
}

/** Convert one element to Slate blocks (the element itself, not just children). */
export function elementToSlate(
  $: CheerioAPI,
  el: Element,
  ctx: SlateContext
): SlateNode[] {
  return blockFromElement($, el, ctx);
}

function blockFromElement(
  $: CheerioAPI,
  el: Element,
  ctx: SlateContext
): SlateNode[] {
  const tag = el.tagName;

  if (isSkipped(el)) return [];

  if (hasClass(el, KICKER_CLASSES)) {
    const text = textOf($(el));
    return text ? [{ type: 'label', children: [{ text }] }] : [];
  }

  if (HEADING_MAP[tag]) {
    const text = headingText($, el);
    return text ? [{ type: HEADING_MAP[tag], children: [{ text }] }] : [];
  }

  if (tag === 'p' || tag === 'address' || tag === 'figcaption') {
    const node = makeParagraph(inlineFromChildren($, el, ctx));
    if (!node) return [];
    if (tag === 'figcaption') return [{ ...node, type: 'caption' }];
    return [node];
  }

  if (tag === 'ul' || tag === 'ol') {
    const items = $(el)
      .children('li')
      .toArray()
      .map((li) => ({ type: 'li', children: liChildren($, li, ctx) }))
      .filter((li) => (li.children as Leaf[]).some((c) => clean(c.text)));
    return items.length ? [{ type: tag, children: items }] : [];
  }

  if (tag === 'li') {
    return [
      {
        type: 'ul',
        children: [{ type: 'li', children: liChildren($, el, ctx) }],
      },
    ];
  }

  if (tag === 'blockquote') {
    return [{ type: 'quote', children: inlineFromChildren($, el, ctx) }];
  }

  if (tag === 'img') {
    return imageNode($, el, ctx);
  }

  if (tag === 'video') {
    const poster = $(el).attr('poster');
    return poster ? imageNode($, el, ctx, poster) : [];
  }

  if (tag === 'table') {
    return $(el)
      .find('tr')
      .toArray()
      .map((tr) => {
        const cells = $(tr)
          .children('td, th')
          .toArray()
          .map((cell) => textOf($(cell)))
          .filter(Boolean);
        return makeParagraph([{ text: cells.join(' — ') }]);
      })
      .filter((node): node is SlateNode => !!node);
  }

  if (tag === 'a' && !$(el).children().is('p, div, ul, ol, h1, h2, h3, h4')) {
    // block-level anchor (card link): a paragraph holding one link
    const node = makeParagraph(inlineFromNode($, el, ctx, {}));
    return node ? [node] : [];
  }

  if (hasClass(el, ['ep-steps'])) {
    // accordion of steps → ordered list of "title — body"
    const items = $(el)
      .children('.ep-step')
      .toArray()
      .map((step) => {
        const title = textOf($(step).find('.t'));
        const body = inlineFromChildren(
          $,
          $(step).find('.ep-step-panel')[0] ?? step,
          ctx
        );
        const children: (Leaf | SlateNode)[] = title
          ? [{ text: `${title}: `, bold: true }, ...body]
          : body;
        return { type: 'li', children: normaliseInline(children) };
      });
    return items.length ? [{ type: 'ol', children: items }] : [];
  }

  if (hasClass(el, ['an-tabbar'])) return [];

  // Generic container: recurse.
  return childrenToSlate($, el, ctx);
}

function headingText($: CheerioAPI, el: Element) {
  // drop decorative numbering spans (e.g. <span class="n">1</span>)
  const clone = $(el).clone();
  clone.find('.n, .idx, svg').remove();
  return textOf(clone);
}

function liChildren($: CheerioAPI, li: Element, ctx: SlateContext) {
  const inline = inlineFromChildren($, li, ctx);
  return inline.length ? inline : [{ text: '' }];
}

function imageNode(
  $: CheerioAPI,
  el: Element,
  ctx: SlateContext,
  srcOverride?: string
): SlateNode[] {
  const src = srcOverride || $(el).attr('src') || $(el).attr('data-src');
  const name = assetName(src);
  const id = name ? ctx.mediaId(name) : undefined;

  if (!id) {
    if (name)
      ctx.warn?.(`image "${name}" not found in Media — dropped from rich text`);
    return [];
  }

  return [
    {
      type: 'upload',
      relationTo: 'media',
      value: { id },
      children: [{ text: '' }],
      fields: { centered: true },
    },
  ];
}

type Marks = { bold?: boolean; italic?: boolean; underline?: boolean };

function inlineFromChildren(
  $: CheerioAPI,
  el: Element,
  ctx: SlateContext,
  marks: Marks = {}
): (Leaf | SlateNode)[] {
  const out: (Leaf | SlateNode)[] = [];
  for (const child of el.children ?? []) {
    out.push(...inlineFromNode($, child, ctx, marks));
  }
  return normaliseInline(out);
}

function inlineFromNode(
  $: CheerioAPI,
  node: AnyNode,
  ctx: SlateContext,
  marks: Marks
): (Leaf | SlateNode)[] {
  if (node.type === 'text') {
    const text = node.data.replace(/\s+/g, ' ');
    return text ? [{ text, ...marks }] : [];
  }
  if (node.type !== 'tag') return [];

  const el = node as Element;
  if (isSkipped(el)) return [];

  switch (el.tagName) {
    case 'br':
      return [{ text: '\n' }];
    case 'b':
    case 'strong':
      return inlineFromChildren($, el, ctx, { ...marks, bold: true });
    case 'i':
    case 'em':
      return inlineFromChildren($, el, ctx, { ...marks, italic: true });
    case 'u':
      return inlineFromChildren($, el, ctx, { ...marks, underline: true });
    case 'a': {
      const href = normaliseHref($(el).attr('href'), ctx);
      const children = inlineFromChildren($, el, ctx, marks);
      const text = children.map((c) => ('text' in c ? c.text : '')).join('');
      if (!clean(text)) return [];
      if (!href) return children; // dead "#" link → plain text
      return [
        {
          type: 'link',
          linkType: 'custom',
          url: href,
          newTab: /^https?:/i.test(href),
          children: children.length ? children : [{ text }],
        },
      ];
    }
    case 'img':
      return []; // inline images are dropped (block images handled elsewhere)
    default:
      // span / small / time / div-inside-p … → transparent
      return inlineFromChildren($, el, ctx, marks);
  }
}

function normaliseInline(nodes: (Leaf | SlateNode)[]): (Leaf | SlateNode)[] {
  const out: (Leaf | SlateNode)[] = [];
  for (const node of nodes) {
    const prev = out[out.length - 1];
    if (
      prev &&
      'text' in prev &&
      'text' in node &&
      !!prev.bold === !!(node as Leaf).bold &&
      !!prev.italic === !!(node as Leaf).italic &&
      !!prev.underline === !!(node as Leaf).underline
    ) {
      prev.text += (node as Leaf).text;
    } else {
      out.push({ ...(node as Leaf) });
    }
  }
  // trim leading/trailing whitespace of the run
  if (out.length && 'text' in out[0])
    out[0].text = (out[0].text as string).replace(/^\s+/, '');
  const last = out[out.length - 1];
  if (last && 'text' in last)
    last.text = (last.text as string).replace(/\s+$/, '');
  return out.filter((n) => !('text' in n) || n.text !== '');
}

function makeParagraph(inline: (Leaf | SlateNode)[]): SlateNode | undefined {
  const children = normaliseInline(inline);
  const hasContent = children.some((c) =>
    'text' in c ? clean(c.text as string) !== '' : true
  );
  if (!hasContent) return undefined;
  return { children };
}

/** Convenience: a list of `<p>`/texts → paragraphs. */
export const p = (text: string): SlateNode => ({ children: [{ text }] });
export const label = (text: string): SlateNode => ({
  type: 'label',
  children: [{ text }],
});
export const heading = (
  level: 'h2' | 'h3' | 'h4',
  text: string
): SlateNode => ({
  type: level,
  children: [{ text }],
});
export const ul = (items: string[]): SlateNode => ({
  type: 'ul',
  children: items.map((text) => ({ type: 'li', children: [{ text }] })),
});
