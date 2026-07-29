import { GroupField as GroupFieldType } from 'payload/types';

export type GroupFieldConfig = Omit<GroupFieldType, 'type'>;

function GroupField(config: GroupFieldConfig): GroupFieldType {
  return {
    type: 'group',
    ...config,
  };
}

export default GroupField;
