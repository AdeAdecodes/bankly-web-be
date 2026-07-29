import { startCase } from 'lodash';
import { Field, FieldAffectingData } from 'payload/dist/fields/config/types';

type SupportedField = FieldAffectingData;

type OptionalFieldConfig = SupportedField & {
  toggleLabel?: string;
};

function OptionalField({ toggleLabel, ...field }: OptionalFieldConfig): Field {
  const label = toggleLabel || startCase(`has ${field.name}`);

  return {
    type: 'group',
    name: field.name,
    label: false,
    fields: [
      {
        type: 'checkbox',
        name: 'enabled',
        label,
      },
      {
        label: field.label || startCase(field.name),
        ...(field as any),
        name: 'value',
        required: false,
        admin: {
          ...(field.admin as any),
          condition: (_, siblingData) =>
            field.admin?.condition
              ? field.admin?.condition(_, siblingData) &&
                !!siblingData['enabled']
              : !!siblingData['enabled'],
        },
      },
    ],
    admin: {
      hideGutter: true,
    },
  };
}

export default OptionalField;
