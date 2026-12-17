import { CollectionConfig } from 'payload/types';
import isAdmin from '../../access/is-admin';
import TextField from '../../fields/wrappers/TextField';

const UserRoles: CollectionConfig = {
  slug: 'user-roles',
  admin: {
    useAsTitle: 'name',
    group: 'Entities',
    defaultColumns: ['name', 'createdAt'],
  },
  access: {
    create: isAdmin,
    read: () => true,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [TextField({ name: 'name' })],
};

export default UserRoles;
