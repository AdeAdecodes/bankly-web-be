import { Block } from 'payload/types';
import RichTextField from '../fields/wrappers/RichTextField';

function ContentBlock(): Block {
  return {
    slug: 'content-block',
    fields: [RichTextField({ name: 'content' })],
  };
}

export default ContentBlock;
