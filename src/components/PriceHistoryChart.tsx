import { useState } from "react";
import {
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  ComposedChart,
  Legend,
} from "recharts";
interface Point {
  date: string;
  price: number;
  low?: number;
  high?: number;
  kind?: string;
}
export interface Trend {
  history: Point[];
  forecast: Point[];
  observations?: Point[];
  method: string;
  confidence: string;
  recommendation: string;
  kind?: string;
  anchorDate?: string;
  variant?: string;
}
export default function PriceHistoryChart({ trend }: { trend: Trend }) {
  const [days, setDays] = useState(90),
    [forecast, setForecast] = useState(true);
  const anchor = Date.parse(trend.anchorDate || "");
  const history = trend.history.filter(
    (p) => Date.parse(p.date) >= anchor - days * 86400000,
  );
  const points = new Map<string, {date:string;price:number|null;observed:number|null;forecast:number|null;range:number[]|null}>();
  const point=(date:string)=>{
    let p=points.get(date);
    if(!p){p={date,price:null,observed:null,forecast:null,range:null};points.set(date,p)}
    return p;
  };
  for(const p of history) point(p.date).price=p.price;
  for(const p of trend.observations || []) {
    if(Date.parse(p.date)>=anchor-days*86400000)point(p.date).observed=p.price;
  }
  if(forecast)for(const p of trend.forecast){
    const target=point(p.date);target.forecast=p.price;target.range=[p.low ?? p.price,p.high ?? p.price];
  }
  const data=[...points.values()].sort((a,b)=>a.date.localeCompare(b.date));
  if (!data.length)
    return (
      <p className="empty-state">
        No dated price anchor is available for this phone.
      </p>
    );
  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-5">
        <label className="text-sm">
          History window{" "}
          <select
            aria-label="History window"
            className="p-2 bg-violet-50 rounded-lg"
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
          >
            <option value={30}>30 days</option>
            <option value={90}>90 days</option>
            <option value={365}>1 year</option>
            <option value={3650}>All dates</option>
          </select>
        </label>
        <label className="text-sm flex items-center gap-2">
          <input
            type="checkbox"
            checked={forecast}
            onChange={(e) => setForecast(e.target.checked)}
          />{" "}
          Show forecast
        </label>
        <span className="pill">
          {trend.kind === "observed" ? "Observed history" : "Estimated history"}{" "}
          · USD
        </span>
      </div>
      <div
        className="h-80"
        role="img"
        aria-label={`Price chart: ${trend.kind || "estimated"} history and optional forecast in USD`}
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ left: 5, right: 15, top: 10, bottom: 10 }}
          >
            <CartesianGrid vertical={false} stroke="#eee8f5" />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 10 }}
              tickFormatter={(v) =>
                new Date(v).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  timeZone: "UTC",
                })
              }
            />
            <YAxis
              width={60}
              tick={{ fontSize: 11 }}
              tickFormatter={(v) => `$${v}`}
              domain={["auto", "auto"]}
            />
            <Tooltip
              labelFormatter={(v) => String(v)}
              formatter={(v, name) => [
                Array.isArray(v)
                  ? `$${v[0]} – $${v[1]}`
                  : `$${Number(v).toFixed(2)}`,
                name,
              ]}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Area
              dataKey="range"
              name="Scenario range"
              fill="#e8defb"
              stroke="none"
            />
            <Line
              dataKey="price"
              name={trend.kind === "observed" ? "Observed" : "Estimated"}
              stroke="#7042c3"
              strokeWidth={3}
              dot={trend.kind === "observed"}
            />
            {trend.kind !== "observed" && <Line dataKey="observed" name="Observed price" stroke="#2b805c" strokeWidth={0} dot={{r:5}} isAnimationActive={false} />}
            <Line
              dataKey="forecast"
              name="Forecast"
              stroke="#ae91d3"
              strokeDasharray="5 5"
              strokeWidth={2}
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs text-muted leading-relaxed mt-3">
        Anchor: {trend.anchorDate} · {trend.variant}. Method: {trend.method}.
        Confidence: {trend.confidence}. Range is an assumption-based scenario,
        not a statistical confidence interval.
      </p>
      <details className="mt-4 text-sm">
        <summary className="text-primary cursor-pointer">
          View chart data
        </summary>
        <div className="max-h-60 overflow-auto mt-3">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th>Date</th>
                <th>USD</th>
                <th>Basis</th>
              </tr>
            </thead>
            <tbody>
              {[...history, ...(forecast ? trend.forecast : [])].map((p, i) => (
                <tr key={i}>
                  <td>{p.date}</td>
                  <td>${p.price.toFixed(2)}</td>
                  <td>{p.kind || trend.kind}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
