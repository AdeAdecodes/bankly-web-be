import type {
  RichTextElement,
  RichTextField as RichTextFieldType,
  RichTextLeaf,
} from 'payload/dist/fields/config/types';
import Caption from './Caption';
import Label from './Label';
import Video from './Video';
import './index.scss';
import TextField from '../TextField';
import CheckboxField from '../CheckboxField';
import Color from './Color';
import Spacer from './Spacer';

type RichTextFieldConfig = Omit<RichTextFieldType, 'type'>;

const DEFAULT_ELEMENTS: RichTextElement[] = [
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  Caption,
  Label,
  Spacer,
  'link',
  Video,
  'upload',
  'ul',
  'ol',
];

const DEFAULT_LEAVES: RichTextLeaf[] = ['bold', 'italic', 'underline', Color];

function RichTextField(config: RichTextFieldConfig): RichTextFieldType {
  return {
    type: 'richText',
    ...config,
    admin: {
      ...config.admin,
      elements: config?.admin?.elements || DEFAULT_ELEMENTS,
      leaves: config?.admin?.leaves || DEFAULT_LEAVES,
      upload: {
        collections: {
          media: {
            fields: [
              TextField({ name: 'maxHeight', label: 'Max Height' }),
              CheckboxField({
                name: 'centered',
                label: 'Centered',
                defaultValue: true,
              }),
            ],
          },
        },
      },
    },
  };
}

export default RichTextField;
