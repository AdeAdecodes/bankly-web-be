import { CollectionConfig } from 'payload/types';
import isAdmin from '../../access/is-admin';
import MediaField from '../../fields/MediaField';
import SocialLinksField from '../../fields/SocialLinksField';
import CheckboxField from '../../fields/wrappers/CheckboxField';
import NumberField from '../../fields/wrappers/NumberField';
import RichTextField from '../../fields/wrappers/RichTextField';
import TextField from '../../fields/wrappers/TextField';

/** Mission staff directory (adapted from the previous TeamMembers collection). */
const StaffMembers: CollectionConfig = {
  slug: 'staff-members',
  labels: { singular: 'Staff Member', plural: 'Staff Members' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'title', 'order', 'isHighCommissioner'],
    group: 'Content',
  },
  defaultSort: 'order',
  access: {
    create: isAdmin,
    read: () => true,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    TextField({ name: 'name', required: true }),
    TextField({
      name: 'title',
      required: true,
      admin: {
        description: 'Designation, e.g. "First Secretary / Head of Chancery"',
      },
    }),
    MediaField({ name: 'photo', standalone: true }),
    RichTextField({ name: 'bio' }),
    SocialLinksField(),
    NumberField({
      name: 'order',
      defaultValue: 100,
      admin: {
        position: 'sidebar',
        description: 'Lower numbers appear first',
      },
    }),
    CheckboxField({
      name: 'isHighCommissioner',
      label: 'Is the High Commissioner',
      admin: { position: 'sidebar' },
    }),
  ],
};

export default StaffMembers;
