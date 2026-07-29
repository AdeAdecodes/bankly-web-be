import SelectField from './wrappers/SelectField';

function BlogPostTypeSelectField() {
  return SelectField({
    name: 'type',
    options: [
      { label: 'Coin Chronicles', value: 'coin-chronicles' },
      { label: 'Bankly Bytes', value: 'bankly-bytes' },
    ],
    required: true,
  });
}

export default BlogPostTypeSelectField;
