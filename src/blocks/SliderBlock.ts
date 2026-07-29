import { Block } from 'payload/types';
import MediaField from '../fields/MediaField';
import ArrayField from '../fields/wrappers/ArrayField';
import CheckboxField from '../fields/wrappers/CheckboxField';
import RelationshipField from '../fields/wrappers/RelationshipField';
import RichTextField from '../fields/wrappers/RichTextField';
import SelectField from '../fields/wrappers/SelectField';

function SliderBlock(): Block {
  return {
    slug: 'slider-block',
    fields: [
      TypeField,
      CheckboxField({ name: 'showArrows', defaultValue: true }),
      MediaSliderTypeField,
      AgentSliderTypeField,
    ],
  };
}

const TypeField = SelectField({
  name: 'type',
  required: true,
  options: [
    { label: 'Media Slider', value: 'media' },
    { label: 'Agent Slider', value: 'agent' },
  ],
});

const MediaSliderTypeField = ArrayField({
  name: 'medias',
  required: true,
  fields: [MediaField(), RichTextField({ name: 'label' })],
  admin: { condition: (_, { type }) => type === 'media' },
});

const AgentSliderTypeField = RelationshipField({
  name: 'agents',
  required: true,
  relationTo: 'agents',
  hasMany: true,
  maxDepth: 3,
  min: 2,
  admin: {
    condition: (_, { type }) => type === 'agent',
    description: 'Select the agents you would like to feature',
  },
});

export default SliderBlock;
