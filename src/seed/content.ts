/**
 * Seed content lifted from the casa-web static reference site (index.html,
 * tourist-visa.html, life-attestation-letter.html, mission-staff.html,
 * contact-us.html, news/*).
 *
 * Scope: homepage, mission-staff and contact-us pages, 2 consular services
 * (1 visa, 1 consular), 3 news articles (2 excerpt-only pending the Step 5
 * bulk migration), header/footer/site-settings globals, the 9 staff members
 * and the two forms those blocks depend on.
 *
 * Note: the stats and testimonial quotes are the reference site's illustrative
 * placeholders (see casa-web/README.md) pending Mission-supplied figures.
 */
import payload from 'payload';
import { Page } from '../payload-types';
import {
  customLink,
  log,
  optional,
  refLink,
  setGlobal,
  upsertByField,
  upsertBySlug,
  upsertMedia,
} from './helpers';
import { bold, h2, label, link, p, ul } from './rich-text';

// -----------------------------------------------------------------------------
// Media
// -----------------------------------------------------------------------------

const MEDIA_FILES = {
  emblem: [
    'coat-of-arms-nigeria.svg',
    'Coat of arms of the Federal Republic of Nigeria',
  ],
  mfaLogo: [
    'mfa-logo.png',
    'Ministry of Foreign Affairs, Federal Republic of Nigeria',
  ],
  ogImage: ['og-image.png', 'Nigeria High Commission, Canberra'],
  highCommissioner: [
    'high-commissioner.jpg',
    'Ambassador Olufemi O. Pedro, High Commissioner of Nigeria to Australia',
  ],
  mustapha: ['mustapha.jpg', 'Mr. Abba Mustapha'],
  paul: ['paul.jpg', 'Mr. Paul Chuwuebuka Emekwekwe'],
  adeola: ['adeola.jpg', 'Mrs. Adeola Laminat Lawal'],
  abdulrahman: ['abdulrahman.jpg', 'Mr. Abdulrahman Ahmed Sanusi'],
  arafat: ['arafat.jpg', 'Mrs. Arafat Ajoke Abdul Razaq-Edun'],
  babajide: ['banbajide.jpg', 'Mr. Babajide Babatunde Albert'],
  chidi: ['chidi.jpg', 'Mr. Chidi Emmanuel Ndubuisi'],
  ganiyat: ['ganniya.jpg', 'Mrs. Ganiyat Morayo Alli'],
  hero1: ['hero-1-lagos.jpg', 'The Lagos skyline and bridge at dusk'],
  hero2: ['hero-2-zuma.jpg', 'Zuma Rock rising over the savanna'],
  hero3Video: ['hero-3-motion.mp4', 'Nigeria in motion: coast and city'],
  hero3Poster: ['hero-3-poster.jpg', 'Nigeria in motion'],
  hero4: [
    'hero-4-culture.jpg',
    'A Nigerian market with patterned textiles and umbrellas',
  ],
  learnVideo: ['learn-abuja.mp4', 'Abuja — the Federal Capital'],
  learnPoster: ['learn-abuja-poster.jpg', 'Abuja skyline beneath the hills'],
  clipCarnival: [
    'clip-carnival.mp4',
    'Carnival performers in vibrant gold and green feathered costumes',
  ],
  clipCarnivalPoster: ['clip-carnival-poster.jpg', 'Calabar Carnival'],
  clipCulture: [
    'clip-culture.mp4',
    'Durbar horsemen in ceremonial regalia parade at sunset',
  ],
  clipCulturePoster: ['clip-culture-poster.jpg', 'The Durbar'],
  clipCity: ['clip-city.mp4', 'Aerial view of an Abuja district at golden hour'],
  clipCityPoster: [
    'clip-city-poster.jpg',
    'City skyline representing the Mission’s service delivery precinct',
  ],
  clipPeople: [
    'clip-people.mp4',
    'Performers at a Nigerian cultural festival with national colours',
  ],
  clipPeoplePoster: ['clip-people-poster.jpg', 'Festival grounds'],
  airport: [
    'about-transport-airport.jpg',
    'Departures hall of an international airport',
  ],
} as const;

type MediaKey = keyof typeof MEDIA_FILES;
type MediaIds = Record<MediaKey, string>;

async function seedMedia(): Promise<MediaIds> {
  const ids = {} as MediaIds;

  for (const key of Object.keys(MEDIA_FILES) as MediaKey[]) {
    const [filename, alt] = MEDIA_FILES[key];
    ids[key] = await upsertMedia(filename, alt);
  }

  return ids;
}

// -----------------------------------------------------------------------------
// Staff (mission-staff.html)
// -----------------------------------------------------------------------------

