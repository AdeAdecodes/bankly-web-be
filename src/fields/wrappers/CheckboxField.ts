import { CheckboxField as CheckboxFieldType } from 'payload/types';

export type CheckboxFieldConfig = Omit<CheckboxFieldType, 'type'>;

function CheckboxField(config: CheckboxFieldConfig): CheckboxFieldType {
  return {
    type: 'checkbox',
    ...config,
  };
}

export default CheckboxField;
