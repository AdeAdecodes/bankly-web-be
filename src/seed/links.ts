/**
 * Turns internal `custom` URL actions into proper document references once the
 * target documents exist (Step 5b). External links (http, mailto, tel) are
 * left alone; unknown internal targets are reported.
 */
import { report } from './report';

export type SlugIds = {
  pages: Map<string, string>;
  services: Map<string, string>;
  news: Map<string, string>;
};

type Resolved = {
  type: 'reference';
  reference: {
    value: {
      relationTo: 'pages' | 'consular-services' | 'news-articles';
      value: string;
    };
  };
  section?: string;
  newTab: boolean;
};

const INTERNAL = /^\/(?:(services|news)\/)?([a-z0-9-]*)\/?(?:#([a-z0-9-]+))?$/i;

export function resolveInternalUrl(
  url: string,
  ids: SlugIds
): Resolved | undefined {
  const match = url.match(INTERNAL);
  if (!match) return undefined;

  const [, kind, slug, section] = match;
  const target =
    kind === 'services'
      ? ({
          relationTo: 'consular-services',
          id: ids.services.get(slug),
        } as const)
      : kind === 'news'
      ? slug
        ? ({ relationTo: 'news-articles', id: ids.news.get(slug) } as const)
        : undefined // "/news" listing is a route, not a document
      : ({ relationTo: 'pages', id: ids.pages.get(slug || 'home') } as const);

  if (!target?.id) return undefined;

  return {
    type: 'reference',
    reference: { value: { relationTo: target.relationTo, value: target.id } },
    ...(section ? { section } : {}),
    newTab: false,
  };
}

/**
 * Deep-walks any seed data and replaces `{ type: 'custom', url: '/…' }`
 * actions with references. Returns a new object; also reports leftovers.
 */
export function resolveLinks<T>(data: T, ids: SlugIds, context: string): T {
  const walk = (node: any): any => {
    if (Array.isArray(node)) return node.map(walk);
    if (!node || typeof node !== 'object') return node;

    if (
      node.type === 'custom' &&
      typeof node.url === 'string' &&
      node.url.startsWith('/')
    ) {
      const resolved = resolveInternalUrl(node.url, ids);
      if (resolved) {
        const { url, type, newTab, ...rest } = node;
        void url;
        void type;
        void newTab;
        return { ...rest, ...resolved };
      }
      if (node.url !== '/news' && !node.url.startsWith('/news?')) {
        report.add(
          'Unresolved internal links',
          `${context}: "${node.url}" has no matching CMS document — left as a custom URL.`
        );
      }
      return node;
    }

    // rich-text custom links
    if (
      node.type === 'link' &&
      node.linkType === 'custom' &&
      typeof node.url === 'string' &&
      node.url.startsWith('/')
    ) {
      const resolved = resolveInternalUrl(node.url, ids);
      if (resolved) {
        const { value } = resolved.reference;
        const { url, linkType, ...rest } = node;
        void url;
        void linkType;
        return {
          ...rest,
          linkType: 'internal',
          doc: value,
          ...(resolved.section ? { fragment: resolved.section } : {}),
        };
      }
    }

    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(node)) out[key] = walk(value);
    return out;
  };

  return walk(data) as T;
}
