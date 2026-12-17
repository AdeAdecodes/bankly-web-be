import { Block } from 'payload/types';
import MediaField from '../fields/MediaField';
import ArrayField from '../fields/wrappers/ArrayField';
import CheckboxField from '../fields/wrappers/CheckboxField';
import CollapsibleField from '../fields/wrappers/CollapsibleField';
import RichTextField from '../fields/wrappers/RichTextField';
import TextField from '../fields/wrappers/TextField';

function DownloadableAssetsBlock(): Block {
  return {
    slug: 'downloadable-assets-block',
    fields: [
      RichTextField({ name: 'title' }),
      ArrayField({
        name: 'assets',
        fields: [
          MediaField({
            name: 'asset',
            standalone: true,
            required: true,
          }),
          TextField({ name: 'name' }),
          CheckboxField({ name: 'boxed' }),
        ],
      }),
      CollapsibleField({
        label: 'Layout',
        fields: [
          TextField({ name: 'columns', defaultValue: '3' }),
          TextField({ name: 'mediaAspectRatio' }),
        ],
      }),
      CheckboxField({ name: 'hideDownloadButton' }),
    ],
  };
}

export default DownloadableAssetsBlock;
