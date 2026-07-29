import { Block } from 'payload/types';
import ActionField from '../fields/ActionField';
import ActionGroupField from '../fields/ActionGroupField';
import MediaField from '../fields/MediaField';
import OptionalField from '../fields/OptionalField';
import ArrayField from '../fields/wrappers/ArrayField';
import CheckboxField from '../fields/wrappers/CheckboxField';
import CollapsibleField from '../fields/wrappers/CollapsibleField';
import RichTextField from '../fields/wrappers/RichTextField';
import RowField from '../fields/wrappers/RowField';
import SelectField from '../fields/wrappers/SelectField';
import TextField from '../fields/wrappers/TextField';

function FeaturesBlock(): Block {
  return {
    slug: 'features-block',
    fields: [
      RowField([TypeField, ArrangementField]),
      DefaultTypeFeatureListField,
      CollapsibleTypeFeatureListField,
      InteractiveTypeFeatureListField,
      RichTextField({
        name: 'title',
        admin: { condition: (_, { type }) => type === 'default' },
      }),
      MediaField({
        admin: { condition: (_, { type }) => type !== 'interactive' },
      }),
      RowField([
        CheckboxField({ name: 'mediaSticksToBottom' }),
        CheckboxField({
          name: 'grid',
          label: 'Use Grid',
          admin: { condition: (_, { type }) => type === 'default' },
        }),
      ]),
      ActionsFieldDelegate,
    ],
  };
}

const TypeField = SelectField({
  name: 'type',
  defaultValue: 'default',
  options: [
    { label: 'Default', value: 'default' },
    { label: 'Collapsible', value: 'collapsible' },
    { label: 'Interactive', value: 'interactive' },
  ],
  admin: { isClearable: false, width: '50%' },
});

const ArrangementField = SelectField({
  name: 'arrangement',
  defaultValue: 'media-first',
  options: [
    { label: 'Media First', value: 'media-first' },
    { label: 'Content First', value: 'content-first' },
  ],
  admin: { isClearable: false, width: '50%' },
});

const DefaultTypeFeatureListField = ArrayField({
  name: 'features',
  fields: [
    RichTextField({ name: 'content' }),
    CheckboxField({ name: 'numbered', defaultValue: true }),
    MediaField({
      name: 'icon',
      admin: { condition: (_, { numbered }) => !numbered },
    }),
    CollapsibleField({
      label: 'Action',
      fields: [
        OptionalField(
          ActionField({ label: false, admin: { hideGutter: true } })
        ),
      ],
    }),
  ],
  minRows: 2,
  admin: {
    condition: (_, { type }) => type === 'default',
  },
});

const CollapsibleTypeFeatureListField = ArrayField({
  name: 'collapsibleFeatures',
  fields: [
    TextField({ name: 'title' }),
    RichTextField({ name: 'content' }),
    MediaField(),
  ],
  minRows: 2,
  admin: {
    condition: (_, { type }) => type === 'collapsible',
  },
});

const InteractiveTypeFeatureListField = ArrayField({
  name: 'interactiveFeatures',
  fields: [RichTextField({ name: 'content' }), MediaField()],
  minRows: 3,
  admin: {
    condition: (_, { type }) => type === 'interactive',
  },
});

const ActionsFieldDelegate = CollapsibleField({
  label: 'Actions',
  fields: [ActionGroupField({ action: { admin: { hideGutter: true } } })],
  admin: { initCollapsed: true },
});

export default FeaturesBlock;
