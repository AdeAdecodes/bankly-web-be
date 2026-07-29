import { RelationshipField as RelationshipFieldType } from 'payload/types';

export type RelationshipFieldConfig = Omit<
  RelationshipFieldType,
  'type' | 'relationTo'
> & {
  relationTo?: RelationshipFieldType['relationTo'];
};

function RelationshipField(
  config: RelationshipFieldConfig
): RelationshipFieldType {
  return {
    type: 'relationship',
    relationTo: ['pages'],
    ...config,
  } as any;
}

export default RelationshipField;
