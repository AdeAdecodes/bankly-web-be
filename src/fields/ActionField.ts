import { Field } from 'payload/types';
import { LINKABLE_COLLECTIONS } from '../constants';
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
    /** Omit the `label` field (the parent supplies the label). */
    withoutLabelField: boolean;
    /** Nav/footer style link: hides params, decoration and arrow extras. */
    compact: boolean;
    /** Pre-select and hide the link type. */
    type: 'custom' | 'reference' | 'current-document';
  }>;
};

/**
 * A link/CTA abstraction: internal reference (page, service, article),
 * custom URL, or an anchor within the current document.
 */
function ActionField({ options, ...field }: ActionFieldConfig = {}) {
  const compact = !!options?.compact;

  return GroupField({
    name: 'action',
    ...field,
    fields: [
      RowField([TypeField(options?.type), ReferenceField]),
      CustomUrlField,
      SectionField,
      !options?.withoutLabelField && LabelField,
      RowField(
        [NewTabField, !compact && ArrowField].filter(Boolean) as Field[]
      ),
      !compact && ParamsField,
      !compact && DecorationField(),
    ].filter(Boolean) as Field[],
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
    ],
    admin: {
      isClearable: false,
      hidden: !!value,
      width: '40%',
    },
  });
}

const LabelField = TextField({ name: 'label' });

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
  admin: { width: '50%' },
});

const ReferenceField = GroupField({
  name: 'reference',
  label: false,
  admin: {
    hideGutter: true,
    width: '60%',
    condition: (_, { type }) => type === 'reference',
  },
  fields: [
    RelationshipField({
      name: 'value',
      label: 'Document to link to',
      relationTo: [...LINKABLE_COLLECTIONS],
      maxDepth: 1,
    }),
  ],
});

const SectionField = TextField({
  name: 'section',
  label: 'Anchor (section id)',
  admin: {
    description:
      'Optional #anchor within the target page, e.g. "foreign-affairs"',
    condition: (_, { type }) =>
      ['reference', 'current-document'].includes(type),
  },
});

const CustomUrlField = TextField({
  name: 'url',
  admin: {
    condition: (_, { type }) => type === 'custom',
    placeholder: 'https://… or /relative/path',
  },
});

const ParamsField = CollapsibleField({
  label: 'Query params',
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
  admin: { initCollapsed: true },
});

function DecorationField() {
  return CollapsibleField({
    label: 'Decoration  🎨',
    fields: [
      GroupField({
        name: 'decoration',
        label: false,
        fields: [RowField([DecorationVariantField, DecorationColorField])],
        admin: { hideGutter: true },
      }),
    ],
    admin: { initCollapsed: true },
  });
}

const DecorationVariantField = SelectField({
  name: 'variant',
  defaultValue: 'text',
  options: [
    { label: 'Text link', value: 'text' },
    { label: 'Filled button', value: 'contained' },
    { label: 'Outlined button', value: 'outlined' },
  ],
  admin: { width: '50%', isClearable: false },
});

const DecorationColorField = SelectField({
  name: 'color',
  defaultValue: 'inherit',
  options: [
    { label: 'Default', value: 'inherit' },
    { label: 'Primary (green)', value: 'primary' },
    { label: 'Secondary (gold)', value: 'secondary' },
    { label: 'White', value: 'white' },
  ],
  admin: { width: '50%', isClearable: false },
});

export default ActionField;
