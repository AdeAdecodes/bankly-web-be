/**
 * Full content migration from the casa-web static reference site.
 *
 * - Every asset referenced by the HTML is uploaded to Media (alt text from the
 *   markup) via the asset registry.
 * - The 13 service pages, 9 news articles, About Nigeria and Trade &
 *   Investments are parsed from HTML (see ./parse); homepage, contact-us and
 *   mission-staff layouts are composed here from reference copy.
 * - Pass 1 upserts every document; pass 2 rewrites internal `custom` URLs to
 *   document references now that ids exist (nav, footer, cards, rich text).
 * - Gaps and reference placeholders are written to MISSING_CONTENT.md.
 *
 * Idempotent: everything is matched by slug/filename/title.
 */
import payload from 'payload';
import { Page } from '../payload-types';
import {
  customLink,
  log,
  optional,
  refLink,
  SeedDoc,
  setGlobal,
  upsertByField,
  upsertBySlug,
} from './helpers';
import { resolveLinks, SlugIds } from './links';
import { AssetRegistry, buildAssetRegistry } from './parse/assets';
import { parseAboutPage } from './parse/about';
import { parseFeesPage } from './parse/fees';
import { HOME_FAQ_IDS, loadFaqs } from './parse/faqs';
import { parseTellUsPage } from './parse/tell-us';
import { parseArticles } from './parse/news';
import { parseService } from './parse/services';
import { SERVICE_PAGES } from './parse/slugs';
import { parseTradePage } from './parse/trade';
import { report } from './report';
import { bold, h2, label, link, p } from './rich-text';

const svc = (slug: string) => `/services/${slug}`;

// -----------------------------------------------------------------------------
// Staff (mission-staff.html)
// -----------------------------------------------------------------------------

const STAFF: {
  name: string;
  title: string;
  photo: string;
  order: number;
  isHighCommissioner?: boolean;
}[] = [
  {
    name: 'Ambassador (Dr.) Olufemi Pedro',
    title: 'High Commissioner',
    photo: 'high-commissioner.jpg',
    order: 1,
    isHighCommissioner: true,
  },
  {
    name: 'Mr. Abba Mustapha',
    title: 'Minister Counselor (Principal)',
    photo: 'mustapha.jpg',
    order: 2,
  },
  {
    name: 'Mr. Paul Chuwuebuka Emekwekwe',
    title: 'First Secretary (Trade & Investment)',
    photo: 'paul.jpg',
    order: 3,
  },
  {
    name: 'Mrs. Adeola Laminat Lawal',
    title: 'First Secretary / Head of Chancery',
    photo: 'adeola.jpg',
    order: 4,
  },
  {
    name: 'Mr. Abdulrahman Ahmed Sanusi',
    title: 'Second Secretary (Consular Matters)',
    photo: 'abdulrahman.jpg',
    order: 5,
  },
  {
    name: 'Mrs. Arafat Ajoke Abdul Razaq-Edun',
    title: 'Admin Attache',
    photo: 'arafat.jpg',
    order: 6,
  },
  {
    name: 'Mr. Babajide Babatunde Albert',
    title: 'Immigration Attache I',
    photo: 'banbajide.jpg',
    order: 7,
  },
  {
    name: 'Mr. Chidi Emmanuel Ndubuisi',
    title: 'Immigration Attache II',
    photo: 'chidi.jpg',
    order: 8,
  },
  {
    name: 'Mrs. Ganiyat Morayo Alli',
    title: 'Finance Attache',
    photo: 'ganniya.jpg',
    order: 9,
  },
];

async function seedStaff(assets: AssetRegistry) {
  let highCommissioner = '';

  for (const member of STAFF) {
    const id = await upsertByField('staff-members', 'name', member.name, {
      title: member.title,
      photo: assets.id(member.photo),
      order: member.order,
      isHighCommissioner: !!member.isHighCommissioner,
      ...(member.isHighCommissioner
        ? {
            bio: [
              p(
                'High Commissioner of the Federal Republic of Nigeria to Australia and the Oceanic States.'
              ),
            ],
            // "Follow the High Commissioner" links on the reference homepage
            socialLinks: [
              {
                platform: 'x' as const,
                url: 'https://x.com/femipedro?s=21&t=6K6GOBsisyrFR0ruGlkRyg',
              },
              {
                platform: 'instagram' as const,
                url: 'https://www.instagram.com/femipedro',
              },
            ],
          }
        : {}),
    });
    if (member.isHighCommissioner) highCommissioner = id;
  }

  report.add(
    'Staff',
    'No biographies exist in the reference — `bio` is empty for everyone except a one-line title for the High Commissioner.'
  );

  return { highCommissioner };
}

