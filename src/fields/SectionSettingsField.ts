import { SECTION_SPACING, SECTION_THEMES } from '../constants';
import CollapsibleField from './wrappers/CollapsibleField';
import GroupField from './wrappers/GroupField';
import RowField from './wrappers/RowField';
import SelectField from './wrappers/SelectField';

type SectionSettingsFieldConfig = {
  defaultTheme?: 'paper' | 'cream' | 'deep' | 'gold';
  defaultSpacing?: 'default' | 'compact' | 'spacious' | 'none';
};

/**
 * Per-block presentation settings. Replaces the old free-form `BackgroundField`
 * (hex colours in content) with named theme tokens resolved by the frontend.
 */
function SectionSettingsField({
  defaultTheme = 'paper',
  defaultSpacing = 'default',
}: SectionSettingsFieldConfig = {}) {
  return CollapsibleField({
    label: 'Section settings  🎨',
    admin: { initCollapsed: true },
    fields: [
      GroupField({
        name: 'section',
        label: false,
        admin: { hideGutter: true },
        fields: [
          RowField([
            SelectField({
              name: 'theme',
              defaultValue: defaultTheme,
              options: SECTION_THEMES,
              admin: {
                width: '50%',
                isClearable: false,
                description:
                  'Named colour theme — actual colours come from the site theme',
              },
            }),
            SelectField({
              name: 'spacing',
              defaultValue: defaultSpacing,
              options: SECTION_SPACING,
              admin: { width: '50%', isClearable: false },
            }),
          ]),
        ],
      }),
    ],
  });
}

export default SectionSettingsField;
