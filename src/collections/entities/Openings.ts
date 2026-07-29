import { CollectionConfig } from 'payload/types';
import isAdmin from '../../access/is-admin';
import PageLayoutField from '../../fields/PageLayoutField';
import CheckboxField from '../../fields/wrappers/CheckboxField';
import RichTextField from '../../fields/wrappers/RichTextField';
import TextField from '../../fields/wrappers/TextField';

const Openings: CollectionConfig = {
  slug: 'openings',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'createdAt', 'updatedAt'],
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
    PageLayoutField(),
    TextField({ name: 'title' }),
    TextField({ name: 'department' }),
    TextField({ name: 'location' }),
    CheckboxField({ name: 'remote' }),
    RichTextField({ name: 'description' }),
  ],
};

export default Openings;
