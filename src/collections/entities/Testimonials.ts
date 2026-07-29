import { CollectionConfig } from 'payload/types';
import isAdmin from '../../access/is-admin';
import MediaField from '../../fields/MediaField';
import RichTextField from '../../fields/wrappers/RichTextField';
import RowField from '../../fields/wrappers/RowField';
import TextField from '../../fields/wrappers/TextField';

const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'createdAt', 'updatedAt'],
    group: 'Entities',
  },
  access: {
    create: isAdmin,
    read: () => true,
    readVersions: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    RowField([
      TextField({
        name: 'name',
        required: true,
        admin: { width: '70%' },
      }),
      TextField({
        name: 'rating',
        required: true,
        admin: { width: '30%' },
      }),
    ]),
    MediaField({ name: 'photo', standalone: true }),
    RichTextField({ name: 'content', required: true }),
  ],
};

export default Testimonials;
