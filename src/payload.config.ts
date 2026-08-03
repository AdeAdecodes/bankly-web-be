import { cloudStorage } from '@payloadcms/plugin-cloud-storage';
import { s3Adapter } from '@payloadcms/plugin-cloud-storage/s3';
import FormBuilder from '@payloadcms/plugin-form-builder';
import nestedDocs from '@payloadcms/plugin-nested-docs';
import seo from '@payloadcms/plugin-seo';
import path from 'path';
import { buildConfig } from 'payload/config';
import BlogPostCategories from './collections/blog/BlogPostCategories';
import BlogPosts from './collections/blog/BlogPosts';
import Agents from './collections/entities/Agents';
import Media from './collections/entities/Media';
import Openings from './collections/entities/Openings';
import PressPosts from './collections/entities/PressPosts';
import TeamMembers from './collections/entities/TeamMembers';
import Testimonials from './collections/entities/Testimonials';
import Users from './collections/entities/Users';
import Footers from './collections/structure/Footers';
import Headers from './collections/structure/Headers';
import Pages from './collections/structure/Pages';
import ReusableContent from './collections/structure/ReusableContent';
import dotenv from 'dotenv';
import HelpTopics from './collections/help-centre/HelpTopics';
import HelpArticles from './collections/help-centre/HelpArticles';
import BanklyLogo from './graphics/BanklyLogo';
import BanklyIcon from './graphics/BanklyIcon';
import SlugField from './fields/SlugField';
import UserRoles from './collections/entities/UserRoles';

dotenv.config();

// Media lives on S3 (Backblaze B2), not local disk, because Render's
// filesystem is ephemeral. Registered unconditionally: the plugin is what
// aliases @aws-sdk out of the admin bundle at build time.
const s3Plugin = cloudStorage({
  collections: {
    media: {
      disableLocalStorage: true,
      adapter: s3Adapter({
        bucket: process.env.S3_BUCKET,
        acl: 'private',
        config: {
          endpoint: process.env.S3_ENDPOINT,
          region: process.env.S3_REGION,
          // Required: with virtual-host style, Backblaze's edge 302-redirects
          // requests for root-level names like favicon.ico, breaking uploads.
          forcePathStyle: true,
          credentials: {
            accessKeyId: process.env.S3_ACCESS_KEY_ID,
            secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
          },
        },
      }),
    },
  },
});

export default buildConfig({
  serverURL: process.env.SERVER_URL,
  admin: {
    user: Users.slug,
    meta: {
      titleSuffix: ' - Bankly',
      favicon: '/media/favicon.ico',
    },
    components: {
      graphics: {
        Logo: BanklyLogo,
        Icon: BanklyIcon,
      },
    },
  },
  cors: process.env.ALLOWED_URLS?.split(/\,\s*/),
  collections: [
    Pages,
    Headers,
    Footers,
    ReusableContent,
    Users,
    UserRoles,
    Media,
    Testimonials,
    Agents,
    Openings,
    BlogPosts,
    BlogPostCategories,
    HelpTopics,
    HelpArticles,
    TeamMembers,
    PressPosts,
  ],
  plugins: [
    seo({
      collections: ['pages', 'blogPosts'],
      uploadsCollection: 'media',
    }),
    nestedDocs({
      collections: ['pages'],
      generateLabel: (_, doc) => doc.title as string,
      generateURL: (docs) =>
        docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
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
    s3Plugin,
  ],
  typescript: {
    outputFile: path.resolve(__dirname, 'payload-types.ts'),
  },
  graphQL: {
    disable: true,
  },
});
