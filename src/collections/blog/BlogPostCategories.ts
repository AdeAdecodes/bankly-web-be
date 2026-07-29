import { CollectionConfig } from 'payload/types';
import isAdmin from '../../access/is-admin';
import TextField from '../../fields/wrappers/TextField';

const BlogPostCategories: CollectionConfig = {
  slug: 'blogPostCategories',
  labels: {
    singular: 'Category',
    plural: 'Categories',
  },
  admin: {
    useAsTitle: 'name',
    group: 'Blog',
  },
  access: {
    create: isAdmin,
    read: () => true,
    readVersions: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [TextField({ name: 'name' })],
};

export default BlogPostCategories;
