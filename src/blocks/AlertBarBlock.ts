import { Block } from 'payload/types';
import { ALERT_SEVERITIES } from '../constants';
import ActionField from '../fields/ActionField';
import OptionalField from '../fields/OptionalField';
import CheckboxField from '../fields/wrappers/CheckboxField';
import RowField from '../fields/wrappers/RowField';
import SelectField from '../fields/wrappers/SelectField';
import TextField from '../fields/wrappers/TextField';

/**
 * Inline notice bar placed within a page layout. The site-wide alert bar
 * (shown above the header on every page) lives in the Site Settings global.
 */
function AlertBarBlock(): Block {
  return {
    slug: 'alert-bar',
    labels: { singular: 'Alert Bar', plural: 'Alert Bars' },
    fields: [
      RowField([
        SelectField({
          name: 'severity',
          required: true,
          defaultValue: 'notice',
          options: ALERT_SEVERITIES,
          admin: { width: '50%', isClearable: false },
        }),
        TextField({
          name: 'badge',
          defaultValue: 'Notice',
          admin: { width: '50%' },
        }),
      ]),
      TextField({ name: 'message', multiline: true, required: true }),
      OptionalField({
        toggleLabel: 'Add link',
        ...ActionField({
          name: 'link',
          label: false,
          options: { compact: true },
        }),
      }),
      CheckboxField({ name: 'dismissible', defaultValue: true }),
    ],
  };
}

export default AlertBarBlock;
