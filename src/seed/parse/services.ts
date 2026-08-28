/**
 * casa-web service pages (visas, passports, certifications …) → ConsularService
 * seed documents. Known components map onto the structured fields; anything
 * else becomes a rich-text `extraSections` block so no content is lost.
 */
import type { Cheerio, CheerioAPI, Element } from 'cheerio';
import { customLink } from '../helpers';
import { report } from '../report';
import type { SeedDoc } from '../helpers';
import { link as linkNode } from '../rich-text';
import { AssetRegistry } from './assets';
import {
  childrenToSlate,
  clean,
  heading as h,
  label,
  loadHtml,
  normaliseHref,
  p,
  SlateContext,
  SlateNode,
  slugify,
  textOf,
} from './dom';

export type ServiceSeed = SeedDoc<'consular-services'>;

export { SERVICE_PAGES } from './slugs';

type Step = NonNullable<ServiceSeed['steps']>[number];
type Fee = NonNullable<ServiceSeed['fees']>[number];
type RequirementGroup = NonNullable<ServiceSeed['requirements']>[number];
type ExtraSection = NonNullable<ServiceSeed['extraSections']>[number];

const AMOUNT =
  /(?:AU\$|\$|A\$)\s?[\d,]+(?:\.\d{2})?(?:\s?AUD)?|[\d,]+(?:\.\d{2})?\s?AUD/i;

/** Obvious typo in the reference address, corrected consistently (reported). */
const TYPO_FIXES: [RegExp, string][] = [[/Yarramlumla/g, 'Yarralumla']];

