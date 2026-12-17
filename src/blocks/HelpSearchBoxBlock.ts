import { Block } from 'payload/types';
import TextField from '../fields/wrappers/TextField';

function HelpSearchBoxBlock(): Block {
  return {
    slug: 'help-search-box-block',
    fields: [
      TextField({
        name: 'placeholder',
        defaultValue: 'Search Bankly Help',
      }),
    ],
  };
}

export default HelpSearchBoxBlock;
