/**
 * about-nigeria.html → Page layout. The reference page is a sequence of
 * bespoke sections; each is mapped onto the closest existing block type
 * (media-content, item-grid, stats, expandable-cards, rich-text, hero-slider)
 * so no schema change is needed. Anchors keep the reference ids.
 */
import type { Cheerio, CheerioAPI, Element } from 'cheerio';
import { Page } from '../../payload-types';
import { customLink } from '../helpers';
import { report } from '../report';
import { AssetRegistry } from './assets';
import {
  assetName,
  childrenToSlate,
  clean,
  heading as h,
  label,
  loadHtml,
  normaliseHref,
  p,
  SlateContext,
  SlateNode,
  textOf,
} from './dom';

type Block = Page['layout'][number];
type Theme = 'paper' | 'cream' | 'deep' | 'gold';
type Spacing = 'default' | 'compact' | 'spacious' | 'none';

const SECTION = 'Page: about-nigeria';

export function parseAboutPage(assets: AssetRegistry): {
  title: string;
  layout: Page['layout'];
  meta: Page['meta'];
} {
  const $ = loadHtml('about-nigeria.html');
  const ctx: SlateContext = {
    mediaId: (src) => assets.id(src),
    anchorBase: '/about-nigeria',
    warn: (message) => report.add(SECTION, message),
  };
  const media = (el: Cheerio<Element>) => {
    const name = assetName(el.attr('src') || el.attr('poster'));
    return name ? assets.id(name) : undefined;
  };
  const themeFor = (section: Cheerio<Element>): Theme =>
    section.hasClass('band') ? 'cream' : 'paper';
  const layout: Block[] = [];

  $('main')
    .children('section')
    .each((_, el) => {
      const section = $(el);
      const id = section.attr('id') || '';
      const theme = themeFor(section);
      const kicker = textOf(section.find('.an-k').first());
      const headingText = textOf(section.find('h2').first());
      const introParagraphs = (scope: Cheerio<Element>) =>
        scope
          .children('p')
          .not('.an-k')
          .toArray()
          .map((pEl) => textOf($(pEl)))
          .filter(Boolean);

      // ---------------------------------------------------------------- hero
      if (section.hasClass('an-hero')) {
        const inner = section.find('.an-hero-inner');
        const paragraphs = introParagraphs(inner);
        const heroImage = media(section.find('.an-hero-bg img'));
        layout.push({
          blockType: 'hero-slider',
          blockName: 'about-hero',
          eyebrow: kicker || undefined,
          heading: textOf(inner.find('h1')),
          subheading: paragraphs.join(' ') || undefined,
          showSearch: false,
          quickLinks: inner
            .find('.an-hero-acts a')
            .toArray()
            .map((a) => ({
              label: textOf($(a)),
              action: customLink(normaliseHref($(a).attr('href'), ctx)),
            })),
          slides: heroImage
            ? [
                {
                  media: heroImage,
                  caption: clean(section.find('.an-hero-bg img').attr('alt')),
                },
              ]
            : [],
          autoplayInterval: 0,
        });
        if (!heroImage)
          report.add(
            SECTION,
            'Hero background image missing — hero rendered without a slide.'
          );
        return;
      }

      // --------------------------------------------------- "Experience Nigeria"
      if (section.find('.an-video').length) {
        const video = section.find('video').first();
        const poster = media(video);
        const externalSrc = video.find('source').attr('src') || '';
        layout.push({
          blockType: 'media-content-block',
          blockName: id || 'experience-nigeria',
          arrangement: 'media-first',
          emphasis: 'media',
          content: [
            label(kicker),
            h('h2', headingText),
            ...introParagraphs(section.find('.an-shead')).map(p),
          ],
          media: poster ? { ref: poster } : undefined,
          actions: /^https?:/.test(externalSrc)
            ? [
                {
                  action: customLink(externalSrc, {
                    label: 'Watch the video',
                    decoration: { variant: 'outlined', color: 'primary' },
                  }),
                },
              ]
            : undefined,
          section: { theme, spacing: 'compact' },
        });
        if (/^https?:/.test(externalSrc)) {
          report.add(
            SECTION,
            `"Experience Nigeria" video is hosted externally (${externalSrc}) — linked, not uploaded to Media.`
          );
        }
        return;
      }

      // ------------------------------------------------------------- glance
      if (section.find('.an-stat-grid').length) {
        const stats = section
          .find('.an-stat')
          .toArray()
          .map((stat) => ({
            value: textOf($(stat).find('b')),
            label: textOf($(stat).children('span').last()),
          }))
          .filter((s) => s.value && s.label);
        // stats-section holds at most 6 entries → split into rows of 5
        for (let i = 0; i < stats.length; i += 5) {
          layout.push({
            blockType: 'stats-section',
            blockName:
              i === 0 ? id || 'glance' : `${id || 'glance'}-${i / 5 + 1}`,
            eyebrow: i === 0 ? kicker || undefined : undefined,
            heading: i === 0 ? headingText : undefined,
            variant: 'impact',
            stats: stats.slice(i, i + 5),
            section: { theme, spacing: i === 0 ? 'compact' : 'none' },
          });
        }
        return;
      }

      // ------------------------------------------- text + image (+ cards) sections
      const textCol = section
        .find(
          '.an-people-txt, .an-geo-txt, .an-fct-txt, .an-anthem-txt, .an-econ-top > div:not(.an-ph), .an-res-top > div:not(.an-ph), .an-climate-grid > div:not(.an-ph), .an-trans-grid > div:not(.an-ph), .an-health-grid > div:not(.an-ph)'
        )
        .first();
      const image = section.find('.an-ph img').first();

      if (
        (section.find('.an-shead').length || section.hasClass('an-discover')) &&
        !textCol.length
      ) {
        // heading + grid sections (vegetation, government, cities, factfile);
        // "Discover more" has no .an-shead — its heading lives in .an-discover-inner
        pushHeadedGrid(
          $,
          section,
          {
            id,
            theme,
            kicker,
            headingText,
            intro: introParagraphs(
              section.find('.an-shead, .an-discover-inner').first()
            ),
          },
          ctx,
          assets,
          layout
        );
        return;
      }

      if (textCol.length) {
        const mediaFirst =
          section.find('.an-ph').first().index() < textCol.index();
        const content = tabbedContent($, textCol, ctx);
        layout.push({
          blockType: 'media-content-block',
          blockName: id,
          arrangement: mediaFirst ? 'media-first' : 'content-first',
          emphasis: 'moderate',
          content,
          media:
            image.length && media(image)
              ? { ref: media(image) as string }
              : undefined,
          section: { theme, spacing: 'default' },
        });

        // second climate image (dry season) → small follow-up block
        const extraImages = section.find('.an-ph img').toArray().slice(1);
        if (id === 'climate' && extraImages.length) {
          const dryId = media($(extraImages[0]));
          if (dryId) {
            layout.push({
              blockType: 'media-block',
              blockName: 'climate-dry-season',
              size: 'default',
              // portrait photos: cap the height so the page stays scannable
              media: { ref: dryId, maxHeight: '560' },
              caption: clean($(extraImages[0]).attr('alt')),
              centered: true,
            });
          }
        }
        if (id === 'people') {
          const slides = section.find('.an-slide img').toArray().slice(1);
          slides.forEach((img, i) => {
            const slideId = media($(img));
            if (slideId) {
              layout.push({
                blockType: 'media-block',
                blockName: `people-photo-${i + 2}`,
                size: 'default',
                media: { ref: slideId, maxHeight: '560' },
                caption: clean($(img).attr('alt')),
                centered: true,
              });
            }
          });
        }

        pushCards($, section, { id, theme }, ctx, layout);
        return;
      }

      // ------------------------------------------------------------- fallback
      report.add(
        SECTION,
        `Section #${
          id || section.attr('class')
        } had no specific mapping — migrated as rich text.`
      );
      layout.push({
        blockType: 'rich-text',
        blockName: id || undefined,
        width: 'default',
        content: childrenToSlate($, el, ctx),
        section: { theme, spacing: 'default' },
      });
    });

  const title = 'About Nigeria';
  const hero = layout[0];
  const description =
    hero && hero.blockType === 'hero-slider'
      ? hero.subheading?.split('. ')[0]
      : undefined;

  return {
    title,
    layout,
    meta: { title, description: description ? `${description}.` : undefined },
  };
}

