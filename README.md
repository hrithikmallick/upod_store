# UPODHOUKON store

The UPODHOUKON online shop and its admin panel: React 19, Vite 7 and Tailwind 4, hosted on Cloudflare Workers.
Products, orders and admin sign-in come from the UPODHOUKON API, which lives in the separate `upod` repository.
Payment is Cash on Delivery only.

| Address | What it is |
|---|---|
| `/` | Home page |
| `/shop` | Choose a section |
| `/lifestyle`, `/casual` | The two shop sections (light and dark), each with its own products, cart and checkout pages. Old `/categories` links still work |
| `/track` | Order status by Order ID |
| `/admin` | Admin panel: orders, products, categories, contact messages |

## Set up on Windows

You need [Node.js](https://nodejs.org) 24 and the `upod` repository, with its API running on `http://127.0.0.1:8787` (see its README).

In PowerShell:

```powershell
npm ci
npm run dev
```

Open <http://127.0.0.1:5173>. `npm run dev` forwards every `/api` request to the API.
If PowerShell refuses to run `npm`, use `npm.cmd` instead.

## Settings

Both are optional. To change one, run `Copy-Item .env.example .env.local` and edit the copy.

| Variable | Default | Use |
|---|---|---|
| `VITE_API_BASE_URL` | `/api` | Where the browser finds the API. It is built into the site, so never put a secret here. |
| `UPOD_API_PROXY` | `http://127.0.0.1:8787` | Where `npm run dev` forwards `/api` |

Keep `VITE_API_BASE_URL` as `/api`. The API allows other origins only for the contact form, and the admin cookie and
the Content-Security-Policy in `public/_headers` also expect one origin.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server with live reload |
| `npm run lint` | ESLint |
| `npm run build` | Production build into `dist` |
| `npm run preview` | Serve the build without the API |
| `npm run test:e2e` | Browser tests |
| `npm run deploy:staging` | Build and deploy to staging |
| `npm run deploy:production` | Build and deploy to production |

## Browser tests

Start the API, then:

```powershell
npx playwright install chromium   # first time only
npm run test:e2e
```

The tests start the store Worker on port 8788 if it is not already running. If it is running, run `npm run build`
first so it serves your latest code.

- `e2e/failures.spec.js` fakes the API. `e2e/store.spec.js` and `e2e/sections.spec.js` use the real one.
- `e2e/journey.spec.js` starts on the landing page. It is skipped unless `E2E_LANDING_URL` is set, for example to
  `http://127.0.0.1:8789` (see the landing page README for how to serve it).
- The real tests place orders with made-up customers and use up stock. When products 101, 109 or 117 run out, load the
  API's `seeds/dev_stock.sql` again. They also leave inactive "E2E" products and categories behind.
- The API allows about ten orders and ten sign-ins a minute, so wait a minute between repeated runs.
- `E2E_BASE_URL` and `E2E_ADMIN_KEY` point the tests at another address or key. Never aim them at production.

## How it reaches the API

`worker/index.js` is the store's Worker. It sends `/api/*` to the API Worker through a service binding and serves the
built files for everything else, so the browser sees one origin and needs no CORS.

| Environment | Store Worker | API Worker |
|---|---|---|
| Local (`npx wrangler dev --port 8788`) | `upod-store-dev` | `upod-api-dev` |
| Staging | `upod-store-staging` | `upod-api-staging` |
| Production | `upod-store` | `upod-api` |

The sections are defined in `src/sections.js`. `public/theme.js` repeats its theme rule so a refresh never flashes the wrong
colors. The black transition is `src/components/SectionTransition.jsx`; its times match the animations in `src/store.css`.

In the code, every request goes through `src/api.js`. Prices are whole paise everywhere and become rupees only when shown.

## Deploy

Deployments are manual. GitHub Actions only checks that the code installs, lints, builds and packages.
Deploy the API first, because the store cannot be deployed before the Worker it is bound to exists.

```powershell
npx wrangler login
npm run deploy:staging
npm run deploy:production
```

To undo a production deployment: `npx wrangler rollback --env production`.
