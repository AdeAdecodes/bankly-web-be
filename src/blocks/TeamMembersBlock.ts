import CollapsibleField from '../fields/wrappers/CollapsibleField';
import TextField from '../fields/wrappers/TextField';
import PopulatableBlock from './PopulatableBlock';

function TeamMembersBlock() {
  return PopulatableBlock({
    slug: 'team-members-block',
    fields: [
      CollapsibleField({
        label: 'Layout',
        fields: [
          TextField({
            name: 'columns',
            defaultValue: JSON.stringify({ xs: 2, sm: 4 }),
          }),
        ],
      }),
    ],
  });
}

export default TeamMembersBlock;
