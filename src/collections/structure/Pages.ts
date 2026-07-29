import { CollectionConfig } from 'payload/types';
import isAdmin from '../../access/is-admin';
import ActionGroupBlock from '../../blocks/ActionGroupBlock';
import BlogPostsBlock from '../../blocks/BlogPostsBlock';
import ConditionalBlock from '../../blocks/ConditionalBlock';
import ContentBlock from '../../blocks/ContentBlock';
import ContentContentBlock from '../../blocks/ContentContentBlock';
import DownloadableAssetsBlock from '../../blocks/DownloadableAssetsBlock';
import ExpandableCardsBlock from '../../blocks/ExpandableCardsBlock';
import FeaturesBlock from '../../blocks/FeaturesBlock';
import FormWithInfoBlock from '../../blocks/FormWithInfoBlock';
import HelpSearchBoxBlock from '../../blocks/HelpSearchBoxBlock';
import HelpTopicsBlock from '../../blocks/HelpTopicsBlock';
import ItemGridBlock from '../../blocks/ItemGridBlock';
import MediaBlock from '../../blocks/MediaBlock';
import MediaContentBlock from '../../blocks/MediaContentBlock';
import MediaGridBlock from '../../blocks/MediaGridBlock';
import MediaKitCardsBlock from '../../blocks/MediaKitCardsBlock';
import MediaSetBlock from '../../blocks/MediaSetBlock';
import OpeningsBlock from '../../blocks/OpeningsBlock';
import PressPostsBlock from '../../blocks/PressPostsBlock';
import ReusableContentBlock from '../../blocks/ReusableContentBlock';
import SliderBlock from '../../blocks/SliderBlock';
import TabsBlock from '../../blocks/TabsBlock';
import TeamMembersBlock from '../../blocks/TeamMembersBlock';
import TestimonialBlocks from '../../blocks/TestimonialBlocks';
import TitleBlock from '../../blocks/TitleBlock';
import BackgroundField from '../../fields/BackgroundField';
import SlugField from '../../fields/SlugField';
import SpacingField from '../../fields/SpacingField';
import ArrayField from '../../fields/wrappers/ArrayField';
import CheckboxField from '../../fields/wrappers/CheckboxField';
import GroupField from '../../fields/wrappers/GroupField';
import RelationshipField from '../../fields/wrappers/RelationshipField';
import TabField from '../../fields/wrappers/TabField';
import TabsField from '../../fields/wrappers/TabsField';
import TextField from '../../fields/wrappers/TextField';

const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'status', 'createdAt', 'updatedAt'],
    group: 'Structure',
    enableRichTextRelationship: true,
  },
  defaultSort: 'createdAt',
  versions: {
    // drafts: true,
  },
  access: {
    create: isAdmin,
    read: () => true,
    readVersions: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    TextField({ name: 'title' }),
    TabsField([
      TabField({
        label: 'Layout',
        fields: [LayoutField()],
      }),
      TabField({
        label: 'Hero',
        fields: [HeroField()],
      }),
      TabField({
        label: 'Content',
        fields: [SectionsField()],
      }),
    ]),
    SlugField({ refField: 'title' }),
  ],
};

function LayoutField() {
  return GroupField({
    name: 'layout',
    label: false,
    fields: [
      RelationshipField({
        name: 'header',
        relationTo: 'headers',
        required: true,
      }),
      RelationshipField({
        name: 'footer',
        relationTo: 'footers',
        required: true,
      }),
    ],
  });
}

function HeroField() {
  return GroupField({
    name: 'hero',
    label: false,
    admin: { hideGutter: true },
    fields: [
      CheckboxField({ name: 'disabled' }),
      {
        name: 'block',
        type: 'blocks',
        blocks: [TitleBlock({ hero: true }), MediaContentBlock({ hero: true })],
        maxRows: 1,
        required: true,
        admin: { condition: (_, { disabled }) => !disabled },
      },
      SpacingField({
        admin: { condition: (_, { disabled }) => !disabled },
      }),
      BackgroundField({
        admin: { condition: (_, { disabled }) => !disabled },
      }),
      CheckboxField({
        name: 'overlapsHeader',
        admin: { condition: (_, { disabled }) => !disabled },
      }),
    ],
  });
}

function SectionsField() {
  return ArrayField({
    name: 'sections',
    required: true,
    admin: {
      description: 'Some description goes here',
    },
    fields: [
      CheckboxField({
        name: 'boxed',
        defaultValue: true,
        admin: {
          description:
            "Check to make this section's content centered on the page",
        },
      }),
      {
        name: 'blocks',
        type: 'blocks',
        blocks: [
          TitleBlock(),
          MediaContentBlock(),
          MediaBlock(),
          ReusableContentBlock(),
          TabsBlock(),
          FeaturesBlock(),
          SliderBlock(),
          ItemGridBlock(),
          ContentContentBlock(),
          ConditionalBlock(),
          ContentBlock(),
          FormWithInfoBlock(),
          ExpandableCardsBlock(),
          MediaGridBlock(),
          MediaSetBlock(),
          ActionGroupBlock(),
          TestimonialBlocks(),
          BlogPostsBlock(),
          OpeningsBlock(),
          DownloadableAssetsBlock(),
          MediaKitCardsBlock(),
          PressPostsBlock(),
          TeamMembersBlock(),
          HelpTopicsBlock(),
          HelpSearchBoxBlock(),
        ],
      },
      SpacingField(),
      BackgroundField(),
    ],
  });
}

export default Pages;