/** Text column that may contain tab bars: each tab panel becomes h3 + body. */
function tabbedContent(
  $: CheerioAPI,
  col: Cheerio<Element>,
  ctx: SlateContext
): SlateNode[] {
  const content: SlateNode[] = [];
  const kicker = textOf(col.find('.an-k').first());
  const headingText = textOf(col.find('h2, h3').first());
  if (kicker) content.push(label(kicker));
  if (headingText) content.push(h('h2', headingText));

  col
    .children()
    .not('.an-k, h2, .an-tabbar')
    .each((_, child) => {
      const el = $(child);
      if (el.is('.an-tabpanel')) {
        const tabLabel = tabLabelFor($, col, el);
        const panelHeading = textOf(el.find('h3').first());
        if (!panelHeading && tabLabel) content.push(h('h3', tabLabel));
        content.push(...childrenToSlate($, child as Element, ctx));
      } else if (el.is('h3') && !col.is('.an-fct-txt')) {
        content.push(h('h3', textOf(el)));
      } else {
        content.push(...childrenToSlate($, child as Element, ctx));
      }
    });

  return content;
}

function tabLabelFor(
  $: CheerioAPI,
  col: Cheerio<Element>,
  panel: Cheerio<Element>
) {
  const key = panel.attr('data-tabpanel');
  if (!key) return '';
  const button = col
    .find(`.an-tabbar [data-tab="${key}"], .an-tabbar button`)
    .filter((_, b) => {
      return (
        $(b).attr('data-tab') === key ||
        textOf($(b)).toLowerCase().startsWith(key.toLowerCase())
      );
    });
  return textOf(button.first());
}

