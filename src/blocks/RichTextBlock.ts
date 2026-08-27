import { Block } from 'payload/types';
import SectionSettingsField from '../fields/SectionSettingsField';
import RichTextField from '../fields/wrappers/RichTextField';
import SelectField from '../fields/wrappers/SelectField';

function RichTextBlock(): Block {
  return {
    slug: 'rich-text',
    labels: { singular: 'Rich Text', plural: 'Rich Text' },
    fields: [
      RichTextField({ name: 'content', required: true }),
      SelectField({
        name: 'width',
        defaultValue: 'default',
        options: [
          { label: 'Narrow (article measure)', value: 'narrow' },
          { label: 'Default', value: 'default' },
          { label: 'Wide', value: 'wide' },
        ],
        admin: { isClearable: false },
      }),
      SectionSettingsField(),
    ],
  };
}

export default RichTextBlock;