const STAFF: {
  name: string;
  title: string;
  photo: MediaKey;
  order: number;
  isHighCommissioner?: boolean;
}[] = [
  {
    name: 'Ambassador Olufemi O. Pedro',
    title: 'High Commissioner',
    photo: 'highCommissioner',
    order: 1,
    isHighCommissioner: true,
  },
  {
    name: 'Mr. Abba Mustapha',
    title: 'Minister Counselor (Principal)',
    photo: 'mustapha',
    order: 2,
  },
  {
    name: 'Mr. Paul Chuwuebuka Emekwekwe',
    title: 'First Secretary (Trade & Investment)',
    photo: 'paul',
    order: 3,
  },
  {
    name: 'Mrs. Adeola Laminat Lawal',
    title: 'First Secretary / Head of Chancery',
    photo: 'adeola',
    order: 4,
  },
  {
    name: 'Mr. Abdulrahman Ahmed Sanusi',
    title: 'Second Secretary (Consular Matters)',
    photo: 'abdulrahman',
    order: 5,
  },
  {
    name: 'Mrs. Arafat Ajoke Abdul Razaq-Edun',
    title: 'Admin Attache',
    photo: 'arafat',
    order: 6,
  },
  {
    name: 'Mr. Babajide Babatunde Albert',
    title: 'Immigration Attache I',
    photo: 'babajide',
    order: 7,
  },
  {
    name: 'Mr. Chidi Emmanuel Ndubuisi',
    title: 'Immigration Attache II',
    photo: 'chidi',
    order: 8,
  },
  {
    name: 'Mrs. Ganiyat Morayo Alli',
    title: 'Finance Attache',
    photo: 'ganiyat',
    order: 9,
  },
];

async function seedStaff(media: MediaIds) {
  let highCommissioner = '';

  for (const member of STAFF) {
    const id = await upsertByField('staff-members', 'name', member.name, {
      title: member.title,
      photo: media[member.photo],
      order: member.order,
      isHighCommissioner: !!member.isHighCommissioner,
      ...(member.isHighCommissioner
        ? {
            bio: [
              p(
                'High Commissioner of the Federal Republic of Nigeria to Australia and the Oceanic States.'
              ),
            ],
          }
        : {}),
    });

    if (member.isHighCommissioner) highCommissioner = id;
  }

  return { highCommissioner };
}

// -----------------------------------------------------------------------------
// Consular services
// -----------------------------------------------------------------------------

const requirementItem = (text: string, note?: string) =>
  note ? { text, note } : { text };

async function seedServices() {
  const touristVisa = await upsertBySlug(
    'consular-services',
    'tourist-visa',
    {
      title: 'Tourist Visa',
      category: 'immigration',
      group: 'Visas',
      order: 3,
      shortDescription:
        'Visa for short visits to Nigeria for tourism or to visit family and friends — apply and pay online, then mail your documents to the Mission.',
      lead:
        'Please log on to http://portal.immigration.gov.ng for online application & payment.',
      actions: [
        {
          action: customLink('http://portal.immigration.gov.ng', {
            label: 'Go to the application portal',
            decoration: { variant: 'contained', color: 'secondary' },
          }),
        },
        {
          action: customLink('https://track.immigration.gov.ng/', {
            label: 'Track application',
            decoration: { variant: 'outlined', color: 'white' },
          }),
        },
      ],
      overview: [
        h2('Application & submission'),
        p(
          'All visa applications and required documents are to be mailed to: ',
          bold(
            'Nigeria High Commission, 26 Guilfoyle Street, Yarralumla ACT 2600.'
          )
        ),
        p(
          'Online application and payment is completed at ',
          link('portal.immigration.gov.ng', 'http://portal.immigration.gov.ng'),
          '.'
        ),
      ],
      steps: [
        {
          title: 'Apply and pay online',
          description: [
            p(
              'Complete the visa application and payment at portal.immigration.gov.ng and print the Visa Payment Slip.'
            ),
          ],
        },
        {
          title: 'Mail your documents',
          description: [
            p(
              'Post the completed application forms and all required documents, with a prepaid return envelope, to the Nigeria High Commission in Canberra.'
            ),
          ],
        },
        {
          title: 'Track your application',
          description: [
            p(
              'Track the progress of your Tourist Visa application online at track.immigration.gov.ng.'
            ),
          ],
        },
      ],
      fees: [
        {
          item: 'Administration fee',
          amount: 'AU$100.00',
          paymentMethod: 'Money order made out to Nigeria High Commission',
          note:
            'This payment is separate from the Tourist Visa fee and is non-refundable.',
        },
      ],
      requirements: [
        {
          heading: 'Application & identity documents',
          items: [
            requirementItem(
              'Original passport, signed and with at least six months remaining validity'
            ),
            requirementItem(
              'Three copies of duly completed visa application form',
              '×3'
            ),
            requirementItem(
              'Visa Payment Slip (obtained after the online application at portal.immigration.gov.ng is complete)'
            ),
            requirementItem(
              'Three recent passport-size photographs (no laser copies)',
              '×3'
            ),
            requirementItem('Bank account statement for the last 6 months'),
            requirementItem(
              'Proof of travel: photocopy of round-trip air ticket or travel itinerary'
            ),
          ],
        },
        {
          heading: 'Invitation & host documentation',
          items: [
            requirementItem(
              'A letter of invitation from a host (with full address) accepting ‘immigration responsibility’ while in Nigeria'
            ),
            requirementItem(
              'Photocopies of the data page of the sponsor’s Nigerian passport'
            ),
            requirementItem(
              'If visiting resident aliens: photocopy of CERPAC documents (green and brown cards / temporary receipts) and the first five relevant pages, including the data page, of the passport'
            ),
            requirementItem(
              'Letter from employer confirming employment of host'
            ),
            requirementItem(
              'If visiting resident aliens: photocopy of the sponsor’s resident permit and the first three pages of their passport'
            ),
          ],
        },
        {
          heading: 'If visiting a church',
          items: [
            requirementItem('Church registration certificate'),
            requirementItem(
              'Letter from your local church acknowledging your trip'
            ),
          ],
        },
        {
          heading: 'Health & return documentation',
          items: [
            requirementItem(
              'Copy of International Certificate of Vaccination for Yellow Fever (Yellow Health Card)'
            ),
            requirementItem(
              'Prepaid return envelope (two-way envelopes are not accepted)'
            ),
          ],
        },
      ],
      extraSections: [
        {
          blockType: 'rich-text',
          blockName: 'travelling-with-children',
          width: 'default',
          content: [
            label('Applies to child applicants'),
            h2('Travelling with children'),
            ul([
              'Children will need a letter from both parents allowing travel to Nigeria.',
              'Children 16 years and under will need a copy of their birth certificate.',
            ]),
          ],
          section: { theme: 'cream', spacing: 'compact' },
        },
      ],
      meta: {
        title: 'Tourist Visa',
        description:
          'How to apply for a Nigerian Tourist Visa from Australia: online application, administration fee, required documents and tracking.',
      },
    },
    { drafts: true }
  );

  const lifeAttestation = await upsertBySlug(
    'consular-services',
    'life-attestation-letter',
    {
      title: 'Life Attestation Letter',
      category: 'consular',
      group: 'Certification of documents',
      order: 2,
      shortDescription:
        'Attestation letter for Nigerian pensioners — send the listed documents to the High Commission.',
      lead: 'The following will need to be sent to the Nigeria High Commission.',
      requirements: [
        {
          heading: 'What to send',
          items: [
            requirementItem(
              'Medical certificate stating that you are alive / in good health'
            ),
            requirementItem('Pension number'),
            requirementItem('Where you work/ed (place of employment)'),
            requirementItem('Photocopy of data page of passport'),
            requirementItem(
              'Printed Data Form',
              'Download from nigeria-can.org.au/data-form/'
            ),
            requirementItem('Copy of passport'),
          ],
        },
      ],
      steps: [
        {
          title: 'Gather your documents',
          description: [p('Collect every item listed under requirements.')],
        },
        {
          title: 'Send to the High Commission',
          description: [
            p(
              'Mail the documents to Nigeria High Commission, 26 Guilfoyle Street, Yarralumla ACT 2600.'
            ),
          ],
        },
      ],
      meta: {
        title: 'Life Attestation Letter',
        description:
          'Documents required for a Life Attestation Letter from the Nigeria High Commission, Canberra.',
      },
    },
    { drafts: true }
  );

  // Cross-link the two seeded services so `relatedServices` is exercised.
  await payload.update({
    collection: 'consular-services',
    id: touristVisa,
    data: { relatedServices: [lifeAttestation] },
    draft: false,
    depth: 0,
  });

  return { touristVisa, lifeAttestation };
}

