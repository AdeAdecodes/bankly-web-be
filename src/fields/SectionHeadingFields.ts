import { Field } from 'payload/types';
import TextField from './wrappers/TextField';

type SectionHeadingFieldsConfig = {
  headingRequired?: boolean;
};

/**
 * The standard "kicker / heading / intro" trio that opens most casa-web
 * sections (`.k`, `h2.serif`, `p`). Returned flat so block data stays shallow.
 */
function SectionHeadingFields({
  headingRequired = false,
}: SectionHeadingFieldsConfig = {}): Field[] {
  return [
    TextField({
      name: 'eyebrow',
      admin: {
        description: 'Small label above the heading, e.g. "Services"',
      },
    }),
    TextField({ name: 'heading', required: headingRequired }),
    TextField({ name: 'intro', multiline: true }),
  ];
}

export default SectionHeadingFields;
