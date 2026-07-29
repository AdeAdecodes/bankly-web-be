import { Check } from 'payload/components';
import { Block } from 'payload/types';
import ActionField from '../fields/ActionField';
import OptionalField from '../fields/OptionalField';
import CheckboxField from '../fields/wrappers/CheckboxField';
import CollapsibleField from '../fields/wrappers/CollapsibleField';
import RichTextField from '../fields/wrappers/RichTextField';

type TitleBlockConfig = {
  hero?: boolean;
};

function TitleBlock({ hero }: TitleBlockConfig = {}): Block {
  return {
    slug: 'title-block',
    fields: [
      CheckboxField({
        name: 'showBreadcrumb',
        admin: {
          hidden: !hero,
          condition: () => hero,
        },
      }),
      RichTextField({ name: 'title', label: false, required: true }),
      CheckboxField({ name: 'centered', defaultValue: true }),
      ActionFieldDelegate(),
      CheckboxField({
        name: 'expanded',
        admin: {
          hidden: !hero,
          condition: () => hero,
        },
      }),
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

function ActionFieldDelegate() {
  return CollapsibleField({
    label: 'Action',
    fields: [
      OptionalField({
        toggleLabel: 'Enabled',
        ...ActionField({ label: false }),
      }),
    ],
  });
}

export default TitleBlock;
