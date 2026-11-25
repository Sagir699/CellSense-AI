import { normalize } from './catalogText.js';
export const MOBILE_ID_BASE = 1_000_000_000_000;
const text = v => typeof v === 'string' ? v.trim().slice(0, 4000) || null : null;
const capacities = value => [...new Set([...String(value || '').matchAll(/(\d+(?:\.\d+)?)\s*(GB|TB)/gi)].map(m => Number(m[1]) * (m[2].toUpperCase() === 'TB' ? 1024 : 1)))].filter(n => n > 0).sort((a,b)=>a-b);
function releaseDate(v) {
 const s=text(v); if(!s) return null;
 const iso=s.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0];
 const long=s.match(/\b(\d{4}),?\s+([A-Za-z]+)\s+(\d{1,2})\b/);
 const date=iso || (long ? `${long[2]} ${long[3]}, ${long[1]} UTC` : null);
 return date && Number.isFinite(Date.parse(date)) ? new Date(date).toISOString().slice(0,10) : null;
}
function providerImage(d) {
 const url=text(d.image_url || d.main_image_url);
 if(url?.startsWith('https://'))return url;
 const raw=d.main_image_b64 || d.image_b64;
 if(typeof raw!=='string' || raw.length>500000)return null;
 const b64=raw.replace(/^data:image\/(?:png|jpeg|webp);base64,/, '');
 if(!/^[A-Za-z0-9+/]+={0,2}$/.test(b64))return null;
 const bytes=Buffer.from(b64,'base64');
 const type=bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))?'png':bytes[0]===255 && bytes[1]===216 && bytes[2]===255?'jpeg':bytes.toString('ascii',0,4)==='RIFF' && bytes.toString('ascii',8,12)==='WEBP'?'webp':null;
 return type?`data:image/${type};base64,${b64}`:null;
}
export function normalizeMobileDevice(d) {
 if(!d || typeof d !== 'object') return null;
 const providerId=Number(d.id), name=text(d.name), brand=text(d.manufacturer_name || d.brand_name || d.brand?.name || (typeof d.brand === 'string' ? d.brand : null));
 if(!Number.isSafeInteger(providerId) || providerId < 1 || providerId >= MOBILE_ID_BASE || !name || !brand) return null;
 const type=text(d.device_type || d.type || d.category)?.toLowerCase();
 if(type && !['phone','smartphone','mobile','mobile phone','mobile_phone','smart phone'].includes(type)) return null;
 if(/\b(tablet|watch|ipad|laptop|earbuds)\b/i.test(name)) return null;
 const hardware=text(d.hardware), ram=text(d.ram) || hardware?.match(/\d+(?:\.\d+)?\s*GB\s*RAM/i)?.[0] || null;
 const processor=text(d.processor) || hardware?.replace(/\d+(?:\.\d+)?\s*GB\s*RAM[,\s]*/gi,'').trim() || null;
 const storage=text(d.storage), battery=text(d.battery_capacity || d.battery), ramOptions=capacities(ram),storageOptions=capacities(storage);
 // Accept HTTPS URLs or size-bounded raster base64, never SVG content.
 return {id:MOBILE_ID_BASE+providerId,external_id:`mobileapi:${providerId}`,name,brand,source_name:'mobileapi',image_url:providerImage(d),
 release_date:releaseDate(d.release_date),processor,ram,ram_gb:ramOptions[0] || null,storage,storage_gb:storageOptions[0] || null,ram_options:ramOptions,storage_options:storageOptions,
 display:text(d.screen_resolution || d.display),camera:text(d.camera),battery,battery_mah:Number(battery?.match(/(\d{3,5})\s*mAh/i)?.[1]) || null,operating_system:text(d.operating_system || d.os),
 network_5g:/\b5G\b/i.test(text(d.network) || '') ? true : null,spec_source:null,verification:'Imported from MobileAPI; manufacturer verification pending',
 reference_price:null,price_basis:null,price_source:null,price_date:null,price_variant:null,retailer_offers:[],price_history:[],archived:false};
}
export function providerQuery(q) {
 return String(q || '').trim().replace(/^(?:tell me about|what about|show me|find|search for|details (?:of|for)|specs (?:of|for)|specifications (?:of|for))\s+/i,'').replace(/[?!]+$/,'').trim();
}
export function canSearchProvider(q) {
 return typeof q === 'string' && /^[a-z0-9 +().-]{2,120}$/i.test(q.trim()) && !/\b(under|below|budget|cheap|best|recommend|camera|battery|gaming|compare|versus|with|ram|storage)\b/i.test(q);
}
export function createMobileProvider({fetcher=(...args)=>fetch(...args),key=()=>process.env.MOBILE_API_KEY,now=()=>Date.now(),maxPerMinute=5}={}) {
 const queries=new Map(),devices=new Map(),pending=new Map();let requests=[], cooldown=0;
 async function request(path,params={}) {
  if(!key()) throw new Error('MOBILE_NOT_CONFIGURED');
  const t=now();requests=requests.filter(n=>n>t-60000);
  if(t<cooldown || requests.length>=maxPerMinute) throw new Error('MOBILE_RATE_LIMIT');
  requests.push(t);
  const url=new URL(path,'https://api.mobileapi.dev');for(const [k,v] of Object.entries(params))url.searchParams.set(k,v);
  const r=await fetcher(url,{headers:{Authorization:`Token ${key()}`},signal:AbortSignal.timeout(10000)});
  if(!r.ok){if(r.status===429)cooldown=t+60000;throw new Error('MOBILE_UNAVAILABLE')}
  return r.json();
 }
 async function coalesce(k,fn){if(pending.has(k))return pending.get(k);const task=fn().finally(()=>pending.delete(k));pending.set(k,task);return task}
 function retain(p){if(devices.size>=1000)devices.delete(devices.keys().next().value);devices.set(p.id,p);return p}
 return {
  async search(q){
   q=providerQuery(q);
   if(!canSearchProvider(q))return {phones:[],status:'not-applicable'};
   const k=normalize(q),cached=queries.get(k);if(cached && cached.until>now())return {phones:cached.phones,status:'cached'};
   if(!key())return {phones:[],status:'not-configured'};
   return coalesce(`q:${k}`,async()=>{
    try{const data=await request('/devices/search/',{name:q.trim(),limit:'5'});
     if(!Array.isArray(data.devices))throw new Error('MOBILE_INVALID_RESPONSE');
     const phones=data.devices.slice(0,5).map(normalizeMobileDevice).filter(Boolean);
     await Promise.all(phones.map(async p=>{
       if(!p.image_url){
         try{
           const details=await request(`/devices/${p.id-MOBILE_ID_BASE}/`);
           const detailed=normalizeMobileDevice(details.device || details);
           if(detailed?.id===p.id){
             for(const [field,value] of Object.entries(detailed))if(value!=null && (!Array.isArray(value)||value.length))p[field]=value;
           }
         }catch{/* Keep the usable specs and an explicit image placeholder. */}
       }
       retain(p);
     }));
     if(queries.size>=200)queries.delete(queries.keys().next().value);
     queries.set(k,{phones,until:now()+900000});return {phones,status:phones.length?'success':'no-matches'};
    }catch(e){return {phones:[],status:e.message==='MOBILE_RATE_LIMIT'?'rate-limited':'unavailable'}}
   });
  },
  async get(id){
   if(devices.has(id))return devices.get(id);
   if(!Number.isSafeInteger(id) || id<=MOBILE_ID_BASE || id>=MOBILE_ID_BASE*2)return null;
   return coalesce(`id:${id}`,async()=>{try{const data=await request(`/devices/${id-MOBILE_ID_BASE}/`);const p=normalizeMobileDevice(data.device || data);return p?.id===id?retain(p):null}catch{return null}});
  },
  remember:retain,
  all:()=>[...devices.values()]
 };
}
export const mobileProvider=createMobileProvider();
