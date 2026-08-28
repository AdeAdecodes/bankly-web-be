import { Block } from 'payload/types';
import MediaField from '../fields/MediaField';
import SectionHeadingFields from '../fields/SectionHeadingFields';
import SectionSettingsField from '../fields/SectionSettingsField';
import ArrayField from '../fields/wrappers/ArrayField';
import RowField from '../fields/wrappers/RowField';
import TextField from '../fields/wrappers/TextField';

/**
 * "Nigeria in motion" gallery (casa-web `.vgrid`): looping muted clips with
 * poster, tag, title and caption.
 */
function VideoGalleryBlock(): Block {
  return {
    slug: 'video-gallery',
    labels: { singular: 'Video Gallery', plural: 'Video Galleries' },
    fields: [
      ...SectionHeadingFields(),
      ArrayField({
        name: 'videos',
        required: true,
        minRows: 1,
        maxRows: 8,
        fields: [
          RowField([
            MediaField({
              name: 'video',
              standalone: true,
              required: true,
              admin: { width: '50%' },
            }),
            MediaField({
              name: 'poster',
              standalone: true,
              admin: { width: '50%' },
            }),
          ]),
          RowField([
            TextField({ name: 'tag', admin: { width: '30%' } }),
            TextField({
              name: 'title',
              required: true,
              admin: { width: '70%' },
            }),
          ]),
          TextField({ name: 'description', multiline: true }),
        ],
      }),
      SectionSettingsField(),
    ],
  };
}

export default VideoGalleryBlock;
