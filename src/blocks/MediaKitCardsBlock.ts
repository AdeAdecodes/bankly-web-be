import ActionField from '../fields/ActionField';
import MediaField from '../fields/MediaField';
import ArrayField from '../fields/wrappers/ArrayField';
import TextField from '../fields/wrappers/TextField';

function MediaKitCardsBlock() {
  return {
    slug: 'media-kit-cards-block',
    fields: [
      ArrayField({
        name: 'cards',
        fields: [
          MediaField(),
          TextField({ name: 'label' }),
          TextField({ name: 'color' }),
          ActionField(),
        ],
      }),
    ],
  };
}

export default MediaKitCardsBlock;
