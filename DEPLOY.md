# Deploying the site

Next.js 15, installed with **pnpm**. Node 20 or newer. Works on Vercel or any Node host.

## Settings

Set both before building: `NEXT_PUBLIC_` values are baked into the build, so changing them needs a rebuild.

| Name                   | Example                          |
| ---------------------- | -------------------------------- |
| `NEXT_PUBLIC_BASE_URL` | `https://api.barishal.example/api` (the API address, ending in `/api`) |
| `NEXT_PUBLIC_SITE_URL` | `https://barishal.example` (this site's own address, for the sitemap and share previews) |

The API's `FRONTEND_URL` must match `NEXT_PUBLIC_SITE_URL` exactly.

## Commands

| Step    | Command                          |
| ------- | -------------------------------- |
| Install | `pnpm install --frozen-lockfile` |
| Build   | `pnpm build`                     |
| Start   | `pnpm start` (not needed on Vercel) |

Both the site and the API must be served over https, or admin sign-in will not stay logged in.
