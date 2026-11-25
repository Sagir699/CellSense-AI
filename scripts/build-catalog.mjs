import fs from "node:fs/promises";
const root = new URL("../", import.meta.url);
const manufacturerFacts = JSON.parse(await fs.readFile(new URL("research/manufacturer-facts.json", root), "utf8"));
const imageReplacements = JSON.parse(await fs.readFile(new URL("research/image-replacements.json", root), "utf8"));
const marketResearch = JSON.parse(await fs.readFile(new URL("research/market-references.json", root), "utf8"));
const marketById = new Map(marketResearch.references.map(r => [r.id, r]));
const imageAudit = JSON.parse(await fs.readFile(new URL("research/image-audit.json", root), "utf8"));
const brokenImages = new Set(imageAudit.results.filter(r => r.status !== "reachable").map(r => r.id));
const imageById = new Map(imageReplacements.map(r => [r.id, r]));
const original = JSON.parse(
  await fs.readFile(new URL("backend/catalog.original.json", root), "utf8"),
);
const originalExclusions = JSON.parse(
  await fs.readFile(new URL("backend/demoCatalog.json", root), "utf8"),
).excludedIds;
const aliases = { 413: 517, 433: 427, 207: 68 };
const excluded = new Set([
  ...originalExclusions,
  478,
  103,
  19,
  21,
  14,
  7,
  22,
  143,
  407,
  25,
  431,
  204,
  239,
  241,
  240,
  251,
]);
const specPatches = {
  1: {
    processor: "Apple A17 Pro",
    storage: "128 GB / 256 GB / 512 GB / 1 TB",
    display: "6.1-inch OLED, 2556 × 1179, adaptive refresh up to 120 Hz",
    camera: "48 MP main + 12 MP ultrawide + 12 MP 3x telephoto",
    network_5g: true,
    release_date: "2023-09-22",
    spec_source: "https://support.apple.com/en-us/111829",
    verification:
      "Manufacturer checked: processor, storage, display, cameras and 5G. RAM and mAh remain imported, not confirmed by Apple.",
  },
  517: {
    processor: "MediaTek Dimensity 8300-Ultra",
    ram: "8 GB / 12 GB",
    storage: "256 GB / 512 GB",
    display: "6.67-inch AMOLED, 2712 × 1220, up to 120 Hz",
    camera: "64 MP main + 8 MP ultrawide + 2 MP macro",
    battery: "5000 mAh, 67W charging",
    battery_mah: 5000,
    operating_system: "Xiaomi HyperOS",
    network_5g: true,
    spec_source: "https://www.mi.com/global/product/poco-x6-pro/specs/",
  },
  427: {
    name: "Redmi Note 13 4G",
    processor: "Snapdragon 685",
    ram: "6 GB / 8 GB",
    storage: "128 GB / 256 GB",
    display: "6.67-inch AMOLED, 2400 × 1080, up to 120 Hz",
    camera: "108 MP main + 8 MP ultrawide + 2 MP macro",
    battery: "5000 mAh, 33W charging",
    battery_mah: 5000,
    operating_system: "MIUI 14",
    network_5g: false,
    spec_source: "https://www.mi.com/global/product/redmi-note-13/specs/",
  },
  437: {
    processor: "MediaTek Dimensity 7300-Ultra",
    ram: "8 GB / 12 GB",
    storage: "256 GB / 512 GB",
    display: "6.67-inch AMOLED, 2712 × 1220, up to 120 Hz",
    camera: "200 MP main with OIS + 8 MP ultrawide + 2 MP macro",
    battery: "5110 mAh, 45W charging (global variant)",
    battery_mah: 5110,
    operating_system: "Xiaomi HyperOS",
    network_5g: true,
    spec_source:
      "https://www.mi.com/global/product/redmi-note-14-pro-5g/specs/",
  },
  546: {
    processor: "Google Tensor G4",
    ram: "8 GB",
    storage: "128 GB / 256 GB",
    display: "6.3-inch pOLED, 1080 × 2424, 60–120 Hz",
    camera: "48 MP main with OIS + 13 MP ultrawide",
    battery: "5100 mAh typical",
    battery_mah: 5100,
    operating_system: "Android 15 at launch",
    network_5g: true,
    release_date: "2025-04-10",
    spec_source: "https://store.google.com/us/product/pixel_9a_specs?hl=en-US",
  },
  119: {
    processor: "Google Tensor G3",
    ram: "12 GB",
    storage: "128 GB / 256 GB / 512 GB / 1 TB (US)",
    display: "6.7-inch LTPO OLED, 1344 × 2992, 1–120 Hz",
    camera: "50 MP main + 48 MP ultrawide + 48 MP 5x telephoto",
    battery: "5050 mAh typical",
    battery_mah: 5050,
    network_5g: true,
    release_date: "2023-10-12",
    spec_source: "https://support.google.com/pixelphone/answer/7158570?hl=en",
  },
  558: {
    processor: "Snapdragon 680",
    ram: "8 GB",
    storage: "256 GB (Nigeria variant)",
    display: "6.43-inch AMOLED, 2400 × 1080, 90 Hz",
    camera: "50 MP main + 2 MP portrait",
    battery: "5000 mAh typical, 67W charging",
    battery_mah: 5000,
    operating_system: "ColorOS 13.1",
    network_5g: false,
    spec_source: "https://www.oppo.com/ng/smartphones/series-a/a78/specs/",
  },
  521: {
    processor: "MediaTek Helio G100 Ultimate",
    ram: "8 GB physical (plus 8 GB extended)",
    storage: "256 GB",
    display: "6.78-inch AMOLED, 1080 × 2436, 120 Hz",
    camera: "50 MP main with OIS + 8 MP wide; 50 MP front",
    battery: "5200 mAh, 45W charging",
    battery_mah: 5200,
    operating_system: "Android 15",
    network_5g: false,
    spec_source:
      "https://www.tecno-mobile.com/phones/tech-specs/techspecs/camon-40-pro/",
  },
};
const appleOffer =
  "https://www.apple.com/shop/product/ftqm3ll/a/Refurbished-iPhone-15-Pro-128GB-Black-Titanium-Unlocked";