// -----------------------------------------------------------------------------
// News (news-data.js) — full bodies arrive with the Step 5 bulk migration
// -----------------------------------------------------------------------------

async function seedNews(media: MediaIds) {
  const booking = await upsertBySlug(
    'news-articles',
    'passport-appointment-booking-system-now-live',
    {
      title: 'New Appointment Booking System Now Live for Passport Applications',
      publishedDate: '2026-07-30T00:00:00.000Z',
      category: 'announcements',
      author: 'Consular Section',
      tags: 'appointment, booking, passport, e-passport',
      excerpt:
        'Applicants can now book passport and consular appointments online through the Mission’s new booking system, reducing waiting times and improving service delivery.',
      coverImage: media.clipCityPoster,
      body: [
        p(
          'The Nigeria High Commission, Canberra, has introduced a new online appointment booking system for passport and consular services, aimed at reducing waiting times and improving the overall experience for applicants.'
        ),
        p(
          'Under the new system, applicants for standard passports, Emergency Travel Certificates, NIN enrolment and document certification services can now select an available appointment slot online rather than relying solely on walk-in attendance.'
        ),
        h2('What this means for applicants'),
        p(
          'The Mission expects the new system to significantly reduce congestion at the Chancery and give applicants greater certainty about when their application will be processed. Key benefits include:'
        ),
        ul([
          'Choice of appointment date and time slot',
          'Confirmation and reminder notifications',
          'Reduced in-person waiting times',
          'Clearer guidance on documents required before arrival',
        ]),
        p(
          'Applicants are strongly encouraged to book an appointment ahead of visiting the Chancery. Walk-in applicants will continue to be accommodated where capacity allows, but priority will be given to those with confirmed appointments.'
        ),
        p(
          'For more information on passport services, visit the ',
          link('Standard Passport', '/services/e-passport', false),
          ' page.'
        ),
      ],
      meta: {
        title:
          'New Appointment Booking System Now Live for Passport Applications',
        description:
          'Applicants can now book passport and consular appointments online through the Mission’s new booking system.',
      },
    },
    { drafts: true }
  );

  const auckland = await upsertBySlug(
    'news-articles',
    'consular-outreach-visit-auckland-new-zealand',
    {
      title: 'Consular Outreach Visit to Auckland, New Zealand',
      publishedDate: '2026-08-12T00:00:00.000Z',
      category: 'consular-updates',
      author: 'Consular Section',
      tags: 'auckland, new zealand, outreach, passport, nin',
      excerpt:
        'The Mission will conduct a consular outreach visit to Auckland to provide passport, NIN enrolment and document certification services to Nigerians resident in New Zealand.',
      coverImage: media.airport,
      body: [
        p(
          'The Mission will conduct a consular outreach visit to Auckland to provide passport, NIN enrolment and document certification services to Nigerians resident in New Zealand.'
        ),
      ],
    },
    { drafts: true }
  );

  const delegation = await upsertBySlug(
    'news-articles',
    'high-commissioner-receives-australian-agribusiness-delegation',
    {
      title: 'High Commissioner Receives Australian Agribusiness Delegation',
      publishedDate: '2026-08-26T00:00:00.000Z',
      category: 'high-commission-activities',
      author: 'Press & Media Office',
      tags: 'agribusiness, trade delegation, investment, high commissioner',
      excerpt:
        'The High Commissioner hosted a delegation of Australian agribusiness leaders in Canberra, exploring new opportunities for investment and trade cooperation in food and agriculture.',
      coverImage: media.highCommissioner,
      body: [
        p(
          'The High Commissioner hosted a delegation of Australian agribusiness leaders in Canberra, exploring new opportunities for investment and trade cooperation in food and agriculture.'
        ),
      ],
    },
    { drafts: true }
  );

  return { booking, auckland, delegation };
}

