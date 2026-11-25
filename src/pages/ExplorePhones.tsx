import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal } from "lucide-react";
import { getPhones, type Phone } from "../services/phoneApi";
import PhoneCard from "../components/PhoneCard";
import { searched } from "../services/personal";
const API = import.meta.env.VITE_API_URL || "http://localhost:5000";
export default function ExplorePhones() {
  const [params, setParams] = useSearchParams(),
    navigate = useNavigate();
  const [phones, setPhones] = useState<Phone[]>([]),
    [search, setSearch] = useState(params.get("q") || ""),
    [ids, setIds] = useState<number[] | null>(null),
    [brand, setBrand] = useState(params.get("brand") || ""),
    [budget, setBudget] = useState(""),
    [ram, setRam] = useState(""),
    [storage, setStorage] = useState(""),
    [battery, setBattery] = useState(""),
    [sort, setSort] = useState("default"),
    [selected, setSelected] = useState<number[]>([]),
    [page, setPage] = useState(1),
    [error, setError] = useState(""),
    [providerNotice, setProviderNotice] = useState(""),
    [busy, setBusy] = useState(false),
    [catalogBusy, setCatalogBusy] = useState(true);
  useEffect(() => {
    getPhones()
      .then(rows=>setPhones(current=>[...new Map([...rows,...current].map(p=>[p.id,p])).values()]))
      .catch((e) => setError(e.message))
      .finally(() => setCatalogBusy(false));
  }, []);
  // URL navigation starts a cancellable request and resets its associated UI state.
  useEffect(() => {
    const q = params.get("q") || "";
    // Reset form state when browser navigation changes the external URL.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSearch(q);
    setProviderNotice("");
    setBrand(params.get("brand") || "");
    setPage(1);
    if (!q) {
      setIds(null);
      setBusy(false);
      setError("");
      return;
    }
    const controller = new AbortController();
    setBusy(true);
    setError("");
    fetch(`${API}/api/phones/find?q=${encodeURIComponent(q)}`, {
      signal: controller.signal,
    })
      .then((r) => {
        if (!r.ok) throw new Error("Search unavailable");
        return r.json();
      })
      .then((r) => {
        setIds(r.phones.map((p: Phone) => p.id));
        setPhones(current => [...new Map([...current, ...r.phones].map((p: Phone) => [p.id,p])).values()]);
        const notices: Record<string,string> = {
          "not-configured":"No matching phones found. Extended search is not connected yet.",
          "unavailable":"Extended search is temporarily unavailable. Please try again.",
          "rate-limited":"Extended search is busy. Please try again shortly.",
        };
        setProviderNotice(notices[r.providerStatus] || (r.source === "mobileapi" && r.priceStatus !== "success" ? "Phone details found. A matching current price is not available yet." : ""));
        searched(q);
      })
      .catch((e) => {
        if (e.name !== "AbortError") {
          setIds([]);
          setError(e.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, [params]);
  const options = (key: "ramOptions" | "storageOptions") =>
    [...new Set(phones.flatMap((p) => p[key] || []))].sort((a, b) => a - b);
  const filtered = useMemo(
    () =>
      phones
        .filter(
          (p) =>
            (!ids || ids.includes(p.id)) &&
            (!brand || brand === p.brand) &&
            (!budget ||
              (p.estimatedPrice != null &&
                p.estimatedPrice <= Number(budget))) &&
            (!ram || p.ramOptions?.includes(Number(ram))) &&
            (!storage || p.storageOptions?.includes(Number(storage))) &&
            (!battery || (p.specs?.battery_mah ?? 0) >= Number(battery)),
        )
        .sort((a, b) =>
          sort === "price"
            ? (a.estimatedPrice ?? Infinity) - (b.estimatedPrice ?? Infinity)
            : sort === "battery"
              ? (b.specs?.battery_mah ?? 0) - (a.specs?.battery_mah ?? 0)
              : Number(Boolean(b.specSource)) - Number(Boolean(a.specSource)) ||
                a.name.localeCompare(b.name),
        ),
    [phones, ids, brand, budget, ram, storage, battery, sort],
  );
  return (
    <main className="shell section-space">
      <p className="eyebrow">FIND YOUR NEXT</p>
      <h1 className="page-title">So many phones. One for you.</h1>
      <p className="mt-3 text-muted">
        Start with what matters. We’ll help narrow it down.
      </p>
      <form
        className="catalog-search"
        onSubmit={(e) => {
          e.preventDefault();
          const next = new URLSearchParams(params);
          if (search.trim()) next.set("q", search.trim());
          else next.delete("q");
          setParams(next);
        }}
      >
        <Search size={22} />
        <input
          aria-label="Search smartphones"
          placeholder="Try ‘5G phone under $500’ or ‘108MP camera’"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="button-primary">Search</button>
      </form>
      <div className="catalog-layout">
        <aside className="filter-panel">
          <h2>
            <SlidersHorizontal size={18} /> Refine your search
          </h2>
          <label>
            Brand
            <select
              value={brand}
              onChange={(e) => {
                const next = new URLSearchParams(params);
                if (e.target.value) next.set("brand", e.target.value);
                else next.delete("brand");
                setParams(next);
              }}
            >
              <option value="">All brands</option>
              {[...new Set(phones.map((p) => p.brand))].sort().map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
          <label>
            Maximum reference price (USD)
            <input
              type="number"
              min="0"
              placeholder="Any price"
              value={budget}
              onChange={(e) => {
                setBudget(e.target.value);
                setPage(1);
              }}
            />
          </label>
          <label>
            RAM
            <select
              value={ram}
              onChange={(e) => {
                setRam(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Any RAM</option>
              {options("ramOptions").map((n) => (
                <option value={n} key={n}>
                  {n} GB
                </option>
              ))}
            </select>
          </label>
          <label>
            Storage
            <select
              value={storage}
              onChange={(e) => {
                setStorage(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Any storage</option>
              {options("storageOptions").map((n) => (
                <option value={n} key={n}>
                  {n} GB
                </option>
              ))}
            </select>
          </label>
          <label>
            Battery capacity
            <select
              value={battery}
              onChange={(e) => {
                setBattery(e.target.value);
                setPage(1);
              }}
            >
              <option value="">Any capacity</option>
              {[
                ...new Set(
                  phones
                    .map((p) => p.specs?.battery_mah)
                    .filter((n): n is number => !!n),
                ),
              ]
                .sort((a, b) => a - b)
                .map((n) => (
                  <option value={n} key={n}>
                    {n.toLocaleString()}+ mAh
                  </option>
                ))}
            </select>
          </label>
          <button
            className="text-link"
            onClick={() => {
              setParams({});
              setBrand("");
              setBudget("");
              setRam("");
              setStorage("");
              setBattery("");
              setSort("default");
            }}
          >
            Reset filters
          </button>
          <p className="text-xs text-muted leading-relaxed mt-5">
            Prices show their basis on each card. Missing specifications are
            excluded from feature filters.
          </p>
        </aside>
        <section>
          <div className="results-bar">
            <span>
              {busy || catalogBusy ? "Searching…" : `${filtered.length} phones to explore`}
            </span>
            <select
              aria-label="Sort phones"
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
            >
              <option value="default">Source checked first</option>
              <option value="price">Price: low to high</option>
              <option value="battery">Battery capacity</option>
            </select>
          </div>
          {error && <p role="alert">{error}</p>}
          {providerNotice && <p role="status" className="text-sm text-muted mb-4">{providerNotice}</p>}
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.slice(0, page * 24).map((p) => (
              <div key={p.id}>
                <PhoneCard phone={p} />
                <button
                  className="compare-select"
                  aria-pressed={selected.includes(p.id)}
                  disabled={!selected.includes(p.id) && selected.length === 4}
                  onClick={() =>
                    setSelected((s) =>
                      s.includes(p.id)
                        ? s.filter((id) => id !== p.id)
                        : [...s, p.id],
                    )
                  }
                >
                  {selected.includes(p.id)
                    ? "✓ Added to comparison"
                    : "+ Compare this phone"}
                </button>
              </div>
            ))}
          </div>
          {!busy && !catalogBusy && !filtered.length && (
            <div className="empty-state">
              No matches yet. Try a broader search or{" "}
              <Link to="/ai-chat">ask CellSense</Link>.
            </div>
          )}
          {filtered.length > page * 24 && (
            <button
              className="button-secondary mt-8"
              onClick={() => setPage((p) => p + 1)}
            >
              Load more phones
            </button>
          )}
        </section>
      </div>
      {selected.length > 0 && (
        <div className="comparison-bar">
          <span>{selected.length} / 4 phones selected</span>
          <button
            disabled={selected.length < 2}
            onClick={() => navigate(`/compare?ids=${selected.join(",")}`)}
          >
            Compare now →
          </button>
          <button aria-label="Clear comparison" onClick={() => setSelected([])}>
            ×
          </button>
        </div>
      )}
    </main>
  );
}
