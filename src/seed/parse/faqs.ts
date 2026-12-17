/**
 * assets/faq-data.js → FAQ entries with Slate answers. The reference keeps its
 * FAQ content in a data file (109 entries) precisely so it can feed a CMS;
 * the homepage features the six ids listed in index.html's HOME_FAQ_IDS.
 */
import * as cheerio from 'cheerio';
import fs from 'fs';
import path from 'path';
import { AssetRegistry } from './assets';
import { CASA_ROOT, childrenToSlate, SlateContext, SlateNode } from './dom';

export type FaqEntry = { id: string; question: string; answer: SlateNode[] };

/** The six questions the reference homepage features (index.html HOME_FAQ_IDS). */
export const HOME_FAQ_IDS = [
  'renew-passport',
  'apply-visa',
  'nin-requirements',
  'book-appointment',
  'payment-methods',
  'document-certification',
];

export function loadFaqs(assets: AssetRegistry, ids: string[]): FaqEntry[] {
  const code = fs.readFileSync(
    path.join(CASA_ROOT, 'assets', 'faq-data.js'),
    'utf8'
  );
  // Trusted local reference file; it assigns window.FaqData in an IIFE.
  const scope: { FaqData?: { faqs?: unknown[] } } = {};
  new Function('window', code)(scope);
  const all = (scope.FaqData?.faqs ?? []) as {
    id: string;
    question: string;
    answer: string;
  }[];

  const ctx: SlateContext = { mediaId: (src) => assets.id(src) };
  const entries: FaqEntry[] = [];
  for (const id of ids) {
    const faq = all.find((f) => f.id === id);
    if (!faq) continue;
    const $ = cheerio.load(`<div id="faq-root">${faq.answer}</div>`);
    entries.push({
      id,
      question: faq.question,
      answer: childrenToSlate($, $('#faq-root')[0], ctx),
    });
  }
  return entries;
}
