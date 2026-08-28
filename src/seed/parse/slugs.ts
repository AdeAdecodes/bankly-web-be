/** casa-web service pages → ConsularService slugs, in reference-navigation order. */
export const SERVICE_PAGES: { slug: string; order: number }[] = [
  { slug: 'e-passport', order: 1 },
  { slug: 'emergency-travel-certificate', order: 2 },
  { slug: 'tourist-visa', order: 3 },
  { slug: 'business-visa', order: 4 },
  { slug: 'temporary-work-permit-visa', order: 5 },
  { slug: 'str-visa', order: 6 },
  { slug: 'nin-enrollment', order: 1 },
  { slug: 'certification-of-documents', order: 2 },
  { slug: 'life-attestation-letter', order: 3 },
  { slug: 'certification-personal-documents', order: 4 },
  { slug: 'certification-products-import', order: 5 },
  { slug: 'certification-drivers-license', order: 6 },
  { slug: 'police-check-character-certificate', order: 7 },
];

export const SERVICE_SLUGS = new Set(SERVICE_PAGES.map((page) => page.slug));

/** Static pages migrated into the `pages` collection. */
export const PAGE_SLUGS = new Set([
  'about-nigeria',
  'trade-and-investments',
  'contact-us',
  'mission-staff',
  'home',
]);