// -----------------------------------------------------------------------------
// Services & news (parsed from HTML)
// -----------------------------------------------------------------------------

type ServiceDoc = SeedDoc<'consular-services'> & { slug: string };

async function seedServices(assets: AssetRegistry) {
  const docs: ServiceDoc[] = SERVICE_PAGES.map(({ slug, order }) => ({
    slug,
    ...parseService(slug, order, assets),
  }));
  const ids = new Map<string, string>();

  for (const { slug, ...data } of docs) {
    ids.set(
      slug,
      await upsertBySlug('consular-services', slug, data, { drafts: true })
    );
  }

  // Related services: siblings in the same group, else same category (structure, not content).
  for (const doc of docs) {
    const siblings = docs.filter(
      (other) =>
        other.slug !== doc.slug &&
        (doc.group
          ? other.group === doc.group
          : other.category === doc.category)
    );
    const related = siblings
      .slice(0, 3)
      .map((s) => ids.get(s.slug))
      .filter((id): id is string => !!id);
    if (related.length) {
      await payload.update({
        collection: 'consular-services',
        id: ids.get(doc.slug) as string,
        data: { relatedServices: related },
        draft: false,
        depth: 0,
      });
    }
  }

  return { docs, ids };
}

async function seedNews(assets: AssetRegistry) {
  const articles = parseArticles(assets);
  const ids = new Map<string, string>();
  const bySlug = new Map<string, SeedDoc<'news-articles'>>();

  for (const article of articles) {
    const slug = slugFromTitle(article);
    bySlug.set(slug, article);
    ids.set(
      slug,
      await upsertBySlug('news-articles', slug, article, { drafts: true })
    );
  }

  return { ids, bySlug };
}

