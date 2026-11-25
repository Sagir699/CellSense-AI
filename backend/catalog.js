import { priceProvider, applyPriceResult } from "./pricesApi.js";
import { normalize } from "./catalogText.js";
import { mobileProvider, providerQuery, canSearchProvider } from "./mobileApi.js";
import { readFileSync } from "node:fs";
import { supabase } from "./supabase.js";
const snapshot = JSON.parse(
  readFileSync(new URL("./catalog.json", import.meta.url)),
);
let cached,
  expires = 0;
async function getStoredCatalog() {
  if (process.env.DATA_MODE === "snapshot") return snapshot;
  if (!supabase)
    throw new Error("Configure Supabase or explicitly set DATA_MODE=snapshot");
  if (cached && Date.now() < expires) return cached;
  const rows = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await supabase
      .from("cellsense_catalog")
      .select("*")
      .order("id")
      .range(offset, offset + 499);
    if (error) throw error;
    rows.push(...data);
    if (data.length < 500) break;
  }
  cached = rows.filter((p) => !p.archived);
  expires = Date.now() + 60000;
  return cached;
}
export function searchPhones(catalog, query = "", filters = {}) {
  const q = normalize(query),
    words = q.split(" ");
  const lookup=providerQuery(query);
  const isName=canSearchProvider(lookup) && !/^(?:phones?|smartphones?|5g|\d+\s*(?:mp|gb|mah))$/i.test(lookup);
  const nameQuery=normalize(lookup), nameTokens=nameQuery.split(" ");
  const exactNames=isName?catalog.filter(p=>!p.archived && [normalize(p.name),normalize(`${p.brand} ${p.name}`)].includes(nameQuery)):[];
  const budget =
    filters.budget ||
    query
      .match(/(?:under|below|up to|budget(?: of)?|\$)\s*\$?([\d,]+)/i)?.[1]
      ?.replaceAll(",", "");
  const camera = query.match(/(\d+)\s*mp/i)?.[1];
  const ram = query.match(/(\d+)\s*gb\s*(?:of\s*)?ram/i)?.[1];
  const storage = query.match(/(\d+)\s*gb\s*(?:of\s*)?storage/i)?.[1];
  const brands = [...new Set(catalog.map((p) => p.brand))].filter((b) =>
    ` ${q} `.includes(` ${normalize(b)} `),
  );
  const named = catalog.filter((p) =>
    ` ${q} `.includes(` ${normalize(p.name)} `),
  );
  const exact = named.filter(
    (p) =>
      !named.some(
        (o) =>
          o.id !== p.id &&
          normalize(o.name).length > normalize(p.name).length &&
          normalize(o.name).includes(normalize(p.name)),
      ),
  );
  const stop = new Set(
    "a an the phone phones smartphone smartphones with good great best for and or of me recommend suggest find show under below up to budget dollars usd camera battery long life gaming performance affordable cheap ram gb storage mp 5g excellent cameras suitable which have available prices price please want need looking recommend recommendations tell about it them those that these one better than me what is a within".split(
      " ",
    ),
  );
  const tokens = words.filter((w) => !stop.has(w) && !/^\d+(?:mp|gb|mah)?$/.test(w));
  return catalog
    .filter((p) => {
      if (p.archived) return false;
      if(isName){
        if(exactNames.length && !exactNames.some(n=>n.id===p.id))return false;
        const modelWords=normalize(`${p.brand} ${p.name}`).split(" ");
        if(!nameTokens.every(t=>modelWords.some(w=>w.startsWith(t))))return false;
      }
      if (filters.brand && p.brand !== filters.brand) return false;
      if (!isName && !exact.length && brands.length && !brands.includes(p.brand)) return false;
      if (!isName && exact.length && !exact.some((n) => n.id === p.id)) return false;
      if (budget && (!p.reference_price || p.reference_price > Number(budget)))
        return false;
      if (camera && !new RegExp(`\\b${camera}\\s*MP`, "i").test(p.camera || ""))
        return false;
      if (
        (ram || filters.ram) &&
        !p.ram_options?.includes(Number(ram || filters.ram))
      )
        return false;
      if (
        (storage || filters.storage) &&
        !p.storage_options?.includes(Number(storage || filters.storage))
      )
        return false;
      if (filters.battery && (p.battery_mah ?? 0) < Number(filters.battery))
        return false;
      if (/\b5g\b/i.test(query) && p.network_5g !== true) return false;
      if (!isName && tokens.length && !exact.length && !brands.length) {
        const text = normalize(
          `${p.name} ${p.brand} ${p.processor} ${p.operating_system}`,
        );
        if (!tokens.every((t) => text.includes(t))) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (/battery/i.test(query))
        return (b.battery_mah ?? 0) - (a.battery_mah ?? 0);
      if (/gaming|performance/i.test(query))
        return (b.ram_gb ?? 0) - (a.ram_gb ?? 0);
      if (/cheap|affordable/i.test(query))
        return (
          (a.reference_price ?? Infinity) - (b.reference_price ?? Infinity)
        );
      return (
        Number(Boolean(b.spec_source)) - Number(Boolean(a.spec_source)) ||
        Number(b.id) - Number(a.id)
      );
    });
}
export function formatPhone(p) {
  return {
    id: p.id,
    name: p.name,
    brand: p.brand,
    image: p.image_url,
    releaseDate: p.release_date,
    estimatedPrice: p.reference_price,
    priceBasis: p.price_basis,
    priceSource: p.price_source,
    priceDate: p.price_date,
    priceVariant: p.price_variant,
    specSource: p.spec_source,
    verification: p.verification,
    dataSource: p.source_name || "catalogue",
    ramOptions: p.ram_options,
    storageOptions: p.storage_options,
    network5g: p.network_5g,
    specs: Object.fromEntries(
      [
        "processor",
        "ram",
        "storage",
        "ram_gb",
        "storage_gb",
        "battery_mah",
        "display",
        "camera",
        "battery",
        "operating_system",
      ].map((k) => [k, p[k] ?? null]),
    ),
  };
}

const livePrices=new Map(), priceTasks=new Map();
const researchFields=["reference_price","price_basis","price_source","price_date","price_variant","retailer_offers","price_history"];
const researched=new Map(snapshot.filter(p=>p.reference_price>0 && p.price_source).map(p=>[p.id,p]));
export function applyResearchedPrices(rows){
 return rows.map(p=>{
  const research=researched.get(p.id);
  if(!research || p.price_basis==='Matched retailer listing (PricesAPI)' || (p.price_date && p.price_date>research.price_date))return p;
  return {...p,...Object.fromEntries(researchFields.map(k=>[k,research[k]]))};
 });
}
export async function getCatalog() {
 const stored=applyResearchedPrices(await getStoredCatalog()).map(p=>livePrices.has(p.id)?{...p,...livePrices.get(p.id)}:p);
 const keys=new Set(stored.map(p=>normalize(`${p.brand} ${p.name}`)));
 return [...stored,...mobileProvider.all().filter(p=>!keys.has(normalize(`${p.brand} ${p.name}`)) && !stored.some(s=>s.external_id===p.external_id))];
}
export async function searchCatalog(query, {provider=mobileProvider,prices=priceProvider}={}) {
 const catalog=await getCatalog(), local=searchPhones(catalog,query);
 if(local.length || !query.trim()){
  const exact=local.length===1 && [normalize(local[0].name),normalize(`${local[0].brand} ${local[0].name}`)].includes(normalize(providerQuery(query)));
  const phones=exact && !local[0].reference_price?[await ensureCurrentPrice(local[0],prices)]:local;
  return {phones,source:'database',providerStatus:'not-needed',priceStatus:phones.some(p=>p.reference_price>0)?'success':'not-needed'};
 }
 const lookup=providerQuery(query),result=await provider.search(query);
 const known=new Set(catalog.map(p=>normalize(`${p.brand} ${p.name}`)));
 const discovered=result.phones.filter(p=>!known.has(normalize(`${p.brand} ${p.name}`)) && !catalog.some(s=>s.external_id===p.external_id));
 // Only price and persist models actually matching the submitted name/prefix.
 const matches=searchPhones(discovered,lookup);
 const statuses=[];
 const added=await Promise.all(matches.map(async p=>{
  const pricing=await prices.lookup(p);statuses.push(pricing.status);
  const enriched=applyPriceResult(p,pricing);provider.remember?.(enriched);return enriched;
 }));
 if(supabase && process.env.DATA_MODE!=='snapshot' && added.length){
  // New rows include phone specs, provider image, matched offers and dated observations.
  const {error}=await supabase.from('cellsense_catalog').upsert(added,{onConflict:'id',ignoreDuplicates:true});
  if(error)console.error('Phone import could not be saved');else expires=0;
 }
 return {phones:added,source:added.length?'mobileapi':'database',providerStatus:added.length?result.status:(result.status==='success'?'no-matches':result.status),priceStatus:statuses.includes('success')?'success':statuses[0] || 'not-needed'};
}
async function ensureCurrentPrice(phone,prices=priceProvider){
 if(phone.reference_price>0)return phone;
 if(priceTasks.has(phone.id))return priceTasks.get(phone.id);
 const task=(async()=>{
  const result=await prices.lookup(phone),enriched=applyPriceResult(phone,result);
  if(enriched===phone)return phone;
  const patch=Object.fromEntries([...researchFields,"image_url"].map(k=>[k,enriched[k]]));
  if(livePrices.size>=500)livePrices.delete(livePrices.keys().next().value);
  livePrices.set(phone.id,patch);mobileProvider.remember(enriched);
  if(supabase && process.env.DATA_MODE!=='snapshot'){
   const {error}=await supabase.from('cellsense_catalog').update(patch).eq('id',phone.id);
   if(error)console.error('Matched price could not be saved');else expires=0;
  }
  return enriched;
 })().finally(()=>priceTasks.delete(phone.id));priceTasks.set(phone.id,task);return task;
}
export async function getPhone(id) {
 const stored=(await getCatalog()).find(p=>p.id===id);
 if(stored)return ensureCurrentPrice(stored);
 const found=await mobileProvider.get(id);return found?ensureCurrentPrice(found):null;
}
