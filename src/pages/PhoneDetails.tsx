import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Heart, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import PhoneImage from "../components/PhoneImage";
import PriceHistoryChart, { type Trend } from "../components/PriceHistoryChart";
import type { Phone } from "../services/phoneApi";
import {
  favorite,
  usePersonal,
  viewed,
  authHeaders,
} from "../services/personal";
import { askAI } from "../services/aiApi";
const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
interface Offer {
  id: number;
  retailer: string;
  price_usd: number;
  product_url: string;
  variant: string;
  last_checked: string;
  availability?: string;
}
interface Review {
  id: number;
  rating: number;
  body: string;
  created_at: string;
}
async function get(path: string) {
  const r = await fetch(`${API}${path}`);
  if (!r.ok) throw new Error("Unable to load this information. Please retry.");
  return r.json();
}
export default function PhoneDetails() {
  const { id } = useParams(),
    { personal } = usePersonal();
  const [phone, setPhone] = useState<Phone | null>(null),
    [offers, setOffers] = useState<Offer[]>([]),
    [trend, setTrend] = useState<Trend | null>(null),
    [reviews, setReviews] = useState<Review[]>([]),
    [summary, setSummary] = useState(""),
    [insight, setInsight] = useState(""),
    [rating, setRating] = useState(5),
    [body, setBody] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [reviewError, setReviewError] = useState("");
  useEffect(() => {
    let alive = true;
    // Clear stale results while fetching the newly selected route.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPhone(null);
    setError("");
    setSummary("");
    setInsight("");
    setBody("");
    setReviewError("");
    Promise.all([
      get(`/api/phones/${id}`),
      get(`/api/phones/${id}/prices`),
      get(`/api/phones/${id}/price-history`),
      get(`/api/phones/${id}/reviews`),
    ])
      .then(([p, o, t, r]) => {
        if (alive) {
          setPhone(p.phone);
          setOffers(o.offers);
          setTrend(t);
          setReviews(r.reviews);
          viewed(p.phone.id);
        }
      })
      .catch((e) => {
        if (alive) setError(e.message);
      });
    return () => {
      alive = false;
    };
  }, [id]);
  if (error)
    return (
      <main className="shell section-space">
        <p role="alert">{error}</p>
        <Link to="/explore">Return to catalogue</Link>
      </main>
    );
  if (!phone)
    return <main className="shell section-space">Loading phone details…</main>;
  return (
    <main className="shell section-space">
      <Link to="/explore" className="text-link">
        ← Back to phones
      </Link>
      <section className="detail-hero">
        <div className="detail-image">
          <PhoneImage
            src={phone.image}
            name={phone.name}
            className="h-80 w-full"
          />
        </div>
        <div>
          <p className="eyebrow">{phone.brand}</p>
          <h1 className="page-title">{phone.name}</h1>
          <p className="mt-4 text-muted">
            {phone.specs?.processor || "Processor details pending"} ·{" "}
            {phone.specs?.display || "Display details pending"}
          </p>
          <div className="detail-price">
            <b>
              {phone.estimatedPrice
                ? `$${phone.estimatedPrice.toLocaleString()}`
                : "Price unavailable"}
            </b>
            <p>
              {phone.priceBasis || "No reliable price anchor"}
              {phone.priceDate && ` · ${phone.priceDate}`}
            </p>
            <small>{phone.priceVariant}</small>
            {phone.priceSource && (
              <a href={phone.priceSource} target="_blank" rel="noreferrer">
                Inspect price source ↗
              </a>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              className="button-primary"
              onClick={() => favorite(phone.id)}
              aria-pressed={personal.favorites.includes(phone.id)}
            >
              <Heart size={16} />
              {personal.favorites.includes(phone.id)
                ? "Saved to favorites"
                : "Save to favorites"}
            </button>
            <Link className="button-secondary" to="/explore">
              Compare with another phone
            </Link>
          </div>
        </div>
      </section>
      <section className="detail-panel">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE DETAILS THAT MATTER</p>
            <h2>Know your phone.</h2>
          </div>
          {phone.specSource && (
            <a
              className="text-link"
              href={phone.specSource}
              target="_blank"
              rel="noreferrer"
            >
              Manufacturer specifications ↗
            </a>
          )}
        </div>
        <p className="text-xs text-muted mb-5">
          {phone.verification}. Regional configurations may differ.
        </p>
        <div className="spec-grid">
          {Object.entries(phone.specs || {})
            .filter(
              ([key]) => !["ram_gb", "storage_gb", "battery_mah"].includes(key),
            )
            .map(([key, value]) => (
              <div key={key}>
                <span>{key.replaceAll("_", " ")}</span>
                <b>{value || "Not available"}</b>
              </div>
            ))}
        </div>
      </section>
      <section className="detail-panel">
        <h2>Price, in perspective.</h2>
        <p className="text-muted text-sm mt-2 mb-6">
          Inspect the evidence before deciding when to buy.
        </p>
        {trend && <PriceHistoryChart trend={trend} />}
        <div className="buying-note">
          <Sparkles size={20} />
          <div>
            <b>Buying guidance</b>
            <p>{trend?.recommendation}</p>
          </div>
        </div>
      </section>
      <section className="detail-panel">
        <h2>Retailer observations</h2>
        <p className="text-sm text-muted mt-3">
          Dated listings for a specific condition and variant. Availability and
          checkout prices can change.
        </p>
        {!offers.length ? (
          <p className="empty-state mt-6">
            No verified retailer offer is available for this model.
          </p>
        ) : (
          offers.map((o) => (
            <div className="offer-row" key={o.id}>
              <div>
                <b>{o.retailer}</b>
                <p>{o.variant}</p>
                <small>
                  Checked {o.last_checked} · {o.availability}
                </small>
              </div>
              <b>${o.price_usd.toFixed(2)}</b>
              <a
                className="button-secondary"
                target="_blank"
                rel="noreferrer"
                href={
                  /^https:\/\//.test(o.product_url) ? o.product_url : undefined
                }
              >
                View listing ↗
              </a>
            </div>
          ))
        )}
      </section>
      <section className="detail-panel">
        <h2>Ask about this phone</h2>
        <button
          className="button-primary mt-5"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              setInsight(
                (
                  await askAI(
                    `Explain the strengths, limitations and suitable users of ${phone.name}. Use only retrieved specifications.`,
                    [phone.id],
                  )
                ).answer,
              );
            } catch (e) {
              setInsight(String(e));
            } finally {
              setBusy(false);
            }
          }}
        >
          <Sparkles size={16} />
          {busy ? "Working…" : "Explain the tradeoffs"}
        </button>
        <div className="mt-5 text-sm leading-relaxed">
          <ReactMarkdown>{insight}</ReactMarkdown>
        </div>
      </section>
      <section className="detail-panel">
        <h2>Real experiences, clearer insights.</h2>
        <p className="text-sm text-muted mt-3">
          {reviews.length} submitted reviews. Reviews are user opinions, not
          verified tests.
        </p>
        <button
          className="button-secondary mt-5"
          disabled={busy || !reviews.length}
          onClick={async () => {
            setBusy(true);
            try {
              const r = await fetch(`${API}/api/phones/${id}/review-summary`, {
                method: "POST",
              });
              if (!r.ok) throw new Error("Summary unavailable");
              setSummary((await r.json()).summary);
            } catch (e) {
              setSummary(String(e));
            } finally {
              setBusy(false);
            }
          }}
        >
          Summarize reviews
        </button>
        {summary && (
          <div className="buying-note">
            <ReactMarkdown>{summary}</ReactMarkdown>
          </div>
        )}
        {reviews.map((r) => (
          <article key={r.id} className="review">
            <b>{r.rating} / 5</b>
            <p>{r.body}</p>
            <small>{new Date(r.created_at).toLocaleDateString()}</small>
          </article>
        ))}
        <form
          className="review-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setReviewError("");
            try {
              const r = await fetch(`${API}/api/phones/${id}/reviews`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  ...(await authHeaders()),
                },
                body: JSON.stringify({ rating, body }),
              });
              const result = await r.json();
              if (!r.ok)
                throw new Error(result.error || "Could not save review");
              setBody("");
              setSummary("");
              setReviews((await get(`/api/phones/${id}/reviews`)).reviews);
            } catch (e) {
              setReviewError(
                e instanceof Error ? e.message : "Could not save review",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <h3>Share your experience</h3>
          <label>
            Rating{" "}
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} / 5
                </option>
              ))}
            </select>
          </label>
          <textarea
            aria-label="Your review"
            required
            minLength={10}
            maxLength={2000}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="What worked well? What could be better?"
          />
          <button className="button-primary" disabled={busy}>
            Save review
          </button>
          {reviewError && (
            <p role="alert" className="text-red-700 text-sm">
              {reviewError}
            </p>
          )}
          <small>
            One review per phone per anonymous session. Submitting again updates
            your review.
          </small>
        </form>
      </section>
    </main>
  );
}
