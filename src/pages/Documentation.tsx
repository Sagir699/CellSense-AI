import { Link } from "react-router-dom";
export default function Documentation() {
  return (
    <main className="shell section-space docs-page">
      <p className="eyebrow">BEHIND CELLSENSE</p>
      <h1 className="page-title">Clarity comes first.</h1>
      <p className="lead">
        A smartphone decision-support portal built for the Aptech CellSense AI
        eProject.
      </p>
      {[
        [
          "How to find your phone",
          "Describe a budget, brand or specification in Explore. Refine the results, select two to four models for comparison, and ask the assistant to explain the tradeoffs. Save favorites to build your shortlist.",
        ],
        [
          "Where the information comes from",
          "The catalogue begins with the supplied database export. Source-checked records link to manufacturer specifications. Other records remain explicitly marked as imported and may have missing or unverified details. Missing named models can be looked up through MobileAPI when configured; those specifications remain marked as imported. Regional models are kept separate. A source link does not verify fields that the manufacturer does not disclose.",
        ],
        [
          "Prices and predictions",
          "All displayed prices use USD. Each price shows its date, variant and basis: a retailer observation, a marketplace average asking price, an official list price, or a historical launch price. Marketplace averages combine listings in mixed conditions and are not individual purchase offers. These are not interchangeable. Unsupported legacy estimates and questionable listings are withheld. A forecast uses comparable observed prices when sufficient data exists; otherwise it uses an explicit 0.15% weekly depreciation assumption around a dated anchor. The shaded range is a scenario range, not a statistical confidence interval. Do not use a stale anchor as a current quote.",
        ],
        [
          "Your anonymous space",
          "No email or password is required. When configured, Supabase creates a private anonymous session and row-level security restricts your profile to your user ID. Favorites, recent views, searches and chat persist in this browser and sync to that session. Clearing browser data can permanently lose access; there is no cross-device recovery. Clear your data from My space. If cloud access fails, the app explicitly shows device-only storage.",
        ],
        [
          "AI and reviews",
          "NVIDIA receives your message, recent conversation and relevant catalogue records. Do not include private information in chat. AI answers can be wrong. If the provider is unavailable, the assistant shows a labeled database fallback. Review summaries use submitted reviews, with rating-based sentiment as a fallback; they are not independent product testing.",
        ],
        [
          "Academic scope",
          "The nine modules cover recommendations, chat, natural-language search, catalogue, comparison, dashboard, trends, brand navigation and review summaries. SQL, tests, installation instructions and a validation record are included in the source package. The validation record identifies incomplete research and checks still needed before release.",
        ],
      ].map(([h, p]) => (
        <section key={h}>
          <h2>{h}</h2>
          <p>{p}</p>
        </section>
      ))}
      <Link className="button-primary" to="/explore">
        Find your phone →
      </Link>
    </main>
  );
}
