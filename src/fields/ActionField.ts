import ArrayField from './wrappers/ArrayField';
import CheckboxField from './wrappers/CheckboxField';
import CollapsibleField from './wrappers/CollapsibleField';
import GroupField, { GroupFieldConfig } from './wrappers/GroupField';
import RelationshipField from './wrappers/RelationshipField';
import RowField from './wrappers/RowField';
import SelectField from './wrappers/SelectField';
import TextField from './wrappers/TextField';

export type ActionFieldConfig = Omit<
  GroupFieldConfig,
  'type' | 'name' | 'fields'
> & {
  name?: string;
  options?: Partial<{
    withoutLabelField: boolean;
    type: 'custom' | 'reference' | 'current-document';
  }>;
};

function ActionField({ options, ...field }: ActionFieldConfig = {}) {
  return GroupField({
    name: 'action',
    ...field,
    fields: [
      RowField([TypeField(options?.type), ReferenceField]),
      SectionField,
      !options?.withoutLabelField && LabelField,
      CustomUrlField,
      RowField([NewTabField, ArrowField]),
      ParamsField,
      DecorationField(),
    ].filter(Boolean),
  });
}

function TypeField(value?: string) {
  return SelectField({
    name: 'type',
    defaultValue: value || 'reference',
    options: [
      { label: 'Internal Link', value: 'reference' },
      { label: 'Custom URL', value: 'custom' },
      { label: 'Current Document', value: 'current-document' },
      { label: 'App Store', value: 'app-store' },
      { label: 'Google Play Store', value: 'google-play-store' },
    ],
    admin: {
      isClearable: false,
      hidden: !!value,
    },
  });
}

const LabelField = TextField({
  name: 'label',
  admin: {
    condition: (_, { type }) => !isStore(type),
  },
});

const NewTabField = CheckboxField({
  name: 'newTab',
  label: 'Open in new tab',
  admin: {
    width: '50%',
    condition: (_, { type }) => type !== 'current-document',
  },
});

const ArrowField = CheckboxField({
  name: 'showArrow',
  admin: {
    width: '50%',
    condition: (_, { type }) => !isStore(type),
  },
});

const ReferenceField = GroupField({
  name: 'reference',
  label: false,
  admin: {
    hideGutter: true,
    condition: (_, { type }) => type === 'reference',
  },
  fields: [
    RelationshipField({
      name: 'value',
      label: 'Document to link to',
      // required: true,
      maxDepth: 2,
    }),
  ],
});

const SectionField = TextField({
  name: 'section',
  admin: {
    condition: (_, { type }) =>
      ['reference', 'current-document'].includes(type),
  },
});

const CustomUrlField = TextField({
  name: 'url',
  // required: true,
  admin: {
    condition: (_, { type }) => type === 'custom',
  },
});

const ParamsField = CollapsibleField({
  label: 'Params',
  fields: [
    ArrayField({
      name: 'params',
      fields: [
        RowField([
          TextField({ name: 'key', required: true, admin: { width: '50%' } }),
          TextField({ name: 'value', required: true, admin: { width: '50%' } }),
        ]),
      ],
    }),
  ],
  admin: {
    initCollapsed: true,
    condition: (_, { action }) => !isStore(action?.type),
  },
});

function DecorationField() {
  return CollapsibleField({
    label: 'Decoration  🎨',
    fields: [
      GroupField({
        name: 'decoration',
        label: false,
        fields: [RowField([DecorationVariantField, DecorationColorField])],
        admin: {
          hideGutter: true,
        },
      }),
    ],
    admin: {
      initCollapsed: true,
      condition: (_, { action }) => !isStore(action?.type),
    },
  });
}

const DecorationVariantField = SelectField({
  name: 'variant',
  defaultValue: 'text',
  options: [
    { label: 'Default', value: 'text' },
    { label: 'Filled', value: 'contained' },
    { label: 'Outlined', value: 'outlined' },
  ],
  admin: { width: '50%', isClearable: false },
});

const DecorationColorField = SelectField({
  name: 'color',
  defaultValue: 'inherit',
  options: [
    { label: 'Default', value: 'inherit' },
    { label: 'Primary', value: 'primary' },
    { label: 'Secondary', value: 'secondary' },
    { label: 'White', value: 'white' },
  ],
  admin: { width: '50%', isClearable: false },
});

function isStore(type: string) {
  return type === 'app-store' || type === 'google-play-store';
}

export default ActionField;
