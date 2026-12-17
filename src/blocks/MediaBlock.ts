import { Block } from 'payload/types';
import MediaField from '../fields/MediaField';
import CheckboxField from '../fields/wrappers/CheckboxField';
import SelectField from '../fields/wrappers/SelectField';
import TextField from '../fields/wrappers/TextField';

function MediaBlock(): Block {
  return {
    slug: 'media-block',
    fields: [
      SizeField,
      MediaField({ required: true }),
      TextField({ name: 'caption' }),
      CheckboxField({ name: 'centered', defaultValue: true }),
    ],
  };
}

const SizeField = SelectField({
  name: 'size',
  defaultValue: 'default',
  options: [
    { label: 'Default', value: 'default' },
    { label: 'Full Width', value: 'full-width' },
  ],
  admin: { isClearable: false },
});

export default MediaBlock;
