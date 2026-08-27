import FormBuilder from '@payloadcms/plugin-form-builder';
import seo from '@payloadcms/plugin-seo';
import dotenv from 'dotenv';
import path from 'path';
import { buildConfig } from 'payload/config';
import ConsularServices from './collections/content/ConsularServices';
import NewsArticles from './collections/content/NewsArticles';
import Pages from './collections/content/Pages';
import StaffMembers from './collections/content/StaffMembers';
import Media from './collections/entities/Media';
import UserRoles from './collections/entities/UserRoles';
import Users from './collections/entities/Users';
import SlugField from './fields/SlugField';
import Footer from './globals/Footer';
import Header from './globals/Header';
import SiteSettings from './globals/SiteSettings';
import NigeriaIcon from './graphics/NigeriaIcon';
import NigeriaLogo from './graphics/NigeriaLogo';

dotenv.config();

export default buildConfig({
  serverURL: process.env.SERVER_URL,
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: ' - Nigeria High Commission',
      // served by express from src/assets (see server.ts)
      favicon: '/assets/favicon-32.png',
    },
    components: {
      graphics: {
        Logo: NigeriaLogo,
        Icon: NigeriaIcon,
      },
    },
  },
  cors: process.env.ALLOWED_URLS?.split(/\,\s*/),
  collections: [
    Pages,
    ConsularServices,
    NewsArticles,
    StaffMembers,
    Media,
    Users,
    UserRoles,
  ],
  globals: [Header, Footer, SiteSettings],
  plugins: [
    seo({
      collections: ['pages', 'consular-services', 'news-articles'],
      uploadsCollection: 'media',
    }),
    FormBuilder({
      formOverrides: {
        admin: {
          group: 'Forms',
          defaultColumns: ['title', 'slug', 'createdAt'],
        },
        fields: [SlugField({ refField: 'title' })],
      },
      formSubmissionOverrides: {
        admin: { group: 'Forms' },
      },
    }),
  ],
  typescript: {
    outputFile: path.resolve(__dirname, 'payload-types.ts'),
  },
  graphQL: {
    disable: true,
  },
});
