import { Block } from 'payload/types';
import PopulatableBlock from './PopulatableBlock';

function OpeningsBlock(): Block {
  return PopulatableBlock({
    slug: 'openings-block',
    fields: [],
  });
}

export default OpeningsBlock;
