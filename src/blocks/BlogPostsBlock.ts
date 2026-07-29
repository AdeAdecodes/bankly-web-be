import { Block } from 'payload/types';
import BlogPostTypeSelectField from '../fields/BlogPostTypeSelectField';
import CheckboxField from '../fields/wrappers/CheckboxField';
import CollapsibleField from '../fields/wrappers/CollapsibleField';
import RowField from '../fields/wrappers/RowField';
import TextField from '../fields/wrappers/TextField';
import PopulatableBlock from './PopulatableBlock';

function BlogPostsBlock(): Block {
  return PopulatableBlock({
    slug: 'blog-posts-block',
    fields: [
      BlogPostTypeSelectField(),
      RowField([
        CheckboxField({
          name: 'fixed',
          label: 'Fixed Amount',
          admin: { width: '50%' },
        }),
        TextField({
          name: 'postCount',
          label: 'How many?',
          admin: {
            condition: (_, { fixed }) => !!fixed,
            width: '50%',
          },
        }),
      ]),
      CollapsibleField({
        label: 'Layout',
        fields: [TextField({ name: 'columns' })],
      }),
      CheckboxField({
        name: 'showCategoriesFilterBox',
        admin: { condition: (_, { fixed }) => !fixed },
      }),
    ],
  });
}

export default BlogPostsBlock;