export function parseService(
  slug: string,
  order: number,
  assets: AssetRegistry
): ServiceSeed {
  const $ = loadHtml(`${slug}.html`);
  const sectionName = `Service: ${slug}`;
  const ctx: SlateContext = {
    mediaId: (src) => assets.id(src),
    anchorBase: `/services/${slug}`,
    warn: (message) => report.add(sectionName, message),
  };

  // --- hero -----------------------------------------------------------------
  const crumbs = $('.ep-crumb .wrap')
    .children('a, b')
    .toArray()
    .map((el) => textOf($(el)));
  const category = /immigration/i.test(crumbs[1] || '')
    ? 'immigration'
    : 'consular';
  const group = crumbs.length >= 4 ? crumbs[2] : undefined;

  const hero = $('.ep-hero');
  const title = textOf(hero.find('h1'));
  const lead = fixTypos(
    hero
      .find('p.lead')
      .toArray()
      .map((el) => textOf($(el)))
      .join(' ')
  );

  const actions = hero
    .find('.acts a')
    .toArray()
    .map((el) => {
      const href = normaliseHref($(el).attr('href'), ctx);
      const primary = $(el).hasClass('p');
      return {
        action: customLink(href, {
          label: textOf($(el)),
          decoration: primary
            ? { variant: 'contained' as const, color: 'secondary' as const }
            : { variant: 'outlined' as const, color: 'white' as const },
        }),
      };
    })
    .filter((a) => a.action.url);

  const overview: SlateNode[] = [];
  const steps: Step[] = [];
  const fees: Fee[] = [];
  const requirements: RequirementGroup[] = [];
  const extraSections: ExtraSection[] = [];

  // hero facts (ETC) → overview bullet list
  const facts = hero
    .find('.etc-facts .etc-fact')
    .toArray()
    .map((el) => textOf($(el)));
  if (facts.length) {
    overview.push(label('At a glance'), {
      type: 'ul',
      children: facts.map((text) => ({ type: 'li', children: [{ text }] })),
    });
  }

  // --- sections -------------------------------------------------------------
  const sections = $('main')
    .children()
    .toArray()
    .filter((el) => !$(el).is('nav, .ep-hero, .ep-crumb'));

  sections.forEach((sectionEl, index) => {
    const section = $(sectionEl);
    const id = section.attr('id') || '';
    const alt = section.hasClass('ep-alt');
    // snapshot so we can tell whether *this* section contributed anything
    const before = {
      steps: steps.length,
      fees: fees.length,
      requirements: requirements.length,
      overview: overview.length,
      extraSections: extraSections.length,
    };
    const shead = section.find('.ep-shead').first();
    const kicker = textOf(shead.find('.k'));
    const headingText = textOf(shead.find('h2'));
    const intro = textOf(shead.find('p'));
    const body = section.find('.wrap').first().length
      ? section.find('.wrap').first()
      : section;

    // consumed nodes are removed from a working clone so the fallback only
    // gets what no handler claimed
    const work = body.clone();

    // administrative-fee note — e-passport keeps it inside the section header,
    // so it has to be read before the header is discarded
    work.find('.ep-fee').each((_, el) => {
      // <button class="ep-fee-btn">Contactless administrative fee</button>
      // <div class="ep-fee-pop">Administrative Fee for … is $100AUD.</div>
      const fee = $(el);
      const labelText = textOf(fee.find('.ep-fee-btn'));
      const note = textOf(fee.find('.ep-fee-pop')) || textOf(fee);
      const amount = note.match(AMOUNT)?.[0];
      if (amount) {
        fees.push(
          compactFee({
            item:
              labelText ||
              note.split(/\bis\b/i)[0].trim() ||
              'Administrative fee',
            amount,
            note,
          })
        );
      } else {
        overview.push(p(note));
      }
    });
    work.find('.ep-fee').remove();
    work.find('.ep-shead').remove();

    // steps ------------------------------------------------------------------
    work.find('.ep-journey .ep-jstep').each((_, el) => {
      const step = $(el);
      steps.push({
        title: textOf(step.find('h3')) || `Step ${steps.length + 1}`,
        description: childrenToSlate($, step.find('.body')[0] ?? el, {
          ...ctx,
        }).filter((n) => n.type !== 'h3'),
      });
    });
    work.find('.ep-journey').remove();

    // fees -------------------------------------------------------------------
    work.find('.visa-fee, .doc-fee, .doc-fee-hero').each((_, el) => {
      const fee = $(el);
      fees.push(
        compactFee({
          item: textOf(fee.find('.tag')) || headingText || 'Fee',
          amount: textOf(fee.find('.amt')),
          paymentMethod: textOf(fee.find('.method')) || undefined,
          note: textOf(fee.find('.note')) || undefined,
        })
      );
    });
    work.find('.visa-fee, .doc-fee, .doc-fee-hero').remove();

    work.find('.doc-fee-strip').each((_, el) => {
      fees.push(
        compactFee({
          item: 'Fee',
          amount: textOf($(el).find('.amt')),
          paymentMethod: textOf($(el).find('.txt')) || undefined,
        })
      );
    });
    work.find('.doc-fee-strip').remove();

    // requirements ------------------------------------------------------------
    const groupSelectors = [
      '.visa-groups .visa-group',
      '.visa-accs .visa-acc',
      '.doc-groups .doc-group',
      '.ep-reqs .ep-req',
    ];
    work.find(groupSelectors.join(', ')).each((_, el) => {
      const groupEl = $(el);
      // accordion titles: <span class="tt"><b>Heading</b><span>Sub-heading</span></span>
      const tt = groupEl.find('.tt').first();
      const groupHeading =
        cleanHeading(groupEl.find('h3').first()) ||
        textOf(tt.children('b').first()) ||
        textOf(tt) ||
        textOf(groupEl.find('button').first());
      const items = requirementItems($, groupEl.find('li').toArray(), ctx);
      const rlead =
        textOf(groupEl.find('.rlead')) || textOf(tt.children('span').first());
      const leadItems = groupEl
        .find('.lead-item')
        .toArray()
        .map((li) => ({ text: textOf($(li)) }));
      const all = [...leadItems, ...items];
      if (all.length) {
        requirements.push({
          heading:
            [groupHeading, rlead].filter(Boolean).join(' — ') || undefined,
          items: all,
        });
      }
    });
    work.find('.visa-groups, .visa-accs, .doc-groups, .ep-reqs').remove();

    const flatSelectors = [
      '.etc-list .etc-item',
      '.doc-list .doc-item',
      '.la-list .la-item',
      '.doc-simple .doc-simple-item',
      '.pc-steps .pc-step',
    ];
    const flat = work.find(flatSelectors.join(', ')).toArray();
    if (flat.length) {
      requirements.push({
        heading:
          headingText && !/required documents|requirements/i.test(headingText)
            ? headingText
            : undefined,
        items: requirementItems($, flat, ctx),
      });
      // fee stated inside a list item ("Money Order for AU$100 made out to …")
      flat.forEach((el) => {
        const amount = textOf($(el).find('.etc-fee-amt, .doc-fee-amt'));
        const text = textOf($(el).find('p').first());
        if (
          amount &&
          /money order|bank transfer/i.test(text) &&
          !fees.some((f) => f.amount === amount)
        ) {
          fees.push(
            compactFee({
              item: /bank transfer/i.test(text)
                ? 'Bank transfer'
                : 'Money order',
              amount,
              paymentMethod: text,
            })
          );
        }
      });
    }
    work
      .find(
        '.etc-list, .doc-list, .la-list, .doc-simple, .pc-steps, .etc-note, .doc-note'
      )
      .remove();

    // steps from accordions only when the page has no journey ---------------
    if (!steps.length && work.find('.ep-steps').length) {
      work.find('.ep-steps .ep-step').each((_, el) => {
        steps.push({
          title: textOf($(el).find('.t')) || `Step ${steps.length + 1}`,
          description: childrenToSlate(
            $,
            $(el).find('.ep-step-panel')[0] ?? el,
            ctx
          ),
        });
      });
      work.find('.ep-steps').remove();
    }

    // "overview"-type components ----------------------------------------------
    const overviewSelectors = [
      '.visa-appcard',
      '.doc-addr-row',
      '.doc-primary',
      '.pc-clarify',
      '.ct',
    ];
    work.find(overviewSelectors.join(', ')).each((_, el) => {
      overview.push(...fixTypoNodes(childrenToSlate($, el, ctx)));
    });
    work.find(overviewSelectors.join(', ')).remove();
    if (section.hasClass('pc-clarify')) {
      overview.push(...fixTypoNodes(childrenToSlate($, body[0], ctx)));
      work.empty();
    }

    // hub page: cards linking to sibling services → card grid ----------------
    const cards = work.find('.cd-grid .cd-card').toArray();
    if (cards.length) {
      extraSections.push({
        blockType: 'item-grid-block',
        blockName: id || 'services',
        eyebrow: kicker || undefined,
        heading: headingText || undefined,
        variant: 'cards',
        columns: '2',
        items: cards.map((card) => ({
          title: textOf($(card).find('h3')),
          description: [textOf($(card).find('.fee')), textOf($(card).find('p'))]
            .filter(Boolean)
            .join('\n'),
          action: {
            enabled: true,
            value: customLink(normaliseHref($(card).attr('href'), ctx), {
              label: textOf($(card).find('.go')) || 'View requirements',
            }),
          },
        })),
        section: { theme: alt ? 'cream' : 'paper', spacing: 'default' },
      });
      work.find('.cd-grid').remove();
    }

    // official portal cards → list of links -----------------------------------
    // <a class="ep-portal" href><span><b>Name</b><span>url</span></span></a>
    const tail: SlateNode[] = [];
    const portals = work.find('.ep-portal').toArray();
    if (portals.length) {
      tail.push({
        type: 'ul',
        children: portals.map((el) => {
          const a = $(el);
          const name = textOf(a.find('b').first());
          const urlText = textOf(a.find('span > span').first());
          const href = a.attr('href') || urlText;
          return {
            type: 'li',
            children: [
              linkNode(name || urlText, href) as SlateNode,
              ...(name && urlText ? [{ text: ` — ${urlText}` }] : []),
            ],
          };
        }),
      });
      work.find('.ep-portals, .ep-portal').remove();
    }

    // everything left → rich text section --------------------------------------
    // (header-only leftovers — e.g. a heading whose body became `overview` —
    // are dropped rather than emitted as empty sections)
    const rest = [
      ...fixTypoNodes(childrenToSlate($, work[0], ctx)),
      ...tail,
    ].filter(hasContent);
    if (rest.length) {
      const content: SlateNode[] = [];
      if (kicker) content.push(label(kicker));
      if (headingText) content.push(h('h2', headingText));
      if (intro) content.push(p(intro));
      content.push(...rest);
      extraSections.push({
        blockType: 'rich-text',
        // blockName doubles as the anchor + tab label on the service page
        blockName:
          id ||
          slugify(headingText) ||
          slugify(shortLabel(rest)) ||
          `section-${index + 1}`,
        width: 'default',
        content,
        section: { theme: alt ? 'cream' : 'paper', spacing: 'compact' },
      });
    } else if (
      (kicker || headingText || intro) &&
      steps.length === before.steps &&
      fees.length === before.fees &&
      requirements.length === before.requirements &&
      overview.length === before.overview &&
      extraSections.length === before.extraSections
    ) {
      // a heading whose body no handler claimed — keep it so nothing is lost
      // (headers of sections that fed steps/fees/requirements/overview are
      // dropped: the structured fields carry their own headings)
      extraSections.push({
        blockType: 'rich-text',
        blockName: id || slugify(headingText),
        width: 'default',
        content: [
          kicker && label(kicker),
          headingText && h('h2', headingText),
          intro && p(intro),
        ].filter((n): n is SlateNode => !!n),
        section: { theme: alt ? 'cream' : 'paper', spacing: 'compact' },
      });
    }
  });

  // --- report gaps ----------------------------------------------------------
  report.add(
    sectionName,
    'Processing time not stated in the reference — `processingTime` left empty.'
  );
  if (!fees.length)
    report.add(
      sectionName,
      'No fee stated in the reference — `fees` left empty.'
    );
  if (!requirements.length)
    report.add(
      sectionName,
      'No requirements list in the reference — `requirements` left empty.'
    );
  if (!steps.length)
    report.add(
      sectionName,
      'No step-by-step process in the reference — `steps` left empty.'
    );

  const shortDescription =
    firstSentence(lead) ||
    `${title} — ${
      category === 'immigration' ? 'immigration' : 'consular'
    } service of the Nigeria High Commission, Canberra.`;

  return {
    title,
    category,
    group,
    order,
    shortDescription,
    lead: lead || undefined,
    actions: actions.length ? actions : undefined,
    overview: overview.length ? overview : undefined,
    steps: steps.length ? steps : undefined,
    fees: fees.length ? fees : undefined,
    requirements: requirements.length ? requirements : undefined,
    extraSections: extraSections.length ? extraSections : undefined,
    meta: {
      title,
      description: firstSentence(lead) || shortDescription,
    },
  };
}

