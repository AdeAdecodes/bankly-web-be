import { CollectionConfig } from 'payload/types';
import isAdmin from '../../access/is-admin';
import ActionGroupBlock from '../../blocks/ActionGroupBlock';
import ContentBlock from '../../blocks/ContentBlock';
import ExpandableCardsBlock from '../../blocks/ExpandableCardsBlock';
import FeaturesBlock from '../../blocks/FeaturesBlock';
import ItemGridBlock from '../../blocks/ItemGridBlock';
import MediaBlock from '../../blocks/MediaBlock';
import MediaContentBlock from '../../blocks/MediaContentBlock';
import MediaGridBlock from '../../blocks/MediaGridBlock';
import MediaSetBlock from '../../blocks/MediaSetBlock';
import SliderBlock from '../../blocks/SliderBlock';
import TestimonialBlocks from '../../blocks/TestimonialBlocks';
import TitleBlock from '../../blocks/TitleBlock';
import TextField from '../../fields/wrappers/TextField';

const ReusableContent: CollectionConfig = {
  slug: 'reusable-content',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'createdAt', 'updatedAt'],
    group: 'Structure',
  },
  access: {
    create: isAdmin,
    read: () => true,
    readVersions: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  labels: {
    singular: 'Reusable Content',
    plural: 'Reusable Contents',
  },
  fields: [
    TextField({ name: 'name', required: true }),
    {
      name: 'definitions',
      type: 'blocks',
      required: true,
      maxRows: 1,
      blocks: [
        TitleBlock(),
        MediaContentBlock(),
        MediaBlock(),
        ItemGridBlock(),
        FeaturesBlock(),
        SliderBlock(),
        TestimonialBlocks(),
        ExpandableCardsBlock(),
        MediaGridBlock(),
        ContentBlock(),
        MediaSetBlock(),
        ActionGroupBlock(),
      ],
    },
  ],
};

export default ReusableContent;
