import { Block } from 'payload/types';
import ActionGroupField from '../fields/ActionGroupField';

function ActionGroupBlock(): Block {
  return {
    slug: 'action-group-block',
    fields: [ActionGroupField({ action: {} })],
  };
}

export default ActionGroupBlock;
