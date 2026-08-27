import { NumberField as NumberFieldType } from 'payload/types';

export type NumberFieldConfig = Omit<NumberFieldType, 'type'>;

function NumberField(config: NumberFieldConfig): NumberFieldType {
  return {
    type: 'number',
    ...config,
  };
}

export default NumberField;
