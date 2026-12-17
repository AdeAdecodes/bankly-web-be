import { CollectionConfig } from 'payload/types';
import isAdmin from '../../access/is-admin';
import MediaField from '../../fields/MediaField';
import PageLayoutField from '../../fields/PageLayoutField';
import SlugField from '../../fields/SlugField';
import GroupField from '../../fields/wrappers/GroupField';
import RelationshipField from '../../fields/wrappers/RelationshipField';
import RichTextField from '../../fields/wrappers/RichTextField';
import TextField from '../../fields/wrappers/TextField';

const HelpTopics: CollectionConfig = {
  slug: 'help-topics',
  admin: {
    useAsTitle: 'title',
    group: 'Help Centre',
    defaultColumns: ['title', 'handler', 'createdAt', 'updatedAt'],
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
    PageLayoutField(),
    MediaField({
      name: 'icon',
      standalone: true,
      required: true,
    }),
    TextField({ name: 'title', required: true }),
    SlugField({ refField: 'title' }),
    RelationshipField({ name: 'handler', relationTo: 'users' }),
    RichTextField({ name: 'description' }),
    GroupField({
      name: 'meta',
      fields: [
        TextField({
          name: 'answerCount',
          defaultValue: '0',
          admin: { readOnly: true },
        }),
        TextField({
          name: 'helpfulCount',
          defaultValue: '0',
          admin: { readOnly: true },
        }),
        TextField({
          name: 'unhelpfulCount',
          defaultValue: '0',
          admin: { readOnly: true },
        }),
        TextField({
          name: 'viewCount',
          defaultValue: '0',
          admin: { readOnly: true },
        }),
      ],
    }),
  ],
};

export default HelpTopics;