type SectionMeta = {
  id: string;
  theme: Theme;
  kicker?: string;
  headingText?: string;
  intro?: string[];
};

/** Card grids inside text+image sections (highlights, region cards, industries…). */
function pushCards(
  $: CheerioAPI,
  section: Cheerio<Element>,
  meta: SectionMeta,
  ctx: SlateContext,
  layout: Block[]
) {
  const cardSelectors = [
    '.an-hl',
    '.an-xcard',
    '.an-gov-card',
    '.an-ind-card',
    '.an-res-card',
  ];
  const cards = section.find(cardSelectors.join(', ')).toArray();
  if (!cards.length) return;

  layout.push({
    blockType: 'item-grid-block',
    blockName: `${meta.id}-cards`,
    variant: 'plain',
    columns:
      cards.length % 3 === 0
        ? '3'
        : cards.length % 4 === 0
        ? '4'
        : cards.length === 5
        ? '3'
        : '2',
    items: cards.map((card) => ({
      title: cardTitle($, $(card)),
      description: cardDescription($, $(card)),
    })),
    section: { theme: meta.theme, spacing: 'compact' as Spacing },
  });
}

function cardTitle($: CheerioAPI, card: Cheerio<Element>) {
  const explicit = textOf(card.find('h3').first());
  if (explicit) return explicit;
  const button = card.find('button').first().clone();
  button.find('.an-xcard-teaser, .an-xcard-more, svg, .an-veg-desc').remove();
  return textOf(button) || textOf(card).slice(0, 60);
}

function cardDescription($: CheerioAPI, card: Cheerio<Element>) {
  const parts = [
    textOf(card.find('.an-xcard-teaser')),
    ...card
      .find('p')
      .toArray()
      .map((el) => textOf($(el)))
      .filter((t) => t && t !== textOf(card.find('.an-xcard-teaser'))),
    textOf(card.find('.an-res-desc, .an-veg-desc').first()),
  ].filter((t, i, a) => t && a.indexOf(t) === i);
  return parts.join('\n\n') || undefined;
}

