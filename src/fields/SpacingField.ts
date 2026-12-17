import CheckboxField from './wrappers/CheckboxField';
import CollapsibleField, {
  CollapsibleFieldConfig,
} from './wrappers/CollapsibleField';
import GroupField from './wrappers/GroupField';
import RowField from './wrappers/RowField';

type SpacingFieldConfig = Pick<CollapsibleFieldConfig, 'admin'>;

function SpacingField({ admin }: SpacingFieldConfig = {}) {
  return CollapsibleField({
    label: 'Spacing',
    fields: [
      GroupField({
        name: 'spacing',
        label: false,
        admin: { hideGutter: true, ...admin }, // should be on the collapsible level but there's a bug
        fields: [
          RowField([
            CheckboxField({ name: 'top', defaultValue: true }),
            CheckboxField({ name: 'bottom', defaultValue: true }),
          ]),
        ],
      }),
    ],
    admin: {
      initCollapsed: true,
    },
  });
}

export default SpacingField;
