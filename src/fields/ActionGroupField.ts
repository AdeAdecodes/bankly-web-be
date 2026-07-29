import ActionField, { ActionFieldConfig } from './ActionField';
import ArrayField, { ArrayFieldConfig } from './wrappers/ArrayField';

type ActionGroupFieldConfig = Omit<ArrayFieldConfig, 'name' | 'fields'> & {
  name?: ArrayFieldConfig['name'];
  action?: ActionFieldConfig;
};

function ActionGroupField({ action, ...field }: ActionGroupFieldConfig = {}) {
  return ArrayField({
    name: field.name || 'actions',
    fields: [ActionField({ label: false, ...action })],
    ...field,
  });
}

export default ActionGroupField;
