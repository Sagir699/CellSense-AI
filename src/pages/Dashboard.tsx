import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPhones, type Phone } from "../services/phoneApi";
import {
  usePersonal,
  updatePersonal,
  clearPersonal,
} from "../services/personal";
import PhoneCard from "../components/PhoneCard";
export default function Dashboard() {
  const { personal, sessionStatus } = usePersonal();
  const [phones, setPhones] = useState<Phone[]>([]),
    [error, setError] = useState("");
  useEffect(() => {
    getPhones()
      .then(setPhones)
      .catch((e) => setError(e.message));
  }, []);
  const brands = personal.favorites
    .concat(personal.recent)
    .map((id) => phones.find((p) => p.id === id)?.brand);
  const recommended = phones
    .filter(
      (p) =>
        (!personal.budget ||
          (p.estimatedPrice != null &&
            p.estimatedPrice <= Number(personal.budget))) &&
        !personal.favorites.includes(p.id),
    )
    .sort((a, b) => {
      const affinity = (p: Phone) =>
        brands.filter((b) => b === p.brand).length * 10 +
        (p.specSource ? 3 : 0) +
        (personal.purpose === "battery"
          ? (p.specs?.battery_mah || 0) / 1000
          : personal.purpose === "gaming"
            ? (p.specs?.ram_gb || 0) / 4
            : 0);
      return affinity(b) - affinity(a);
    })
    .slice(0, 4);
  return (
    <main className="shell section-space">
      <p className="eyebrow">YOUR SPACE</p>
      <h1 className="page-title">A shortlist, made for you.</h1>
      <p className="text-muted mt-3">
        {sessionStatus}. Anonymous data belongs to this browser session.
      </p>
      {error && <p role="alert">{error}</p>}
      <div className="dashboard-controls">
        <label>
          Budget (USD)
          <input
            type="number"
            min="1"
            value={personal.budget}
            onChange={(e) => updatePersonal({ budget: e.target.value })}
            placeholder="Any budget"
          />
        </label>
        <label>
          What matters most?
          <select
            value={personal.purpose}
            onChange={(e) => updatePersonal({ purpose: e.target.value })}
          >
            <option value="everyday">Everyday use</option>
            <option value="battery">Battery capacity</option>
            <option value="gaming">Gaming / memory</option>
          </select>
        </label>
        <button
          className="button-secondary"
          onClick={() => {
            if (confirm("Clear your saved favorites, history and chat?"))
              clearPersonal();
          }}
        >
          Clear personal data
        </button>
      </div>
      {[
        ["Favorites", personal.favorites],
        ["Recently viewed", personal.recent],
      ].map(([title, ids]) => (
        <section className="section-space" key={String(title)}>
          <h2 className="mb-5">{title}</h2>
          {(ids as number[]).length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {(ids as number[])
                .map((id) => phones.find((p) => p.id === id))
                .filter((p): p is Phone => !!p)
                .slice(0, 12)
                .map((p) => (
                  <PhoneCard key={p.id} phone={p} />
                ))}
            </div>
          ) : (
            <div className="empty-state">
              Your shortlist starts here.{" "}
              <Link to="/explore">Explore phones →</Link>
            </div>
          )}
        </section>
      ))}
      <section>
        <h2 className="mb-2">Recommended for your shortlist</h2>
        <p className="text-muted mb-5">
          Ranked from your saved brands, budget and preference. Battery capacity
          and RAM are simple indicators, not performance tests.
        </p>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {recommended.map((p) => (
            <PhoneCard key={p.id} phone={p} />
          ))}
        </div>
        {!recommended.length && <p>No priced phones match this budget.</p>}
      </section>
      <section className="section-space">
        <h2>Recent searches</h2>
        <div className="flex flex-wrap gap-3 mt-5">
          {personal.searches.map((q) => (
            <Link
              className="pill"
              key={q}
              to={`/explore?q=${encodeURIComponent(q)}`}
            >
              {q}
            </Link>
          ))}
          {!personal.searches.length && (
            <p className="text-muted">Your searches will appear here.</p>
          )}
        </div>
      </section>
    </main>
  );
}
