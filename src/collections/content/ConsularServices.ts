import { CollectionConfig } from 'payload/types';
import isAdmin from '../../access/is-admin';
import publishedOnly from '../../access/published-only';
import { serviceExtraBlocks } from '../../blocks';
import { SERVICE_CATEGORIES } from '../../constants';
import ActionGroupField from '../../fields/ActionGroupField';
import MediaField from '../../fields/MediaField';
import SlugField from '../../fields/SlugField';
import ArrayField from '../../fields/wrappers/ArrayField';
import CollapsibleField from '../../fields/wrappers/CollapsibleField';
import NumberField from '../../fields/wrappers/NumberField';
import RelationshipField from '../../fields/wrappers/RelationshipField';
import RichTextField from '../../fields/wrappers/RichTextField';
import RowField from '../../fields/wrappers/RowField';
import SelectField from '../../fields/wrappers/SelectField';
import TabField from '../../fields/wrappers/TabField';
import TabsField from '../../fields/wrappers/TabsField';
import TextField from '../../fields/wrappers/TextField';

/**
 * Immigration & consular services (visas, passports, certifications, …).
 * Rendered by the frontend at /services/[slug] with a fixed template:
 * hero → steps → fees → requirements → downloads → extra sections → related.
 */
const ConsularServices: CollectionConfig = {
  slug: 'consular-services',
  labels: { singular: 'Consular Service', plural: 'Consular Services' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'group', '_status', 'updatedAt'],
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
        description: 'Rendered at /services/<slug>',
      },
    }),
    SelectField({
      name: 'category',
      required: true,
      options: SERVICE_CATEGORIES,
      admin: { position: 'sidebar' },
    }),
    TextField({
      name: 'group',
      admin: {
        position: 'sidebar',
        description:
          'Optional sub-group used to cluster services in menus and tabs, e.g. "Visas", "E-passport", "Certification of documents"',
      },
    }),
    NumberField({
      name: 'order',
      defaultValue: 100,
      admin: {
        position: 'sidebar',
        description: 'Lower numbers appear first within a category',
      },
    }),
    TabsField([
      TabField({
        label: 'Overview',
        fields: [
          TextField({
            name: 'shortDescription',
            multiline: true,
            required: true,
            admin: {
              description:
                'One sentence used on cards, menus and search results',
            },
          }),
          TextField({
            name: 'lead',
            multiline: true,
            admin: {
              description: 'Intro paragraph shown under the page title',
            },
          }),
          MediaField({ name: 'icon', standalone: true }),
          CollapsibleField({
            label: 'Hero actions  🔗',
            admin: { initCollapsed: true },
            fields: [
              ActionGroupField({
                maxRows: 3,
                admin: {
                  description:
                    'e.g. "Go to the application portal", "Track application"',
                },
              }),
            ],
          }),
          RichTextField({ name: 'overview' }),
        ],
      }),
      TabField({
        label: 'Process & fees',
        fields: [
          ArrayField({
            name: 'steps',
            fields: [
              TextField({ name: 'title', required: true }),
              RichTextField({ name: 'description' }),
            ],
          }),
          TextField({
            name: 'processingTime',
            admin: { placeholder: 'e.g. 5–10 working days' },
          }),
          ArrayField({
            name: 'fees',
            fields: [
              RowField([
                TextField({
                  name: 'item',
                  required: true,
                  admin: { width: '50%' },
                }),
                TextField({
                  name: 'amount',
                  required: true,
                  admin: { width: '25%', placeholder: 'AU$100.00' },
                }),
                TextField({
                  name: 'paymentMethod',
                  admin: { width: '25%', placeholder: 'Money order' },
                }),
              ]),
              TextField({ name: 'note', multiline: true }),
            ],
          }),
        ],
      }),
      TabField({
        label: 'Requirements',
        fields: [
          ArrayField({
            name: 'requirements',
            label: 'Requirement groups',
            fields: [
              TextField({
                name: 'heading',
                admin: {
                  description:
                    'Optional group heading, e.g. "Application & identity documents"',
                },
              }),
              ArrayField({
                name: 'items',
                required: true,
                minRows: 1,
                fields: [
                  TextField({ name: 'text', required: true }),
                  TextField({
                    name: 'note',
                    admin: { placeholder: 'e.g. ×3 copies' },
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
      TabField({
        label: 'Downloads & related',
        fields: [
          ArrayField({
            name: 'downloads',
            fields: [
              TextField({ name: 'label', required: true }),
              MediaField({ name: 'file', standalone: true, required: true }),
            ],
          }),
          RelationshipField({
            name: 'relatedServices',
            relationTo: 'consular-services',
            hasMany: true,
            maxDepth: 1,
            filterOptions: ({ id }) => ({ id: { not_equals: id } }),
          }),
        ],
      }),
      TabField({
        label: 'Extra sections',
        fields: [
          {
            name: 'extraSections',
            type: 'blocks',
            blocks: serviceExtraBlocks(),
            admin: {
              description:
                'Page-specific sections rendered after the structured content, e.g. "Travelling with children"',
            },
          },
        ],
      }),
    ]),
  ],
};

export default ConsularServices;
