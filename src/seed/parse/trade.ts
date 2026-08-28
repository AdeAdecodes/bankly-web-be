/**
 * trade-and-investments.html → Page layout. Each ministry card becomes a
 * media-content block whose anchor (`blockName`) matches the reference id so
 * `/trade-and-investments#foreign-affairs`-style links keep working.
 */
import { Page } from '../../payload-types';
import { customLink } from '../helpers';
import { AssetRegistry } from './assets';
import {
  childrenToSlate,
  heading as h,
  label,
  loadHtml,
  normaliseHref,
  p,
  SlateContext,
  textOf,
} from './dom';

export function parseTradePage(assets: AssetRegistry): {
  title: string;
  layout: Page['layout'];
  meta: Page['meta'];
} {
  const $ = loadHtml('trade-and-investments.html');
  const ctx: SlateContext = {
    mediaId: (src) => assets.id(src),
    anchorBase: '/trade-and-investments',
  };

  const hero = $('.ep-hero');
  const title = textOf(hero.find('h1'));
  const lead = textOf(hero.find('p.lead'));

  const layout: Page['layout'] = [
    {
      blockType: 'page-hero',
      blockName: 'trade-hero',
      eyebrow: textOf(hero.find('.k')) || undefined,
      heading: title,
      lead: lead || undefined,
      showBreadcrumbs: false,
      section: { theme: 'deep', spacing: 'compact' },
    },
  ];

  $('.ti-card').each((index, el) => {
    const card = $(el);
    const cta = card.find('.ti-cta').first();
    const content = [
      label(textOf(card.find('.ti-cat'))),
      h('h2', textOf(card.find('h3'))),
      ...(textOf(card.find('.ti-sub'))
        ? [h('h3', textOf(card.find('.ti-sub')))]
        : []),
      ...childrenToSlate($, card.find('.ti-desc')[0], ctx).map((n) => ({
        ...n,
        type: undefined,
      })),
      ...(card.find('.ti-uses').length
        ? [
            label(textOf(card.find('.ti-uses-lbl')) || 'You can use this for'),
            ...childrenToSlate($, card.find('.ti-uses ul')[0], ctx),
          ]
        : []),
      ...(textOf(card.find('.ti-ext'))
        ? [p(textOf(card.find('.ti-ext')))]
        : []),
    ].map((node) => {
      if (node.type === undefined) {
        const { type, ...rest } = node as { type?: unknown };
        void type;
        return rest;
      }
      return node;
    });

    layout.push({
      blockType: 'media-content-block',
      blockName: card.attr('id') || `ministry-${index + 1}`,
      arrangement: 'content-first',
      emphasis: 'content',
      content,
      actions: cta.length
        ? [
            {
              action: customLink(normaliseHref(cta.attr('href'), ctx), {
                label: textOf(cta),
                decoration: { variant: 'contained', color: 'primary' },
              }),
            },
          ]
        : undefined,
      section: {
        theme: index % 2 === 0 ? 'paper' : 'cream',
        spacing: 'compact',
      },
    });
  });

  return {
    title,
    layout,
    meta: { title, description: lead },
  };
}
