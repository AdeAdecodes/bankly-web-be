/**
 * fees-and-charges.html → Page layout. Each fee section becomes a rich-text
 * block; fee cards render as an h3 (item) + its amount (bold) and payment
 * note. Values are taken verbatim from the reference — nothing is invented.
 */
import { Page } from '../../payload-types';
import { AssetRegistry } from './assets';
import {
  childrenToSlate,
  clean,
  heading as h,
  label,
  loadHtml,
  p,
  SlateContext,
  SlateNode,
  slugify,
  textOf,
} from './dom';

export function parseFeesPage(assets: AssetRegistry): {
  title: string;
  layout: Page['layout'];
  meta: Page['meta'];
} {
  const $ = loadHtml('fees-and-charges.html');
  const ctx: SlateContext = { mediaId: (src) => assets.id(src) };

  const hero = $('.ep-hero').first();
  const title = textOf(hero.find('h1')) || 'Fees & Charges';
  const lead = textOf(hero.find('p.lead')) || textOf(hero.find('p').first());

  const layout: Page['layout'] = [
    {
      blockType: 'page-hero',
      blockName: 'fees-hero',
      eyebrow: textOf(hero.find('.k')) || undefined,
      heading: title,
      lead: lead || undefined,
      showBreadcrumbs: false,
      section: { theme: 'deep', spacing: 'compact' },
    },
  ];

  $('.ep-sec').each((index, el) => {
    const section = $(el);
    const shead = section.find('.ep-shead').first();
    const kicker = textOf(shead.find('.k'));
    const headingText = textOf(shead.find('h2'));
    const intro = textOf(shead.find('p'));

    const content: SlateNode[] = [];
    if (kicker) content.push(label(kicker));
    if (headingText) content.push(h('h2', headingText));
    if (intro) content.push(p(intro));

    const cards = section.find('.fee-card').toArray();
    if (cards.length) {
      for (const card of cards) {
        const c = $(card);
        const item = textOf(c.find('h3'));
        const amount = textOf(c.find('.fc-amt'));
        const note =
          textOf(c.find('.fc-via')) ||
          textOf(c.find('.fc-meta')) ||
          textOf(c.find('p').not('.fc-amt').first());
        if (item) content.push(h('h3', item));
        if (amount || note) {
          const children = [];
          if (amount) children.push({ text: amount, bold: true });
          if (amount && note) children.push({ text: ' — ' });
          if (note) children.push({ text: note });
          content.push({ children });
        }
      }
    } else {
      // prose-only sections (return postage, payment methods) → convert body
      const body = section.find('.wrap').first();
      const scope = (body.length ? body : section)[0];
      const converted = childrenToSlate($, scope, ctx).filter((n) => {
        // drop the heading we already emitted
        const t = clean(
          ((n.children as { text?: string }[]) || [])
            .map((k) => k.text || '')
            .join('')
        );
        return !(n.type === 'h2' && t === headingText);
      });
      content.push(...converted);
    }

    if (content.length) {
      layout.push({
        blockType: 'rich-text',
        blockName: section.attr('id') || slugify(headingText) || `fees-${index}`,
        width: 'default',
        content,
        section: {
          theme: section.hasClass('ep-alt') ? 'cream' : 'paper',
          spacing: 'compact',
        },
      });
    }
  });

  return { title, layout, meta: { title, description: lead } };
}
