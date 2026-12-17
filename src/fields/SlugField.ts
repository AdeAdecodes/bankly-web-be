import createSlugifyHook from '../utils/create-slugify-hook';
import TextField, { TextFieldConfig } from './wrappers/TextField';

type SlugFieldConfig = Omit<TextFieldConfig, 'name'> & {
  refField: string;
};

function SlugField({ refField, ...config }: SlugFieldConfig) {
  return TextField({
    name: 'slug',
    label: 'Slug',
    index: true,
    ...config,
    admin: { position: 'sidebar', ...config?.admin },
    hooks: {
      beforeValidate: [createSlugifyHook(refField)],
    },
  });
}

export default SlugField;
