import { Block } from 'payload/types';
import { SERVICE_CATEGORIES } from '../constants';
import ActionField from '../fields/ActionField';
import MediaField from '../fields/MediaField';
import SectionHeadingFields from '../fields/SectionHeadingFields';
import SectionSettingsField from '../fields/SectionSettingsField';
import ArrayField from '../fields/wrappers/ArrayField';
import RelationshipField from '../fields/wrappers/RelationshipField';
import RowField from '../fields/wrappers/RowField';
import SelectField from '../fields/wrappers/SelectField';
import TextField from '../fields/wrappers/TextField';
import PopulatableBlock from './PopulatableBlock';

/**
 * Services directory (casa-web `.svc-grid`): up to four columns, each either
 * auto-populated from a ConsularServices category, a hand-picked selection,
 * or manual links (e.g. the Trade & Investment column).
 */
function ServiceGridBlock(): Block {
  return PopulatableBlock({
    slug: 'service-grid',
    labels: { singular: 'Service Grid', plural: 'Service Grids' },
    fields: [
      ...SectionHeadingFields(),
      ArrayField({
        name: 'groups',
        label: 'Columns',
        required: true,
        minRows: 1,
        maxRows: 4,
        fields: [
          RowField([
            TextField({
              name: 'title',
              required: true,
              admin: { width: '60%' },
            }),
            MediaField({
              name: 'icon',
              standalone: true,
              admin: { width: '40%' },
            }),
          ]),
          SelectField({
            name: 'populateBy',
            required: true,
            defaultValue: 'category',
            options: [
              { label: 'All services in a category', value: 'category' },
              { label: 'Selected services', value: 'selection' },
              { label: 'Manual links', value: 'manual' },
            ],
            admin: { isClearable: false },
          }),
          SelectField({
            name: 'category',
            options: SERVICE_CATEGORIES,
            admin: {
              condition: (_, { populateBy }) => populateBy === 'category',
            },
          }),
          RelationshipField({
            name: 'services',
            relationTo: 'consular-services',
            hasMany: true,
            maxDepth: 1,
            admin: {
              condition: (_, { populateBy }) => populateBy === 'selection',
            },
          }),
          ArrayField({
            name: 'links',
            fields: [
              TextField({ name: 'label', required: true }),
              ActionField({
                options: { withoutLabelField: true, compact: true },
              }),
            ],
            admin: {
              condition: (_, { populateBy }) => populateBy === 'manual',
            },
          }),
        ],
      }),
      SectionSettingsField(),
    ],
  });
}

export default ServiceGridBlock;
