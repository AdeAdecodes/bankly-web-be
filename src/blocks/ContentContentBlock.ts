import { Block } from 'payload/types';
import ActionGroupField from '../fields/ActionGroupField';
import CollapsibleField from '../fields/wrappers/CollapsibleField';
import RichTextField from '../fields/wrappers/RichTextField';
import SelectField from '../fields/wrappers/SelectField';

function ContentContentBlock(): Block {
  return {
    slug: 'content-content-block',
    fields: [
      EmphasisField,
      RichTextField({ name: 'content1' }),
      RichTextField({ name: 'content2' }),
      ActionFieldDelegate,
    ],
  };
}

const EmphasisField = SelectField({
  name: 'emphasis',
  defaultValue: 'moderate',
  options: [
    { label: 'Moderate', value: 'moderate' },
    { label: 'Content 1', value: 'content1' },
    { label: 'Content 2', value: 'content2' },
  ],
  admin: { isClearable: false, width: '50%' },
});

const ActionFieldDelegate = CollapsibleField({
  label: 'Actions  🔗',
  fields: [
    ActionGroupField({
      action: { admin: { hideGutter: true } },
    }),
  ],
  admin: { initCollapsed: true },
});

export default ContentContentBlock;
