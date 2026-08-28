import { GlobalConfig } from 'payload/types';
import isAdmin from '../access/is-admin';
import ActionField from '../fields/ActionField';
import MediaField from '../fields/MediaField';
import SocialLinksField from '../fields/SocialLinksField';
import ArrayField from '../fields/wrappers/ArrayField';
import GroupField from '../fields/wrappers/GroupField';
import RowField from '../fields/wrappers/RowField';
import TextField from '../fields/wrappers/TextField';

const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Footer',
  admin: { group: 'Site' },
  access: {
    read: () => true,
    update: isAdmin,
  },
  fields: [
    ArrayField({
      name: 'columns',
      label: 'Link columns',
      maxRows: 4,
      fields: [
        TextField({ name: 'title', required: true }),
        ArrayField({
          name: 'links',
          required: true,
          minRows: 1,
          fields: [
            TextField({ name: 'label', required: true }),
            ActionField({
              options: { withoutLabelField: true, compact: true },
            }),
          ],
        }),
      ],
    }),
    GroupField({
      name: 'contact',
      label: 'Contact details',
      fields: [
        TextField({
          name: 'organisationName',
          defaultValue: 'Nigeria High Commission',
        }),
        TextField({ name: 'address', multiline: true }),
        RowField([
          TextField({ name: 'phone', admin: { width: '50%' } }),
          TextField({ name: 'email', admin: { width: '50%' } }),
        ]),
        TextField({ name: 'hours', label: 'Opening hours', multiline: true }),
      ],
    }),
    SocialLinksField(),
    GroupField({
      name: 'ministry',
      label: 'Parent ministry strip',
      fields: [
        TextField({ name: 'label', defaultValue: 'Operating under the' }),
        MediaField({ name: 'logo', standalone: true }),
        TextField({ name: 'url' }),
      ],
    }),
    TextField({ name: 'copyright' }),
    ArrayField({
      name: 'bottomLinks',
      label: 'Bottom bar links',
      fields: [
        TextField({ name: 'label', required: true }),
        ActionField({ options: { withoutLabelField: true, compact: true } }),
      ],
    }),
  ],
};

export default Footer;
