import { Block } from 'payload/types';
import ActionField from '../fields/ActionField';
import MediaField from '../fields/MediaField';
import OptionalField from '../fields/OptionalField';
import ArrayField from '../fields/wrappers/ArrayField';
import CheckboxField from '../fields/wrappers/CheckboxField';
import CollapsibleField from '../fields/wrappers/CollapsibleField';
import NumberField from '../fields/wrappers/NumberField';
import RowField from '../fields/wrappers/RowField';
import TextField from '../fields/wrappers/TextField';

/**
 * Homepage hero: rotating image/video slides behind a fixed heading, search
 * box and "popular" quick links (casa-web `.hero`).
 */
function HeroSliderBlock(): Block {
  return {
    slug: 'hero-slider',
    labels: { singular: 'Hero Slider', plural: 'Hero Sliders' },
    fields: [
      TextField({
        name: 'eyebrow',
        admin: {
          description: 'e.g. "Welcome · Ẹ Káàbọ̀ · Barka da zuwa · Nnọọ"',
        },
      }),
      RowField([
        TextField({ name: 'heading', required: true, admin: { width: '60%' } }),
        TextField({
          name: 'headingAccent',
          label: 'Heading accent',
          admin: {
            width: '40%',
            description:
              'Optional trailing phrase rendered in the accent style',
          },
        }),
      ]),
      TextField({ name: 'subheading', multiline: true }),
      CollapsibleField({
        label: 'Search & quick links',
        admin: { initCollapsed: true },
        fields: [
          RowField([
            CheckboxField({
              name: 'showSearch',
              defaultValue: true,
              admin: { width: '40%' },
            }),
            TextField({
              name: 'searchPlaceholder',
              defaultValue: 'Search services, forms or guidance',
              admin: {
                width: '60%',
                condition: (_, { showSearch }) => !!showSearch,
              },
            }),
          ]),
          ArrayField({
            name: 'quickLinks',
            label: 'Popular links',
            maxRows: 6,
            fields: [
              TextField({ name: 'label', required: true }),
              ActionField({
                options: { withoutLabelField: true, compact: true },
              }),
            ],
          }),
        ],
      }),
      ArrayField({
        name: 'slides',
        required: true,
        minRows: 1,
        maxRows: 8,
        fields: [
          RowField([
            MediaField({
              name: 'media',
              standalone: true,
              required: true,
              admin: {
                width: '50%',
                description: 'Image, or video (mp4/webm) for a motion slide',
              },
            }),
            MediaField({
              name: 'poster',
              standalone: true,
              admin: {
                width: '50%',
                description: 'Poster image shown while a video loads',
              },
            }),
          ]),
          TextField({
            name: 'caption',
            admin: {
              description:
                'Accessible description, e.g. "The Lagos skyline at dusk"',
            },
          }),
          TextField({ name: 'heading' }),
          TextField({ name: 'subheading', multiline: true }),
          OptionalField({
            toggleLabel: 'Add call to action',
            ...ActionField({ name: 'cta', label: false }),
          }),
        ],
      }),
      NumberField({
        name: 'autoplayInterval',
        defaultValue: 6000,
        min: 0,
        admin: {
          description: 'Milliseconds between slides; 0 disables autoplay',
        },
      }),
    ],
  };
}

export default HeroSliderBlock;
