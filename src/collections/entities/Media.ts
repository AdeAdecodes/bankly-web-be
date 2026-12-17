import path from 'path';
import { CollectionConfig } from 'payload/types';
import isAdmin from '../../access/is-admin';

const Media: CollectionConfig = {
  slug: 'media',
  admin: {
    group: 'Entities',
  },
  upload: {
    staticDir: path.resolve(process.cwd(), 'media'),
  },
  access: {
    create: isAdmin,
    read: () => true,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
  ],
};

export default Media;
