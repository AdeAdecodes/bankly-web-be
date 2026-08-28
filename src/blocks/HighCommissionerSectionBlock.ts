import { Block } from 'payload/types';
import ActionField from '../fields/ActionField';
import OptionalField from '../fields/OptionalField';
import SectionSettingsField from '../fields/SectionSettingsField';
import CheckboxField from '../fields/wrappers/CheckboxField';
import RelationshipField from '../fields/wrappers/RelationshipField';
import RichTextField from '../fields/wrappers/RichTextField';
import RowField from '../fields/wrappers/RowField';
import TextField from '../fields/wrappers/TextField';

/**
 * "From the High Commissioner" welcome (casa-web `.hc`): portrait + plate from
 * a StaffMember, a rich-text message, signature, bio link and social links.
 */
function HighCommissionerSectionBlock(): Block {
  return {
    slug: 'high-commissioner-section',
    labels: {
      singular: 'High Commissioner Section',
      plural: 'High Commissioner Sections',
    },
    fields: [
      RelationshipField({
        name: 'staffMember',
        relationTo: 'staff-members',
        // 2 so the portrait (photo upload) is populated with the page
        maxDepth: 2,
        admin: {
          description:
            'Leave empty to use the staff member flagged as High Commissioner',
        },
      }),
      TextField({
        name: 'eyebrow',
        defaultValue: 'From the High Commissioner',
      }),
      TextField({
        name: 'heading',
        required: true,
        defaultValue: 'Welcome to the Nigeria High Commission',
      }),
      RichTextField({ name: 'message', required: true }),
      RowField([
        CheckboxField({
          name: 'showSignature',
          defaultValue: true,
          admin: { width: '50%' },
        }),
        CheckboxField({
          name: 'showSocialLinks',
          defaultValue: true,
          admin: { width: '50%' },
        }),
      ]),
      OptionalField({
        toggleLabel: 'Add biography link',
        ...ActionField({
          name: 'bioLink',
          label: false,
          options: { compact: true },
        }),
      }),
      SectionSettingsField(),
    ],
  };
}

export default HighCommissionerSectionBlock;
