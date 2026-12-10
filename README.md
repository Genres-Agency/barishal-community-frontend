# Barishal Community: website

The website for Barishal Community (বরিশাল কমিউনিটি), a local information hub for Barishal, Bangladesh.
Bangla first, with English as a second language, and built for phones on slow connections.

Built with **Next.js 15** (App Router), **React 19**, **Redux Toolkit Query** and **Tailwind CSS**.
Installed with **pnpm**.

It needs the API, which lives in a separate repo:
[local-community-backend](https://github.com/Genres-Agency/local-community-backend).

## Pages

| Page | What it has |
| --- | --- |
| `/` | Today in Barishal: a photo of a local place, top news and notices, counters, jobs, places to visit, doctors by department, easy-bike fares |
| `/transit` | Launch and bus counters to call, online ticket links, easy-bike fares, Barishal to Kuakata trip |
| `/healthcare` | Doctors by department with chamber, hours, fees and the number to call for a serial; SBMCH hospital guide; test prices; blood donors |
| `/services` | Tradespeople and shops by category, government noticeboard |
| `/jobs` | Government and private jobs, checked before publishing |
| `/jobs/post` | Free job posting form for employers |
| `/barishal` | History of Barishal, with sources |
| `/advertise` | Sponsored listings for local businesses |
| `/search` | Search across the site |
| `/auth` | Admin sign-in (there are no public accounts) |
| `/admin/notices` | Admin dashboard |

### Admin dashboard

Tabs for news, notice review, news sources, jobs, **doctors and health**, **transport**, **services and
shops**, sponsored listings, and admins. Directory records are edited here after the team phones the
chamber, counter or business to confirm the details.

## Design

The look is a painted Bangladeshi signboard: deep green boards with marigold numerals, ruled lists,
and no gradients. The rules are in `../DESIGN.md` and `../PRODUCT.md` in the project folder.
The shared pieces are in `src/components/sign` (page boards, tabs, call buttons, category tiles).

## Run it locally

You need Node 20 or newer, pnpm, and the API running (by default on port 3333).

```bash
pnpm install
cp .env.example .env.local   # then fill in the two values
pnpm dev                     # http://localhost:3000
```

| Setting | Local value |
| --- | --- |
| `NEXT_PUBLIC_BASE_URL` | `http://localhost:3333/api` |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` |

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Development server |
| `pnpm build` | Production build (also runs lint and type checks) |
| `pnpm start` | Serve the production build |
| `pnpm lint` | ESLint |

## Where things are

| Folder | What is in it |
| --- | --- |
| `src/app` | Pages and routes |
| `src/components` | UI, one folder per section (`home`, `transit`, `healthcare`, `services`, `jobs`, `admin`, `sign`) |
| `src/redux` | API calls (RTK Query), one file per backend module |
| `src/lib` | Language (`i18n`), places and history content, icons, helpers |
| `public/places` | Photos of places in Barishal (credits are shown on the site) |

## Deploying

See [DEPLOY.md](DEPLOY.md). Set both `NEXT_PUBLIC_` values before building, and serve the site and
the API over https.
