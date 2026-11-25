# CellSense AI

React + TypeScript smartphone discovery app with a Node/Express API, optional NVIDIA chat, and Supabase storage.

## Run locally

Use Node.js 22.12 or newer. In the project folder:

```sh
npm ci
cp .env.example .env
npm run dev
```

In a second terminal:

```sh
cd backend
npm ci
cp .env.example .env
npm start
```

Open http://localhost:5173. The supplied backend example explicitly enables `DATA_MODE=snapshot`, so browsing, searching, comparison and database-based chat work without credentials. AI responses require your NVIDIA key and exact model ID in `backend/.env`. Chat returns a concise product summary if the AI provider is unavailable.

On Windows, copy the example files in Explorer or use `copy .env.example .env` instead of `cp`.

## Connect Supabase

Back up your database first. Run `database/01_schema.sql`, then `database/02_catalog_seed.sql` in the Supabase SQL editor. These create separate `cellsense_*` tables and leave your original tables untouched. The seed preserves all 524 original IDs; archived and duplicate records remain stored but are hidden from browsing. Rerunning the seed preserves existing rows instead of overwriting database edits. If you imported an earlier version, review and run `database/03_research_refresh.sql` for specifications/images and `database/04_price_research_refresh.sql` for researched price corrections. The latter replaces older incompatible offers/history for the 45 researched models, preserves newer prices and matched PricesAPI listings, and leaves specifications, profiles and reviews unchanged. The API also applies researched corrections while serving older rows.

Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in **backend/.env**, and change `DATA_MODE` to `supabase`. Set the public project URL and anon key in the root **.env**, and enable anonymous sign-ins in Supabase Authentication. Restart both processes. Never put a service-role key or NVIDIA key in a `VITE_` variable.

Anonymous sessions support profiles, favorites, browsing history and chat syncing. They do not provide email login or account recovery. Clearing browser data can lose access. Reviews require a verified Supabase session and a configured backend.

## Validate

```sh
npm run build
npm run lint
npm --prefix backend test
node scripts/test-sql.mjs
```

The SQL check uses an isolated PostgreSQL-compatible database and tests repeated imports, owner-only profiles, cross-user access denial and rating constraints. It does not modify your Supabase project.

## Data and research

The active catalog is `backend/catalog.json`; the untouched export is `backend/catalog.original.json`. `research/catalog-audit.json` lists per-record verification and missing fields. Manufacturer captures, extracted facts, image sources and quarantined legacy offers are retained in `research/`. Rebuild the catalog and SQL snapshot with `node scripts/build-catalog.mjs` after reviewing research edits. The build prefers manually reviewed specification patches over extracted manufacturer facts.

Prices are USD and include their source, date, variant and basis where available. 45 active models have sourced price anchors. Most are US marketplace average asking prices for a specified unlocked storage variant in mixed conditions; these are not individual purchase offers or Nigerian prices. Other models still lack verified price data. Original launch references remain in the research script. Estimates and forecasts are assumptions, not observed history. Image reachability does not establish usage rights or confirm every legacy image's identity.

## Deployment

`vercel.json` configures frontend routing; `render.yaml` describes the API service. Set `VITE_API_URL` to your deployed API URL before building the frontend. Set `ALLOWED_ORIGINS` to your frontend's exact origin on the backend, and configure Supabase/NVIDIA secrets there. No live service or database is changed by this package.

See `docs/VALIDATION.md` for the current validation record and remaining work. Older project notes are preserved in `docs/legacy/`.

## Missing phones: MobileAPI fallback

Set `MOBILE_API_KEY` in `backend/.env` and restart the API. Explore and chat first use stored catalog data. Input changes do not send requests. Click Search or submit the form; a partial name such as `iph` returns all local prefix matches. Only a submitted lookup with no matching phone calls MobileAPI’s `/devices/search/` endpoint using a server-side Authorization header. Ordinary broad recommendations and budget searches stay local. Simple chat requests such as “Tell me about [model]” also work.

Provider models use stable IDs beginning at 1,000,000,000,000 to avoid existing IDs. They appear in results, details, comparison and the dashboard’s catalog. The API caches results for 15 minutes, coalesces duplicate requests, and limits provider requests to five per minute per backend process. Your provider’s account quota still applies. Existing database rows always take precedence.

In Supabase data mode, newly discovered rows, including images and matched prices, are inserted into `cellsense_catalog`; existing specification rows are not replaced. A targeted lookup can fill a missing price on an existing phone. Snapshot mode retains discoveries only while the backend process runs. Direct detail links can refetch a provider ID after a restart, subject to the API key and provider availability. Reviews require the row to exist in Supabase. A database outage is reported instead of silently replacing the stored catalog.

Provider specification data remains marked as imported. No MobileAPI price text is treated as a dated retail observation. A new phone without a verified price anchor shows no price trend. Missing-key, quota and provider failures are reported in Explore. See https://mobileapi.dev/docs/ for the provider contract.

## Price trends

Phone details contain the chart, observed price points, estimated history and an optional 90-day forecast. Repeated comparable observations can support the existing bounded regression; a lone anchor uses the documented 0.15% weekly assumption. The shaded band is an illustrative scenario. These are not guaranteed buying predictions or a historical price feed. Gathering real history requires collecting comparable dated observations over time.

## Current prices for imported phones

Set `PRICES_API_KEY` in `backend/.env` alongside `MOBILE_API_KEY`, then restart the backend. `PRICESAPI_KEY` is also accepted as an alias. Both keys stay on the server.

For a newly found phone, the backend checks MobileAPI’s image URL/base64 fields and requests full device details if the search response has no usable image. Specs and the image are saved together. If neither response contains a usable raster image, an illustrated placeholder remains; it is not labeled as the real product.

The backend then searches PricesAPI in the US market for the exact model and the phone’s smallest known storage variant. Where multiple RAM variants are known, the listing must explicitly match the selected RAM value. Matching uses each seller offer’s title, not the broad product-family headline. Sibling models, accessories, incompatible capacities, missing storage, non-USD offers and insecure listing links are rejected. Only matched offers can set the displayed current price. The selected condition and lock status remain attached to the price; unspecified condition is not assumed new. The lowest accepted, non-out-of-stock offer becomes the reference. No delivery or tax total is invented.

PricesAPI search can take up to 95 seconds. Requests are coalesced and successful lookups are cached for up to 24 hours per model/storage/RAM; empty lookups are cached for 15 minutes and failures for one minute. A process-level five-per-minute guard limits price requests. If the price provider is unavailable, unconfigured or has no precise match, specs/images still work with price unavailable. A direct model/detail lookup can retry a missing price without re-searching MobileAPI for an existing phone.

Accepted observations keep seller, URL, storage/RAM, condition and lock status as their series identity. They do not get mixed with old imported history or another retailer’s series. The 24 November research remains a dated reference; it is not silently relabeled as today’s price. PricesAPI Search cached-data age is retained where supplied, and stale upstream fallback is rejected.

Provider references: https://mobileapi.dev/docs/ and https://pricesapi.io/docs. Live provider behavior needs verification with your account keys; automated tests use controlled fake responses.
