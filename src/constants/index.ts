/**
 * Shared option lists used across collections, globals and blocks.
 *
 * Colour/theme values here are *named tokens only* — the actual colours live in
 * the frontend theme layer so nothing in CMS content hardcodes a hex value.
 */

export const LINKABLE_COLLECTIONS = [
  'pages',
  'consular-services',
  'news-articles',
] as const;

export const SERVICE_CATEGORIES = [
  { label: 'Immigration', value: 'immigration' },
  { label: 'Consular', value: 'consular' },
];

export const NEWS_CATEGORIES = [
  { label: 'Announcements', value: 'announcements' },
  { label: 'Consular Updates', value: 'consular-updates' },
  { label: 'Immigration', value: 'immigration' },
  { label: 'High Commission Activities', value: 'high-commission-activities' },
  {
    label: 'Nigeria–Australia Relations',
    value: 'nigeria-australia-relations',
  },
  { label: 'Community', value: 'community' },
  { label: 'Events', value: 'events' },
];

export const SECTION_THEMES = [
  { label: 'Paper (white)', value: 'paper' },
  { label: 'Cream', value: 'cream' },
  { label: 'Deep green', value: 'deep' },
  { label: 'Gold', value: 'gold' },
];

export const SECTION_SPACING = [
  { label: 'Default', value: 'default' },
  { label: 'Compact', value: 'compact' },
  { label: 'Spacious', value: 'spacious' },
  { label: 'None', value: 'none' },
];

export const ALERT_SEVERITIES = [
  { label: 'Notice (green)', value: 'notice' },
  { label: 'Warning (amber)', value: 'warning' },
  { label: 'Emergency (red)', value: 'emergency' },
];

export const SOCIAL_PLATFORMS = [
  { label: 'X (Twitter)', value: 'x' },
  { label: 'Facebook', value: 'facebook' },
  { label: 'Instagram', value: 'instagram' },
  { label: 'LinkedIn', value: 'linkedin' },
  { label: 'YouTube', value: 'youtube' },
  { label: 'TikTok', value: 'tiktok' },
  { label: 'WhatsApp', value: 'whatsapp' },
];
