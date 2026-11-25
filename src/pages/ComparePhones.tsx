import PhoneImage from "../components/PhoneImage";
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { askAI } from "../services/aiApi";
import { ArrowLeft, GitCompareArrows } from "lucide-react";
import { getPhones, type Phone } from "../services/phoneApi";

export default function ComparePhones() {
  const [analysis, setAnalysis] = useState("");
  const [busy, setBusy] = useState(false);
  const [focus, setFocus] = useState("overall value");
  const [params] = useSearchParams();
  const [phones, setPhones] = useState<Phone[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getPhones()
      .then(setPhones)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const ids = (params.get("ids") || "")
    .split(",")
    .map(Number)
    .filter((id) => Number.isInteger(id) && id > 0);

  const selectedPhones = ids
    .map((id) => phones.find((phone) => phone.id === id))
    .filter((phone): phone is Phone => Boolean(phone))
    .slice(0, 4);

  const rows = [
    { label: "Processor", key: "processor" },
    { label: "RAM", key: "ram" },
    { label: "Storage", key: "storage" },
    { label: "Display", key: "display" },
    { label: "Camera", key: "camera" },
    { label: "Battery", key: "battery" },
    { label: "Operating System", key: "operating_system" },
  ] as const;

  return (
    <main className="min-h-screen bg-lavender px-5 py-10">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 text-primary"
        >
          <ArrowLeft size={18} />
          Back to Explore
        </Link>

        <div className="mt-8 mb-8">
          <div className="flex items-center gap-3">
            <GitCompareArrows className="text-primary" />
            <h1 className="text-3xl font-bold text-dark">
              Compare Smartphones
            </h1>
          </div>
          <p className="mt-2 text-muted">
            Compare device specifications side by side.
          </p>
        </div>

        {loading && <p>Loading comparison...</p>}
        {error && <p className="text-red-600">{error}</p>}

        {!loading &&
          !error &&
          (selectedPhones.length < 2 ? (
            <div className="rounded-2xl bg-white p-8 text-center">
              <p>Select two to four devices to compare.</p>
              <Link to="/explore" className="mt-4 inline-block text-primary">
                Explore Phones
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-3xl bg-white shadow-sm">
              <table className="w-full min-w-[580px] text-left">
                <thead>
                  <tr className="border-b">
                    <th className="p-5">Specification</th>
                    {selectedPhones.map((phone) => (
                      <th key={phone.id} className="p-5">
                        <PhoneImage
                          src={phone.image}
                          name={phone.name}
                          className="h-28 w-28"
                        />
                        <p className="text-sm font-normal text-primary">
                          {phone.brand}
                        </p>
                        <p className="font-semibold text-dark">{phone.name}</p>
                        <p className="text-xs">
                          Reference estimate:{" "}
                          {phone.estimatedPrice != null
                            ? `$${phone.estimatedPrice}`
                            : "Unavailable"}
                        </p>
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row) => (
                    <tr key={row.key} className="border-b last:border-0">
                      <th className="p-5 text-sm font-medium text-muted">
                        {row.label}
                      </th>
                      {selectedPhones.map((phone) => (
                        <td key={phone.id} className="p-5 text-sm text-dark">
                          {phone.specs?.[row.key] || "Not available"}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        {selectedPhones.length >= 2 && (
          <section className="mt-5 rounded-2xl bg-white p-5">
            <select value={focus} onChange={(e) => setFocus(e.target.value)}>
              {[
                "overall value",
                "camera",
                "gaming",
                "battery",
                "price",
                "display",
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
            <button
              disabled={busy}
              className="ml-3 rounded-xl bg-primary px-4 py-2 text-white"
              onClick={async () => {
                setBusy(true);
                try {
                  setAnalysis(
                    (
                      await askAI(
                        `Compare ${selectedPhones.map((p) => p.name).join(" and ")} for ${focus}. Reference estimates only: ${selectedPhones.map((p) => `${p.name}: USD ${p.estimatedPrice ?? "unknown"}`).join("; ")}. Do not treat estimates as offers.`,
                        selectedPhones.map((p) => p.id),
                      )
                    ).answer,
                  );
                } catch (e) {
                  setAnalysis(String(e));
                } finally {
                  setBusy(false);
                }
              }}
            >
              {busy ? "Analyzing…" : "AI comparison"}
            </button>
            <p className="mt-4 whitespace-pre-wrap">{analysis}</p>
          </section>
        )}
      </div>
    </main>
  );
}
