import { CollectionConfig } from 'payload/types';
import isAdmin from '../../access/is-admin';
import ActionField from '../../fields/ActionField';
import MediaField from '../../fields/MediaField';
import ArrayField from '../../fields/wrappers/ArrayField';
import CheckboxField from '../../fields/wrappers/CheckboxField';
import GroupField from '../../fields/wrappers/GroupField';
import RichTextField from '../../fields/wrappers/RichTextField';
import TextField from '../../fields/wrappers/TextField';

const Headers: CollectionConfig = {
  slug: 'headers',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'createdAt', 'updatedAt'],
    group: 'Structure',
  },
  access: {
    create: isAdmin,
    read: () => true,
    readVersions: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    TextField({
      name: 'name',
      required: true,
      admin: {
        description: 'Provide a name that uniquely identifies this header',
      },
    }),
    DefinitionField(),
  ],
};

function DefinitionField() {
  return GroupField({
    name: 'definition',
    label: false,
    admin: { hideGutter: true },
    fields: [
      MediaField({
        name: 'logo',
        standalone: true,
      }),
      NavItemsField(),
    ],
  });
}

function NavItemsField() {
  return ArrayField({
    name: 'items',
    fields: [
      CheckboxField({ name: 'hasChildren', label: 'Has Sub-Items' }),
      TextField({ name: 'label' }),
      ActionField({
        options: { withoutLabelField: true },
        admin: {
          condition: (_, { hasChildren }) => !hasChildren,
        },
      }),
      RootNavItemChildrenField(),
      RichTextField({
        name: 'supportingContent',
        admin: {
          condition: (_, { hasChildren }) => !!hasChildren,
        },
      }),
    ],
  });
}

function RootNavItemChildrenField() {
  return ArrayField({
    name: 'items',
    required: true,
    fields: [
      RichTextField({ name: 'content' }),
      // TODO: make this standalone
      MediaField({ name: 'icon', required: true }),
      ActionField({ options: { withoutLabelField: true } }),
    ],
    admin: {
      condition: (_, { hasChildren }) => !!hasChildren,
    },
  });
}

export default Headers;