const prices = {
  1: {
    reference_price: 679,
    price_basis: "Observed refurbished listing",
    price_date: "2026-11-24",
    price_variant: "128 GB, unlocked, Apple refurbished, US, before tax",
    price_source: appleOffer,
  },
  41: {
    reference_price: 1199,
    price_basis: "Historical launch price",
    price_date: "2023-09-22",
    price_variant: "256 GB, new, US, before tax",
    price_source:
      "https://www.apple.com/newsroom/2023/09/apple-unveils-iphone-15-pro-and-iphone-15-pro-max/",
  },
  119: {
    reference_price: 999,
    price_basis: "Historical launch price",
    price_date: "2023-10-12",
    price_variant: "128 GB, new, US, before tax",
    price_source:
      "https://blog.google/products-and-platforms/devices/pixel/google-pixel-8-pro/",
  },
  120: {
    reference_price: 699,
    price_basis: "Historical launch price",
    price_date: "2023-10-12",
    price_variant: "128 GB, new, US, before tax",
    price_source:
      "https://blog.google/products-and-platforms/devices/pixel/google-pixel-8-pro/",
  },
  546: {
    reference_price: 499,
    price_basis: "Official list price · out of stock",
    price_date: "2026-11-24",
    price_variant: "128 GB, new, unlocked, US, before tax",
    price_source: "https://store.google.com/us/product/pixel_9a_specs?hl=en-US",
  },
  514: {
    reference_price: 399.99,
    price_basis: "Historical official MSRP",
    price_date: "2024-10-01",
    price_variant: "128 GB, unlocked, US, before tax",
    price_source:
      "https://image-us.samsung.com/SamsungUS/samsungbusiness/solutions/industries/government/msrp-price-sheets/11122024/Samsung_HHP_MSRP_Price_File_Oct_2024.pdf",
  },
};
const all = [],
  audit = [];
