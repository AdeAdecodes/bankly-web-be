import { Block } from 'payload/types';
import MediaField from '../fields/MediaField';
import ArrayField from '../fields/wrappers/ArrayField';
import TextField from '../fields/wrappers/TextField';

function MediaSetBlock(): Block {
  return {
    slug: 'media-set-block',
    fields: [
      ArrayField({
        name: 'medias',
        fields: [MediaField()],
      }),
      TextField({ name: 'gap' }),
    ],
  };
}

export default MediaSetBlock;