/** Sections that open with .an-shead and hold a grid: vegetation, government, cities, factfile, discover. */
function pushHeadedGrid(
  $: CheerioAPI,
  section: Cheerio<Element>,
  meta: SectionMeta,
  ctx: SlateContext,
  assets: AssetRegistry,
  layout: Block[]
) {
  const { id, theme, kicker, headingText, intro = [] } = meta;
  const headingBlock = (spacing: Spacing = 'compact'): Block => ({
    blockType: 'rich-text',
    blockName: id,
    width: 'default',
    content: [
      kicker && label(kicker),
      headingText && h('h2', headingText),
      ...intro.map(p),
    ].filter((n): n is SlateNode => !!n),
    section: { theme, spacing },
  });

  // image cards → expandable cards
  const imageCards = section.find('.an-veg-card, .an-city-card').toArray();
  if (imageCards.length >= 2) {
    layout.push(headingBlock());
    layout.push({
      blockType: 'expandable-cards-block',
      blockName: `${id}-gallery`,
      cards: imageCards
        .map((card) => {
          const el = $(card);
          const name = assetName(el.find('img').attr('src'));
          const mediaId = name ? assets.id(name) : undefined;
          const title =
            textOf(el.find('.an-veg-label, .an-city-plate, h3').first()) ||
            textOf(el.find('button').first());
          const desc = textOf(el.find('.an-veg-desc, .an-city-desc').first());
          return mediaId
            ? {
                title,
                content: desc ? [p(desc)] : undefined,
                media: { ref: mediaId },
              }
            : null;
        })
        .filter((c): c is NonNullable<typeof c> => !!c),
    });
    return;
  }

  // plain cards (government)
  if (section.find('.an-gov-card').length) {
    layout.push(headingBlock());
    pushCards($, section, meta, ctx, layout);
    const fct = section.find('.an-fct');
    if (fct.length) {
      const img = fct.find('img').first();
      const name = assetName(img.attr('src'));
      layout.push({
        blockType: 'media-content-block',
        blockName: 'federal-capital-territory',
        arrangement: 'content-first',
        emphasis: 'moderate',
        content: tabbedContent($, fct.find('.an-fct-txt'), ctx),
        media:
          name && assets.id(name)
            ? { ref: assets.id(name) as string }
            : undefined,
        section: { theme, spacing: 'compact' },
      });
    }
    return;
  }

  // fact file accordion → rich text with h3 per group
  if (section.find('.an-fact-list').length) {
    const content: SlateNode[] = [
      kicker && label(kicker),
      headingText && h('h2', headingText),
    ].filter((n): n is SlateNode => !!n);
    section.find('.an-fact-item').each((_, item) => {
      const title = textOf(
        $(item)
          .find('.an-fact-btn, h3')
          .first()
          .clone()
          .children('svg')
          .remove()
          .end()
      );
      if (title) content.push(h('h3', title));
      content.push(
        ...childrenToSlate($, $(item).find('.an-fact-panel')[0] ?? item, ctx)
      );
    });
    layout.push({
      blockType: 'rich-text',
      blockName: id,
      width: 'default',
      content,
      section: { theme, spacing: 'default' },
    });
    return;
  }

  // discover → nav cards
  if (section.find('.an-nav-cards').length) {
    const items = section
      .find('.an-nav-card')
      .toArray()
      .map((a) => {
        const href = normaliseHref($(a).attr('href'), ctx);
        const labelText = textOf($(a));
        if (!href || href === '/')
          report.add(
            SECTION,
            `"Discover more" card "${labelText}" points to a placeholder link in the reference — linked to the homepage.`
          );
        return {
          title: labelText,
          action: {
            enabled: true,
            value: customLink(href || '/', { label: 'Explore' }),
          },
        };
      });
    if (section.find('.an-ph-cap').length) {
      report.add(
        SECTION,
        `"Discover more" background is marked "Image placeholder" in the reference — no image migrated.`
      );
    }
    layout.push({
      blockType: 'item-grid-block',
      blockName: 'discover',
      eyebrow: kicker || undefined,
      heading: headingText || undefined,
      intro: intro.join(' ') || undefined,
      variant: 'cards',
      columns: '3',
      items,
      section: { theme: 'deep', spacing: 'default' },
    });
    return;
  }

  layout.push(headingBlock('default'));
}
