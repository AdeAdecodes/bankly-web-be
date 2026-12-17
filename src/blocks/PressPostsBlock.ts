import { Block } from 'payload/types';
import ActionField from '../fields/ActionField';
import CheckboxField from '../fields/wrappers/CheckboxField';
import CollapsibleField from '../fields/wrappers/CollapsibleField';
import GroupField from '../fields/wrappers/GroupField';
import TextField from '../fields/wrappers/TextField';
import PopulatableBlock from './PopulatableBlock';

function PressPostsBlock(): Block {
  return PopulatableBlock({
    slug: 'press-posts-block',
    fields: [
      CheckboxField({ name: 'latest' }),
      GroupField({
        name: 'configuration',
        admin: {
          condition: (_, { latest }) => !!latest,
        },
        fields: [
          TextField({ name: 'title' }),
          ActionField(),
          TextField({ name: 'postCount', label: 'How many?' }),
        ],
      }),
      CollapsibleField({
        label: 'Layout',
        admin: { initCollapsed: true },
        fields: [TextField({ name: 'columns', defaultValue: '2' })],
      }),
    ],
  });
}

export default PressPostsBlock;
