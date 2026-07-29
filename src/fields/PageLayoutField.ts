import CollapsibleField from './wrappers/CollapsibleField';
import GroupField from './wrappers/GroupField';
import RelationshipField from './wrappers/RelationshipField';

function PageLayoutField() {
  return CollapsibleField({
    label: 'Page Layout',
    admin: { initCollapsed: true },
    fields: [
      // TODO: not readable if not admin or not full requested
      GroupField({
        name: 'pageLayout',
        label: false,
        fields: [
          RelationshipField({
            name: 'header',
            relationTo: 'headers',
            required: true,
          }),
          RelationshipField({
            name: 'footer',
            relationTo: 'footers',
            required: true,
          }),
        ],
      }),
    ],
  });
}

export default PageLayoutField;
