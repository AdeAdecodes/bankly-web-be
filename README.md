# Nigeria High Commission, Canberra — CMS (Payload)

Payload CMS backend for the High Commission website. The Next.js frontend
(`bankly-web-fe`) renders every page from this CMS — no hardcoded page content.

> **Pre-launch checklist:** [MISSING_CONTENT.md](./MISSING_CONTENT.md) lists
> every value the migrated reference site did not supply (fees, processing
> times, placeholder statistics and quotes, missing images). The Mission must
> work through it before launch — nothing in the CMS was invented.
>
> **Deployment status:** not deployed. [DEPLOYMENT.md](./DEPLOYMENT.md) lists
> what still has to be done (hosting/CI, Backblaze media storage, domain/CORS,
> first admin).

## Content model

| Kind        | Slug                | Purpose                                                        |
| ----------- | ------------------- | -------------------------------------------------------------- |
| Collection  | `pages`             | Block-composed pages (`layout` blocks) — home, about, contact… |
| Collection  | `consular-services` | Visas, passports, certifications → `/services/<slug>`          |
| Collection  | `news-articles`     | News & notices → `/news/<slug>`                                |
| Collection  | `staff-members`     | Mission staff directory, flags the High Commissioner           |
| Collection  | `media`             | Uploads                                                        |
| Collection  | `users`, `user-roles` | Admin users                                                  |
| Collection  | `forms`, `form-submissions` | Form-builder plugin                                   |
| Global      | `header`            | Navigation (links / dropdown groups)                           |
| Global      | `footer`            | Link columns, contact, socials, ministry strip                 |
| Global      | `site-settings`     | Site name, emblem, site-wide alert bar, SEO defaults           |

Layout blocks (in `src/blocks/`): `hero-slider`, `page-hero`, `alert-bar`,
`service-grid`, `high-commissioner-section`, `stats-section`, `video-gallery`,
`news-grid`, `rich-text`, `contact-form`, `media-content-block`,
`item-grid-block`, `media-block`, `media-grid-block`, `expandable-cards-block`,
`downloadable-assets-block`, `action-group-block`.

Colours are never stored in content — blocks carry a named `section.theme`
token (`paper | cream | deep | gold`) resolved by the frontend theme.

`pages`, `consular-services` and `news-articles` use drafts: anonymous API
requests only receive published documents. The homepage uses slug `home`.

## Running locally

```sh
nvm use 18
yarn install
cp .env.example .env      # fill in MONGODB_URI (external MongoDB) etc.
yarn dev                  # http://localhost:3000/admin
```

Other scripts:

```sh
yarn generate:types       # generate src/payload-types.ts — run once after
                          # cloning (the file is not committed) and again
                          # after any schema change
yarn typecheck            # tsc --noEmit
yarn seed                 # idempotent seed: globals, homepage, sample services/news
yarn build && yarn serve  # production
```

The seed parses a checkout of the static reference site, which is **not part
of this repo**: set `SEED_CASA_DIR` to the `casa-web` folder (defaults to
`../casa-web`). Set `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` to have it create
the first admin user; otherwise use `/admin/create-first-user`. Seeding is
idempotent — re-running updates in place.

### Running the frontend against it

```sh
cd ../bankly-web-fe
npm install --legacy-peer-deps    # yarn 1 cannot install the GitHub deps
cp .env.example .env.local        # NEXT_PUBLIC_CMS_URL=http://localhost:3000
npx next dev -p 3001              # http://localhost:3001
```

## Adding a block end-to-end

1. Block config in `src/blocks/<Name>Block.ts` + entry in `src/blocks/index.ts`
   (use the shared field factories in `src/fields/` — `SectionField` gives it
   the standard `theme`/`spacing` controls).
2. `yarn generate:types`, then copy `src/payload-types.ts` to the frontend's
   `src/types/payload-types.ts`.
3. Frontend component in
   `src/components/impls/cms-page/elements/block/<slug>/`.
4. Register it in `src/components/impls/cms-page/elements/block/index.tsx`.
5. If it renders documents from another collection, mark the block populatable
   (`PopulatableBlock`), add a populate fn in `src/api/helpers/…` and map it in
   `src/api/helpers/pages/populate-blocks.ts` — trim to card fields there
   (see `slim-props.ts`; SSR props are size-audited, keep pages < 150 kB).
6. Seed an instance of the block (`src/seed/content.ts`) and check it at both
   1280 px and 380 px widths.

### Docker

`docker build -t nhc-cms .` then run with `--env-file .env` (needs
`MONGODB_URI`, `PAYLOAD_SECRET`, `PAYLOAD_CONFIG_PATH`).
