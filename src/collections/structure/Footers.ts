import { CollectionConfig, RadioField } from 'payload/types';
import isAdmin from '../../access/is-admin';
import ActionField from '../../fields/ActionField';
import BackgroundField from '../../fields/BackgroundField';
import ArrayField from '../../fields/wrappers/ArrayField';
import CollapsibleField from '../../fields/wrappers/CollapsibleField';
import GroupField from '../../fields/wrappers/GroupField';
import RichTextField from '../../fields/wrappers/RichTextField';
import TextField from '../../fields/wrappers/TextField';

const Footers: CollectionConfig = {
  slug: 'footers',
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
        description: 'Provide a name that uniquely identifies this footer',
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
      SectionsField(),
      RichTextField({ name: 'additionalContent' }),
      TextField({ name: 'copyright', label: 'Copyright Text' }),
      LegalField(),
      BackgroundField(),
    ],
  });
}

function SectionsField() {
  return ArrayField({
    name: 'sections',
    required: true,
    fields: [TextField({ name: 'title' }), ItemsField()],
  });
}

function ItemsField() {
  return ArrayField({
    name: 'items',
    fields: [
      ItemTypeField(),
      TextField({
        name: 'text',
        admin: {
          condition: (_, { type }) => type === 'text',
        },
      }),
      ActionField({
        label: false,
        admin: {
          hideGutter: true,
          condition: (_, { type }) => type === 'link',
        },
      }),
    ],
  });
}

function ItemTypeField(): RadioField {
  return {
    type: 'radio',
    name: 'type',
    defaultValue: 'link',
    options: [
      { label: 'Link', value: 'link' },
      { label: 'Plain Text', value: 'text' },
    ],
    admin: { layout: 'horizontal' },
  };
}

function LegalField() {
  return GroupField({
    name: 'legal',
    fields: [
      CollapsibleField({
        label: 'Terms',
        admin: { initCollapsed: true },
        fields: [
          ActionField({
            name: 'terms',
            label: false,
            admin: { hideGutter: true },
          }),
        ],
      }),
      CollapsibleField({
        label: 'Privacy Policy',
        admin: { initCollapsed: true },
        fields: [
          ActionField({
            name: 'privacy-policy',
            label: false,
            admin: { hideGutter: true },
          }),
        ],
      }),
    ],
  });
}

export default Footers;