const capacity = (v) =>
  [
    ...new Set(
      [...String(v || "").matchAll(/(\d+(?:\.\d+)?)\s*(GB|TB|MB)/gi)].map(
        (m) =>
          Number(m[1]) *
          (m[2].toUpperCase() === "TB"
            ? 1024
            : m[2].toUpperCase() === "MB"
              ? 1 / 1024
              : 1),
      ),
    ),
  ]
    .filter((n) => n > 0)
    .sort((a, b) => a - b);
for (const raw of original) {
  const p = structuredClone(raw),
    patch = specPatches[p.id] || manufacturerFacts[p.id];
  p.archived = excluded.has(p.id) || !!aliases[p.id];
  // Use manufacturer model pages for replacements; remove known broken legacy URLs.
  const replacement = imageById.get(p.id);
  if (replacement) p.image_url = replacement.url;
  else if (brokenImages.has(p.id)) p.image_url = null;
  p.verification = "Imported specification; independent verification pending";
  p.spec_source = null;
  if (p.processor)
    p.processor =
      p.processor
        .replace(/^(?:[\d.,/]+\s*(?:GB|MB)\s*(?:RAM)?[,\s]*)+/i, "")
        .replace(/Number of cores:.*$/, "")
        .replace(/,$/, "")
        .trim() || null;
  if (patch)
    Object.assign(
      p,
      {
        verification:
          "Core specifications checked against linked manufacturer page",
      },
      patch,
    );
  p.ram_options = capacity(p.ram?.split(/physical|extended/i)[0]);
  p.storage_options = capacity(p.storage);
  if (!p.ram_options.length && p.ram_gb > 0) p.ram_options = [p.ram_gb];
  if (!p.storage_options.length && p.storage_gb > 0)
    p.storage_options = [p.storage_gb];
  p.ram_gb = p.ram_options[0] || null;
  p.storage_gb = p.storage_options[0] || null;
  p.network_5g = p.network_5g ?? (/\b5G\b/i.test(p.name) ? true : null);
  p.reference_price = null;
  p.price_basis = null;
  p.price_source = null;
  p.price_date = null;
  p.price_variant = null;
  Object.assign(p, prices[p.id] || {});
  const market = marketById.get(p.id);
  // Retain the checked individual Apple offer as its primary price anchor.
  // Marketplace averages are reference prices, never fabricated retailer offers.
  if (market && p.id !== 1) {
    for (const key of ["reference_price", "price_basis", "price_date", "price_variant", "price_source"]) p[key] = market[key];
  }
  p.retailer_offers = [];
  p.price_history = [];
  if (p.id === 1) {
    p.retailer_offers = [
      {
        id: 10001,
        phone_id: 1,
        retailer: "Apple Certified Refurbished",
        price_usd: 679,
        currency: "USD",
        product_url: appleOffer,
        variant: p.price_variant,
        last_checked: "2026-11-24",
        availability: "Listed with Add to Bag; recheck stock",
      },
    ];
    p.price_history = [
      {
        price: 679,
        date: "2026-11-24",
        kind: "observed",
        series_key: "apple-us-128-refurb-unlocked",
        retailer: "Apple",
        source: appleOffer,
      },
    ];
  }
  if (p.id === 546)
    p.price_history = [
      {
        price: 499,
        date: "2025-04-10",
        kind: "launch",
        series_key: "google-us-128-new",
        retailer: "Google",
        source:
          "https://blog.google/products-and-platforms/devices/pixel/google-pixel-9a-available-now/",
      },
    ];
  all.push(p);
  audit.push({
    id: p.id,
    brand: p.brand,
    name: p.name,
    status: p.archived
      ? "archived"
      : patch
        ? "core-specs-source-checked"
        : "imported-unverified",
    reason: aliases[p.id]
      ? `Duplicate of ${aliases[p.id]}`
      : excluded.has(p.id)
        ? "Non-smartphone or inherited excluded record; retained in raw backup"
        : null,
    spec_source: p.spec_source,
    price_status: p.price_basis || "unverified-price-withheld",
    missing: [
      "processor",
      "ram",
      "storage",
      "display",
      "camera",
      "battery",
      "operating_system",
    ].filter((k) => !p[k]),
  });
}
await fs.writeFile(
  new URL("backend/catalog.json", root),
  JSON.stringify(
    all.filter((p) => !p.archived),
    null,
    2,
  ),
);
await fs.writeFile(
  new URL("research/catalog-audit.json", root),
  JSON.stringify(
    {
      total: all.length,
      active: all.filter((p) => !p.archived).length,
      coreSpecChecked: new Set([...Object.keys(specPatches), ...Object.keys(manufacturerFacts)]).size,
      priced: all.filter(p => !p.archived && p.reference_price > 0).length,
      marketplaceReferences: marketResearch.references.length,
      aliases,
      records: audit,
    },
    null,
    2,
  ),
);
await fs.writeFile(
  new URL("research/quarantined-offers.json", root),
  JSON.stringify(
    original.flatMap((p) => p.retailer_offers || []),
    null,
    2,
  ),
);
const json = JSON.stringify(all).replaceAll("'", "''");
await fs.writeFile(
  new URL("database/02_catalog_seed.sql", root),
  `-- Additive snapshot import. Original tables/views are untouched. Rerun safely; see backup instructions.\nBEGIN;\nINSERT INTO public.cellsense_catalog SELECT * FROM jsonb_populate_recordset(null::public.cellsense_catalog, '${json}'::jsonb) ON CONFLICT (id) DO NOTHING;\nCOMMIT;\n`,
);
console.log(
  "Built",
  all.filter((p) => !p.archived).length,
  "active records; source-checked:",
  new Set([...Object.keys(specPatches), ...Object.keys(manufacturerFacts)]).size,
);

