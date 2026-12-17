import { Block, BlockField } from 'payload/types';
import MediaField from '../fields/MediaField';
import ArrayField from '../fields/wrappers/ArrayField';
import CheckboxField from '../fields/wrappers/CheckboxField';
import GroupField from '../fields/wrappers/GroupField';
import TextField from '../fields/wrappers/TextField';

function MediaGridBlock(): Block {
  return {
    slug: 'media-grid-block',
    fields: [
      CheckboxField({ name: 'compact' }),
      ArrayField({
        name: 'columns',
        fields: [EntrySizeRatioField(), Column()],
        required: true,
      }),
    ],
  };
}

function Column(): BlockField {
  return {
    type: 'blocks',
    name: 'entries',
    blocks: [RowBlock(), MediaBlock()],
  };
}

function RowBlock(): Block {
  return {
    slug: 'row',
    fields: [
      EntrySizeRatioField(),
      ArrayField({
        name: 'medias',
        fields: [GridMediaField()],
        minRows: 2,
        required: true,
      }),
    ],
  };
}

function MediaBlock(): Block {
  return {
    slug: 'media',
    fields: [GridMediaField()],
  };
}

function GridMediaField() {
  return GroupField({
    name: 'gridMedia',
    label: false,
    admin: { hideGutter: true },
    fields: [EntrySizeRatioField(), MediaField({ standalone: true })],
  });
}

function EntrySizeRatioField() {
  return TextField({
    name: 'sizeRatio',
    defaultValue: '1',
    required: true,
    admin: {
      description:
        'Provide a number between 0 and 1 that dictates the proportion of this item',
    },
  });
}

export default MediaGridBlock;
