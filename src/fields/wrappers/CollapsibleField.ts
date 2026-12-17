import { CollapsibleField as CollapsibleFieldType } from 'payload/types';

export type CollapsibleFieldConfig = Omit<CollapsibleFieldType, 'type'>;

function CollapsibleField(
  config: CollapsibleFieldConfig
): CollapsibleFieldType {
  return {
    type: 'collapsible',
    ...config,
  };
}

export default CollapsibleField;
