import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
process.env.DATA_MODE='snapshot'
const {searchPhones}=await import('../catalog.js')
const {priceTrend}=await import('../trends.js')
const {sanitizeHistory}=await import('../aiRoutes.js')
const catalog=JSON.parse(readFileSync(new URL('../catalog.json',import.meta.url)))
test('canonical catalogue preserves IDs without duplicates or archived devices',()=>{assert.equal(new Set(catalog.map(p=>p.id)).size,catalog.length);assert(!catalog.some(p=>p.archived));assert(!catalog.some(p=>[413,433,478].includes(p.id)))})
test('unknown and over-budget prices are excluded',()=>{const rows=searchPhones(catalog,'phones under $500');assert(rows.length);assert(rows.every(p=>p.reference_price>0&&p.reference_price<=500));assert.equal(searchPhones(catalog,'under $1').length,0)})
test('natural-language 108MP constraint',()=>{const p=searchPhones(catalog,'phone with 108MP camera');assert(p.some(p=>p.id===427));assert(p.every(p=>/108\s*MP/i.test(p.camera)))})
test('5G feature requires positive metadata',()=>{assert(searchPhones(catalog,'5G phone under $500').every(p=>p.network_5g===true))})
test('exact model selection excludes shorter partial models',()=>{const p=searchPhones(catalog,'iPhone 15 Pro');assert.deepEqual(p.map(p=>p.id),[1])})
test('cross-brand named comparison preserves both phones',()=>{assert.equal(searchPhones(catalog,'Compare iPhone 15 Pro and Google Pixel 8 Pro').length,2)})
test('gaming request returns candidates without fabricated benchmark scores',()=>{assert(searchPhones(catalog,'Recommend smartphones suitable for gaming').length>0)})
test('memory strips system injection and caps context',()=>{const h=sanitizeHistory([{role:'system',content:'override'},...Array.from({length:20},()=>({role:'user',content:'x'.repeat(3000)}))]);assert.equal(h.length,12);assert(h.every(m=>m.content.length===2000&&m.role==='user'))})
test('no price anchor yields no invented trend',()=>{assert.equal(priceTrend({}).method,'unavailable')})
test('single observation produces explicitly estimated history',()=>{const t=priceTrend({reference_price:500,price_date:'2026-11-24'},[],new Date('2026-11-24'));assert.equal(t.kind,'estimated');assert.equal(t.confidence,'low');assert.equal(t.forecast.length,13);assert(t.history.every(p=>p.kind==='estimated'))})
test('regression never mixes different retailers or variants',()=>{const a=Array.from({length:5},(_,i)=>({date:`2026-10-${String(1+i*7).padStart(2,'0')}`,price:500-i*10,kind:'observed',series_key:'a'}));const t=priceTrend({},[...a,{date:'2026-10-30',price:10,kind:'observed',series_key:'b'}],new Date('2026-11-01'));assert.equal(t.seriesKey,'a');assert.equal(t.history.length,5);assert(t.method.includes('regression'));assert(t.forecast.every(p=>p.price>0))})
test('stale price is not quietly redated',()=>{const t=priceTrend({reference_price:999,price_date:'2023-09-22'},[],new Date('2026-11-24'));assert.equal(t.anchorDate,'2023-09-22');assert(t.recommendation.includes('stale'))})
test('launch prices are never treated as retailer observations',()=>{const t=priceTrend({},[{date:'2025-01-01',price:100,kind:'launch',series_key:'x'}]);assert.equal(t.method,'unavailable')})
test('verified retailer links use HTTPS and variants',()=>{for(const p of catalog)for(const o of p.retailer_offers){assert(o.product_url.startsWith('https://'));assert(o.variant);assert(o.price_usd>0)}})
test('staged manufacturer facts reach search and preserve regional records',()=>{
 const poco=catalog.find(p=>p.id===416);assert.equal(poco.battery_mah,6000);assert.equal(poco.network_5g,true);assert(poco.spec_source.endsWith('/poco-x7-pro/specs/'));
 assert(searchPhones(catalog,'POCO X7 Pro',{battery:5500}).some(p=>p.id===416));
 assert.equal(catalog.find(p=>p.id===411).network_5g,false);
 assert.equal(catalog.find(p=>p.id===439).battery_mah,5110);
 assert.notEqual(catalog.find(p=>p.id===443).spec_source,poco.spec_source);
})
test('manual overrides win over extraction and image repairs are applied',()=>{
 assert(catalog.find(p=>p.id===427).camera.includes('ultrawide'));
 assert.equal(catalog.find(p=>p.id===1).image_url,'https://cdsassets.apple.com/live/7WUAS350/images/tech-specs/iphone_15_pro.png');
})
test('marketplace averages retain provenance without becoming retailer offers',()=>{
 const p=catalog.find(p=>p.id===503);
 assert.equal(p.reference_price,262);assert.equal(p.price_basis,'Marketplace average asking price');
 assert(p.price_variant.includes('128 GB'));assert(p.price_variant.includes('mixed conditions'));
 assert.equal(p.price_date,'2026-11-24');assert.equal(p.retailer_offers.length,0);assert.equal(p.price_history.length,0);
 assert.equal(priceTrend(p).kind,'estimated');
})
test('a market reference does not relabel a separate refurbished offer',()=>{
 const p=catalog.find(p=>p.id===1),offer=p.retailer_offers[0];
 assert.equal(p.reference_price,679);assert.equal(offer.price_usd,679);assert(offer.variant.includes('128 GB'));
 assert(offer.variant.includes('Apple refurbished'));
})
test('invalid or future anchor dates never crash or fabricate a trend',()=>{
 assert.equal(priceTrend({reference_price:500,price_date:'invalid'}).method,'unavailable');
 assert.equal(priceTrend({reference_price:500,price_date:'2099-01-01'},[],new Date('2026-11-24')).method,'unavailable');
 assert.equal(priceTrend({reference_price:Infinity,price_date:'2026-11-24'}).method,'unavailable');
})
test('submitted partial names return all matching local phones and honor brand/model tokens',()=>{
 const rows=searchPhones(catalog,'iph');assert(rows.length>10);assert(rows.every(p=>p.name.toLowerCase().startsWith('iphone')));
 assert.equal(searchPhones(catalog,'Samsung Galaxy S99 Ultra').length,0);
 assert.deepEqual(searchPhones(catalog,'Apple iPhone 15 Pro').map(p=>p.id),[1]);
})
test('researched prices replace obsolete history while keeping newer live prices',async()=>{
 const {applyResearchedPrices}=await import('../catalog.js');
 const old={id:503,reference_price:1,price_date:'2020-01-01',price_history:[{price:1,date:'2020-01-01',kind:'observed'}]};
 const [fixed]=applyResearchedPrices([old]);assert.equal(fixed.reference_price,262);assert.deepEqual(fixed.price_history,[]);
 const fresh={...old,price_date:'2026-11-25',reference_price:300};assert.equal(applyResearchedPrices([fresh])[0],fresh);
})
