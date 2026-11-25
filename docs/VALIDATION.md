# Validation — 24 November 2026

## This continuation

The working tree was ahead of the earlier ZIP. It already contained a redesigned frontend, backend API, review routes, anonymous profile syncing, additive SQL and initial catalog research. Manufacturer extraction and image replacement research had not yet been integrated.

This update connects 20 captured manufacturer fact records with the catalog builder, retaining manually reviewed overrides. There are now 25 distinct models with linked core specification checks, up from eight. All 524 original IDs remain in the SQL import; 456 are active. The builder applies 23 sourced image replacements and clears known unavailable legacy image URLs when no replacement exists. Manufacturer source links and the legacy image reachability audit are retained for review. Existing reachable images have not all been visually verified.

## Checks

- TypeScript + production frontend build: passed.
- ESLint: passed.
- Backend API and behavior tests: 26 passed, including catalog integration, model/variant separation, price provenance, input validation and fallback chat.
- Isolated SQL execution: schema and seed both run twice; 524 IDs retained; profile owner policy, cross-user insert denial, public catalog/review access denial and rating constraint passed.
- Browser smoke script: included in `scripts/browser-smoke.mjs`, but execution could not complete in this environment. The installed Chromium cannot create its process-singleton socket (`Operation not permitted`). No browser layout, interaction or screenshot validation is claimed.

For browser testing on your machine, install Chromium through Playwright (`npx playwright install chromium`) and set `CHROMIUM_PATH` to its executable, or use a locally installed Chromium path. Start both servers and run `node scripts/browser-smoke.mjs`. The script checks desktop/mobile routes, horizontal overflow, assistant closing, favorite persistence and dashboard rendering.

## Known limits

- Only 25 of 456 active models have linked manufacturer core specification checks. Other fields remain imported and may be incomplete or wrong; Apple RAM/mAh remain unconfirmed by the Apple source.
- 45 active models now have sourced price anchors. The added references use US unlocked marketplace average asking prices, with storage, listing count, mixed-condition caveat and observation date. They are not individual offers or observed sale prices. Most of the 456 active models still have no verified price.
- Marketplace research was refreshed on 24 November. The separate Apple refurbished offer was retained from the earlier working session; availability must be rechecked.
- Current prices, regional variants, image identity and image usage rights need further verification before a public release.
- Live anonymous authentication, profile synchronization, review writes and NVIDIA responses need testing with project credentials. No live database or deployment was changed.
- Anonymous access has no email login or cross-device account recovery.

## Manual acceptance

Run both servers, search by brand/spec/budget, compare two devices, save and reload a favorite, open and close the assistant, test a fallback response, inspect a phone's sources and test a narrow mobile viewport. With Supabase configured, confirm a profile syncs, reload the session, submit a review and confirm another user cannot read your profile. With NVIDIA configured, confirm a real provider response and the fallback on provider failure.

## Second continuation

Opened marketplace price pages for 53 catalog models. Usable unlocked-variant averages were found for 45; eight had no usable unlocked listing row in the retrieved content. Source facts and unavailable results are in `research/market-references.json`. The primary individual Apple refurbished offer takes precedence over that model’s marketplace aggregate. Market averages are not added to retailer offers or observed history.

Added optional `03_research_refresh.sql` so earlier database imports can receive researched fields without replacing unrelated catalog data. The SQL test exercises refresh over an existing price and confirms an unrelated processor edit survives.

Fixed Explore URL state: brand links and back/forward navigation now synchronize the brand filter, searches retain the selected brand, and a cleared search clears its error/busy state and resets pagination. Build/lint and API/SQL checks passed; the earlier browser execution limitation remains.

## MobileAPI fallback and trend update

Connected the existing optional phone provider to database-first Explore and chat model lookups. Added normalization for both documented brand objects and legacy manufacturer-name fields; stable external IDs, cached requests, request coalescing, timeouts, a process-level five-per-minute limit, controlled provider errors and insert-only Supabase persistence. Details can resolve an external ID after cache loss. Full API tests use a fake provider and cover local precedence, missing-model results, details, catalog visibility, missing offers and unavailable trends. No production key or live API quota was used in validation.

Trend charts now render recorded observations separately when the surrounding history is estimated, and join forecast and history at the anchor date. Malformed, non-finite and future price anchors return an unavailable trend. Build/lint, backend tests and SQL checks passed. Visual browser validation remains blocked as described above.

Final validation for this update: 38 backend tests passed; production build, lint and isolated SQL checks passed. A release-date timezone regression found during testing was fixed by parsing provider calendar dates in UTC. Live MobileAPI authentication and quota behavior still need verification with the project key.

## Submitted search, image import and exact price matching — 25 November 2026

- Submitted partial model names use all local prefix matches first. Typing updates only input state; the request is triggered by form submission/URL navigation. The browser smoke script now includes a no-keystroke-request assertion, but remains unexecuted due to the browser restriction described above. Backend prefix/local-precedence tests passed.
- Missing models use MobileAPI search; missing image fields trigger full-device hydration. HTTPS images or size-bounded PNG/JPEG/WebP base64 are imported with specs. No image means an explicit illustrative placeholder.
- Newly discovered matching models then use PricesAPI for a specific storage/RAM variant. Strict seller-title matching rejects sibling variants, accessories, ambiguous capacity and missing price evidence. Current price, seller, variant, date and isolated observation series are saved in the same catalog row. Existing phones can receive a missing current price without another MobileAPI search.
- The API replaces outdated price fields/history for researched models when serving older rows, while preserving newer or matched PricesAPI prices. `04_price_research_refresh.sql` applies those researched corrections persistently. It is tested with deliberately incorrect legacy history and runs twice safely. `03_research_refresh.sql` now changes specifications/images only.
- Removed the repeated verification footer from chat and internal database-record wording from generated-answer instructions and deterministic summaries. Internal provenance remains attached to product and price data.
- Validation: production build and lint passed; 47 backend tests passed; isolated SQL checks passed. A complete fake-provider integration test covers discovery → full image → matching price → detail/offer/history → repeated local search with no further provider calls. No live keys, database or deployment were used.

Live Supabase insert/update and real MobileAPI/PricesAPI responses still need verification with project credentials. Price matching is deliberately conservative; missing or ambiguous offers leave price unavailable. Exact model/storage matching does not independently authenticate seller accuracy, regional hardware or undisclosed condition.
