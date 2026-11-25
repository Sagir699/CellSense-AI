const DAY = 86400000;
export function priceTrend(phone, observations = [], now = new Date()) {
  const series = new Map();
  for (const p of observations) {
    if (
      p.kind !== "observed" ||
      !p.series_key ||
      !(p.price > 0) ||
      !Number.isFinite(Date.parse(p.date)) ||
      Date.parse(p.date) > +now
    )
      continue;
    const arr = series.get(p.series_key) || [];
    arr.push(p);
    series.set(p.series_key, arr);
  }
  const groups = [...series.entries()].sort(
    (a, b) => b[1].length - a[1].length,
  );
  const [seriesKey, items] = groups[0] || [null, []];
  const daily = new Map(
    items
      .sort((a, b) => Date.parse(a.date) - Date.parse(b.date))
      .map((p) => [p.date.slice(0, 10), p]),
  );
  const observed = [...daily.values()];
  const base = Number(observed.at(-1)?.price ?? phone.reference_price);
  if (!(base > 0) || !Number.isFinite(base))
    return {
      history: [],
      forecast: [],
      method: "unavailable",
      confidence: "unavailable",
      recommendation: "No reliable price anchor is available for this model.",
    };
  const anchorDate = observed.at(-1)?.date || phone.price_date;
  if (!anchorDate || !Number.isFinite(Date.parse(anchorDate)) || Date.parse(anchorDate) > +now)
    return {
      history: [],
      forecast: [],
      method: "unavailable",
      confidence: "unavailable",
      recommendation: "No dated price anchor available.",
    };
  const anchor = new Date(anchorDate),
    ageDays = (+now - +anchor) / DAY;
  const enough =
    observed.length >= 4 &&
    (Date.parse(observed.at(-1).date) - Date.parse(observed[0].date)) / DAY >=
      28 &&
    ageDays <= 30;
  let rate = -0.0015,
    method = "assumed weekly depreciation of 0.15%; illustrative estimate",
    confidence = "low";
  if (enough) {
    const xs = observed.map((p) => (Date.parse(p.date) - +anchor) / DAY),
      ys = observed.map((p) => Math.log(p.price));
    const mx = xs.reduce((a, b) => a + b) / xs.length,
      my = ys.reduce((a, b) => a + b) / ys.length;
    const slope =
      xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) /
      xs.reduce((s, x) => s + (x - mx) ** 2, 0);
    rate = Math.max(-0.03, Math.min(0.03, Math.exp(slope * 7) - 1));
    method =
      "bounded log-linear regression on one comparable daily price series";
    confidence = "limited";
  }
  const estimated =
    observed.length >= 2
      ? []
      : Array.from({ length: 13 }, (_, i) => ({
          date: new Date(+anchor - (12 - i) * 7 * DAY)
            .toISOString()
            .slice(0, 10),
          price: Math.round((base / Math.pow(1 + rate, 12 - i)) * 100) / 100,
          kind: "estimated",
        })).filter((p) => !phone.release_date || p.date >= phone.release_date);
  // Forecast is anchored to the observation date, never silently re-dated to today.
  const forecast = Array.from({ length: 13 }, (_, i) => {
    const price = Math.round(base * Math.pow(1 + rate, i) * 100) / 100;
    return {
      date: new Date(+anchor + i * 7 * DAY).toISOString().slice(0, 10),
      price,
      low: Math.round(price * (0.85 - i * 0.005) * 100) / 100,
      high: Math.round(price * (1.15 + i * 0.005) * 100) / 100,
      kind: "forecast",
    };
  });
  return {
    history: observed.length >= 2 ? observed : estimated,
    observations: observed,
    forecast,
    method,
    confidence,
    seriesKey,
    anchorDate,
    ageDays: Math.round(ageDays),
    variant: phone.price_variant,
    kind: observed.length >= 2 ? "observed" : "estimated",
    recommendation:
      ageDays > 30
        ? "The price anchor is stale. Check a current listing before deciding."
        : enough
          ? rate < -0.005
            ? "Prices in this comparable series are declining. Waiting may help if your purchase is flexible."
            : "There is no strong observed reason to delay a purchase that meets your needs."
          : "Insufficient comparable observations to call a best buying date. The forecast is a low-confidence scenario, not a guaranteed saving.",
  };
}