/** news-data.js slugs are attached by parseArticles via `meta`; fall back to a slugified title. */
function slugFromTitle(article: SeedDoc<'news-articles'> & { slug?: string }) {
  return (
    article.slug ||
    article.title
      .toLowerCase()
      .replace(/[’'"]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
  );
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

type Ctx = {
  assets: AssetRegistry;
  forms: { newsletter: string; contact: string };
  highCommissioner: string;
};

type PageSeed = SeedDoc<'pages'>;

function missionStaffPage(): PageSeed {
  return {
    title: 'Mission Staff',
    layout: [
      {
        blockType: 'page-hero',
        blockName: 'staff-hero',
        eyebrow: 'Nigeria High Commission, Canberra',
        heading: 'Mission Staff',
        lead: 'Meet the dedicated team serving at the Nigeria High Commission in Australia.',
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
    ],
    meta: {
      title: 'Mission Staff',
      description:
        'Meet the dedicated team serving at the Nigeria High Commission in Australia.',
    },
  };
}

function contactPage({ forms }: Ctx): PageSeed {
  return {
    title: 'Contact Us',
    layout: [
      {
        blockType: 'page-hero',
        blockName: 'contact-hero',
        eyebrow: 'Contact',
        heading: 'Get In Touch',
        lead: 'Thank you for contacting the Nigeria High Commission. We sincerely appreciate you taking the time to get in touch and will respond to your enquiry as soon as possible.',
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
              customLink(
                'https://www.facebook.com/profile.php?id=61592087012497',
                { label: 'Follow on Facebook' }
              )
            ),
          },
          {
            title: 'Instagram',
            description: '@NigeriaHighCommission',
            action: optional(
              customLink(
                'https://www.instagram.com/nigeriahighcommissioncanberra/',
                { label: 'Follow on Instagram' }
              )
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
    ],
    meta: {
      title: 'Contact Us',
      description:
        'Address, phone, email and opening hours of the Nigeria High Commission in Canberra.',
    },
  };
}

function homePage({ assets, forms, highCommissioner }: Ctx): PageSeed {
  const m = (file: string) => assets.id(file) as string;

  const layout: Page['layout'] = [
    {
      blockType: 'hero-slider',
      blockName: 'hero',
      eyebrow: 'Welcome · Ẹ Káàbọ̀ · Barka da zuwa · Nnọọ',
      heading: 'Welcome to the Nigeria High Commission',
      subheading:
        'Most consular matters can be started or completed online. Search for a service, form or guidance to begin.',
      showSearch: true,
      quickLinks: [
        { label: 'Renew a passport', action: customLink(svc('e-passport')) },
        { label: 'Apply for a visa', action: customLink(svc('tourist-visa')) },
        { label: 'NIN enrolment', action: customLink(svc('nin-enrollment')) },
        {
          label: 'Life attestation',
          action: customLink(svc('life-attestation-letter')),
        },
      ],
      slides: [
        {
          media: m('hero-0-embassy.jpg'),
          caption: 'The Nigeria High Commission building in Canberra',
        },
        {
          media: m('hero-dangote-refinery.jpg'),
          caption: 'Dangote Refinery, Lekki, Lagos',
        },
        {
          media: m('hero-ikoyi-bridge.jpg'),
          caption: 'Lekki–Ikoyi Link Bridge, Lagos',
        },
        {
          media: m('hero-national-assembly.jpg'),
          caption: 'National Assembly Complex, Abuja',
        },
        {
          media: m('hero-national-theatre.jpg'),
          caption: 'National Theatre, Lagos',
        },
        {
          media: m('hero-zuma-rock.jpg'),
          caption: 'Zuma Rock, Niger State',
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
          action: optional(customLink(svc('tourist-visa'))),
        },
        {
          title: 'Certify documents',
          description: 'NIN, attestation & Police Check',
          action: optional(customLink(svc('certification-of-documents'))),
        },
        {
          title: 'Appointments',
          description: 'Book a consular visit',
          action: optional(customLink('/appointment-booking')),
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
        customLink('/mission-staff', {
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
        { value: '~230M', label: 'People — Africa’s largest market' },
        { value: '~22,000', label: 'Nigerians in Australia' },
        { value: '$20B+', label: 'Diaspora remittances each year, worldwide' },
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
            customLink(svc('tourist-visa'), { label: 'Visas & entry' })
          ),
        },
        {
          title: 'Business & Investors',
          description:
            'A clear, credible route to trade with and invest in Nigeria — connected to the right federal ministries, with every enquiry captured and acted upon.',
          action: optional(
            customLink('/trade-and-investments', {
              label: 'Trade & investment',
            })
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
              label: 'Invest in Nigeria',
              action: customLink('/trade-and-investments'),
            },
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
            {
              label: 'Bilateral partnership & enquiries',
              action: customLink('/contact-us'),
            },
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
      backgroundMedia: m('learn-abuja.mp4'),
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
          video: m('clip-carnival.mp4'),
          poster: m('clip-carnival-poster.jpg'),
          tag: 'Carnival',
          title: 'Calabar colour',
          description:
            'Africa’s biggest street party — feathers, sequins and month-long celebration.',
        },
        {
          video: m('clip-culture.mp4'),
          poster: m('clip-culture-poster.jpg'),
          tag: 'Culture & festivals',
          title: 'The Durbar',
          description:
            'Centuries-old horsemanship and royal pageantry across northern Nigeria.',
        },
        {
          video: m('clip-city.mp4'),
          poster: m('clip-city-poster.jpg'),
          tag: 'Cities & economy',
          title: 'Abuja at golden hour',
          description:
            'A planned capital and one of Africa’s fastest-growing urban economies.',
        },
        {
          video: m('clip-people.mp4'),
          poster: m('clip-people-poster.jpg'),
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
    {
      blockType: 'rich-text',
      blockName: 'faq-heading',
      width: 'default',
      content: [
        label('Support'),
        h2('Frequently Asked Questions'),
        p('Find quick answers to common questions about our services.'),
        p(link('View all FAQs →', '/faq', false)),
      ],
      section: { theme: 'paper', spacing: 'compact' },
    },
    {
      blockType: 'expandable-cards-block',
      blockName: 'faqs',
      // the reference homepage features these six from assets/faq-data.js
      cards: loadFaqs(assets, HOME_FAQ_IDS).map((faq) => ({
        title: faq.question,
        content: faq.answer,
      })),
    },
  ];

  report.add(
    'Page: home',
    'The "Nigeria & Australia at a glance" statistics (230M, $20B+, 400M, 60+ yrs) are illustrative placeholders in the reference (see casa-web/README.md) — confirm or replace.'
  );
  report.add(
    'Page: home',
    'The "Here for you" impact counters (12,000+, 8,500+, 40+, 4.8/5) and both testimonial quotes are illustrative placeholders in the reference — confirm or replace.'
  );
  report.add(
    'Page: home',
    'Reference links "Invest in Nigeria", "Bilateral partnership & enquiries", "Appointments" and the High Commissioner biography pointed to "#" — routed to Trade & Investments / Contact Us / Mission Staff pending real destinations.'
  );
  report.add(
    'Page: home',
    'Task-row and pathway cards have no icons in the CMS yet (the reference used inline SVG line icons) — upload icons in Media and attach them to the cards.'
  );

  return {
    title: 'Home',
    layout,
    meta: {
      title: 'Nigeria High Commission, Canberra',
      description:
        'Immigration, consular and trade services for Nigerians and visitors across Australia and the Oceanic States.',
      image: m('og-image.png'),
    },
  };
}

// -----------------------------------------------------------------------------
// Globals
// -----------------------------------------------------------------------------

function siteSettings(assets: AssetRegistry) {
  return {
    siteName: 'Nigeria High Commission',
    siteTagline:
      'Canberra · Australia, New Zealand, Papua New Guinea, Fiji, Vanuatu, Samoa, Solomon Islands, Nauru & Tonga',
    emblem: assets.id('coat-of-arms-nigeria.svg'),
    ogImage: assets.id('og-image.png'),
    alertBar: {
      enabled: true,
      severity: 'notice' as const,
      badge: 'Notice',
      message:
        'Consular notice: Passport applications are attended to by appointment only. For urgent help affecting Nigerians in Australia or the Oceanic States, call the Mission on +61 2 6215 8500.',
      link: optional(customLink('/consular-alerts', { label: 'Read more' })),
      dismissible: true,
    },
    seo: {
      titleTemplate: '%s | Nigeria High Commission, Canberra',
      defaultDescription:
        'Official website of the Nigeria High Commission in Canberra — immigration, consular and trade services for Nigerians and visitors across Australia and the Oceanic States.',
    },
  };
}

function headerGlobal() {
  return {
    items: [
      {
        label: 'Consular services',
        type: 'dropdown' as const,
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
                label: 'Certification of documents',
                action: customLink(svc('certification-of-documents')),
              },
              {
                label: 'Life attestation letter',
                action: customLink(svc('life-attestation-letter')),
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
                label: 'Driver’s Licence Certification',
                action: customLink(svc('drivers-licence-certification')),
              },
              {
                label: 'Tell Us About You',
                action: customLink('/tell-us-about-you'),
              },
              {
                label: 'Fees & Charges',
                action: customLink('/fees-and-charges'),
              },
            ],
          },
          {
            links: [
              {
                label: 'Police check / character certificate',
                action: customLink(svc('police-check-character-certificate')),
              },
            ],
          },
        ],
      },
      {
        label: 'Immigration',
        type: 'dropdown' as const,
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
                action: customLink(svc('tourist-visa')),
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
        type: 'dropdown' as const,
        groups: [
          {
            links: [
              {
                label: 'Trade & Investments overview',
                action: customLink('/trade-and-investments'),
              },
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
          {
            label: 'Agencies & commissions',
            links: [
              {
                label: 'Nigerian Investment Promotion Commission (NIPC)',
                action: customLink('/trade-and-investments#nipc'),
              },
              {
                label: 'Nigerians in Diaspora Commission (NiDCOM)',
                action: customLink('/trade-and-investments#nidcom'),
              },
              {
                label:
                  'National Agency for Food and Drug Administration and Control (NAFDAC)',
                action: customLink('/trade-and-investments#nafdac'),
              },
              {
                label: 'Nigerian Export Promotion Council (NEPC)',
                action: customLink('/trade-and-investments#nepc'),
              },
            ],
          },
        ],
      },
      {
        label: 'About',
        type: 'dropdown' as const,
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
                action: customLink('/#welcome'),
              },
              { label: 'Staff', action: customLink('/mission-staff') },
            ],
          },
        ],
      },
      { label: 'News', type: 'link' as const, action: customLink('/news') },
      {
        label: 'Contact us',
        type: 'dropdown' as const,
        highlight: true,
        groups: [
          {
            links: [
              { label: 'Contact Us', action: customLink('/contact-us') },
              {
                label: 'Frequently Asked Questions',
                action: customLink('/faq'),
              },
              {
                label: 'Contact Details',
                action: customLink('/contact-us#contact-details'),
              },
              {
                label: 'Social Media',
                action: customLink('/contact-us#social-media'),
              },
            ],
          },
          {
            label: 'Book an Appointment',
            links: [
              {
                label: 'Consular Appointment',
                action: customLink(
                  '/appointment-booking?service=consular-appointment'
                ),
              },
              {
                label: 'Passport Appointment',
                action: customLink('/appointment-booking?category=passports'),
              },
              {
                label: 'Visa Appointment',
                action: customLink('/appointment-booking?category=visa'),
              },
              {
                label:
                  'Appointment with High Commissioner / Diplomatic Officers',
                action: customLink(
                  '/appointment-booking?service=high-commissioner-appointment'
                ),
              },
              {
                label: 'View all appointment types',
                action: customLink('/appointment-booking'),
              },
            ],
          },
        ],
      },
    ],
  };
}

function footerGlobal(assets: AssetRegistry) {
  return {
    columns: [
      {
        title: 'Immigration',
        links: [
          { label: 'Standard passport', action: customLink(svc('e-passport')) },
          {
            label: 'Emergency Travel Certificate',
            action: customLink(svc('emergency-travel-certificate')),
          },
          { label: 'Tourist visa', action: customLink(svc('tourist-visa')) },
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
            action: customLink(svc('life-attestation-letter')),
          },
          {
            label: 'Police Check / Character',
            action: customLink(svc('police-check-character-certificate')),
          },
          {
            label: 'Tell Us About You',
            action: customLink('/tell-us-about-you'),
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
          { label: 'About Nigeria', action: customLink('/about-nigeria') },
          { label: 'Mission staff', action: customLink('/mission-staff') },
          { label: 'News & notices', action: customLink('/news') },
          { label: 'Contact us', action: customLink('/contact-us') },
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
        platform: 'facebook' as const,
        url: 'https://www.facebook.com/profile.php?id=61592087012497',
        handle: 'Nigeria High Commission',
      },
      {
        platform: 'instagram' as const,
        url: 'https://www.instagram.com/nigeriahighcommissioncanberra/',
        handle: '@NigeriaHighCommission',
      },
      {
        platform: 'x' as const,
        url: 'https://x.com/NHCCanberra',
        handle: '@NHCCanberra',
      },
    ],
    ministry: {
      label: 'Operating under the',
      logo: assets.id('mfa-logo.png'),
      url: 'https://foreignaffairs.gov.ng/',
    },
    copyright: '© 2026 Nigeria High Commission, Canberra.',
    bottomLinks: [],
  };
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

const hasInternalLinks = (data: unknown) =>
  /"url":"\//.test(JSON.stringify(data));

export async function seedContent() {
  const assets = await buildAssetRegistry();
  await assets.ensure('og-image.png', 'Nigeria High Commission, Canberra');

  const { highCommissioner } = await seedStaff(assets);
  const services = await seedServices(assets);
  const news = await seedNews(assets);
  const forms = await seedForms();
  const ctx: Ctx = { assets, forms, highCommissioner };

  // ---- pass 1: pages -------------------------------------------------------
  const pageSeeds: Record<string, PageSeed> = {
    'mission-staff': missionStaffPage(),
    'contact-us': contactPage(ctx),
    'about-nigeria': parseAboutPage(assets),
    'trade-and-investments': parseTradePage(assets),
    'fees-and-charges': parseFeesPage(assets),
    'tell-us-about-you': parseTellUsPage(assets),
    home: homePage(ctx),
  };
  const pageIds = new Map<string, string>();
  for (const [slug, data] of Object.entries(pageSeeds)) {
    pageIds.set(
      slug,
      await upsertBySlug('pages', slug, data, { drafts: true })
    );
  }

  const ids: SlugIds = {
    pages: pageIds,
    services: services.ids,
    news: news.ids,
  };

  // ---- pass 2: rewrite internal custom URLs to references ------------------
  for (const [slug, data] of Object.entries(pageSeeds)) {
    if (hasInternalLinks(data)) {
      await upsertBySlug(
        'pages',
        slug,
        resolveLinks(data, ids, `pages/${slug}`),
        { drafts: true }
      );
    }
  }
  for (const { slug, ...data } of services.docs) {
    if (hasInternalLinks(data)) {
      await upsertBySlug(
        'consular-services',
        slug,
        resolveLinks(data, ids, `consular-services/${slug}`),
        { drafts: true }
      );
    }
  }
  for (const [slug, data] of news.bySlug) {
    if (hasInternalLinks(data)) {
      await upsertBySlug(
        'news-articles',
        slug,
        resolveLinks(data, ids, `news-articles/${slug}`),
        { drafts: true }
      );
    }
  }

  await setGlobal('site-settings', siteSettings(assets));
  await setGlobal('header', resolveLinks(headerGlobal(), ids, 'global/header'));
  await setGlobal(
    'footer',
    resolveLinks(footerGlobal(assets), ids, 'global/footer')
  );

  report.add(
    'Navigation',
    'Reference nav item "About the High Commission" pointed to "#" (no page exists) — linked to the homepage welcome section; create an About the High Commission page when copy is available.'
  );
  report.add(
    'Navigation',
    'Reference footer link "Book an appointment" pointed to "#" — omitted until a booking destination exists.'
  );

  await seedAdminUser();

  const file = report.write();
  log(`missing-content report: ${file} (${report.size} items)`);
}
