import { GlobalConfig } from 'payload/types';
import isAdmin from '../access/is-admin';
import ActionField from '../fields/ActionField';
import ArrayField from '../fields/wrappers/ArrayField';
import CheckboxField from '../fields/wrappers/CheckboxField';
import RowField from '../fields/wrappers/RowField';
import SelectField from '../fields/wrappers/SelectField';
import TextField from '../fields/wrappers/TextField';

/**
 * Primary navigation. Top-level items are plain links (optionally styled as a
 * CTA button) or dropdown menus made of labelled link groups — e.g.
 * Immigration → [E-passport: Standard passport, ETC] [Visas: Tourist, …].
 * Brand name/emblem come from Site Settings.
 */
const Header: GlobalConfig = {
  slug: 'header',
  label: 'Header',
  admin: { group: 'Site' },
  access: {
    read: () => true,
    update: isAdmin,
  },
  fields: [
    ArrayField({
      name: 'items',
      label: 'Navigation items',
      required: true,
      fields: [
        RowField([
          TextField({ name: 'label', required: true, admin: { width: '60%' } }),
          SelectField({
            name: 'type',
            required: true,
            defaultValue: 'link',
            options: [
              { label: 'Link', value: 'link' },
              { label: 'Dropdown menu', value: 'dropdown' },
            ],
            admin: { width: '40%', isClearable: false },
          }),
        ]),
        ActionField({
          options: { withoutLabelField: true, compact: true },
          admin: { condition: (_, { type }) => type === 'link' },
        }),
        CheckboxField({
          name: 'highlight',
          label: 'Show as call-to-action button',
          admin: { condition: (_, { type }) => type === 'link' },
        }),
        ArrayField({
          name: 'groups',
          label: 'Dropdown groups',
          fields: [
            TextField({
              name: 'label',
              admin: {
                description: 'Optional group heading, e.g. "Visas"',
              },
            }),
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
          admin: { condition: (_, { type }) => type === 'dropdown' },
        }),
      ],
    }),
  ],
};

export default Header;
