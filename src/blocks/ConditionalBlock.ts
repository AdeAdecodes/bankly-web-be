import { Block, Field } from 'payload/types';
import ArrayField from '../fields/wrappers/ArrayField';
import RowField from '../fields/wrappers/RowField';
import TextField from '../fields/wrappers/TextField';
import FeaturesBlock from './FeaturesBlock';
import ItemGridBlock from './ItemGridBlock';
import MediaBlock from './MediaBlock';
import MediaContentBlock from './MediaContentBlock';
import ReusableContentBlock from './ReusableContentBlock';
import TabsBlock from './TabsBlock';
import TitleBlock from './TitleBlock';

function ConditionalBlock(): Block {
  return {
    slug: 'conditional-block',
    fields: [ConditionsField(), ChildField()],
  };
}

function ConditionsField(): Field {
  return ArrayField({
    name: 'conditions',
    fields: [
      RowField([
        TextField({ name: 'key', required: true }),
        TextField({ name: 'value', required: true }),
      ]),
    ],
  });
}

function ChildField(): Field {
  return {
    type: 'blocks',
    name: 'child',
    required: true,
    maxRows: 1,
    blocks: [
      TitleBlock(),
      FeaturesBlock(),
      MediaBlock(),
      MediaContentBlock(),
      ItemGridBlock(),
      ReusableContentBlock(),
      TabsBlock(),
    ],
  };
}

export default ConditionalBlock;
