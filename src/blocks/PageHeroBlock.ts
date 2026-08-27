import { Block } from 'payload/types';
import ActionGroupField from '../fields/ActionGroupField';
import SectionSettingsField from '../fields/SectionSettingsField';
import CheckboxField from '../fields/wrappers/CheckboxField';
import CollapsibleField from '../fields/wrappers/CollapsibleField';
import TextField from '../fields/wrappers/TextField';

/**
 * Inner-page hero (casa-web `.ep-hero` / `.ms-hero`): kicker, h1, lead and
 * optional CTAs. Adapted from the previous TitleBlock (see git history).
 */
function PageHeroBlock(): Block {
  return {
    slug: 'page-hero',
    labels: { singular: 'Page Hero', plural: 'Page Heroes' },
    fields: [
      TextField({ name: 'eyebrow' }),
      TextField({ name: 'heading', required: true }),
      TextField({ name: 'lead', multiline: true }),
      CollapsibleField({
        label: 'Actions  🔗',
        admin: { initCollapsed: true },
        fields: [ActionGroupField({ maxRows: 3 })],
      }),
      CheckboxField({ name: 'showBreadcrumbs' }),
      SectionSettingsField({ defaultTheme: 'cream' }),
    ],
  };
}

export default PageHeroBlock;
