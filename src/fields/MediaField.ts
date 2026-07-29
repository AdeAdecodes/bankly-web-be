import payload from 'payload';
import _omit from 'lodash/omit';
import UploadField, { UploadFieldConfig } from './wrappers/UploadField';
import GroupField, { GroupFieldConfig } from './wrappers/GroupField';
import TextField from './wrappers/TextField';
import RowField from './wrappers/RowField';
import CheckboxField from './wrappers/CheckboxField';
import CollapsibleField from './wrappers/CollapsibleField';

type MediaFieldConfig =
  | StandaloneMediaFieldConfig
  | (Omit<GroupFieldConfig, 'name' | 'fields'> & {
      name?: GroupFieldConfig['name'];
      required?: boolean;
      standalone?: false;
    });

type StandaloneMediaFieldConfig = Omit<
  UploadFieldConfig,
  'name' | 'relationTo'
> & {
  name?: UploadFieldConfig['name'];
  relationTo?: UploadFieldConfig['relationTo'];
  standalone: true;
};

function MediaField(config: MediaFieldConfig = {}) {
  if (config.standalone) {
    return UploadField({
      name: 'media',
      relationTo: 'media',
      ..._omit(config, 'standalone'),
    });
  }

  return GroupField({
    name: 'media',
    fields: [
      UploadField({
        name: 'ref',
        label: 'Media',
        relationTo: 'media',
        required: config.required,
      }),
      RowField([TextField({ name: 'maxHeight', admin: { width: '60%' } })]),
      CollapsibleField({
        label: 'Video Attrs',
        admin: { initCollapsed: true },
        fields: [
          TextField({ name: 'aspectRatio', admin: { width: '40%' } }),
          CheckboxField({ name: 'autoplay', defaultValue: true }),
        ],
      }),
    ],
    ..._omit(config, 'standalone'),
    label: false,
  });
}

export default MediaField;
