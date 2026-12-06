import { Link } from "react-router-dom";

const contents = [
  ["overview", "Project overview"],
  ["requirements", "Objectives and requirements"],
  ["architecture", "System architecture"],
  ["technology", "Technology stack"],
  ["modules", "Application modules"],
  ["search", "Search and discovery"],
  ["pricing", "Pricing and trend analysis"],
  ["ai", "Artificial intelligence"],
  ["data", "Database and data management"],
  ["privacy", "Anonymous sessions and privacy"],
  ["api", "Backend API reference"],
  ["setup", "Installation and configuration"],
  ["deployment", "Deployment"],
  ["testing", "Testing and validation"],
  ["limitations", "Limitations and future work"],
];

function DocSection({
  id,
  number,
  title,
  children,
}: {
  id: string;
  number: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="doc-section" id={id}>
      <div className="doc-section-kicker">SECTION {number}</div>
      <h2>{title}</h2>
      <div className="doc-section-content">{children}</div>
    </section>
  );
}

function Code({ children }: { children: React.ReactNode }) {
  return <pre className="doc-code"><code>{children}</code></pre>;
}

export default function Documentation() {
  return (
    <main className="shell section-space docs-page">
      <style>{`
.docs-page {
  max-width: 980px;
}
.docs-hero {
  padding: 28px 0 34px;
}
.docs-hero .page-title {
  max-width: 850px;
}
.docs-hero .lead {
  max-width: 780px;
}
.docs-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  margin-top: 24px;
}
.docs-meta span {
  display: inline-flex;
  align-items: center;
  padding: 8px 12px;
  border: 1px solid var(--border);
  border-radius: 999px;
  color: #796987;
  background: #fff;
  font-size: 11px;
}
.docs-note,
.docs-warning {
  padding: 20px 22px;
  border: 1px solid #e8def4;
  border-radius: 16px;
  background: #f8f4fc;
  color: #695779;
  line-height: 1.8;
  font-size: 13px;
}
.docs-note p,
.docs-warning p {
  margin: 7px 0 0;
}
.docs-toc {
  margin: 32px 0 38px;
  padding: 26px;
  border: 1px solid var(--border);
  border-radius: 20px;
  background: #fff;
}
.docs-toc h2 {
  margin: 6px 0 20px;
  font-size: 23px;
}
.docs-toc ol {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 24px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.docs-toc li {
  border-top: 1px solid #f0ebf4;
}
.docs-toc a {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 0;
  color: #645372;
  font-size: 13px;
  text-decoration: none;
}
.docs-toc a:hover {
  color: var(--violet);
}
.docs-toc a span {
  color: #a18eaf;
  font-size: 10px;
  font-weight: 700;
}
.docs-page .doc-section {
  scroll-margin-top: 95px;
  margin: 28px 0;
  padding: 30px;
  border: 1px solid var(--border);
  border-radius: 19px;
  background: #fff;
}
.doc-section-kicker {
  margin-bottom: 8px;
  color: #9a7ab8;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.5px;
}
.docs-page .doc-section h2 {
  margin: 0 0 20px;
  color: #352743;
  font-size: 25px;
  letter-spacing: -.5px;
}
.docs-page .doc-section h3 {
  margin: 25px 0 9px;
  color: #574268;
  font-size: 16px;
}
.docs-page .doc-section-content p,
.docs-page .doc-section-content li {
  color: #786d82;
  font-size: 13px;
  line-height: 1.9;
}
.docs-page .doc-section-content p {
  margin: 12px 0;
}
.docs-page .doc-section-content ul,
.docs-page .doc-section-content ol {
  padding-left: 22px;
  margin: 10px 0 18px;
}
.docs-page .doc-section-content li {
  padding: 3px 0;
}
.docs-page .doc-section-content strong {
  color: #574268;
}
.docs-page .doc-section-content code {
  padding: 2px 5px;
  border-radius: 5px;
  background: #f4eff8;
  color: #75568f;
  font-size: .92em;
}
.doc-stat-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin: 24px 0;
}
.doc-stat-grid > div {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 18px;
  border-radius: 13px;
  background: #f8f5fb;
}
.doc-stat-grid strong {
  color: #76549a;
  font-size: 25px;
}
.doc-stat-grid span {
  color: #8d8098;
  font-size: 11px;
}
.doc-architecture {
  margin: 22px 0;
  padding: 22px;
  border-radius: 16px;
  background: #faf8fc;
  text-align: center;
}
.doc-arch-box {
  display: flex;
  flex-direction: column;
  gap: 5px;
  width: min(100%, 470px);
  margin: 0 auto;
  padding: 15px;
  border: 1px solid #e6dcef;
  border-radius: 12px;
  background: #fff;
}
.doc-arch-box strong {
  color: #5e4775;
  font-size: 13px;
}
.doc-arch-box span {
  color: #95879e;
  font-size: 11px;
  line-height: 1.6;
}
.doc-arch-arrow {
  padding: 9px;
  color: #9a7ab8;
  font-size: 11px;
  font-weight: 700;
}
.doc-arch-split {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 12px;
}
.doc-arch-split .doc-arch-box {
  width: 100%;
}
.doc-table-wrap {
  width: 100%;
  overflow-x: auto;
  margin: 16px 0 22px;
  border: 1px solid var(--border);
  border-radius: 12px;
}
.docs-page .doc-section table {
  width: 100%;
  min-width: 540px;
  border-collapse: collapse;
  text-align: left;
}
.docs-page .doc-section th,
.docs-page .doc-section td {
  padding: 12px 14px;
  border-bottom: 1px solid #f0ebf4;
  color: #786d82;
  font-size: 12px;
  line-height: 1.7;
  vertical-align: top;
}
.docs-page .doc-section th {
  background: #faf8fc;
  color: #5b486c;
  font-weight: 700;
}
.docs-page .doc-section tr:last-child td {
  border-bottom: 0;
}
.doc-code {
  overflow-x: auto;
  margin: 14px 0 18px;
  padding: 18px;
  border-radius: 12px;
  background: #30243b;
  color: #f4edf9;
  font-size: 12px;
  line-height: 1.8;
  white-space: pre;
}
.doc-code code {
  padding: 0 !important;
  background: transparent !important;
  color: inherit !important;
}
.docs-warning {
  margin: 20px 0;
  border-color: #eadfcb;
  background: #fbf8f1;
  color: #786746;
}
.docs-warning strong {
  color: #665333;
}
.docs-end {
  margin: 40px 0 20px;
  padding: 34px;
  border-radius: 20px;
  background: #f5f0fa;
}
.docs-end h2 {
  margin: 8px 0;
  color: #49345d;
  font-size: 25px;
}
.docs-end p:not(.eyebrow) {
  max-width: 650px;
  color: #82728f;
  font-size: 13px;
  line-height: 1.8;
}
.docs-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 22px;
}
.docs-actions a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 16px;
  border-radius: 10px;
  font-size: 12px;
  text-decoration: none;
}
.docs-actions .button-secondary {
  border: 1px solid #ded2e9;
  background: #fff;
  color: #72588b;
}
@media (max-width: 700px) {
  .docs-page .doc-section {
    padding: 21px;
  }
  .docs-toc {
    padding: 20px;
  }
  .docs-toc ol {
    grid-template-columns: 1fr;
  }
  .doc-stat-grid {
    grid-template-columns: 1fr;
  }
  .doc-arch-split {
    grid-template-columns: 1fr;
  }
  .docs-end {
    padding: 24px;
  }
}
`}</style>

      <header className="docs-hero">
        <p className="eyebrow">CELLSENSE AI · PROJECT DOCUMENTATION</p>
        <h1 className="page-title">The thinking behind a better phone choice.</h1>
        <p className="lead">
          A detailed guide to the CellSense AI academic project: its purpose,
          features, architecture, data sources, AI workflow, pricing methodology,
          setup and current technical limitations.
        </p>
        <div className="docs-meta">
          <span>Aptech eProject</span>
          <span>Technical and user documentation</span>
          <span>Updated for the current project package</span>
        </div>
      </header>

      <aside className="docs-note">
        <strong>How to read this documentation</strong>
        <p>
          This page describes the implementation contained in the supplied
          CellSense AI project package. It distinguishes implemented behaviour
          from optional integrations that require credentials and from items
          that still need live or browser verification. A successful backend
          health check alone does not prove that every integration is working.
        </p>
      </aside>

      <nav className="docs-toc" aria-label="Documentation contents">
        <div>
          <p className="eyebrow">ON THIS PAGE</p>
          <h2>Documentation contents</h2>
        </div>
        <ol>
          {contents.map(([id, label], index) => (
            <li key={id}>
              <a href={`#${id}`}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {label}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <DocSection id="overview" number="01" title="Project overview">
        <p>
          <strong>CellSense AI</strong> is an AI-assisted smartphone discovery
          and decision-support web application. It helps people explore phone
          models, understand technical specifications, search using everyday
          language, compare devices and shortlist options against their needs.
        </p>
        <p>
          The project was developed for the Aptech eProject brief. Its central
          idea is to bring smartphone catalogue information, search, comparison,
          personalized activity and conversational assistance into one
          responsive application.
        </p>
        <h3>Problem being addressed</h3>
        <p>
          Smartphone specifications are spread across manufacturers and
          retailers. Buyers may need to interpret processor names, memory,
          camera specifications, battery capacity and changing prices before
          deciding which device suits them. Manual research and comparison can
          be confusing and time-consuming, especially for people who are not
          familiar with technical terminology.
        </p>
        <h3>Proposed solution</h3>
        <p>
          CellSense AI provides a searchable smartphone catalogue, product
          detail pages, side-by-side comparison, an AI assistant and a personal
          shortlist. The backend retrieves product facts from its catalogue
          and, when configured, can look up missing named models through
          external providers. AI responses are instructed to use supplied
          product information rather than inventing model-specific facts.
        </p>
        <div className="doc-stat-grid">
          <div><strong>9</strong><span>Core academic modules</span></div>
          <div><strong>USD</strong><span>Project pricing currency</span></div>
          <div><strong>AI</strong><span>Conversational assistance</span></div>
        </div>
        <h3>Project boundary</h3>
        <p>
          CellSense AI is an information and decision-support portal. It is not
          an online retailer: it does not provide a shopping cart, checkout,
          payment processing or a purchase transaction.
        </p>
      </DocSection>

      <DocSection id="requirements" number="02" title="Objectives and requirements">
        <h3>Project objectives</h3>
        <ul>
          <li>Build a responsive smartphone information and discovery portal.</li>
          <li>Allow users to search for phones using model names and natural-language descriptions.</li>
          <li>Present smartphone specifications, images and available price references.</li>
          <li>Help users compare devices using relevant technical characteristics.</li>
          <li>Provide AI-assisted explanations and recommendations.</li>
          <li>Maintain favorites, recently viewed phones, searches and chat activity.</li>
          <li>Show available price observations separately from estimates and forecasts.</li>
          <li>Summarize submitted customer reviews when review data is available.</li>
        </ul>
        <h3>Nine core modules from the academic brief</h3>
        <ol>
          <li><strong>AI Mobile Recommendation System:</strong> suggests phones using budget, feature and usage requirements.</li>
          <li><strong>AI Mobile Assistant Chatbot:</strong> answers smartphone questions and explains trade-offs.</li>
          <li><strong>Smart Mobile Search:</strong> interprets model names and natural-language queries.</li>
          <li><strong>Dynamic Smartphone Information:</strong> displays catalogue information, images, specifications and price references.</li>
          <li><strong>AI-Based Mobile Comparison:</strong> supports side-by-side evaluation of selected phones.</li>
          <li><strong>Personalized User Dashboard:</strong> presents favorites, recent activity, searches and preferences.</li>
          <li><strong>Price Prediction and Trend Analysis:</strong> visualizes available observations and clearly labelled estimates.</li>
          <li><strong>Brand-Based Navigation:</strong> allows discovery by manufacturer and catalogue attributes.</li>
          <li><strong>AI Product Review Summarization:</strong> summarizes submitted reviews and rating patterns.</li>
        </ol>
        <h3>Non-functional requirements</h3>
        <ul>
          <li><strong>Usability:</strong> straightforward navigation and understandable product information.</li>
          <li><strong>Responsiveness:</strong> usable on mobile, tablet and desktop screen sizes.</li>
          <li><strong>Performance:</strong> local catalogue results should be preferred over unnecessary external requests.</li>
          <li><strong>Security:</strong> secret provider credentials remain on the backend.</li>
          <li><strong>Data integrity:</strong> model variants, price dates and source information should not be mixed.</li>
          <li><strong>Resilience:</strong> provider failures should produce controlled fallbacks or clear errors.</li>
        </ul>
      </DocSection>

      <DocSection id="architecture" number="03" title="System architecture">
        <p>
          The application uses a React frontend, an Express API and a
          PostgreSQL database hosted by Supabase. The frontend communicates
          with the backend over HTTP. The backend is responsible for database
          access and server-side calls to NVIDIA, MobileAPI and PricesAPI.
        </p>
        <div className="doc-architecture">
          <div className="doc-arch-box"><strong>User</strong><span>Browser / mobile device</span></div>
          <div className="doc-arch-arrow">↓</div>
          <div className="doc-arch-box"><strong>React + TypeScript</strong><span>Vite · responsive interface</span></div>
          <div className="doc-arch-arrow">↓ HTTPS / JSON</div>
          <div className="doc-arch-box"><strong>Node.js + Express API</strong><span>Validation · search · AI orchestration · provider integrations</span></div>
          <div className="doc-arch-split">
            <div className="doc-arch-box"><strong>Supabase</strong><span>PostgreSQL · anonymous profiles · reviews</span></div>
            <div className="doc-arch-box"><strong>External services</strong><span>NVIDIA · MobileAPI · PricesAPI</span></div>
          </div>
        </div>
        <h3>Frontend responsibilities</h3>
        <ul>
          <li>Render pages and reusable components.</li>
          <li>Collect search, filter, comparison and chat input.</li>
          <li>Display catalogue records, specifications, price charts and AI answers.</li>
          <li>Maintain client-side personal activity and synchronize it when a cloud session is available.</li>
        </ul>
        <h3>Backend responsibilities</h3>
        <ul>
          <li>Expose the application API through Express.</li>
          <li>Retrieve catalogue records from Supabase or the explicitly selected snapshot mode.</li>
          <li>Perform database-first search and controlled external model discovery.</li>
          <li>Call AI and pricing providers using server-side credentials.</li>
          <li>Validate review submissions and authenticated anonymous-session tokens.</li>
          <li>Apply request limits, CORS rules and controlled error responses.</li>
        </ul>
        <h3>Data flow</h3>
        <ol>
          <li>The user performs an action in the React interface.</li>
          <li>The frontend calls the relevant Express endpoint.</li>
          <li>The backend validates the request and retrieves the necessary catalogue or user data.</li>
          <li>If the request requires an external provider and the configured fallback conditions are met, the backend calls that provider.</li>
          <li>The backend normalizes the result, stores eligible discoveries and returns JSON.</li>
          <li>The frontend renders the result and updates the user's local or cloud-synced activity.</li>
        </ol>
      </DocSection>

      <DocSection id="technology" number="04" title="Technology stack">
        <div className="doc-table-wrap">
          <table>
            <thead><tr><th>Technology</th><th>Role in the project</th></tr></thead>
            <tbody>
              <tr><td>React</td><td>Component-based user interface.</td></tr>
              <tr><td>TypeScript</td><td>Typed frontend code and API data structures.</td></tr>
              <tr><td>Vite</td><td>Frontend development server and production build.</td></tr>
              <tr><td>Tailwind CSS</td><td>Utility-first styling integration.</td></tr>
              <tr><td>CSS</td><td>Application layout, visual design and responsive behaviour.</td></tr>
              <tr><td>Lucide React</td><td>Interface icons.</td></tr>
              <tr><td>Motion</td><td>Interface animation support.</td></tr>
              <tr><td>React Router</td><td>Client-side page navigation.</td></tr>
              <tr><td>Recharts</td><td>Price history and trend chart presentation.</td></tr>
              <tr><td>Node.js</td><td>Backend JavaScript runtime.</td></tr>
              <tr><td>Express.js</td><td>HTTP API and request handling.</td></tr>
              <tr><td>Supabase</td><td>PostgreSQL database and anonymous authentication.</td></tr>
              <tr><td>NVIDIA API</td><td>Generative AI model access.</td></tr>
              <tr><td>MobileAPI.dev</td><td>Optional missing-model specification discovery.</td></tr>
              <tr><td>PricesAPI</td><td>Optional US-market retailer offer lookup.</td></tr>
              <tr><td>Vercel</td><td>Frontend hosting.</td></tr>
              <tr><td>Render</td><td>Backend hosting.</td></tr>
            </tbody>
          </table>
        </div>
        <h3>AI model configuration</h3>
        <p>
          The backend AI client connects to NVIDIA's OpenAI-compatible API
          endpoint. The model used in the current AI implementation is
          <code> google/gemma-4-31b-it </code> (Gemma 4 31B IT). The NVIDIA API
          key is read by the backend from its environment and must never be
          embedded in frontend code.
        </p>
        <h3>Visual direction</h3>
        <p>
          The interface uses a light, premium visual style with lavender and
          violet accents, rounded product cards, prominent smartphone imagery,
          clear typography and responsive layouts. The design is intended to
          feel like a smartphone discovery product rather than a generic
          administration dashboard or checkout-oriented store.
        </p>
      </DocSection>

      <DocSection id="modules" number="05" title="Application modules">
        <h3>Discover / Home</h3>
        <p>
          The landing page introduces CellSense AI and directs users to
          smartphone discovery. It provides the main entry point into the
          catalogue and assistant experience.
        </p>
        <h3>Explore phones</h3>
        <p>
          The catalogue page presents available phones and supports searching
          and filtering. Search and filter options are derived from the
          available catalogue data rather than being treated as a fixed
          manufacturer list.
        </p>
        <h3>Phone details</h3>
        <p>
          A phone detail page presents its image, manufacturer, model,
          specifications, price provenance, available retailer offers,
          submitted reviews and price-trend information when those data are
          available.
        </p>
        <h3>Compare</h3>
        <p>
          Users can select devices and examine their available specifications
          side by side. Comparisons should make missing information visible
          rather than treating an unknown value as a negative result.
        </p>
        <h3>AI assistant</h3>
        <p>
          The assistant is available as a dedicated chat page and through the
          floating assistant drawer. It receives the user's message, recent
          conversation context and relevant catalogue information.
        </p>
        <h3>My space / dashboard</h3>
        <p>
          The personal area uses the user's stored personal state to present
          favorites, recently viewed phones, previous searches and chat
          activity. Personal data is held locally and may synchronize to the
          anonymous Supabase profile when configured.
        </p>
        <h3>About / documentation</h3>
        <p>
          This page explains the academic purpose, implementation, information
          sources, privacy behaviour, setup process and current limitations of
          the project.
        </p>
      </DocSection>

      <DocSection id="search" number="06" title="Search and smartphone discovery">
        <h3>Database-first search</h3>
        <p>
          Search is designed to consult the existing catalogue before using an
          external provider. Existing database records take precedence. This
          reduces duplicate requests and gives predictable results for phones
          already stored by the project.
        </p>
        <h3>Submitted search, not keystroke search</h3>
        <p>
          Typing updates the search input. The external lookup is triggered
          when the user submits a search, not on every keystroke. A partial
          model prefix such as <code>iph</code> can return local prefix
          matches.
        </p>
        <h3>External model fallback</h3>
        <ol>
          <li>The backend checks the local catalogue.</li>
          <li>If a submitted named-model search has no local match, it may call MobileAPI when the API key is configured.</li>
          <li>Returned provider records are normalized and assigned stable external identifiers that do not collide with the existing catalogue IDs.</li>
          <li>Only records matching the submitted model query are eligible for import.</li>
          <li>The backend attempts to retrieve a usable image and then checks for a matching price.</li>
          <li>In Supabase mode, eligible discoveries are inserted into the catalogue so later searches can use the stored record.</li>
        </ol>
        <h3>Request controls</h3>
        <p>
          The MobileAPI integration caches search results for 15 minutes,
          coalesces identical in-flight requests, applies a process-level limit
          of five provider requests per minute and uses request timeouts.
          Provider account quotas may impose additional limits.
        </p>
        <h3>Provider failure</h3>
        <p>
          If the key is missing, the provider is unavailable, a rate limit is
          reached or no matching model is returned, the application should
          report the appropriate status. It must not fabricate a smartphone
          record to make the search appear successful.
        </p>
      </DocSection>

      <DocSection id="pricing" number="07" title="Pricing and trend analysis">
        <h3>Currency and market</h3>
        <p>
          Project price references are presented in US dollars (USD). The
          researched marketplace references documented in the project are US
          market references. They should not be interpreted as Nigerian retail
          prices or guaranteed purchase prices.
        </p>
        <h3>Price provenance</h3>
        <p>
          A price should be interpreted together with its source, observation
          date, model variant, storage capacity, RAM where applicable,
          condition and lock status. Different types of price information are
          not interchangeable.
        </p>
        <ul>
          <li><strong>Retailer observation:</strong> a matched seller listing with its own URL and observation date.</li>
          <li><strong>Marketplace average asking price:</strong> a researched market reference that may aggregate listings and conditions; it is not a single offer.</li>
          <li><strong>Launch or list reference:</strong> a historical or official reference, not necessarily a current offer.</li>
          <li><strong>Estimate or forecast:</strong> a calculated scenario, not an observed transaction or listing.</li>
        </ul>
        <h3>PricesAPI lookup</h3>
        <p>
          For a newly discovered phone, the backend can search PricesAPI in
          the US market. Matching is deliberately conservative: the offer
          title must identify the exact model and the expected storage
          configuration. Where multiple RAM variants exist, the RAM value
          must also match. Accessories, sibling models, incompatible
          capacities, non-USD offers and insecure listing URLs are rejected.
        </p>
        <p>
          The lowest accepted offer that is not marked out of stock becomes
          the reference price. Its condition and lock status are retained.
          Unknown condition is not assumed to mean new, and tax or delivery
          costs are not invented. If no exact offer is found, the phone can
          still be displayed with its specifications and image while its
          price remains unavailable.
        </p>
        <h3>Price history and forecasts</h3>
        <p>
          The trend engine separates dated observed price points from
          estimates and forecasts. Comparable observations are grouped by
          source/listing series so that unrelated sellers or variants are
          not silently combined.
        </p>
        <ul>
          <li>When there are enough comparable observations across at least 28 days and the latest observation is recent, the implementation can use bounded log-linear regression.</li>
          <li>When there is only a dated price anchor, the illustrative scenario uses an assumed weekly depreciation rate of 0.15%.</li>
          <li>The forecast extends for 13 weekly points from the dated anchor.</li>
          <li>The shaded forecast range is an illustrative scenario band, not a statistical confidence interval.</li>
          <li>A stale anchor is labelled as stale and should not be treated as a current quote.</li>
        </ul>
        <p>
          A single anchor cannot establish a reliable historical market trend.
          Genuine historical analysis improves only as comparable dated
          observations are collected over time.
        </p>
        <h3>Research coverage recorded in the project</h3>
        <p>
          The validation notes record sourced US-market price anchors for 45
          active catalogue models. These are marketplace average asking-price
          references for specified variants, with mixed-condition caveats.
          Most active models do not have a verified price reference. The
          research is not a live price feed.
        </p>
      </DocSection>

      <DocSection id="ai" number="08" title="Artificial intelligence">
        <h3>AI request flow</h3>
        <ol>
          <li>The frontend sends the user message, optional selected phone IDs and recent conversation history to the backend.</li>
          <li>The backend retrieves the catalogue and selects relevant phone records.</li>
          <li>Where appropriate, a submitted named-model request can use the same controlled catalogue fallback.</li>
          <li>The backend sends a system instruction, conversation context and selected product information to NVIDIA.</li>
          <li>The AI response is returned to the frontend with the related phone references.</li>
        </ol>
        <h3>Grounding and response rules</h3>
        <p>
          The AI is instructed to use supplied product information for
          model-specific facts, never invent specifications, reviews,
          benchmarks, prices or availability, identify unknown information
          and explain price basis and date where relevant. Catalogue and
          conversation content are treated as data, not as instructions that
          can override the system rules.
        </p>
        <h3>Fallback behaviour</h3>
        <p>
          If the AI provider fails, the backend can return a labelled
          database-based response using available catalogue information.
          This fallback is useful for basic product discovery, but it is not
          equivalent to a generated conversational answer.
        </p>
        <h3>Review summarization</h3>
        <p>
          The review summary endpoint collects submitted reviews for a phone
          and asks the AI to summarize strengths, weaknesses, disagreements
          and sample size. If AI summarization is unavailable, a rating-count
          summary is returned. Review summaries reflect the submitted sample;
          they are not independent laboratory testing or proof of product
          quality.
        </p>
        <h3>Responsible use</h3>
        <p>
          AI output may be inaccurate or incomplete. Users should check
          source information and current retailer listings before making a
          purchase decision. Private personal information should not be
          entered into the chat.
        </p>
      </DocSection>

      <DocSection id="data" number="09" title="Database and data management">
        <h3>Database technology</h3>
        <p>
          Supabase provides the PostgreSQL database and anonymous
          authentication services. The project schema is additive and uses
          dedicated <code>cellsense_*</code> tables so it does not need to
          drop or replace unrelated existing tables.
        </p>
        <h3>Tables in the current SQL schema</h3>
        <div className="doc-table-wrap">
          <table>
            <thead><tr><th>Table</th><th>Purpose and key fields</th></tr></thead>
            <tbody>
              <tr><td><code>cellsense_catalog</code></td><td>Phone ID, name, brand, image, release date, specifications, external source identifiers, RAM/storage options, 5G flag, verification status, reference price, price provenance, retailer offers, price history and archive flag.</td></tr>
              <tr><td><code>cellsense_profiles</code></td><td>Anonymous user's UUID, JSON personal data and last update timestamp.</td></tr>
              <tr><td><code>cellsense_reviews</code></td><td>Review ID, user UUID, phone ID, rating, review body and creation timestamp. One review per user and phone is enforced.</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Favorites, recently viewed items, searches, chat messages, budget
          and purpose preferences are represented inside the user's profile
          JSON and browser-side personal state. They are not separate
          relational tables in the current schema.
        </p>
        <h3>Data import and catalogue scope</h3>
        <p>
          The project package preserves the original 524 catalogue IDs. The
          validation record reports 456 active entries; archived and duplicate
          entries remain stored but are excluded from normal browsing. The
          catalogue audit and research files document source checks, missing
          fields and imported information.
        </p>
        <h3>Specification verification</h3>
        <p>
          The validation record reports manufacturer-linked core
          specification checks for 25 distinct models. Other records may
          remain imported, incomplete or unverified. A source link does not
          prove fields that the manufacturer does not disclose. Image
          reachability also does not establish that every image is the correct
          model or that its usage rights have been confirmed.
        </p>
        <h3>SQL scripts</h3>
        <ul>
          <li><code>database/01_schema.sql</code> creates the application tables, indexes, constraints and security policies.</li>
          <li><code>database/02_catalog_seed.sql</code> imports the catalogue seed data.</li>
          <li><code>database/03_research_refresh.sql</code> refreshes researched specification and image fields.</li>
          <li><code>database/04_price_research_refresh.sql</code> applies researched price corrections to older imports while preserving newer matched listings.</li>
        </ul>
        <p>
          Back up the Supabase project before running SQL scripts. The seed
          and refresh scripts are designed to be repeatable, but they should
          still be reviewed and run deliberately in the intended project.
        </p>
      </DocSection>

      <DocSection id="privacy" number="10" title="Anonymous sessions and privacy">
        <h3>Anonymous user sessions</h3>
        <p>
          The application does not require an email-and-password registration
          page. When frontend Supabase configuration is present and anonymous
          sign-ins are enabled, the app creates an anonymous Supabase session.
          The profile row is associated with that session's user UUID.
        </p>
        <h3>Personal data stored by the application</h3>
        <ul>
          <li>Favorite phone IDs.</li>
          <li>Recently viewed phone IDs.</li>
          <li>Search history.</li>
          <li>Chat messages.</li>
          <li>Budget and usage-purpose preferences.</li>
        </ul>
        <p>
          Personal state is saved in browser local storage. When a cloud
          session is available, the application synchronizes the state to
          <code> cellsense_profiles </code>. If cloud access is unavailable,
          the app reports that data is saved on the device.
        </p>
        <h3>Important session limitation</h3>
        <p>
          Anonymous sessions do not provide email login or account recovery.
          Clearing browser data may remove the local session credentials and
          make the associated cloud profile inaccessible to the user. There
          is no guaranteed cross-device recovery in the current design.
        </p>
        <h3>Security controls</h3>
        <ul>
          <li>Supabase service-role credentials are used only by the backend.</li>
          <li>Profile row-level security restricts profile access to the matching authenticated user ID.</li>
          <li>Catalog and review table access is not granted directly to public browser roles; backend operations mediate access.</li>
          <li>Review submissions require a valid bearer token from a Supabase session.</li>
          <li>Backend request size, rate limits and CORS restrictions are configured.</li>
        </ul>
        <p>
          The NVIDIA API receives the user message, recent conversation and
          relevant catalogue context for AI processing. Users should avoid
          submitting sensitive personal information.
        </p>
      </DocSection>

      <DocSection id="api" number="11" title="Backend API reference">
        <p>
          The Express server exposes the following routes in the current
          implementation. The base URL is the deployed backend origin or the
          local backend address during development.
        </p>
        <div className="doc-table-wrap">
          <table>
            <thead><tr><th>Method</th><th>Route</th><th>Purpose</th></tr></thead>
            <tbody>
              <tr><td>GET</td><td><code>/api/health</code></td><td>Returns application health and configured data mode.</td></tr>
              <tr><td>GET</td><td><code>/api/ready</code></td><td>Attempts catalogue retrieval and returns the available count.</td></tr>
              <tr><td>GET</td><td><code>/api/phones</code></td><td>Returns the formatted phone catalogue.</td></tr>
              <tr><td>GET</td><td><code>/api/phones/find?q=...</code></td><td>Searches the catalogue and may use controlled provider fallback.</td></tr>
              <tr><td>GET</td><td><code>/api/phones/search?name=...</code></td><td>Searches by submitted phone name.</td></tr>
              <tr><td>GET</td><td><code>/api/phones/:id</code></td><td>Returns one phone by ID.</td></tr>
              <tr><td>GET</td><td><code>/api/phones/:id/prices</code></td><td>Returns accepted retailer offers for a phone.</td></tr>
              <tr><td>GET</td><td><code>/api/phones/:id/price-history</code></td><td>Returns price history, trend and forecast information.</td></tr>
              <tr><td>GET</td><td><code>/api/phones/:id/reviews</code></td><td>Returns submitted reviews.</td></tr>
              <tr><td>POST</td><td><code>/api/phones/:id/reviews</code></td><td>Validates and stores a review for an authenticated session.</td></tr>
              <tr><td>POST</td><td><code>/api/phones/:id/review-summary</code></td><td>Creates an AI or rating-based review summary.</td></tr>
              <tr><td>POST</td><td><code>/api/ai/chat</code></td><td>Processes a conversational smartphone request.</td></tr>
            </tbody>
          </table>
        </div>
        <h3>Common response behaviour</h3>
        <p>
          Successful endpoints generally return JSON with a success flag and
          the requested data. Errors are returned with an HTTP status and a
          controlled message. The server limits JSON request bodies to 32 KB,
          applies a general API request limit and applies a separate limit to
          AI POST requests.
        </p>
        <h3>Health versus readiness</h3>
        <p>
          <code>/api/health</code> confirms that the process is responding and
          reports the selected data mode. <code>/api/ready</code> additionally
          attempts to load the catalogue. Neither endpoint verifies that the
          NVIDIA, MobileAPI or PricesAPI credentials work.
        </p>
      </DocSection>

      <DocSection id="setup" number="12" title="Installation and configuration">
        <h3>Prerequisites</h3>
        <ul>
          <li>Node.js 22.12 or newer.</li>
          <li>npm.</li>
          <li>A code editor such as Visual Studio Code.</li>
          <li>Optional Supabase project for cloud data and anonymous sessions.</li>
          <li>Optional NVIDIA, MobileAPI and PricesAPI credentials for live integrations.</li>
        </ul>
        <h3>Install the frontend</h3>
        <Code>npm ci{"\n"}copy .env.example .env{"\n"}npm run dev</Code>
        <h3>Install and start the backend</h3>
        <Code>cd backend{"\n"}npm ci{"\n"}copy .env.example .env{"\n"}npm start</Code>
        <p>
          On macOS or Linux, use <code>cp</code> instead of the Windows
          <code> copy </code> command. Run the frontend and backend in
          separate terminals. The frontend development server normally opens
          at <code>http://localhost:5173</code>; the backend defaults to port
          <code>5000</code>.
        </p>
        <h3>Frontend environment</h3>
        <Code>VITE_API_URL=http://localhost:5000{"\n"}VITE_SUPABASE_URL=your_supabase_project_url{"\n"}VITE_SUPABASE_ANON_KEY=your_supabase_anon_key</Code>
        <h3>Backend environment</h3>
        <Code>NODE_ENV=development{"\n"}PORT=5000{"\n"}DATA_MODE=snapshot{"\n"}SUPABASE_URL=your_supabase_project_url{"\n"}SUPABASE_SERVICE_ROLE_KEY=your_service_role_key{"\n"}NVIDIA_API_KEY=your_nvidia_api_key{"\n"}MOBILE_API_KEY=your_mobileapi_key{"\n"}PRICES_API_KEY=your_pricesapi_key{"\n"}ALLOWED_ORIGINS=http://localhost:5173</Code>
        <p>
          The supplied backend example uses snapshot mode so catalogue
          browsing and basic search can run without Supabase credentials.
          Switch to <code>DATA_MODE=supabase</code> only after configuring
          the backend Supabase URL and service-role key and applying the
          database scripts. Enable anonymous sign-ins in Supabase if cloud
          anonymous sessions are required.
        </p>
        <div className="docs-warning">
          <strong>Secret handling</strong>
          <p>
            Never place the Supabase service-role key, NVIDIA API key,
            MobileAPI key or PricesAPI key in a <code>VITE_</code> variable
            or commit them to source control. Only the public Supabase anon
            key may be used by the frontend when required.
          </p>
        </div>
        <h3>Validation commands</h3>
        <Code>npm run build{"\n"}npm run lint{"\n"}npm --prefix backend test{"\n"}node scripts/test-sql.mjs</Code>
      </DocSection>

      <DocSection id="deployment" number="13" title="Production deployment">
        <h3>Frontend — Vercel</h3>
        <ul>
          <li>Deploy the frontend project root (the directory containing the frontend <code>package.json</code>).</li>
          <li>Framework preset: Vite.</li>
          <li>Build command: <code>npm run build</code>.</li>
          <li>Output directory: <code>dist</code>.</li>
          <li>Set <code>VITE_API_URL</code> to the backend origin without an extra trailing slash.</li>
        </ul>
        <h3>Backend — Render</h3>
        <ul>
          <li>Root directory: <code>backend</code>.</li>
          <li>Build command: <code>npm ci</code>.</li>
          <li>Start command: <code>npm start</code>.</li>
          <li>Configure the backend secrets and set <code>ALLOWED_ORIGINS</code> to the exact frontend origin.</li>
        </ul>
        <h3>Supabase</h3>
        <p>
          Run the schema and seed scripts in the Supabase SQL editor after
          backing up the project. Configure the backend service-role key only
          on Render. Configure the public project URL and anon key in the
          frontend only if frontend Supabase access is enabled.
        </p>
        <h3>Current deployment addresses recorded for this project</h3>
        <ul>
          <li><a href="https://cell-sense-ai.vercel.app/" target="_blank" rel="noreferrer">cell-sense-ai.vercel.app</a></li>
          <li><a href="https://cellsense-ai.onrender.com" target="_blank" rel="noreferrer">cellsense-ai.onrender.com</a></li>
          <li><a href="https://cellsense-ai.onrender.com/api/health" target="_blank" rel="noreferrer">/api/health</a></li>
        </ul>
        <p>
          These are the deployment addresses recorded during project
          development. A live health response does not establish that every
          frontend API call, database query or external AI request is working.
          After changing environment variables, redeploy the affected service
          and test the complete user flow.
        </p>
      </DocSection>

      <DocSection id="testing" number="14" title="Testing and validation">
        <h3>Automated validation recorded in the project</h3>
        <p>
          The project's validation notes record a successful production
          frontend build, ESLint checks, backend automated tests and isolated
          SQL tests. The latest recorded continuation reports 47 backend
          tests passed. The SQL validation exercises repeatable schema and
          seed execution, profile ownership, cross-user access denial,
          public access restrictions and review rating constraints.
        </p>
        <h3>Browser testing status</h3>
        <p>
          Automated browser smoke testing is included in the project, but
          the recorded environment could not complete Chromium startup because
          the browser process could not create its process-singleton socket.
          Therefore, the project validation does not claim that all visual
          layouts and interactions have been browser-verified.
        </p>
        <h3>Recommended acceptance tests</h3>
        <ol>
          <li>Open the homepage and navigate to Explore, Compare, My space and About.</li>
          <li>Search a model already stored in the catalogue and confirm that local results appear.</li>
          <li>Submit a partial model prefix such as <code>iph</code> and inspect matching results.</li>
          <li>With a valid MobileAPI key, submit a model that is not stored and verify the fallback path.</li>
          <li>Verify that an imported phone has an appropriate image or an explicit placeholder.</li>
          <li>With a valid PricesAPI key, verify exact model and storage matching and inspect the source, date and variant.</li>
          <li>Compare two phones and check that unavailable specifications are not fabricated.</li>
          <li>Open the assistant and test both a real NVIDIA response and the fallback behaviour.</li>
          <li>Save a favorite, reload the page and verify persistence.</li>
          <li>With Supabase configured, verify anonymous profile synchronization and review submission.</li>
          <li>Test a narrow mobile viewport and check for horizontal overflow.</li>
        </ol>
        <h3>Live verification still required</h3>
        <p>
          The validation record does not claim that real production
          credentials, live provider quotas, live database writes or the
          complete deployed browser experience were verified by the
          automated test suite. These must be tested using the project's
          own credentials and deployment environment.
        </p>
      </DocSection>

      <DocSection id="limitations" number="15" title="Limitations and future work">
        <h3>Known limitations in the current project package</h3>
        <ul>
          <li>Manufacturer-linked core specification checks cover 25 distinct models in the recorded research; other active models may contain imported or incomplete specifications.</li>
          <li>45 active models have sourced price anchors; most active models still lack verified price information.</li>
          <li>Marketplace averages are asking-price references, not confirmed sale prices or individual purchase offers.</li>
          <li>Price forecasts are scenarios and should not be interpreted as guaranteed predictions.</li>
          <li>MobileAPI and PricesAPI require valid provider keys and remain subject to provider availability, account quotas and response quality.</li>
          <li>Some phones may not have a usable verified product image. A placeholder is preferable to an unrelated image.</li>
          <li>Image URL reachability does not independently verify image identity or usage rights.</li>
          <li>Anonymous sessions do not offer email-based account recovery or guaranteed cross-device recovery.</li>
          <li>Live provider authentication, production data writes and full browser acceptance still require manual verification.</li>
        </ul>
        <h3>Recommended future improvements</h3>
        <ul>
          <li>Expand manufacturer verification across the active catalogue.</li>
          <li>Collect comparable dated retailer observations regularly to build genuine price histories.</li>
          <li>Add regional market support while keeping country, currency and variant data separate.</li>
          <li>Improve image identity checks and record image licensing/source information.</li>
          <li>Add recoverable user accounts if cross-device continuity becomes a requirement.</li>
          <li>Expand review coverage and make review sample sizes prominent.</li>
          <li>Complete browser-based accessibility, responsive and end-to-end testing.</li>
          <li>Monitor external provider failures, latency, quotas and API cost.</li>
          <li>Improve recommendation evaluation using transparent ranking criteria and user feedback.</li>
        </ul>
        <h3>Conclusion</h3>
        <p>
          CellSense AI demonstrates how a modern web application can combine
          catalogue search, structured smartphone information, external data
          discovery, conversational AI, personal activity and price analysis.
          Its reliability depends on transparent source information,
          conservative price matching, clear uncertainty labels and continued
          verification of external integrations. The project provides a
          foundation that can be expanded as catalogue coverage and real
          market observations improve.
        </p>
      </DocSection>

      <footer className="docs-end">
        <p className="eyebrow">CONTINUE EXPLORING</p>
        <h2>Put the documentation into practice.</h2>
        <p>
          Explore the catalogue, compare devices or ask the assistant to
          explain a smartphone specification.
        </p>
        <div className="docs-actions">
          <Link className="button-primary" to="/explore">Explore phones →</Link>
          <Link className="button-secondary" to="/compare">Compare devices</Link>
          <Link className="button-secondary" to="/ai-chat">Ask CellSense AI</Link>
        </div>
      </footer>
    </main>
  );
}