// Optional refresh for a database that already imported an earlier seed.
// Update researched fields only; leave profiles, reviews and other catalog fields alone.
const updates = all.filter(p => specPatches[p.id] || manufacturerFacts[p.id] || marketById.has(p.id) || imageById.has(p.id)).map(p => {
  const fields = new Set();
  const patch = specPatches[p.id] || manufacturerFacts[p.id];
  if (patch) for (const k of [...Object.keys(patch), "ram_options", "storage_options", "ram_gb", "storage_gb", "verification"]) fields.add(k);
  // Price corrections are handled separately by 04_price_research_refresh.sql.
  if (imageById.has(p.id)) fields.add("image_url");
  const values = [...fields].map(k => {
    const v=p[k];
    return `${k} = ${v == null ? "NULL" : typeof v === "boolean" || typeof v === "number" ? String(v) : "'" + (Array.isArray(v) ? JSON.stringify(v) : v).replaceAll("'", "''") + "'" + (Array.isArray(v) ? "::jsonb" : "")}`;
  });
  return values.length ? `UPDATE public.cellsense_catalog SET ${values.join(", ")} WHERE id = ${p.id};` : null;
});
await fs.writeFile(new URL("database/03_research_refresh.sql",root), "-- OPTIONAL: Back up first. Replaces only the researched fields listed below.\n-- Run after 01 and 02 if an earlier catalog seed was already imported.\nBEGIN;\n" + updates.filter(Boolean).join("\n") + "\nCOMMIT;\n");

const researchRows=all.filter(p=>!p.archived && p.reference_price>0 && p.price_source);
const researchPriceFields=["reference_price","price_basis","price_source","price_date","price_variant","retailer_offers","price_history"];
const priceSql=researchRows.map(p=>{
 const values=researchPriceFields.map(k=>{const v=p[k];return `${k} = ${v==null?"NULL":typeof v==="number"?String(v):"'"+(Array.isArray(v)?JSON.stringify(v):v).replaceAll("'","''")+"'"+(Array.isArray(v)?"::jsonb":"")}`;});
 return `UPDATE public.cellsense_catalog SET ${values.join(", ")} WHERE id = ${p.id} AND (price_date IS NULL OR price_date <= '${p.price_date}'::date) AND price_basis IS DISTINCT FROM 'Matched retailer listing (PricesAPI)';`;
});
await fs.writeFile(new URL("database/04_price_research_refresh.sql",root),"-- Replaces older researched-price fields and incompatible legacy offers/history for 45 known models.\n-- Leaves specs, profiles, reviews, newer prices and matched PricesAPI prices unchanged. Back up before running.\nBEGIN;\n"+priceSql.join("\n")+"\nCOMMIT;\n");
