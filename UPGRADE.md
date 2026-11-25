# Upgrading the earlier CellSense AI package

1. Keep a backup of your earlier project and Supabase database.
2. Extract this complete project into a separate folder. Copy your existing backend credentials into `backend/.env`; use the new `.env.example` files to add missing settings. Never commit credentials.
3. Follow README.md to install and start the frontend and API.
4. For Supabase mode, run `database/01_schema.sql`, then `database/02_catalog_seed.sql`. These use separate `cellsense_*` tables. The seed inserts missing IDs and deliberately preserves rows already present. It does not upgrade rows from a previous import automatically. To apply this version’s researched fields to existing rows, review and run the `database/03_research_refresh.sql`, followed by `database/04_price_research_refresh.sql` after taking a backup.
5. Set `MOBILE_API_KEY` and `PRICES_API_KEY` in `backend/.env` to enable missing-phone discovery and matched US retailer prices.
6. Enable anonymous Supabase sign-ins for cloud profile sync and review submissions. Without Supabase, snapshot browsing and device-local favorites remain available.

This version includes the redesigned responsive interface, comparison, dashboard, chat fallback, review endpoints, provenance-aware prices/trends, catalog audit and additive SQL. All 524 source IDs are retained; 456 records are active. Verification counts are recorded in research/catalog-audit.json. 45 active models now have sourced price anchors; unsupported prices remain absent. No live database changes have been made.

Remaining work includes comprehensive catalog/specification and image-identity verification, broader current price research, email-based account recovery if needed, and live Supabase/NVIDIA/deployment validation with your credentials. See docs/VALIDATION.md.