function requirementItems($: CheerioAPI, items: Element[], ctx: SlateContext) {
  return items
    .map((el) => {
      const li = $(el);
      const paragraph = li.find('p').first().length ? li.find('p').first() : li;
      const clone = paragraph.clone();
      clone
        .find('.visa-qty, .doc-suburl, .etc-suburl, .idx, .n, .ci, svg')
        .remove();
      const qty = textOf(li.find('.visa-qty'));
      // the reference repeats the quantity in the sentence ("… x3") and as a chip
      const text = fixTypos(textOf(clone)).replace(
        qty ? /\s*[x×]\s?\d+\.?$/i : /$^/,
        ''
      );
      const url = textOf(li.find('.doc-suburl, .etc-suburl'));
      const link = li.find('a').first().attr('href');
      const note =
        qty || url || (link ? normaliseHref(link, ctx) : '') || undefined;
      return text
        ? { text, note: note && note !== text ? note : undefined }
        : null;
    })
    .filter(
      (item): item is { text: string; note: string | undefined } => !!item
    );
}

function cleanHeading(el: Cheerio<Element>) {
  const clone = el.clone();
  clone.find('.n, svg').remove();
  return textOf(clone).replace(/^\d+\s*/, '');
}

/** First short line of text in a set of nodes — a usable label for an unnamed section. */
function shortLabel(nodes: SlateNode[]): string {
  for (const node of nodes) {
    const children = (node as { children?: unknown }).children;
    const text = (Array.isArray(children) ? children : [])
      .map((child) => (child as { text?: string }).text ?? '')
      .join('')
      .trim();
    if (text && text.length <= 40) return text;
  }
  return '';
}