// -----------------------------------------------------------------------------
// Forms (form-builder plugin)
// -----------------------------------------------------------------------------

async function seedForms() {
  const newsletter = await upsertByField(
    'forms',
    'title',
    'Newsletter sign-up',
    {
      fields: [
        {
          blockType: 'email',
          name: 'email',
          label: 'Your email address',
          required: true,
          width: 100,
        },
      ],
      submitButtonLabel: 'Subscribe',
      confirmationType: 'message',
      confirmationMessage: [
        p(
          'Thank you — you are now subscribed to Mission news and consular alerts.'
        ),
      ],
    }
  );

  const contact = await upsertByField('forms', 'title', 'Contact us', {
    fields: [
      {
        blockType: 'text',
        name: 'name',
        label: 'Full name',
        required: true,
        width: 50,
      },
      {
        blockType: 'email',
        name: 'email',
        label: 'Email address',
        required: true,
        width: 50,
      },
      {
        blockType: 'text',
        name: 'subject',
        label: 'Subject',
        required: true,
        width: 100,
      },
      {
        blockType: 'textarea',
        name: 'message',
        label: 'Message',
        required: true,
        width: 100,
      },
    ],
    submitButtonLabel: 'Send message',
    confirmationType: 'message',
    confirmationMessage: [
      p(
        'Thank you for contacting the Nigeria High Commission. We sincerely appreciate you taking the time to get in touch and will respond to your enquiry as soon as possible.'
      ),
    ],
  });

  return { newsletter, contact };
}

// -----------------------------------------------------------------------------
// Pages
// -----------------------------------------------------------------------------

type Refs = {
  media: MediaIds;
  services: { touristVisa: string; lifeAttestation: string };
  forms: { newsletter: string; contact: string };
  highCommissioner: string;
};

type PageIds = { home: string; missionStaff: string; contactUs: string };

const svc = (slug: string) => `/services/${slug}`;

