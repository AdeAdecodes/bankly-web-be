import { CollectionConfig } from 'payload/types';
import isAdmin from '../../access/is-admin';
import isAdminOrSelf from '../../access/is-admin-or-self';
import MediaField from '../../fields/MediaField';
import RelationshipField from '../../fields/wrappers/RelationshipField';
import TextField from '../../fields/wrappers/TextField';

const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'name',
    group: 'Entities',
    defaultColumns: ['photo', 'name', 'email', 'role'],
  },
  access: {
    create: isAdmin,
    read: () => true,
    update: isAdminOrSelf,
    delete: isAdminOrSelf,
  },
  fields: [
    TextField({ name: 'name' }),
    RelationshipField({ name: 'role', relationTo: 'user-roles' }),
    MediaField({ name: 'photo', standalone: true }),
  ],
};

export default Users;
