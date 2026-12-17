import { CollectionConfig } from 'payload/types';
import isAdmin from '../../access/is-admin';
import BlogPostTypeSelectField from '../../fields/BlogPostTypeSelectField';
import MediaField from '../../fields/MediaField';
import PageLayoutField from '../../fields/PageLayoutField';
import SlugField from '../../fields/SlugField';
import RelationshipField from '../../fields/wrappers/RelationshipField';
import RichTextField from '../../fields/wrappers/RichTextField';
import RowField from '../../fields/wrappers/RowField';
import TextField from '../../fields/wrappers/TextField';

const BlogPosts: CollectionConfig = {
  slug: 'blog-posts',
  labels: {
    plural: 'Posts',
    singular: 'Post',
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'author', 'createdAt', 'updatedAt'],
    group: 'Blog',
    enableRichTextRelationship: true,
  },
  versions: {
    drafts: true,
    maxPerDoc: 2,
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
    BlogPostTypeSelectField(),
    TextField({ name: 'title', required: true }),
    TextField({
      name: 'summary',
      multiline: true,
      required: true,
    }),
    RowField([
      RelationshipField({
        name: 'author',
        relationTo: 'users',
        required: true,
        admin: { width: '50%' },
      }),
      RelationshipField({
        name: 'category',
        relationTo: 'blogPostCategories',
        required: true,
        admin: { width: '50%' },
      }),
    ]),
    SlugField({ refField: 'title' }),
    MediaField(),
    TextField({
      name: 'tags',
      admin: {
        position: 'sidebar',
        description: 'Seperate each entry with comma',
      },
    }),
    TextField({
      name: 'estimatedReadTime',
      required: true,
      admin: { position: 'sidebar' },
    }),
    RichTextField({ name: 'content', required: true }),
  ],
};

export default BlogPosts;
