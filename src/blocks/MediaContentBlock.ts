import { Block } from 'payload/types';
import ActionGroupField from '../fields/ActionGroupField';
import MediaField from '../fields/MediaField';
import SectionSettingsField from '../fields/SectionSettingsField';
import CollapsibleField from '../fields/wrappers/CollapsibleField';
import RichTextField from '../fields/wrappers/RichTextField';
import RowField from '../fields/wrappers/RowField';
import SelectField from '../fields/wrappers/SelectField';

/**
 * Side-by-side media + rich text with CTAs. With `backgroundMedia` set it
 * becomes a full-bleed band (casa-web "Learn Nigeria" section).
 * Legacy product-specific flags (licence snippet, invest/downtime modals) removed.
 */
function MediaContentBlock(): Block {
  return {
    slug: 'media-content-block',
    labels: { singular: 'Media + Content', plural: 'Media + Content' },
    fields: [
      RowField([ArrangementField, EmphasisField]),
      RichTextField({ name: 'content', required: true }),
      MediaField(),
      CollapsibleField({
        label: 'Actions  🔗',
        fields: [ActionGroupField({ action: { admin: { hideGutter: true } } })],
        admin: { initCollapsed: true },
      }),
      CollapsibleField({
        label: 'Background media',
        admin: { initCollapsed: true },
        fields: [
          MediaField({
            name: 'backgroundMedia',
            standalone: true,
            admin: {
              description:
                'Optional full-bleed background image/video behind the content',
            },
          }),
        ],
      }),
      SectionSettingsField(),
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

export default MediaContentBlock;
