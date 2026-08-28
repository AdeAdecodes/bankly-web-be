import { SelectField as SelectFieldType } from 'payload/types';

type SelectFieldConfig = Omit<SelectFieldType, 'type'>;

function SelectField(config: SelectFieldConfig): SelectFieldType {
  return {
    type: 'select',
    ...config,
  };
}

export default SelectField;