async function seedStaticPages({ forms }: Refs) {
  const missionStaffLayout: Page['layout'] = [
    {
      blockType: 'page-hero',
      blockName: 'staff-hero',
      eyebrow: 'Nigeria High Commission, Canberra',
      heading: 'Mission Staff',
      lead:
        'Meet the dedicated team serving at the Nigeria High Commission in Australia.',
      showBreadcrumbs: false,
      section: { theme: 'paper', spacing: 'compact' },
    },
    {
      blockType: 'staff-grid',
      blockName: 'staff',
      highlightHighCommissioner: true,
      columns: '3',
      section: { theme: 'paper', spacing: 'default' },
    },
  ];

  const missionStaff = await upsertBySlug(
    'pages',
    'mission-staff',
    {
      title: 'Mission Staff',
      layout: missionStaffLayout,
      meta: {
        title: 'Mission Staff',
        description:
          'Meet the dedicated team serving at the Nigeria High Commission in Australia.',
      },
    },
    { drafts: true }
  );

  const contactLayout: Page['layout'] = [
    {
      blockType: 'page-hero',
      blockName: 'contact-hero',
      eyebrow: 'Contact',
      heading: 'Get In Touch',
      lead:
        'Thank you for contacting the Nigeria High Commission. We sincerely appreciate you taking the time to get in touch and will respond to your enquiry as soon as possible.',
      showBreadcrumbs: false,
      section: { theme: 'paper', spacing: 'compact' },
    },
    {
      blockType: 'item-grid-block',
      blockName: 'contact-details',
      eyebrow: 'Reach the Mission',
      heading: 'Primary Contact Details',
      variant: 'cards',
      columns: '2',
      items: [
        {
          title: 'Visit or Write to Us',
          description:
            'Nigeria High Commission\n26 Guilfoyle Street\nYarralumla ACT 2600\n\nPO Box 9285, Deakin ACT 2600',
        },
        {
          title: 'Email Us',
          description: 'chancery@nigeria-can.org.au',
          action: optional(
            customLink('mailto:chancery@nigeria-can.org.au', {
              label: 'Send an email',
            })
          ),
        },
        {
          title: 'Call Us',
          description:
            '(02) 6215 8500\nCall hours: 9:00 AM – 12:00 PM and 1:00 PM – 5:00 PM',
          action: optional(
            customLink('tel:+61262158500', { label: 'Call the Mission' })
          ),
        },
        {
          title: 'Consular and Immigration Matters',
          description: 'Call hours: 9:00 AM – 12:00 PM and 1:00 PM – 5:00 PM',
        },
      ],
      section: { theme: 'paper', spacing: 'compact' },
    },
    {
      blockType: 'alert-bar',
      blockName: 'correspondence',
      severity: 'notice',
      badge: 'Important',
      message:
        'Sending applications and correspondence: all visa applications, correspondence and parcels must be sent directly to Nigeria High Commission, 26 Guilfoyle Street, Yarralumla ACT 2600.',
      link: { enabled: false },
      dismissible: false,
    },
    {
      blockType: 'contact-form',
      blockName: 'message',
      eyebrow: 'Write to us',
      heading: 'Send us a message',
      intro:
        'For visa and passport applications please follow the instructions on the relevant service page.',
      form: forms.contact,
      layout: 'with-info',
      info: [
        p(bold('Chancery'), ' — 26 Guilfoyle Street, Yarralumla ACT 2600'),
        p(bold('Phone'), ' — +61 2 6215 8500'),
        p(bold('Email'), ' — chancery@nigeria-can.org.au'),
        p(bold('Call hours'), ' — 9:00 AM – 12:00 PM and 1:00 PM – 5:00 PM'),
      ],
      section: { theme: 'cream', spacing: 'default' },
    },
    {
      blockType: 'item-grid-block',
      blockName: 'connect',
      eyebrow: 'Stay Connected',
      heading: 'Connect With Us',
      variant: 'cards',
      columns: '3',
      items: [
        {
          title: 'Facebook',
          description: 'Nigeria High Commission',
          action: optional(
            customLink('https://www.facebook.com/profile.php?id=61592087012497', {
              label: 'Follow on Facebook',
            })
          ),
        },
        {
          title: 'Instagram',
          description: '@NigeriaHighCommission',
          action: optional(
            customLink('https://www.instagram.com/nigeriahighcommissioncanberra/', {
              label: 'Follow on Instagram',
            })
          ),
        },
        {
          title: 'X (Twitter)',
          description: '@NHCCanberra',
          action: optional(
            customLink('https://x.com/NHCCanberra', { label: 'Follow on X' })
          ),
        },
      ],
      section: { theme: 'paper', spacing: 'default' },
    },
  ];

  const contactUs = await upsertBySlug(
    'pages',
    'contact-us',
    {
      title: 'Contact Us',
      layout: contactLayout,
      meta: {
        title: 'Contact Us',
        description:
          'Address, phone, email and opening hours of the Nigeria High Commission in Canberra.',
      },
    },
    { drafts: true }
  );

  return { missionStaff, contactUs };
}

