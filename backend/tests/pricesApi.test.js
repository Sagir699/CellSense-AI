import test from 'node:test';
import assert from 'node:assert/strict';
import {exactOffer,createPriceProvider,applyPriceResult} from '../pricesApi.js';
const phone={id:900,name:'iPhone 18 Pro',brand:'Apple',storage_gb:256,storage_options:[256,512],ram_gb:12,ram_options:[12],price_history:[]};
const offer={seller:'Shop',price:799,currency:'USD',url:'https://shop.example/iphone-18-pro',product_title:'Apple iPhone 18 Pro 256GB Unlocked New',stock_status:'In stock'};
test('exact model and storage match rejects sibling models, accessories and ambiguous capacities',()=>{
 assert(exactOffer(phone,{},offer));
 for(const title of ['Apple iPhone 18 Pro Max 256GB New','Apple iPhone 18 256GB New','Apple iPhone 18 Pro 512GB New','Case for Apple iPhone 18 Pro 256GB','Apple iPhone 18 Pro 256GB / 512GB','Apple iPhone 18 Pro'])assert.equal(exactOffer(phone,{}, {...offer,product_title:title}),null,title);
 assert.equal(exactOffer(phone,{}, {...offer,product_title:null}),null);
 assert.equal(exactOffer(phone,{}, {...offer,currency:'GBP'}),null);
 assert.equal(exactOffer(phone,{}, {...offer,url:'http://shop.example'}),null);
});
test('RAM variants need explicit matching memory evidence',()=>{
 const android={...phone,name:'Nova 27',brand:'Example',ram_options:[8,12],ram_gb:8};
 const o={...offer,product_title:'Example Nova 27 256GB 8GB RAM Unlocked'};
 assert(exactOffer(android,{},o));
 assert.equal(exactOffer(android,{}, {...o,product_title:'Example Nova 27 256GB 12GB RAM'}),null);
 assert.equal(exactOffer(android,{}, {...o,product_title:'Example Nova 27 256GB'}),null);
});
test('price lookup uses precise query, caches/coalesces, and preserves retailer dates',async()=>{
 let calls=0;const provider=createPriceProvider({key:()=> 'test',now:()=>Date.parse('2026-11-25T10:00:00Z'),fetcher:async(url,opts)=>{
  calls++;assert.equal(url.searchParams.get('q'),'Apple iPhone 18 Pro 256GB');assert.equal(url.searchParams.get('market'),'us');assert.equal(opts.headers.Authorization,'Bearer test');assert(!url.searchParams.has('key'));
  return {ok:true,json:async()=>({success:true,data:{products:[{pid:1,title:offer.product_title,offers:[offer,{...offer,product_title:'Apple iPhone 18 Pro Max 256GB New'}]}]},meta:{cache_age_s:3600}})};
 }});
 const [a,b]=await Promise.all([provider.lookup(phone),provider.lookup(phone)]);assert.equal(calls,1);assert.equal(a.offers.length,1);assert.equal(b.offers.length,1);assert.equal(a.offers[0].last_checked,'2026-11-25T09:00:00.000Z');
 await provider.lookup(phone);assert.equal(calls,1);
 const enriched=applyPriceResult(phone,a);assert.equal(enriched.reference_price,799);assert.equal(enriched.price_history.length,1);assert.equal(enriched.price_history[0].kind,'observed');assert(enriched.price_variant.includes('256 GB'));
 assert.equal(applyPriceResult(enriched,a).price_history.length,1);
});
test('missing key, unknown storage, failed provider and unmatched offers retain no price',async()=>{
 let calls=0;const none=createPriceProvider({key:()=>'',fetcher:async()=>{calls++}});assert.equal((await none.lookup(phone)).status,'not-configured');assert.equal(calls,0);
 assert.equal((await none.lookup({...phone,storage_gb:null,storage_options:[]})).status,'variant-unknown');
 const failed=createPriceProvider({key:()=> 'test',fetcher:async()=>({ok:false,status:503})});assert.equal((await failed.lookup(phone)).status,'unavailable');
 const empty=createPriceProvider({key:()=> 'test',fetcher:async()=>({ok:true,json:async()=>({success:true,data:{products:[{offers:[{...offer,product_title:'Apple iPhone 17 256GB'}]}]}})})});const r=await empty.lookup(phone);assert.equal(r.status,'no-exact-offers');assert.equal(applyPriceResult(phone,r).reference_price,undefined);
});
test('stale provider fallback and out-of-stock offers do not become current anchors',async()=>{
 const p=createPriceProvider({key:()=> 'test',fetcher:async()=>({ok:true,json:async()=>({success:true,data:{products:[]},meta:{cache_source:'scheduled_fallback'}})})});assert.equal((await p.lookup(phone)).status,'stale');
 assert.equal(applyPriceResult(phone,{offers:[{...offer,availability:'Out of stock'}]}),phone);
});
