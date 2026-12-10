# Deploying the site

Next.js 16, installed with **pnpm**. Node 20 or newer. Works on Vercel or any Node host.

## Settings

Set both before building: `NEXT_PUBLIC_` values are baked into the build, so changing them needs a rebuild.

| Name                   | Example                          |
| ---------------------- | -------------------------------- |
| `NEXT_PUBLIC_BASE_URL` | `https://api.barishal.example/api` (the API address, ending in `/api`) |
| `NEXT_PUBLIC_SITE_URL` | `https://barishal.example` (this site's own address, for the sitemap, canonical links and share previews; on Vercel it falls back to the production domain if unset) |

The API's `FRONTEND_URL` must match `NEXT_PUBLIC_SITE_URL` exactly.

## Commands

| Step    | Command                          |
| ------- | -------------------------------- |
| Install | `pnpm install --frozen-lockfile` |
| Build   | `pnpm build`                     |
| Start   | `pnpm start` (not needed on Vercel) |

Both the site and the API must be served over https, or admin sign-in will not stay logged in.

## Share previews (OG images)

Link previews on Facebook, WhatsApp, Messenger and X use the cards in `public/og/` (1200×630), set per page in `src/lib/seo.ts`. They are static files, made by:

```
pnpm og:generate
```

Run it after changing a card's text in `scripts/generate-og-images.mjs`, then commit the PNGs. It needs Chromium for Playwright (`pnpm exec playwright install chromium` once) and internet access for the font. It also makes the PNG app icons.

Facebook and WhatsApp cache previews. After changing an image, re-scrape the page in the [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/).
