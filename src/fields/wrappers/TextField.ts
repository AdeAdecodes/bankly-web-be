import {
  TextField as TextFieldType,
  TextareaField as TextareaFieldType,
} from 'payload/types';

export type TextFieldConfig = Omit<TextFieldType, 'type'> & {
  multiline?: boolean;
};

function TextField({ multiline, ...config }: TextFieldConfig) {
  if (multiline)
    return {
      type: 'textarea',
      ...config,
    } as TextareaFieldType;

  return {
    type: 'text',
    ...config,
  } as TextFieldType;
}

export default TextField;