async function seedHomePage(
  { media, services, forms, highCommissioner }: Refs,
  pages: Pick<PageIds, 'missionStaff' | 'contactUs'>
) {
  const contact = () => refLink('pages', pages.contactUs);

  // Annotated so every block below is checked against the generated types.
  const layout: Page['layout'] = [
    {
      blockType: 'hero-slider',
      blockName: 'hero',
      eyebrow: 'Welcome · Ẹ Káàbọ̀ · Barka da zuwa · Nnọọ',
      heading: 'How can the High Commission',
      headingAccent: 'help you today?',
      subheading:
        'Most consular matters can be started or completed online. Search for a service, form or guidance to begin.',
      showSearch: false,
      quickLinks: [
        { label: 'Renew a passport', action: customLink(svc('e-passport')) },
        {
          label: 'Apply for a visa',
          action: refLink('consular-services', services.touristVisa),
        },
        { label: 'NIN enrolment', action: customLink(svc('nin-enrollment')) },
        {
          label: 'Life attestation',
          action: refLink('consular-services', services.lifeAttestation),
        },
      ],
      slides: [
        { media: media.hero1, caption: 'The Lagos skyline and bridge at dusk' },
        { media: media.hero2, caption: 'Zuma Rock rising over the savanna' },
        {
          media: media.hero3Video,
          poster: media.hero3Poster,
          caption: 'Nigeria in motion: coast and city',
        },
        {
          media: media.hero4,
          caption: 'A Nigerian market with patterned textiles and umbrellas',
        },
      ],
      autoplayInterval: 6000,
    },
    {
      blockType: 'item-grid-block',
      blockName: 'tasks',
      variant: 'tasks',
      columns: '4',
      items: [
        {
          title: 'Passports',
          description: 'Standard passport & ETC',
          action: optional(customLink(svc('e-passport'))),
        },
        {
          title: 'Visas to Nigeria',
          description: 'Tourist, Business, STR & TWP',
          action: optional(refLink('consular-services', services.touristVisa)),
        },
        {
          title: 'Appointments',
          description: 'Book a consular visit',
          action: optional(contact()),
        },
        {
          title: 'Certify documents',
          description: 'NIN, attestation & Police Check',
          action: optional(customLink(svc('certification-of-documents'))),
        },
      ],
      section: { theme: 'paper', spacing: 'none' },
    },
    {
      blockType: 'high-commissioner-section',
      blockName: 'welcome',
      staffMember: highCommissioner,
      eyebrow: 'From the High Commissioner',
      heading: 'Welcome to the Nigeria High Commission',
      message: [
        p(
          'On behalf of the Government and people of the Federal Republic of Nigeria, I warmly welcome you to the High Commission in Canberra.'
        ),
        p(
          'Whether you are a Nigerian building a life across Australia and the Oceanic States, an Australian partner exploring trade and investment, or simply a friend of Nigeria, this Mission exists to serve you — with service that is timely, transparent and treats every person with dignity.'
        ),
        p(
          'Nigeria and Australia share deep and growing ties. I invite you to access our consular services, discover the Nigeria behind the headlines, and reach out to us. Our door — and our commitment to you — is always open.'
        ),
      ],
      showSignature: true,
      showSocialLinks: true,
      bioLink: optional(
        refLink('pages', pages.missionStaff, {
          label: 'Read the High Commissioner’s biography',
        })
      ),
      section: { theme: 'paper', spacing: 'default' },
    },
    {
      blockType: 'stats-section',
      blockName: 'glance',
      eyebrow: 'Nigeria & Australia at a glance',
      heading: 'A partnership with real momentum',
      variant: 'glance',
      stats: [
        { value: '230M', label: 'People — Africa’s largest market' },
        { value: '$20B+', label: 'Diaspora remittances each year' },
        { value: '400M', label: 'ECOWAS market Nigeria anchors' },
        { value: '60+ yrs', label: 'Nigeria–Australia partnership' },
      ],
      section: { theme: 'deep', spacing: 'compact' },
    },
    {
      blockType: 'item-grid-block',
      blockName: 'pathways',
      eyebrow: 'Find your pathway',
      heading: 'Guidance for you',
      intro:
        'Not sure where to start? Choose the description that fits you best.',
      variant: 'cards',
      columns: '3',
      items: [
        {
          title: 'Citizens & Diaspora',
          description:
            'Passports and Emergency Travel Certificates, NIN enrolment, document attestation and staying registered with the Mission across Australia and the Oceanic States.',
          action: optional(
            customLink(svc('e-passport'), {
              label: 'Citizen & consular services',
            })
          ),
        },
        {
          title: 'Visiting Nigeria',
          description:
            'Tourist, Business, STR and Temporary Work Permit visas, entry requirements and travel guidance — prepared correctly the first time.',
          action: optional(
            refLink('consular-services', services.touristVisa, {
              label: 'Visas & entry',
            })
          ),
        },
        {
          title: 'Business & Investors',
          description:
            'A clear, credible route to trade with and invest in Nigeria — connected to the right federal ministries, with every enquiry captured and acted upon.',
          action: optional(
            customLink('/trade-and-investments', { label: 'Trade & investment' })
          ),
        },
      ],
      section: { theme: 'paper', spacing: 'default' },
    },
    {
      blockType: 'service-grid',
      blockName: 'services',
      eyebrow: 'Services',
      heading: 'What can we help you with?',
      intro:
        'Immigration, consular and trade services for Nigerians and visitors across Australia and the Oceanic States.',
      groups: [
        {
          title: 'Immigration',
          populateBy: 'category',
          category: 'immigration',
        },
        { title: 'Consular', populateBy: 'category', category: 'consular' },
        {
          title: 'Trade & investment',
          populateBy: 'manual',
          links: [
            {
              label: 'Ministry of Foreign Affairs',
              action: customLink('/trade-and-investments#foreign-affairs'),
            },
            {
              label: 'Mines & Steel Development',
              action: customLink('/trade-and-investments#mines-steel'),
            },
            {
              label: 'Trademarks, Patents & Designs Registry',
              action: customLink('/trade-and-investments#trade-ip'),
            },
            { label: 'Bilateral partnership & enquiries', action: contact() },
          ],
        },
      ],
      section: { theme: 'cream', spacing: 'default' },
    },
    {
      blockType: 'media-content-block',
      blockName: 'learn-nigeria',
      arrangement: 'content-first',
      emphasis: 'content',
      content: [
        label('Learn Nigeria'),
        h2('Discover the Nigeria behind the headlines.'),
        p(
          'For Australians looking to invest, do business or build ties with Nigeria and Nigerians: explore the country, its economy, its culture and the opportunities in the partnership.'
        ),
        p(
          '220 million people · Africa’s largest market · Gateway to West Africa'
        ),
      ],
      actions: [
        {
          action: customLink('/about-nigeria', {
            label: 'Start learning Nigeria',
            decoration: { variant: 'contained', color: 'secondary' },
          }),
        },
        {
          action: customLink('/trade-and-investments', {
            label: 'Investment opportunities',
            decoration: { variant: 'outlined', color: 'white' },
          }),
        },
      ],
      backgroundMedia: media.learnVideo,
      section: { theme: 'deep', spacing: 'spacious' },
    },
    {
      blockType: 'video-gallery',
      blockName: 'nigeria-in-motion',
      eyebrow: 'Nigeria in motion',
      heading: 'A country in full colour',
      intro:
        'From the feathers of the Calabar Carnival to the Durbar horsemen of the north and the skylines of the Federal Capital — a few moments of everyday Nigeria.',
      videos: [
        {
          video: media.clipCarnival,
          poster: media.clipCarnivalPoster,
          tag: 'Carnival',
          title: 'Calabar colour',
          description:
            'Africa’s biggest street party — feathers, sequins and month-long celebration.',
        },
        {
          video: media.clipCulture,
          poster: media.clipCulturePoster,
          tag: 'Culture & festivals',
          title: 'The Durbar',
          description:
            'Centuries-old horsemanship and royal pageantry across northern Nigeria.',
        },
        {
          video: media.clipCity,
          poster: media.clipCityPoster,
          tag: 'Cities & economy',
          title: 'Abuja at golden hour',
          description:
            'A planned capital and one of Africa’s fastest-growing urban economies.',
        },
        {
          video: media.clipPeople,
          poster: media.clipPeoplePoster,
          tag: 'People & heritage',
          title: 'Festival grounds',
          description:
            'Music, dance and community — culture lived out loud, in green and white.',
        },
      ],
      section: { theme: 'paper', spacing: 'default' },
    },
    {
      blockType: 'stats-section',
      blockName: 'impact',
      eyebrow: 'Serving our community',
      heading: 'Here for you, and it shows',
      variant: 'impact',
      stats: [
        { value: '12,000+', label: 'Passports & documents processed' },
        { value: '8,500+', label: 'Consular appointments served' },
        { value: '40+', label: 'Community outreach visits' },
        { value: '4.8/5', label: 'Average service rating' },
      ],
      quotes: [
        {
          quote:
            'I renewed my passport without flying to Canberra — the outreach visit to Melbourne made it simple and quick.',
          attribution: 'Adaeze O., Nigerian community, Victoria',
        },
        {
          quote:
            'A clear, responsive partner for our trade delegation to Lagos. The Mission opened the right doors.',
          attribution: 'Australian agribusiness delegation lead',
        },
      ],
      section: { theme: 'cream', spacing: 'default' },
    },
    {
      blockType: 'news-grid',
      blockName: 'latest',
      eyebrow: 'News & notices',
      heading: 'Latest from the Mission',
      limit: 3,
      showViewAll: true,
      viewAllLabel: 'All news & notices',
      section: { theme: 'paper', spacing: 'default' },
    },
    {
      blockType: 'contact-form',
      blockName: 'newsletter',
      eyebrow: 'Stay connected',
      heading: 'Mission news & consular alerts',
      intro:
        'Subscribe for consular notices, community events and important updates — and reach you in an emergency, anywhere across Australia and the Oceanic States.',
      form: forms.newsletter,
      layout: 'banner',
      section: { theme: 'deep', spacing: 'default' },
    },
  ];

  return upsertBySlug(
    'pages',
    'home',
    {
      title: 'Home',
      layout,
      meta: {
        title: 'Nigeria High Commission, Canberra',
        description:
          'Immigration, consular and trade services for Nigerians and visitors across Australia and the Oceanic States.',
        image: media.ogImage,
      },
    },
    { drafts: true }
  );
}

