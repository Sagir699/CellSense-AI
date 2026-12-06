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
  color: #5c4270;
  font-size: 13px;
}
.doc-arch-box span {
  color: #93869c;
  font-size: 11px;
}
.doc-arch-arrow {
  padding: 8px;
  color: #9a7ab8;
  font-size: 19px;
}
.doc-table-wrap {
  width: 100%;
  overflow-x: auto;
  margin: 18px 0;
  border: 1px solid #eee7f2;
  border-radius: 12px;
}
.docs-page table {
  width: 100%;
  border-collapse: collapse;
  min-width: 560px;
}
.docs-page th,
.docs-page td {
  padding: 12px 14px;
  border-bottom: 1px solid #f0ebf4;
  text-align: left;
  vertical-align: top;
  color: #786d82;
  font-size: 12px;
  line-height: 1.7;
}
.docs-page th {
  background: #faf8fc;
  color: #574268;
  font-weight: 700;
}
.docs-page tr:last-child td {
  border-bottom: 0;
}
.doc-code {
  overflow-x: auto;
  margin: 16px 0;
  padding: 18px;
  border: 1px solid #eee7f2;
  border-radius: 12px;
  background: #292331;
  color: #eee5f5;
  font-size: 12px;
  line-height: 1.8;
}
.doc-code code {
  padding: 0 !important;
  background: transparent !important;
  color: inherit !important;
  font-size: inherit !important;
  white-space: pre;
}
.docs-end {
  margin: 42px 0 20px;
  padding: 32px;
  border-radius: 20px;
  background: #f8f4fc;
  text-align: center;
}
.docs-end h2 {
  margin: 8px 0;
  color: #352743;
  font-size: 25px;
}
.docs-end > p:not(.eyebrow) {
  color: #786d82;
  font-size: 13px;
  line-height: 1.8;
}
.docs-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
  margin-top: 22px;
}
@media (max-width: 640px) {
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
  .docs-end {
    padding: 24px 18px;
  }
}
      `}</style>

      <header className="docs-hero">
        <p className="eyebrow">CELLSENSE AI</p>
        <h1 className="page-title">Project Documentation</h1>
        <p className="lead">
          Technical documentation for CellSense AI, an intelligent
          smartphone discovery, comparison and recommendation platform.
          This documentation describes the system architecture,
          application modules, data management, API interfaces,
          configuration and deployment.
        </p>
        <div className="docs-meta">
          <span>React + TypeScript</span>
          <span>Node.js + Express</span>
          <span>Supabase</span>
          <span>NVIDIA AI</span>
        </div>
      </header>

      <nav className="docs-toc" aria-label="Documentation contents">
        <p className="eyebrow">DOCUMENTATION</p>
        <h2>Table of contents</h2>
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
          CellSense AI is a smartphone discovery and comparison platform
          designed to help users research mobile devices, explore technical
          specifications, compare models, review market prices and receive
          AI-assisted recommendations.
        </p>
        <p>
          The application combines a structured smartphone catalogue,
          external data providers, a conversational AI service and
          personalized user features within a responsive web interface.
          Its primary market reference is the United States, with prices
          represented in US dollars.
        </p>

        <div className="doc-stat-grid">
          <div>
            <strong>456</strong>
            <span>Active catalogue entries</span>
          </div>
          <div>
            <strong>47</strong>
            <span>Passing backend tests</span>
          </div>
          <div>
            <strong>3</strong>
            <span>Core external data and AI integrations</span>
          </div>
        </div>

        <h3>Project purpose</h3>
        <p>
          Smartphone specifications and prices are distributed across
          manufacturer websites, retailers and technology publications.
          CellSense AI brings relevant information into one interface and
          provides tools for evaluating devices according to their features,
          prices and intended use.
        </p>

        <h3>Primary users</h3>
        <ul>
          <li>Consumers researching smartphones before making a purchase.</li>
          <li>Users comparing specifications across different manufacturers.</li>
          <li>Users seeking recommendations based on budget and intended use.</li>
          <li>Technology enthusiasts reviewing device features and price trends.</li>
        </ul>
      </DocSection>

      <DocSection id="requirements" number="02" title="Objectives and requirements">
        <h3>Project objectives</h3>
        <ul>
          <li>Provide a searchable catalogue of smartphone models.</li>
          <li>Present structured specifications and available pricing information.</li>
          <li>Support side-by-side comparison of smartphone models.</li>
          <li>Provide AI-assisted smartphone discovery and recommendations.</li>
          <li>Allow users to save favourites and maintain recent activity.</li>
          <li>Present available historical price observations and estimated trends.</li>
          <li>Summarize submitted user reviews using AI-assisted analysis.</li>
        </ul>

        <h3>Functional requirements</h3>
        <ul>
          <li>Users can browse and search the smartphone catalogue.</li>
          <li>Users can view individual smartphone information.</li>
          <li>Users can compare selected smartphone models.</li>
          <li>Users can interact with the AI assistant.</li>
          <li>Users can save and revisit selected devices.</li>
          <li>Users can view available price information and trends.</li>
          <li>Users can submit reviews through an anonymous authenticated session.</li>
        </ul>

        <h3>Non-functional requirements</h3>
        <ul>
          <li>Responsive interface across desktop and mobile screen sizes.</li>
          <li>Controlled backend access to external services and API credentials.</li>
          <li>Structured data storage and consistent API responses.</li>
          <li>Graceful handling of unavailable providers and incomplete data.</li>
          <li>Clear distinction between sourced information and estimates.</li>
        </ul>
      </DocSection>

      <DocSection id="architecture" number="03" title="System architecture">
        <p>
          CellSense AI follows a client-server architecture. The React
          frontend communicates with a Node.js and Express backend.
          The backend manages catalogue operations, external provider
          requests, AI processing and database access.
        </p>

        <div className="doc-architecture">
          <div className="doc-arch-box">
            <strong>React + TypeScript Frontend</strong>
            <span>Catalogue · Search · Compare · Dashboard · AI Chat</span>
          </div>
          <div className="doc-arch-arrow">↓ HTTPS / REST API</div>
          <div className="doc-arch-box">
            <strong>Node.js + Express Backend</strong>
            <span>API routes · Business logic · Validation · Provider integrations</span>
          </div>
          <div className="doc-arch-arrow">↓ Data and service requests</div>
          <div className="doc-arch-box">
            <strong>Supabase PostgreSQL</strong>
            <span>Catalogue · Anonymous profiles · User reviews</span>
          </div>
          <div className="doc-arch-arrow">↔️</div>
          <div className="doc-arch-box">
            <strong>External Services</strong>
            <span>NVIDIA AI · MobileAPI · PricesAPI</span>
          </div>
        </div>

        <h3>Frontend layer</h3>
        <p>
          The frontend provides the user interface and handles navigation,
          search input, device selection, comparison views, personal state
          and communication with the backend API.
        </p>

        <h3>Backend layer</h3>
        <p>
          The backend provides REST endpoints and manages application
          operations. It validates incoming requests, retrieves catalogue
          records, communicates with configured providers and protects
          server-side credentials.
        </p>

        <h3>Data layer</h3>
        <p>
          Supabase provides PostgreSQL storage for catalogue records,
          anonymous user profiles and submitted reviews. The backend
          accesses protected database operations using server-side
          configuration.
        </p>

        <h3>External services</h3>
        <ul>
          <li><strong>NVIDIA API:</strong> Provides access to the Gemma 4 31B IT model for conversational AI and recommendations.</li>
          <li><strong>MobileAPI:</strong> Supports external smartphone model discovery and specification retrieval.</li>
          <li><strong>PricesAPI:</strong> Provides available retailer pricing information.</li>
        </ul>
      </DocSection>

      <DocSection id="technology" number="04" title="Technology stack">
        <div className="doc-table-wrap">
          <table>
            <thead>
              <tr><th>Technology</th><th>Purpose</th></tr>
            </thead>
            <tbody>
              <tr><td>React</td><td>Frontend component-based user interface.</td></tr>
              <tr><td>TypeScript</td><td>Static typing and maintainable application code.</td></tr>
              <tr><td>Vite</td><td>Frontend development server and production build tooling.</td></tr>
              <tr><td>Tailwind CSS and application styles</td><td>Responsive layout and interface styling.</td></tr>
              <tr><td>Node.js</td><td>Backend JavaScript runtime.</td></tr>
              <tr><td>Express</td><td>REST API framework and request handling.</td></tr>
              <tr><td>Supabase</td><td>PostgreSQL database and anonymous authentication.</td></tr>
              <tr><td>NVIDIA API</td><td>AI model access through Gemma 4 31B IT.</td></tr>
              <tr><td>MobileAPI</td><td>External smartphone discovery and specification data.</td></tr>
              <tr><td>PricesAPI</td><td>Retailer price information.</td></tr>
              <tr><td>Vercel</td><td>Frontend hosting and deployment.</td></tr>
              <tr><td>Render</td><td>Backend hosting and deployment.</td></tr>
            </tbody>
          </table>
        </div>
      </DocSection>

      <DocSection id="modules" number="05" title="Application modules">
        <h3>1. Smartphone catalogue</h3>
        <p>
          Displays smartphone records with model names, manufacturers,
          images, release information, technical specifications and
          available price references.
        </p>

        <h3>2. AI recommendations</h3>
        <p>
          Uses the AI service to interpret user requirements and provide
          smartphone recommendations based on available catalogue
          information, budget and intended usage.
        </p>

        <h3>3. AI chatbot</h3>
        <p>
          Provides a conversational interface for smartphone questions,
          feature explanations, recommendations and product discovery.
        </p>

        <h3>4. Natural-language search</h3>
        <p>
          Allows users to search using model names, partial queries and
          natural-language descriptions of the devices they want.
        </p>

        <h3>5. Device comparison</h3>
        <p>
          Presents selected smartphones side by side so users can evaluate
          their specifications, features and available pricing information.
        </p>

        <h3>6. Personalized dashboard</h3>
        <p>
          Provides access to saved devices, recently viewed smartphones,
          search history and user preferences.
        </p>

        <h3>7. Price analysis</h3>
        <p>
          Displays available price observations and estimated trends using
          the stored price information and supported calculation methods.
        </p>

        <h3>8. Manufacturer navigation</h3>
        <p>
          Allows users to explore smartphone models by manufacturer and
          navigate the available catalogue.
        </p>

        <h3>9. Review summarization</h3>
        <p>
          Summarizes submitted user reviews to highlight common strengths,
          weaknesses and areas of disagreement.
        </p>
      </DocSection>

      <DocSection id="search" number="06" title="Search and discovery">
        <h3>Search process</h3>
        <p>
          Search requests are processed through the backend. The application
          first checks the locally available catalogue. When a submitted
          named-model search has no local match, the backend may use the
          configured MobileAPI integration to retrieve additional
          information.
        </p>

        <h3>Database-first search</h3>
        <p>
          Local catalogue records are prioritized to reduce unnecessary
          external requests and provide faster access to previously
          retrieved information.
        </p>

        <h3>External discovery</h3>
        <p>
          External discovery is performed after the user submits a search.
          The application does not make a provider request for every
          individual keystroke. Retrieved records can be stored in the
          catalogue for subsequent searches.
        </p>

        <h3>Search behaviour</h3>
        <ul>
          <li>Supports smartphone model names and partial model queries.</li>
          <li>Prioritizes matching records already stored in the catalogue.</li>
          <li>Uses external discovery when an eligible submitted search has no local match.</li>
          <li>Returns available model information without inventing missing specifications.</li>
        </ul>
      </DocSection>

      <DocSection id="pricing" number="07" title="Pricing and trend analysis">
        <h3>Market and currency</h3>
        <p>
          The pricing module uses the United States market as its primary
          reference and displays prices in US dollars. Prices are associated
          with the matching smartphone model and variant where the
          information is available.
        </p>

        <h3>Price matching</h3>
        <p>
          Price matching considers the exact model and storage variant.
          RAM configuration is also considered where applicable. The
          application retains available source, date and condition
          information to distinguish comparable offers.
        </p>

        <h3>Price provenance</h3>
        <p>
          Available price records may include retailer information,
          observation dates, device condition, lock status and other
          relevant listing attributes. Unknown condition is not assumed
          to mean new, and tax or delivery costs are not presumed to be
          included unless the source specifies them.
        </p>

        <h3>Price history and forecasts</h3>
        <p>
          The system uses stored price observations to present historical
          information where sufficient data is available. Forecasts are
          estimates and are not guaranteed future prices.
        </p>
        <ul>
          <li>When enough comparable observations exist across at least 28 days and the latest observation is recent, the implementation can use bounded log-linear regression.</li>
          <li>When sufficient observations are unavailable, an illustrative depreciation estimate may be calculated from a dated price anchor.</li>
          <li>The forecast contains 13 weekly points.</li>
          <li>Illustrative forecast bands are not statistical confidence intervals.</li>
        </ul>

        <h3>Pricing limitations</h3>
        <p>
          Retailer listings represent advertised asking prices rather than
          confirmed transaction prices. Marketplace averages are reference
          values and should not be treated as guaranteed purchase offers.
          Price research is not a live price feed.
        </p>
      </DocSection>

      <DocSection id="ai" number="08" title="Artificial intelligence">
        <h3>AI provider and model</h3>
        <p>
          CellSense AI integrates the NVIDIA API to access the
          <strong> Google Gemma 4 31B IT </strong>
          model. The backend manages requests to the AI provider and
          returns generated responses to the frontend.
        </p>

        <h3>AI functionality</h3>
        <ul>
          <li>Conversational smartphone assistance.</li>
          <li>Natural-language interpretation of smartphone requirements.</li>
          <li>Product recommendations based on available catalogue context.</li>
          <li>Explanations of smartphone specifications and features.</li>
          <li>Summaries of submitted user reviews.</li>
        </ul>

        <h3>Context handling</h3>
        <p>
          The backend can provide relevant catalogue information and
          recent conversation context to the AI model. This helps the
          assistant respond to smartphone-related questions using
          available application data.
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
            <thead>
              <tr><th>Table</th><th>Purpose and key fields</th></tr>
            </thead>
            <tbody>
              <tr>
                <td><code>cellsense_catalog</code></td>
                <td>
                  Phone ID, name, brand, image, release date, specifications,
                  external source identifiers, RAM/storage options, 5G flag,
                  verification status, reference price, price provenance,
                  retailer offers, price history and archive flag.
                </td>
              </tr>
              <tr>
                <td><code>cellsense_profiles</code></td>
                <td>
                  Anonymous user's UUID, JSON personal data and last update
                  timestamp.
                </td>
              </tr>
              <tr>
                <td><code>cellsense_reviews</code></td>
                <td>
                  Review ID, user UUID, phone ID, rating, review body and
                  creation timestamp. One review per user and phone is
                  enforced.
                </td>
              </tr>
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
            <thead>
              <tr><th>Method</th><th>Route</th><th>Purpose</th></tr>
            </thead>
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
          attempts to load the catalogue. These endpoints report service
          availability; provider integrations are validated through their
          respective application workflows and integration tests.
        </p>
      </DocSection>

      <DocSection id="setup" number="12" title="Installation and configuration">
        <h3>Prerequisites</h3>
        <ul>
          <li>Node.js 22.12 or newer.</li>
          <li>npm.</li>
          <li>A code editor such as Visual Studio Code.</li>
          <li>Optional Supabase project for cloud data and anonymous sessions.</li>
          <li>Provider credentials for NVIDIA, MobileAPI and PricesAPI integrations.</li>
        </ul>

        <h3>Install the frontend</h3>
        <Code>npm ci{"\n"}npm run dev</Code>

        <h3>Install and start the backend</h3>
        <Code>cd backend{"\n"}npm ci{"\n"}npm start</Code>

        <p>
          Run the frontend and backend in separate terminals. The frontend
          development server normally opens at <code>http://localhost:5173</code>;
          the backend defaults to port <code>5000</code>. Runtime configuration
          is supplied through the environment variables listed below.
        </p>

        <h3>Frontend environment</h3>
        <Code>VITE_API_URL=http://localhost:5000{"\n"}VITE_SUPABASE_URL=SUPABASE_PROJECT_URL{"\n"}VITE_SUPABASE_ANON_KEY=SUPABASE_ANON_KEY</Code>

        <h3>Backend environment</h3>
        <Code>NODE_ENV=development{"\n"}PORT=5000{"\n"}DATA_MODE=snapshot{"\n"}SUPABASE_URL=SUPABASE_PROJECT_URL{"\n"}SUPABASE_SERVICE_ROLE_KEY=SUPABASE_SERVICE_ROLE_KEY{"\n"}NVIDIA_API_KEY=NVIDIA_KEY{"\n"}MOBILE_API_KEY=MOBILE_API_KEY{"\n"}PRICES_API_KEY=PRICES_API_KEY{"\n"}ALLOWED_ORIGINS=http://localhost:5173</Code>

        <p>
          The backend supports snapshot and Supabase data modes. Snapshot
          mode supports catalogue browsing without a Supabase connection.
          Supabase mode uses the configured project URL and service-role key.
          Enable anonymous sign-ins in Supabase when cloud-based anonymous
          sessions are required.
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
        <Code>npm run build{"\n"}npm run lint{"\n"}npm --prefix backend test</Code>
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
          Configure the backend service-role key as a server-side environment
          variable on Render. Configure the public project URL and anon key
          in the frontend only when frontend Supabase access is enabled.
          Keep service-role credentials out of frontend configuration and
          source control.
        </p>

        <h3>Current deployment addresses recorded for this project</h3>
        <ul>
          <li>Frontend: <a href="https://cell-sense-ai.vercel.app/" target="_blank" rel="noreferrer">cell-sense-ai.vercel.app</a></li>
          <li>Backend: <a href="https://cellsense-ai.onrender.com" target="_blank" rel="noreferrer">cellsense-ai.onrender.com</a></li>
          <li>Health endpoint: <a href="https://cellsense-ai.onrender.com/api/health" target="_blank" rel="noreferrer">/api/health</a></li>
        </ul>
      </DocSection>

      <DocSection id="testing" number="14" title="Testing and validation">
        <h3>Automated validation</h3>
        <p>
          Validation includes a successful frontend production build, ESLint
          checks and backend automated tests. The backend test suite reports
          47 passing tests. Database validation covers schema behaviour,
          profile ownership, access restrictions and review rating constraints.
        </p>

        <h3>Integration and browser validation</h3>
        <p>
          The completed integration checks include NVIDIA API authentication
          and Gemma 4 31B IT responses, MobileAPI.dev model discovery and
          catalogue persistence to Supabase, PricesAPI integration, and
          Supabase database connectivity. Browser smoke testing was also
          completed successfully.
        </p>

        <h3>Functional acceptance criteria</h3>
        <div className="doc-table-wrap">
          <table>
            <thead>
              <tr><th>ID</th><th>Test area</th><th>Acceptance criteria</th></tr>
            </thead>
            <tbody>
              <tr><td>AT-01</td><td>Navigation</td><td>The homepage provides access to Explore, Compare, My Space and About, and each destination loads successfully.</td></tr>
              <tr><td>AT-02</td><td>Catalogue search</td><td>A model already stored in the catalogue returns matching local results.</td></tr>
              <tr><td>AT-03</td><td>Partial search</td><td>A partial model query, such as <code>iph</code>, returns relevant matching results.</td></tr>
              <tr><td>AT-04</td><td>External model discovery</td><td>A submitted model not found locally can be retrieved through MobileAPI when the integration is configured, then stored in Supabase.</td></tr>
              <tr><td>AT-05</td><td>Product imagery</td><td>Each catalogue item displays an appropriate product image or a clear placeholder when a suitable image is unavailable.</td></tr>
              <tr><td>AT-06</td><td>Price retrieval</td><td>PricesAPI results match the requested model and storage variant and expose the available source and date information.</td></tr>
              <tr><td>AT-07</td><td>Device comparison</td><td>Comparison results present available specifications accurately and identify unavailable information without fabricating values.</td></tr>
              <tr><td>AT-08</td><td>AI assistant</td><td>The assistant returns a response through the NVIDIA integration and handles unavailable-provider conditions gracefully.</td></tr>
              <tr><td>AT-09</td><td>Personal state</td><td>Favorites remain available after a page reload in the supported persistence mode.</td></tr>
              <tr><td>AT-10</td><td>Anonymous sessions</td><td>When Supabase is configured, an anonymous session can synchronize the associated profile state.</td></tr>
              <tr><td>AT-11</td><td>Review submission</td><td>An authenticated anonymous session can submit a valid review, subject to the application's validation rules.</td></tr>
              <tr><td>AT-12</td><td>Responsive layout</td><td>Core pages remain usable at narrow mobile viewport widths without unintended horizontal overflow.</td></tr>
            </tbody>
          </table>
        </div>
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
        </ul>

        <h3>Recommended future improvements</h3>
        <ul>
          <li>Expand manufacturer verification across the active catalogue.</li>
          <li>Collect comparable dated retailer observations regularly to build genuine price histories.</li>
          <li>Add regional market support while keeping country, currency and variant data separate.</li>
          <li>Improve image identity checks and record image licensing/source information.</li>
          <li>Add recoverable user accounts if cross-device continuity becomes a requirement.</li>
          <li>Expand review coverage and make review sample sizes prominent.</li>
          <li>Extend accessibility evaluation and responsive-design coverage across additional devices and browsers.</li>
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
          reliable operation of external integrations. The project provides a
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

