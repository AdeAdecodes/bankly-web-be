# Deployment — what is NOT done yet

The apps run locally and the content is migrated, but **nothing is deployed**.
This file lists the work a deployment engineer still has to do, in order.

## 1. Hosting + CI (to be written)

The inherited Bankly pipeline files (`azure-pipelines.yml`,
`docker-compose-staging.yml`, `docker-compose-production.yml`,
`.gitlab-ci.yml`, `.gitlab/`) were **deleted** — they pointed at Bankly's
infrastructure and are useless here. Write fresh config for the real host:

- **CMS**: a `Dockerfile` exists — `docker build -t nhc-cms .`, run with
  `--env-file` providing `MONGODB_URI`, `PAYLOAD_SECRET`, `SERVER_URL`,
  `ALLOWED_URLS`, `PORT`. Persistent disk is only needed until media moves to
  Backblaze (see §2): uploads currently write to `media/` on the container.
- **Frontend**: standard Next.js 13 SSR host (Node 18). Build with
  `npm install --legacy-peer-deps && npx next build`, run `next start`.
  Needs `NEXT_PUBLIC_CMS_URL` (the CMS origin) and `NEXT_PUBLIC_SITE_URL`
  (the public site origin, used by the sitemap and SEO tags).

## 2. Backblaze B2 media storage (installed, not wired)

`@payloadcms/plugin-cloud-storage` is already a dependency but is **not
enabled** in `src/payload.config.ts`. To wire it:

1. Add the S3 adapter config for the `media` collection using env vars
   (endpoint, region, bucket, key id, application key — S3-compatible B2
   credentials; never commit them).
2. Re-upload the existing files: the repo's `media/` directory holds the 52
   current files; re-running `yarn seed` with storage enabled re-uploads all
   reference assets.

Media **URLs change** when this is wired. That is safe: rich-text images and
all media fields are stored **relationally** (media document ids, never URLs),
and the frontend reads `media.url` from the API at request time. Nothing in
the database or content needs rewriting.

## 3. Domain / CORS / env

- CMS `.env`: `SERVER_URL` = public CMS origin; `ALLOWED_URLS` =
  comma-separated frontend origins (drives CORS + CSRF).
- Frontend `.env`: `NEXT_PUBLIC_CMS_URL`, `NEXT_PUBLIC_SITE_URL`.
- MongoDB Atlas: allowlist the host's egress IPs (a hanging startup with no
  output is almost always a missing allowlist entry).
- Legacy `.html` URLs 301-redirect in the frontend's `next.config.js` — point
  the old domain at the new frontend and they keep working.

## 4. First admin + content

- Create the production admin at `/admin/create-first-user` (or set
  `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` before `yarn seed`). Remove any
  development admin users from the database.
- Run `yarn seed` once against the production database to load the migrated
  content, then work through **[MISSING_CONTENT.md](./MISSING_CONTENT.md)**
  with the Mission — it lists every value the reference site did not supply
  (fees, processing times, placeholder statistics, missing images). Nothing
  in it was invented; those fields are simply empty until the Mission
  provides real values.
