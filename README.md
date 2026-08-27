# Nigeria High Commission, Canberra — CMS (Payload)

Payload CMS backend for the High Commission website. The Next.js frontend
(`bankly-web-fe`) renders every page from this CMS — no hardcoded page content.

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
yarn generate:types       # regenerate src/payload-types.ts after schema changes
yarn typecheck            # tsc --noEmit
yarn seed                 # idempotent seed: globals, homepage, sample services/news
yarn build && yarn serve  # production
```

The seed reads reference assets from `../casa-web/assets` (override with
`SEED_ASSETS_DIR`). Set `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` to have it
create the first admin user; otherwise use `/admin/create-first-user`.

### Docker

`docker build -t nhc-cms .` then run with `--env-file .env` (needs
`MONGODB_URI`, `PAYLOAD_SECRET`, `PAYLOAD_CONFIG_PATH`).
