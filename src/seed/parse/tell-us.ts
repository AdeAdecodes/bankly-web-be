/**
 * tell-us-about-you.html → Page. Carries the hero and the real intro copy so
 * the page and its nav link resolve. The interactive 6-step data form itself
 * is a bespoke client-side form on the reference site; it is not reproduced
 * here (tracked as a follow-up), so this page presents the introduction only.
 */
import { Page } from '../../payload-types';
import { AssetRegistry } from './assets';
import {
  clean,
  heading as h,
  label,
  loadHtml,
  p,
  slugify,
  SlateNode,
  textOf,
} from './dom';

export function parseTellUsPage(_assets: AssetRegistry): {
  title: string;
  layout: Page['layout'];
  meta: Page['meta'];
} {
  const $ = loadHtml('tell-us-about-you.html');
  const hero = $('.ep-hero').first();
  const title = textOf(hero.find('h1')) || 'Tell Us About You';
  const eyebrow = textOf(hero.find('.k')) || undefined;
  const lead =
    textOf(hero.find('p.lead')) || textOf(hero.find('p').first()) || undefined;

  // Intro paragraphs that sit outside the hero, nav, footer and the form.
  const seen = new Set<string>([clean(lead || '')]);
  const introParas = $('main p, .wrap p')
    .toArray()
    .filter((el) => {
      const $el = $(el);
      if ($el.closest('form, nav, header, footer, .ep-hero').length)
        return false;
      const t = clean($el.text());
      if (t.length < 30 || seen.has(t)) return false;
      seen.add(t);
      return true;
    })
    .map((el) => clean($(el).text()))
    .slice(0, 4);

  const content: SlateNode[] = [];
  if (eyebrow) content.push(label(eyebrow));
  content.push(h('h2', 'About this form'));
  for (const para of introParas) content.push(p(para));

  const layout: Page['layout'] = [
    {
      blockType: 'page-hero',
      blockName: 'tell-us-hero',
      eyebrow,
      heading: title,
      lead,
      showBreadcrumbs: false,
      section: { theme: 'deep', spacing: 'compact' },
    },
    {
      blockType: 'rich-text',
      blockName: slugify(title) || 'tell-us-intro',
      width: 'default',
      content,
      section: { theme: 'paper', spacing: 'compact' },
    },
  ];

  return { title, layout, meta: { title, description: lead } };
}
