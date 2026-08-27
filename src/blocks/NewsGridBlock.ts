import { Block } from 'payload/types';
import { NEWS_CATEGORIES } from '../constants';
import SectionHeadingFields from '../fields/SectionHeadingFields';
import SectionSettingsField from '../fields/SectionSettingsField';
import CheckboxField from '../fields/wrappers/CheckboxField';
import NumberField from '../fields/wrappers/NumberField';
import RowField from '../fields/wrappers/RowField';
import SelectField from '../fields/wrappers/SelectField';
import TextField from '../fields/wrappers/TextField';
import PopulatableBlock from './PopulatableBlock';

/**
 * Latest news (casa-web `.latest-band`). Auto-populated server-side by the
 * frontend from NewsArticles (newest first) into `populatedData`.
 */
function NewsGridBlock(): Block {
  return PopulatableBlock({
    slug: 'news-grid',
    labels: { singular: 'News Grid', plural: 'News Grids' },
    fields: [
      ...SectionHeadingFields(),
      RowField([
        NumberField({
          name: 'limit',
          required: true,
          defaultValue: 3,
          min: 1,
          max: 12,
          admin: { width: '50%' },
        }),
        SelectField({
          name: 'category',
          options: NEWS_CATEGORIES,
          admin: {
            width: '50%',
            description: 'Optional: only show articles in this category',
          },
        }),
      ]),
      RowField([
        CheckboxField({
          name: 'showViewAll',
          defaultValue: true,
          admin: { width: '40%' },
        }),
        TextField({
          name: 'viewAllLabel',
          defaultValue: 'All news & notices',
          admin: {
            width: '60%',
            condition: (_, { showViewAll }) => !!showViewAll,
          },
        }),
      ]),
      SectionSettingsField(),
    ],
  });
}

export default NewsGridBlock;
