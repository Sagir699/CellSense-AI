import { useEffect, useState } from "react";
import {
  ArrowRight,
  Sparkles,
  Search,
  SlidersHorizontal,
  GitCompareArrows,
  TrendingDown,
  ShieldCheck,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { getPhones, type Phone } from "../services/phoneApi";
import PhoneCard from "../components/PhoneCard";
import { searched } from "../services/personal";
export default function Home() {
  const [phones, setPhones] = useState<Phone[]>([]),
    [query, setQuery] = useState(""),
    [error, setError] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    getPhones()
      .then(setPhones)
      .catch((e) => setError(e.message));
  }, []);
  return (
    <main>
      <section className="hero shell">
        <div className="hero-copy">
          <div className="pill">
            <span className="status-dot" /> A LITTLE INTELLIGENCE. A BETTER
            CHOICE.
          </div>
          <h1>
            Your next phone.
            <br />
            <span>A smarter decision.</span>
          </h1>
          <p className="hero-description">
            Less spec overload. More confidence. Discover the phone that fits
            your life, with a little help from AI.
          </p>
          <form
            className="hero-search"
            onSubmit={(e) => {
              e.preventDefault();
              searched(query);
              navigate(`/explore?q=${encodeURIComponent(query)}`);
            }}
          >
            <Search size={21} />
            <input
              aria-label="Describe your ideal phone"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="A great camera phone under $500…"
            />
            <button aria-label="Search phones">
              <ArrowRight size={20} />
            </button>
          </form>
          <div className="suggested">
            <span>TRY ASKING</span>
            {["108MP camera", "Long battery life", "5G under $500"].map((q) => (
              <Link key={q} to={`/explore?q=${encodeURIComponent(q)}`}>
                {q} <ArrowRight size={12} />
              </Link>
            ))}
          </div>
          <div className="hero-proof">
            <span>
              <ShieldCheck size={16} /> Sources you can inspect
            </span>
            <span>
              <Sparkles size={16} /> Recommendations for you
            </span>
          </div>
        </div>
        <div className="hero-art">
          <div className="art-orbit" />
          <img
            src="/branding/hero.webp"
            alt="Lavender smartphone concept collection"
          />
          <div className="floating-note">
            <span className="note-icon">
              <Sparkles size={20} />
            </span>
            <div>
              <b>Find your kind of phone.</b>
              <small>Your needs. Your budget. Your choice.</small>
            </div>
          </div>
          <span className="art-caption">
            SMARTER DISCOVERY, BEAUTIFULLY SIMPLE
          </span>
        </div>
      </section>
      <div className="brand-strip shell">
        <span>EXPLORE YOUR FAVORITES</span>
        {[...new Set(phones.map((p) => p.brand))]
          .filter((b) =>
            [
              "Apple",
              "Samsung",
              "Google",
              "Xiaomi",
              "OnePlus",
              "TECNO",
            ].includes(b),
          )
          .map((b) => (
            <Link key={b} to={`/explore?brand=${b}`}>
              {b}
            </Link>
          ))}
      </div>
      <section className="shell section-space">
        <div className="section-heading">
          <div>
            <p className="eyebrow">A GOOD PLACE TO START</p>
            <h2>Meet your next upgrade.</h2>
            <p>Explore the details. Compare what matters.</p>
          </div>
          <Link className="text-link" to="/explore">
            Explore all phones <ArrowRight size={18} />
          </Link>
        </div>
        {error ? (
          <p role="alert">{error}</p>
        ) : !phones.length ? (
          <p>Loading your catalogue…</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 546, 517, 437]
              .map((id) => phones.find((p) => p.id === id))
              .filter((p): p is Phone => !!p)
              .map((phone) => (
                <PhoneCard key={phone.id} phone={phone} />
              ))}
          </div>
        )}
      </section>
      <section className="shell feature-grid">
        <div>
          <SlidersHorizontal />
          <h3>Find your fit</h3>
          <p>
            Search in your own words, then fine-tune by brand, memory and
            battery.
          </p>
        </div>
        <div>
          <GitCompareArrows />
          <h3>See the differences</h3>
          <p>
            Compare up to four phones side by side, with AI to explain the
            tradeoffs.
          </p>
        </div>
        <div>
          <TrendingDown />
          <h3>Understand the price</h3>
          <p>
            Explore dated prices, estimated trends and the evidence behind them.
          </p>
        </div>
      </section>
      <section className="shell ai-banner">
        <img src="/branding/assistant.webp" alt="CellSense assistant" />
        <div>
          <p className="eyebrow">YOUR PERSONAL PHONE EXPERT</p>
          <h2>
            Still deciding?
            <br />
            Let's figure it out together.
          </h2>
          <p>Tell CellSense what you love. Find out what fits.</p>
          <Link to="/ai-chat" className="button-primary">
            Talk to CellSense <Sparkles size={17} />
          </Link>
        </div>
      </section>
    </main>
  );
}
