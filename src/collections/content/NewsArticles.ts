import { CollectionConfig } from 'payload/types';
import isAdmin from '../../access/is-admin';
import publishedOnly from '../../access/published-only';
import { NEWS_CATEGORIES } from '../../constants';
import MediaField from '../../fields/MediaField';
import SlugField from '../../fields/SlugField';
import DateField from '../../fields/wrappers/DateField';
import RichTextField from '../../fields/wrappers/RichTextField';
import SelectField from '../../fields/wrappers/SelectField';
import TextField from '../../fields/wrappers/TextField';

/** Mission news & consular notices, rendered at /news and /news/[slug]. */
const NewsArticles: CollectionConfig = {
  slug: 'news-articles',
  labels: { singular: 'News Article', plural: 'News Articles' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishedDate', '_status'],
    group: 'Content',
    enableRichTextRelationship: true,
  },
  defaultSort: '-publishedDate',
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
      admin: { position: 'sidebar', description: 'Rendered at /news/<slug>' },
    }),
    DateField({
      name: 'publishedDate',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayOnly' },
      },
    }),
    SelectField({
      name: 'category',
      required: true,
      options: NEWS_CATEGORIES,
      admin: { position: 'sidebar' },
    }),
    TextField({
      name: 'author',
      admin: {
        position: 'sidebar',
        description: 'Byline, e.g. "Press & Media Office"',
      },
    }),
    TextField({
      name: 'tags',
      admin: {
        position: 'sidebar',
        description: 'Comma-separated keywords used for search',
      },
    }),
    TextField({ name: 'excerpt', multiline: true, required: true }),
    MediaField({ name: 'coverImage', standalone: true }),
    RichTextField({ name: 'body', required: true }),
  ],
};

export default NewsArticles;
