import { CollectionConfig } from 'payload/types';
import isAdmin from '../../access/is-admin';
import MediaField from '../../fields/MediaField';
import TextField from '../../fields/wrappers/TextField';

const PressPosts: CollectionConfig = {
  slug: 'press-posts',
  admin: {
    useAsTitle: 'title',
    group: 'Entities',
    defaultColumns: ['title', 'createdAt', 'updatedAt'],
  },
  access: {
    create: isAdmin,
    read: () => true,
    readVersions: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    TextField({ name: 'title', required: true }),
    TextField({ name: 'description', multiline: true, required: true }),
    MediaField({ standalone: true, required: true }),
    TextField({ name: 'url', required: true }),
    TextField({ name: 'date', admin: { placeholder: '15th March 2023' } }),
  ],
};

export default PressPosts;
