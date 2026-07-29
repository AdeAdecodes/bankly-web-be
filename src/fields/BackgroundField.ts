import { Field } from 'payload/types';
import MediaField from './MediaField';
import OptionalField from './OptionalField';
import CollapsibleField, {
  CollapsibleFieldConfig,
} from './wrappers/CollapsibleField';
import GroupField from './wrappers/GroupField';
import RowField from './wrappers/RowField';
import SelectField from './wrappers/SelectField';
import TextField from './wrappers/TextField';

type BackgroundFieldConfig = Pick<CollapsibleFieldConfig, 'admin'>;

function BackgroundField({ admin }: BackgroundFieldConfig = {}): Field {
  return CollapsibleField({
    label: 'Background  🎨',
    admin: { initCollapsed: true },
    fields: [
      GroupField({
        name: 'background',
        label: false,
        admin: { hideGutter: true, ...admin },
        fields: [
          RowField([ColorField, PatternField]),
          OptionalField(MediaField({ standalone: true })),
        ],
      }),
    ],
  });
}

const ColorField = TextField({
  name: 'color',
  admin: { width: '40%', placeholder: '#FFFFFF' },
});

const PatternField = SelectField({
  name: 'pattern',
  defaultValue: 'none',
  options: [
    { label: 'None', value: 'none' },
    { label: 'Discs', value: 'discs' },
    { label: 'Flat Discs', value: 'flat-discs' },
    { label: 'Left-Positioned Logo', value: 'left-positioned-logo' },
    { label: 'Right-Positioned Logo', value: 'right-positioned-logo' },
    { label: 'Spiral', value: 'spiral' },
    { label: 'Spiral Cluster', value: 'spiral-cluster' },
  ],
  admin: { width: '60%' },
});

export default BackgroundField;
