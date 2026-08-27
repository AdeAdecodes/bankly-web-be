import { GlobalConfig } from 'payload/types';
import isAdmin from '../access/is-admin';
import { ALERT_SEVERITIES } from '../constants';
import ActionField from '../fields/ActionField';
import MediaField from '../fields/MediaField';
import OptionalField from '../fields/OptionalField';
import CheckboxField from '../fields/wrappers/CheckboxField';
import GroupField from '../fields/wrappers/GroupField';
import RowField from '../fields/wrappers/RowField';
import SelectField from '../fields/wrappers/SelectField';
import TabField from '../fields/wrappers/TabField';
import TabsField from '../fields/wrappers/TabsField';
import TextField from '../fields/wrappers/TextField';

const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: { group: 'Site' },
  access: {
    read: () => true,
    update: isAdmin,
  },
  fields: [
    TabsField([
      TabField({
        label: 'Identity',
        fields: [
          TextField({
            name: 'siteName',
            required: true,
            defaultValue: 'Nigeria High Commission',
          }),
          TextField({
            name: 'siteTagline',
            defaultValue: 'Canberra · Australia & the Oceanic States',
          }),
          RowField([
            MediaField({
              name: 'emblem',
              standalone: true,
              admin: {
                width: '50%',
                description: 'Coat of arms shown in the header and footer',
              },
            }),
            MediaField({
              name: 'logo',
              standalone: true,
              admin: {
                width: '50%',
                description: 'Optional wordmark/alternative logo',
              },
            }),
          ]),
          MediaField({
            name: 'ogImage',
            label: 'Default social share image',
            standalone: true,
          }),
        ],
      }),
      TabField({
        label: 'Alert bar',
        fields: [
          GroupField({
            name: 'alertBar',
            label: false,
            admin: {
              hideGutter: true,
              description:
                'Site-wide notice shown above the header on every page',
            },
            fields: [
              CheckboxField({ name: 'enabled' }),
              RowField([
                SelectField({
                  name: 'severity',
                  defaultValue: 'notice',
                  options: ALERT_SEVERITIES,
                  admin: {
                    width: '50%',
                    isClearable: false,
                    condition: (_, { enabled }) => !!enabled,
                  },
                }),
                TextField({
                  name: 'badge',
                  defaultValue: 'Notice',
                  admin: {
                    width: '50%',
                    condition: (_, { enabled }) => !!enabled,
                  },
                }),
              ]),
              TextField({
                name: 'message',
                multiline: true,
                admin: { condition: (_, { enabled }) => !!enabled },
              }),
              OptionalField({
                toggleLabel: 'Add link',
                ...ActionField({
                  name: 'link',
                  label: false,
                  options: { compact: true },
                }),
              }),
              CheckboxField({
                name: 'dismissible',
                defaultValue: true,
                admin: { condition: (_, { enabled }) => !!enabled },
              }),
            ],
          }),
        ],
      }),
      TabField({
        label: 'SEO defaults',
        fields: [
          GroupField({
            name: 'seo',
            label: false,
            admin: { hideGutter: true },
            fields: [
              TextField({
                name: 'titleTemplate',
                defaultValue: '%s | Nigeria High Commission, Canberra',
                admin: { description: '%s is replaced with the page title' },
              }),
              TextField({ name: 'defaultDescription', multiline: true }),
            ],
          }),
        ],
      }),
    ]),
  ],
};

export default SiteSettings;
