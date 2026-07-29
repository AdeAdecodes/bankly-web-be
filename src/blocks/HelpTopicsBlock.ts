import { Block } from 'payload/types';
import CollapsibleField from '../fields/wrappers/CollapsibleField';
import TextField from '../fields/wrappers/TextField';
import PopulatableBlock from './PopulatableBlock';

function HelpTopicsBlock(): Block {
  return PopulatableBlock({
    slug: 'help-topics-block',
    fields: [
      CollapsibleField({
        label: 'Layout',
        fields: [TextField({ name: 'columns', defaultValue: '2' })],
      }),
    ],
  });
}

export default HelpTopicsBlock;