// -----------------------------------------------------------------------------
// Globals
// -----------------------------------------------------------------------------

async function seedGlobals({ media, services }: Refs, pages: PageIds) {
  const staffLink = () => refLink('pages', pages.missionStaff);
  const contactLink = () => refLink('pages', pages.contactUs);

  await setGlobal('site-settings', {
    siteName: 'Nigeria High Commission',
    siteTagline: 'Canberra · Australia & the Oceanic States',
    emblem: media.emblem,
    ogImage: media.ogImage,
    alertBar: {
      enabled: false,
      severity: 'notice',
      badge: 'Notice',
      message:
        'Consular notice: Passport applications are attended to by appointment only. For urgent help affecting Nigerians in Australia or the Oceanic States, call the Mission on +61 2 6215 8500.',
      link: { enabled: false },
      dismissible: true,
    },
    seo: {
      titleTemplate: '%s | Nigeria High Commission, Canberra',
      defaultDescription:
        'Official website of the Nigeria High Commission in Canberra — immigration, consular and trade services for Nigerians and visitors across Australia and the Oceanic States.',
    },
  });

  await setGlobal('header', {
    items: [
      {
        label: 'Consular services',
        type: 'dropdown',
        groups: [
          {
            links: [
              {
                label: 'NIN enrolment for diaspora',
                action: customLink(svc('nin-enrollment')),
              },
            ],
          },
          {
            label: 'Certification of documents',
            links: [
              {
                label: 'Life attestation letter',
                action: refLink('consular-services', services.lifeAttestation),
              },
              {
                label: 'Certification of personal documents / certificates',
                action: customLink(svc('certification-personal-documents')),
              },
              {
                label:
                  'Certification of products for import / free sales certificates',
                action: customLink(svc('certification-products-import')),
              },
              {
                label: 'Certification of Nigerian driver’s licence',
                action: customLink(svc('certification-drivers-license')),
              },
            ],
          },
          {
            links: [
              {
                label: 'Data form',
                action: customLink('https://nigeria-can.org.au/data-form/'),
              },
            ],
          },
        ],
      },
      {
        label: 'Immigration',
        type: 'dropdown',
        groups: [
          {
            label: 'E-passport',
            links: [
              {
                label: 'Standard passport',
                action: customLink(svc('e-passport')),
              },
              {
                label: 'Emergency Travel Certificate',
                action: customLink(svc('emergency-travel-certificate')),
              },
            ],
          },
          {
            label: 'Visas',
            links: [
              {
                label: 'Tourist visa',
                action: refLink('consular-services', services.touristVisa),
              },
              {
                label: 'Business visa',
                action: customLink(svc('business-visa')),
              },
              {
                label: 'Temporary work permit visa',
                action: customLink(svc('temporary-work-permit-visa')),
              },
              { label: 'STR visa', action: customLink(svc('str-visa')) },
            ],
          },
        ],
      },
      {
        label: 'Trade & investment',
        type: 'dropdown',
        groups: [
          {
            links: [
              {
                label: 'Ministry of Foreign Affairs',
                action: customLink('/trade-and-investments#foreign-affairs'),
              },
              {
                label: 'Ministry of Mines and Steel Development',
                action: customLink('/trade-and-investments#mines-steel'),
              },
            ],
          },
          {
            label: 'Ministry of Industry, Trade and Investment',
            links: [
              {
                label: 'Commercial Law Department',
                action: customLink('/trade-and-investments#trade-ip'),
              },
              {
                label: 'Trademarks, Patents & Designs Registry',
                action: customLink('/trade-and-investments#trade-ip'),
              },
            ],
          },
        ],
      },
      {
        label: 'About',
        type: 'dropdown',
        groups: [
          {
            links: [
              { label: 'About Nigeria', action: customLink('/about-nigeria') },
              {
                label: 'National Anthem',
                action: customLink('/about-nigeria#national-anthem'),
              },
              {
                label: 'About the High Commission',
                action: customLink('/about-the-high-commission'),
              },
              { label: 'Staff', action: staffLink() },
            ],
          },
        ],
      },
      { label: 'News', type: 'link', action: customLink('/news') },
      {
        label: 'Contact us',
        type: 'link',
        action: contactLink(),
        highlight: true,
      },
    ],
  });

  await setGlobal('footer', {
    columns: [
      {
        title: 'Immigration',
        links: [
          { label: 'Standard passport', action: customLink(svc('e-passport')) },
          {
            label: 'Emergency Travel Certificate',
            action: customLink(svc('emergency-travel-certificate')),
          },
          {
            label: 'Tourist visa',
            action: refLink('consular-services', services.touristVisa),
          },
          { label: 'Business visa', action: customLink(svc('business-visa')) },
          {
            label: 'Temporary Work Permit',
            action: customLink(svc('temporary-work-permit-visa')),
          },
          { label: 'STR visa', action: customLink(svc('str-visa')) },
        ],
      },
      {
        title: 'Consular',
        links: [
          { label: 'NIN enrolment', action: customLink(svc('nin-enrollment')) },
          {
            label: 'Document certification',
            action: customLink(svc('certification-of-documents')),
          },
          {
            label: 'Life Attestation Letter',
            action: refLink('consular-services', services.lifeAttestation),
          },
          {
            label: 'Police Check / Character',
            action: customLink(svc('police-check-character-certificate')),
          },
          {
            label: 'Data Form',
            action: customLink('https://nigeria-can.org.au/data-form/'),
          },
        ],
      },
      {
        title: 'Engage & help',
        links: [
          {
            label: 'Trade & investment',
            action: customLink('/trade-and-investments'),
          },
          { label: 'Mission staff', action: staffLink() },
          { label: 'News & notices', action: customLink('/news') },
          { label: 'Contact us', action: contactLink() },
        ],
      },
    ],
    contact: {
      organisationName: 'Nigeria High Commission',
      address: '26 Guilfoyle Street, Yarralumla\nACT 2600, Canberra, Australia',
      phone: '+61 2 6215 8500',
      email: 'chancery@nigeria-can.org.au',
      hours: '9:00 AM – 12:00 PM\n1:00 PM – 5:00 PM',
    },
    socialLinks: [
      {
        platform: 'facebook',
        url: 'https://www.facebook.com/profile.php?id=61592087012497',
        handle: 'Nigeria High Commission',
      },
      {
        platform: 'instagram',
        url: 'https://www.instagram.com/nigeriahighcommissioncanberra/',
        handle: '@NigeriaHighCommission',
      },
      { platform: 'x', url: 'https://x.com/NHCCanberra', handle: '@NHCCanberra' },
    ],
    ministry: {
      label: 'Operating under the',
      logo: media.mfaLogo,
      url: 'https://foreignaffairs.gov.ng/',
    },
    copyright: '© 2026 Nigeria High Commission, Canberra.',
    bottomLinks: [],
  });
}

// -----------------------------------------------------------------------------
// Admin user (optional)
// -----------------------------------------------------------------------------

async function seedAdminUser() {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!email || !password) {
    log('SEED_ADMIN_EMAIL/PASSWORD not set — skipping admin user');
    return;
  }

  const existing = await payload.find({
    collection: 'users',
    limit: 1,
    depth: 0,
  });

  if (existing.totalDocs > 0) {
    log('users already exist — skipping admin user');
    return;
  }

  await payload.create({
    collection: 'users',
    data: { email, password, name: 'Administrator' },
  });
  log(`created admin user ${email}`);
}

// -----------------------------------------------------------------------------

export async function seedContent() {
  const media = await seedMedia();
  const { highCommissioner } = await seedStaff(media);
  const services = await seedServices();
  await seedNews(media);
  const forms = await seedForms();

  const refs: Refs = { media, services, forms, highCommissioner };
  const staticPages = await seedStaticPages(refs);
  const home = await seedHomePage(refs, staticPages);

  await seedGlobals(refs, { home, ...staticPages });
  await seedAdminUser();
}