/** True when a node (or any descendant) carries visible text or media. */
function hasContent(node: SlateNode): boolean {
  const walk = (n: any): boolean => {
    if (!n || typeof n !== 'object') return false;
    if (typeof n.text === 'string' && n.text.trim()) return true;
    if (n.type === 'upload' || n.type === 'relationship') return true;
    return Array.isArray(n.children) && n.children.some(walk);
  };
  return walk(node);
}

function compactFee(fee: Fee): Fee {
  return Object.fromEntries(
    Object.entries(fee).filter(([, v]) => v !== undefined && v !== '')
  ) as Fee;
}

function firstSentence(text: string) {
  const match = clean(text).match(/^(.+?[.!?])(\s|$)/);
  return match ? match[1] : clean(text);
}

function fixTypos(text: string) {
  return TYPO_FIXES.reduce((acc, [pattern, replacement]) => {
    if (pattern.test(acc))
      report.add(
        'Reference typos',
        `"${pattern.source}" corrected to "${replacement}" (address).`
      );
    return acc.replace(pattern, replacement);
  }, text);
}

function fixTypoNodes(nodes: SlateNode[]): SlateNode[] {
  const walk = (node: any): any => {
    if (Array.isArray(node)) return node.map(walk);
    if (node && typeof node === 'object') {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(node))
        out[k] = k === 'text' && typeof v === 'string' ? fixTypos(v) : walk(v);
      return out;
    }
    return node;
  };
  return walk(nodes);
}
