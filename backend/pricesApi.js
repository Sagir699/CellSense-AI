import { normalize } from './catalogText.js';
const positive = n => Number.isFinite(Number(n)) && Number(n)>0;
const sizes = text => [...String(text || '').matchAll(/\b(\d+(?:\.\d+)?)\s*(GB|TB)\b/gi)].map(m=>({gb:Number(m[1])*(m[2].toUpperCase()==='TB'?1024:1),index:m.index,end:m.index+m[0].length}));
export function exactOffer(phone, product, offer) {
 const title=typeof offer.product_title==='string'?offer.product_title.trim():'';
 if(!title || !positive(offer.price) || offer.currency!=='USD' || typeof offer.url!=='string' || !offer.url.startsWith('https://') || !offer.seller)return null;
 const full=normalize(title), name=normalize(phone.name).replace(new RegExp(`^${normalize(phone.brand)} `),'');
 const tokens=full.split(' '),modelTokens=name.split(' ');
 const start=tokens.findIndex((_,i)=>modelTokens.every((t,j)=>tokens[i+j]===t));
 if(start<0)return null;
 // Require the brand and reject common accessories, bundles and sibling suffixes.
 if(!` ${full} `.includes(` ${normalize(phone.brand)} `))return null;
 if(/\b(case|cover|screen protector|protector|charger|charging cable|replacement|dummy|replica|for parts|bundle|damaged|broken)\b/i.test(title))return null;
 const after=tokens[start+modelTokens.length];
 if(['pro','max','plus','ultra','mini','lite','fe','fold','flip'].includes(after))return null;
 if(tokens.slice(start+modelTokens.length).some(t=>['pro','max','plus','ultra','mini','lite','fe','fold','flip'].includes(t)))return null;
 if(/\b4g\b/.test(name) && /\b5g\b/.test(full))return null;
 if(!/\b5g\b/.test(name) && phone.network_5g===false && /\b5g\b/.test(full))return null;
 const storage=Number(phone.storage_gb || phone.storage_options?.[0]);
 if(!positive(storage))return null;
 const caps=sizes(title);
 // Identify storage explicitly; don't mistake a RAM capacity for storage.
 const storageEvidence=caps.some(c=>c.gb===storage && !/^\s*(?:of\s*)?RAM\b/i.test(title.slice(c.end)));
 if(!storageEvidence)return null;
 const storageValues=caps.filter(c=>!/^\s*(?:of\s*)?RAM\b/i.test(title.slice(c.end)) && (c.gb>=32 || c.gb===storage)).map(c=>c.gb);
 if(storageValues.some(v=>v!==storage))return null;
 if(phone.ram_options?.length>1){
  const ram=Number(phone.ram_gb || phone.ram_options[0]);
  const explicitRam=title.match(/\b(\d+(?:\.\d+)?)\s*GB\s*(?:of\s*)?RAM\b/i)?.[1];
  if(Number(explicitRam)!==ram)return null;
 }
 const condition=/\b(refurbished|renewed)\b/i.test(title)?'refurbished':/\b(used|pre owned|pre-owned)\b/i.test(title)?'used':/\bopen[ -]box\b/i.test(title)?'open-box':/\bnew\b/i.test(title)?'new':'condition not specified';
 const lock=/\bunlocked\b/i.test(title)?'unlocked':/\b(locked|verizon|at&t|t-mobile|sprint)\b/i.test(title)?'carrier-specific':'unlock status not specified';
 const ramText=phone.ram_options?.length>1?`, ${phone.ram_gb} GB RAM`:'';
 return {retailer:String(offer.seller).slice(0,150),price_usd:Number(offer.price),currency:'USD',product_url:offer.url,variant:`${storage} GB${ramText}, ${condition}, ${lock}, US, before tax and delivery`,availability:typeof offer.stock_status==='string'?offer.stock_status:'Unknown',title,condition,lock,storage};
}
export function applyPriceResult(phone,result) {
 if(!result.offers?.length)return phone;
 const allowed=result.offers.filter(o=>!/^out of stock|unavailable|sold out$/i.test(o.availability.trim()));
 if(!allowed.length)return phone;
 const best=allowed.reduce((a,b)=>a.price_usd<=b.price_usd?a:b), date=best.last_checked.slice(0,10);
 const observations=allowed.map(o=>({price:o.price_usd,date:o.last_checked.slice(0,10),kind:'observed',series_key:`pricesapi|us|${o.retailer}|${o.product_url}|${o.variant}`,retailer:o.retailer,source:o.product_url}));
 const history=new Map([...(phone.price_history || []),...observations].map(p=>[`${p.series_key}|${p.date}`,p]));
 return {...phone,reference_price:best.price_usd,price_basis:'Matched retailer listing (PricesAPI)',price_source:best.product_url,price_date:date,price_variant:best.variant,retailer_offers:allowed,price_history:[...history.values()].slice(-1500),image_url:phone.image_url || result.image || null};
}
export function createPriceProvider({fetcher=(...a)=>fetch(...a),key=()=>process.env.PRICES_API_KEY || process.env.PRICESAPI_KEY,now=()=>Date.now(),maxPerMinute=5}={}) {
 const cache=new Map(),pending=new Map();let requests=[],cooldown=0;
 return {async lookup(phone){
  const storage=Number(phone.storage_gb || phone.storage_options?.[0]);
  if(!positive(storage))return {status:'variant-unknown',offers:[]};
  if(!key())return {status:'not-configured',offers:[]};
  const ck=`${phone.brand}|${phone.name}|${storage}|${phone.ram_gb}|us`,cached=cache.get(ck);
  if(cached && cached.until>now())return cached.result;
  if(pending.has(ck))return pending.get(ck);
  const task=(async()=>{
   const t=now();requests=requests.filter(n=>n>t-60000);
   if(t<cooldown || requests.length>=maxPerMinute)return {status:'rate-limited',offers:[]};
   requests.push(t);
   try{
    const url=new URL('https://api.pricesapi.io/api/v1/products/search');
    const name=normalize(phone.name).startsWith(normalize(phone.brand)+' ')?phone.name:`${phone.brand} ${phone.name}`;
    url.searchParams.set('q',`${name} ${storage}GB${phone.ram_options?.length>1?` ${phone.ram_gb}GB RAM`:''}`);url.searchParams.set('market','us');url.searchParams.set('limit','3');url.searchParams.set('offers_limit','15');url.searchParams.set('max_age','86400');
    const r=await fetcher(url,{headers:{Authorization:`Bearer ${key()}`,Accept:'application/json'},signal:AbortSignal.timeout(95000)});
    if(!r.ok){if(r.status===429)cooldown=t+60000;throw new Error('PRICE_UNAVAILABLE')}
    const data=await r.json();if(data.success!==true || !Array.isArray(data.data?.products))throw new Error('PRICE_INVALID_RESPONSE');
    // Stored or stale upstream fallback has no reliable observation date in Search.
    if(data.meta?.stale===true || /fallback|scheduled/i.test(data.meta?.cache_source || ''))return {status:'stale',offers:[]};
    const age=Number(data.meta?.cache_age_s || 0);if(!Number.isFinite(age) || age<0 || age>86400)return {status:'stale',offers:[]};
    const observed=new Date(t-age*1000).toISOString();const unique=new Map();let image=null;
    for(const product of data.data.products.slice(0,3))for(const offer of (Array.isArray(product.offers)?product.offers:[]).slice(0,15)){
     const match=exactOffer(phone,product,offer);if(!match)continue;
     const {condition,lock,storage,title,...value}=match;
     const k=`${value.retailer}|${value.product_url}|${value.variant}`;
     unique.set(k,{...value,id:`pricesapi:${product.pid || 'offer'}:${unique.size}`,phone_id:phone.id,last_checked:observed});
     if(typeof product.image==='string' && product.image.startsWith('https://') && exactOffer(phone,product,{...offer,product_title:product.title}))image=product.image;
    }
    const offers=[...unique.values()],result={status:offers.length?'success':'no-exact-offers',offers,image};
    if(cache.size>=500)cache.delete(cache.keys().next().value);
    cache.set(ck,{until:now()+ (offers.length?86400000:900000),result});return result;
   }catch{const result={status:'unavailable',offers:[]};cache.set(ck,{until:now()+60000,result});return result;}
  })().finally(()=>pending.delete(ck));pending.set(ck,task);return task;
 }};
}
export const priceProvider=createPriceProvider();
