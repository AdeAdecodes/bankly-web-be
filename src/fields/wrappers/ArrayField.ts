import { ArrayField as ArrayFieldType } from 'payload/types';

export type ArrayFieldConfig = Omit<ArrayFieldType, 'type'>;

function ArrayField(config: ArrayFieldConfig): ArrayFieldType {
  return {
    type: 'array',
    ...config,
  };
}

export default ArrayField;
