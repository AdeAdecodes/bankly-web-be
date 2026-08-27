import { Block } from 'payload/types';
import ActionField from '../fields/ActionField';
import MediaField from '../fields/MediaField';
import OptionalField from '../fields/OptionalField';
import SectionHeadingFields from '../fields/SectionHeadingFields';
import SectionSettingsField from '../fields/SectionSettingsField';
import ArrayField from '../fields/wrappers/ArrayField';
import RowField from '../fields/wrappers/RowField';
import SelectField from '../fields/wrappers/SelectField';
import TextField from '../fields/wrappers/TextField';

/**
 * Grid of icon/title/description cards. Covers casa-web's task row
 * (`.tasks`), pathway cards (`.paths`) and the many card grids on About Nigeria.
 */
function ItemGridBlock(): Block {
  return {
    slug: 'item-grid-block',
    labels: { singular: 'Card Grid', plural: 'Card Grids' },
    fields: [
      ...SectionHeadingFields(),
      RowField([
        SelectField({
          name: 'variant',
          defaultValue: 'cards',
          options: [
            { label: 'Cards', value: 'cards' },
            { label: 'Task row (compact, icon left)', value: 'tasks' },
            { label: 'Plain (no card chrome)', value: 'plain' },
          ],
          admin: { width: '50%', isClearable: false },
        }),
        SelectField({
          name: 'columns',
          defaultValue: '3',
          options: [
            { label: '2', value: '2' },
            { label: '3', value: '3' },
            { label: '4', value: '4' },
          ],
          admin: { width: '50%', isClearable: false },
        }),
      ]),
      ArrayField({
        name: 'items',
        required: true,
        minRows: 1,
        fields: [
          MediaField({
            name: 'icon',
            standalone: true,
            admin: { description: 'Icon or image' },
          }),
          TextField({ name: 'title', required: true }),
          TextField({ name: 'description', multiline: true }),
          OptionalField({
            toggleLabel: 'Link this card',
            ...ActionField({
              name: 'action',
              label: false,
              options: { compact: true },
            }),
          }),
        ],
      }),
      SectionSettingsField(),
    ],
  };
}

export default ItemGridBlock;
