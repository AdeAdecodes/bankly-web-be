import { Block } from 'payload/types';
import ActionField from '../fields/ActionField';
import MediaField from '../fields/MediaField';
import OptionalField from '../fields/OptionalField';
import ArrayField from '../fields/wrappers/ArrayField';
import CheckboxField from '../fields/wrappers/CheckboxField';
import CollapsibleField from '../fields/wrappers/CollapsibleField';
import RichTextField from '../fields/wrappers/RichTextField';
import TextField from '../fields/wrappers/TextField';

function ItemGridBlock(): Block {
  return {
    slug: 'item-grid-block',
    fields: [
      ArrayField({
        name: 'items',
        fields: [
          MediaField({ name: 'icon' }),
          CheckboxField({ name: 'smallIconSize' }),
          RichTextField({ name: 'content' }),
          CheckboxField({ name: 'centered', defaultValue: true }),
          OptionalField(
            ActionField({
              name: 'action',
              admin: { hideGutter: true },
            })
          ),
        ],
      }),
      CollapsibleField({
        label: 'Layout',
        fields: [TextField({ name: 'columns', defaultValue: '3' })],
      }),
    ],
  };
}

export default ItemGridBlock;
