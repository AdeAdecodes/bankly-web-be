/**
 * Tiny helpers for building Payload 1.x (Slate) rich-text JSON in seed data.
 */

type Leaf = { text: string; bold?: boolean; italic?: boolean };
type Node = Record<string, unknown>;

type Inline = string | Leaf | Node;

const toChildren = (children: Inline[]) =>
  children.map((c) => (typeof c === 'string' ? { text: c } : c));

export const bold = (text: string): Leaf => ({ text, bold: true });

export const link = (text: string, url: string, newTab = true): Node => ({
  type: 'link',
  linkType: 'custom',
  url,
  newTab,
  children: [{ text }],
});

export const p = (...children: Inline[]): Node => ({
  children: toChildren(children),
});

export const h2 = (text: string): Node => ({
  type: 'h2',
  children: [{ text }],
});

export const h3 = (text: string): Node => ({
  type: 'h3',
  children: [{ text }],
});

/** Custom "Label" element — rendered by the frontend as a section kicker. */
export const label = (text: string): Node => ({
  type: 'label',
  children: [{ text }],
});

export const ul = (items: Inline[][] | string[]): Node => ({
  type: 'ul',
  children: items.map((item) => ({
    type: 'li',
    children: toChildren(Array.isArray(item) ? item : [item]),
  })),
});

export const ol = (items: string[]): Node => ({
  type: 'ol',
  children: items.map((item) => ({
    type: 'li',
    children: [{ text: item }],
  })),
});
