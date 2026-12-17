import { Block } from 'payload/types';
import CheckboxField from '../fields/wrappers/CheckboxField';
import GroupField from '../fields/wrappers/GroupField';

function PopulatableBlock(block: Block): Block {
  return {
    ...block,
    fields: [
      ...block.fields,
      // just a placeholder for injection on the ui
      GroupField({
        name: 'populatedData',
        fields: [],
        admin: { hidden: true },
      }),
      CheckboxField({
        name: 'populatable',
        defaultValue: true,
        admin: { hidden: true },
      }),
    ],
  };
}

export default PopulatableBlock;
