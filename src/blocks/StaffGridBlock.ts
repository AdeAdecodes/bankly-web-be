import { Block } from 'payload/types';
import SectionHeadingFields from '../fields/SectionHeadingFields';
import SectionSettingsField from '../fields/SectionSettingsField';
import CheckboxField from '../fields/wrappers/CheckboxField';
import RowField from '../fields/wrappers/RowField';
import SelectField from '../fields/wrappers/SelectField';
import PopulatableBlock from './PopulatableBlock';

/**
 * Mission staff directory (casa-web `.ms-grid`). Auto-populated server-side by
 * the frontend from StaffMembers ordered by `order`; the High Commissioner can
 * be shown as a wider lead card.
 */
function StaffGridBlock(): Block {
  return PopulatableBlock({
    slug: 'staff-grid',
    labels: { singular: 'Staff Grid', plural: 'Staff Grids' },
    fields: [
      ...SectionHeadingFields(),
      RowField([
        CheckboxField({
          name: 'highlightHighCommissioner',
          label: 'Show the High Commissioner as a lead card',
          defaultValue: true,
          admin: { width: '50%' },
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
      SectionSettingsField(),
    ],
  });
}

export default StaffGridBlock;
