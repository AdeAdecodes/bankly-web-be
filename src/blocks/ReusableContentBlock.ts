import { Block } from 'payload/types';
import RelationshipField from '../fields/wrappers/RelationshipField';

function ReusableContentBlock(): Block {
  return {
    slug: 'reusable-content-block',
    fields: [
      RelationshipField({
        name: 'reference',
        relationTo: 'reusable-content',
        required: true,
      }),
    ],
  };
}

export default ReusableContentBlock;
