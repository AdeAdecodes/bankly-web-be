import { Block } from 'payload/types';
import SectionHeadingFields from '../fields/SectionHeadingFields';
import SectionSettingsField from '../fields/SectionSettingsField';
import RelationshipField from '../fields/wrappers/RelationshipField';
import RichTextField from '../fields/wrappers/RichTextField';
import SelectField from '../fields/wrappers/SelectField';

/**
 * Renders a form built with the form-builder plugin — either a full form with
 * an info panel (contact page) or a compact banner (newsletter sign-up).
 */
function ContactFormBlock(): Block {
  return {
    slug: 'contact-form',
    labels: { singular: 'Contact Form', plural: 'Contact Forms' },
    fields: [
      ...SectionHeadingFields(),
      RelationshipField({
        name: 'form',
        relationTo: 'forms',
        required: true,
        maxDepth: 2,
      }),
      SelectField({
        name: 'layout',
        defaultValue: 'with-info',
        options: [
          { label: 'Form with info panel', value: 'with-info' },
          { label: 'Banner (compact, e.g. newsletter)', value: 'banner' },
        ],
        admin: { isClearable: false },
      }),
      RichTextField({
        name: 'info',
        admin: { condition: (_, { layout }) => layout === 'with-info' },
      }),
      SectionSettingsField(),
    ],
  };
}

export default ContactFormBlock;
