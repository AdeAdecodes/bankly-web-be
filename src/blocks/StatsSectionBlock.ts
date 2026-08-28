import { Block } from 'payload/types';
import SectionHeadingFields from '../fields/SectionHeadingFields';
import SectionSettingsField from '../fields/SectionSettingsField';
import ArrayField from '../fields/wrappers/ArrayField';
import RowField from '../fields/wrappers/RowField';
import SelectField from '../fields/wrappers/SelectField';
import TextField from '../fields/wrappers/TextField';

/**
 * Stat counters. Two casa-web variants: "at a glance" (light band) and
 * "impact" (counters + optional testimonial quotes).
 */
function StatsSectionBlock(): Block {
  return {
    slug: 'stats-section',
    labels: { singular: 'Stats Section', plural: 'Stats Sections' },
    fields: [
      ...SectionHeadingFields(),
      SelectField({
        name: 'variant',
        defaultValue: 'glance',
        options: [
          { label: 'At a glance (light band)', value: 'glance' },
          { label: 'Impact counters', value: 'impact' },
        ],
        admin: { isClearable: false },
      }),
      ArrayField({
        name: 'stats',
        required: true,
        minRows: 1,
        maxRows: 6,
        fields: [
          RowField([
            TextField({
              name: 'value',
              required: true,
              admin: { width: '35%', placeholder: '230M' },
            }),
            TextField({
              name: 'label',
              required: true,
              admin: {
                width: '65%',
                placeholder: 'People — Africa’s largest market',
              },
            }),
          ]),
        ],
      }),
      ArrayField({
        name: 'quotes',
        label: 'Testimonial quotes',
        maxRows: 4,
        fields: [
          TextField({ name: 'quote', multiline: true, required: true }),
          TextField({ name: 'attribution' }),
        ],
      }),
      SectionSettingsField({ defaultTheme: 'cream' }),
    ],
  };
}

export default StatsSectionBlock;
