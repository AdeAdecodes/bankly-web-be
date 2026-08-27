import { SOCIAL_PLATFORMS } from '../constants';
import ArrayField, { ArrayFieldConfig } from './wrappers/ArrayField';
import RowField from './wrappers/RowField';
import SelectField from './wrappers/SelectField';
import TextField from './wrappers/TextField';

type SocialLinksFieldConfig = Partial<Omit<ArrayFieldConfig, 'fields'>>;

function SocialLinksField(config: SocialLinksFieldConfig = {}) {
  return ArrayField({
    name: 'socialLinks',
    label: 'Social links',
    ...config,
    fields: [
      RowField([
        SelectField({
          name: 'platform',
          required: true,
          options: SOCIAL_PLATFORMS,
          admin: { width: '40%' },
        }),
        TextField({ name: 'url', required: true, admin: { width: '60%' } }),
      ]),
      TextField({
        name: 'handle',
        admin: { description: 'Optional display handle, e.g. @NHCCanberra' },
      }),
    ],
  });
}

export default SocialLinksField;
