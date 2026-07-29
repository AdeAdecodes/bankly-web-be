import { Block } from 'payload/types';
import ActionGroupField from '../fields/ActionGroupField';

function TabsBlock(): Block {
  return {
    slug: 'tabs-block',
    fields: [
      ActionGroupField({
        name: 'tabs',
        minRows: 2,
        action: {
          options: {
            type: 'current-document',
          },
          admin: { hideGutter: true },
        },
      }),
    ],
  };
}

export default TabsBlock;
