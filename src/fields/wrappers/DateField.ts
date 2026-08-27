import { DateField as DateFieldType } from 'payload/types';

export type DateFieldConfig = Omit<DateFieldType, 'type'>;

function DateField(config: DateFieldConfig): DateFieldType {
  return {
    type: 'date',
    ...config,
  };
}

export default DateField;
