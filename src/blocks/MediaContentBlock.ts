import { Block } from 'payload/types';
import ActionGroupField from '../fields/ActionGroupField';
import CheckboxField from '../fields/wrappers/CheckboxField';
import MediaField from '../fields/MediaField';
import RichTextField from '../fields/wrappers/RichTextField';
import RowField from '../fields/wrappers/RowField';
import SelectField from '../fields/wrappers/SelectField';
import CollapsibleField from '../fields/wrappers/CollapsibleField';

type MediaContentBlockConfig = {
  hero?: boolean;
};

function MediaContentBlock({ hero }: MediaContentBlockConfig = {}): Block {
  return {
    slug: 'media-content-block',
    fields: [
      RowField([ArrangementField, EmphasisField]),
      RichTextField({ name: 'content' }),
      CheckboxField({
        name: 'showLicenceSnippet',
        admin: { condition: () => hero },
      }),
      CheckboxField({
        name: 'showInvestModal',
        admin: { condition: () => hero },
      }),
      CheckboxField({
        name: 'showDownTimeModal',
        admin: { condition: () => hero },
      }),
      MediaField({ required: true }),
      MediaField({ name: 'bannerMedia', standalone: true }),
      CheckboxField({ name: 'mediaSticksToBottom' }),
      ActionFieldDelegate,
      CheckboxField({
        name: 'hero',
        defaultValue: hero,
        admin: {
          hidden: true,
        },
      }),
    ],
  };
}

const ArrangementField = SelectField({
  name: 'arrangement',
  defaultValue: 'content-first',
  options: [
    { label: 'Media First', value: 'media-first' },
    { label: 'Content First', value: 'content-first' },
  ],
  admin: { isClearable: false, width: '50%' },
});

const EmphasisField = SelectField({
  name: 'emphasis',
  defaultValue: 'moderate',
  options: [
    { label: 'Moderate', value: 'moderate' },
    { label: 'Media', value: 'media' },
    { label: 'Content', value: 'content' },
  ],
  admin: { isClearable: false, width: '50%' },
});

const ActionFieldDelegate = CollapsibleField({
  label: 'Actions  🔗',
  fields: [
    ActionGroupField({
      action: { admin: { hideGutter: true } },
    }),
  ],
  admin: { initCollapsed: true },
});

export default MediaContentBlock;
