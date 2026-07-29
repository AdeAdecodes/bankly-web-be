import { Block } from 'payload/types';
import MediaField from '../fields/MediaField';
import ArrayField from '../fields/wrappers/ArrayField';
import RichTextField from '../fields/wrappers/RichTextField';
import TextField from '../fields/wrappers/TextField';

function ExpandableCardsBlock(): Block {
  return {
    slug: 'expandable-cards-block',
    fields: [
      ArrayField({
        name: 'cards',
        fields: [
          TextField({ name: 'title' }),
          RichTextField({ name: 'content' }),
          MediaField(),
        ],
        minRows: 2,
        required: true,
      }),
    ],
  };
}

export default ExpandableCardsBlock;
