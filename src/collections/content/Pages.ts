import { CollectionConfig } from 'payload/types';
import isAdmin from '../../access/is-admin';
import publishedOnly from '../../access/published-only';
import { pageBlocks } from '../../blocks';
import SlugField from '../../fields/SlugField';
import TextField from '../../fields/wrappers/TextField';

/**
 * Generic pages composed from layout blocks (home, about-nigeria, contact-us,
 * mission-staff, trade-and-investments, …). Header/footer come from globals.
 * SEO fields (`meta`) are added by the SEO plugin.
 */
const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    group: 'Content',
    enableRichTextRelationship: true,
  },
  defaultSort: 'title',
  versions: {
    drafts: true,
    maxPerDoc: 10,
  },
  access: {
    create: isAdmin,
    read: publishedOnly,
    readVersions: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    TextField({ name: 'title', required: true }),
    SlugField({
      refField: 'title',
      unique: true,
      admin: {
        position: 'sidebar',
        description:
          'URL path of the page, e.g. "about-nigeria". Use "home" for the homepage.',
      },
    }),
    {
      name: 'layout',
      type: 'blocks',
      required: true,
      minRows: 1,
      blocks: pageBlocks(),
    },
  ],
};

export default Pages;
