import { Block } from 'payload/types';
import BackgroundField from '../fields/BackgroundField';
import MediaField from '../fields/MediaField';
import ArrayField from '../fields/wrappers/ArrayField';
import CollapsibleField from '../fields/wrappers/CollapsibleField';
import GroupField from '../fields/wrappers/GroupField';
import RelationshipField from '../fields/wrappers/RelationshipField';
import RichTextField from '../fields/wrappers/RichTextField';

function FormWithInfoBlock(): Block {
  return {
    slug: 'form-with-info-block',
    fields: [InfoField(), FormField()],
  };
}

function InfoField() {
  return CollapsibleField({
    label: 'Info Box',
    admin: { initCollapsed: true },
    fields: [
      GroupField({
        name: 'info',
        label: false,
        admin: { hideGutter: true },
        fields: [
          RichTextField({ name: 'title' }),
          ArrayField({
            name: 'items',
            fields: [
              MediaField({ name: 'icon' }),
              RichTextField({ name: 'content' }),
            ],
          }),
          BackgroundField(),
        ],
      }),
    ],
  });
}

function FormField() {
  return GroupField({
    name: 'form',
    fields: [
      RichTextField({ name: 'heading' }),
      RelationshipField({
        name: 'ref',
        relationTo: 'forms',
        required: true,
      }),
    ],
  });
}

export default FormWithInfoBlock;
