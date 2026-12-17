import { CollectionConfig } from 'payload/types';
import isAdmin from '../../access/is-admin';
import MediaField from '../../fields/MediaField';
import TextField from '../../fields/wrappers/TextField';

const TeamMembers: CollectionConfig = {
  slug: 'team-members',
  admin: {
    useAsTitle: 'name',
    group: 'Entities',
    defaultColumns: ['name', 'designation', 'createdAt', 'updatedAt'],
  },
  access: {
    create: isAdmin,
    read: () => true,
    readVersions: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    TextField({ name: 'name' }),
    TextField({ name: 'designation' }),
    MediaField({ standalone: true }),
  ],
};

export default TeamMembers;
