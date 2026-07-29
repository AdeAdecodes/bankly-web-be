import { TabsField as TabsFieldType } from 'payload/types';

type TabsFieldConfig = Omit<TabsFieldType, 'type'>;

function TabsField(tabs: TabsFieldConfig['tabs']): TabsFieldType {
  return {
    type: 'tabs',
    tabs,
  };
}

export default TabsField;
