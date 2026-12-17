import { RowField as RowFieldType } from 'payload/types';

type RowFieldConfig = Omit<RowFieldType, 'type'> | RowFieldType['fields'];

function RowField(config: RowFieldConfig): RowFieldType {
  return {
    type: 'row',
    ...(Array.isArray(config) ? { fields: config } : config),
  };
}

export default RowField;
