import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
process.env.DATA_MODE='snapshot';process.env.MOBILE_API_KEY='fake-mobile';process.env.PRICES_API_KEY='fake-prices';
const original=global.fetch,calls={search:0,details:0,prices:0};
const d={id:88001,name:'Nova 88',manufacturer_name:'Example',hardware:'8GB RAM, Example Chip',storage:'256GB, 512GB',battery_capacity:'5000 mAh',camera:'50 MP'};
const png=Buffer.from([137,80,78,71,13,10,26,10]).toString('base64');
global.fetch=async(url,options)=>{
 const u=new URL(url);
 if(u.origin==='https://api.mobileapi.dev'){
  assert.equal(options.headers.Authorization,'Token fake-mobile');
  if(u.pathname==='/devices/search/'){calls.search++;return {ok:true,json:async()=>({devices:[d]})}}
  assert.equal(u.pathname,'/devices/88001/');calls.details++;return {ok:true,json:async()=>({...d,main_image_b64:png})};
 }
 if(u.origin==='https://api.pricesapi.io'){
  calls.prices++;assert.equal(options.headers.Authorization,'Bearer fake-prices');assert.equal(u.searchParams.get('q'),'Example Nova 88 256GB');
  return {ok:true,json:async()=>({success:true,data:{products:[{pid:880,title:'Example Nova 88 256GB Unlocked New',offers:[{seller:'Example Shop',price:650,currency:'USD',product_title:'Example Nova 88 256GB Unlocked New',stock_status:'In stock',url:'https://shop.example/nova88-256'},{seller:'Wrong Variant',price:1,currency:'USD',product_title:'Example Nova 88 Pro 256GB Unlocked New',url:'https://shop.example/nova88-pro'}]}]},meta:{cache_age_s:0}})};
 }
 return original(url,options);
};
const {app}=await import('../server.js');let server,base;
before(async()=>{server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s))});base=`http://127.0.0.1:${server.address().port}`});
after(async()=>{global.fetch=original;await new Promise(resolve=>server.close(resolve))});
test('missing-phone search hydrates image, matches its price, and reuses the imported result',async()=>{
 const r=await (await original(base+'/api/phones/find?q=Example%20Nova%2088')).json();assert.equal(r.priceStatus,'success');assert.equal(r.phones.length,1);
 const p=r.phones[0];assert.equal(p.estimatedPrice,650);assert(p.image.startsWith('data:image/png;base64,'));assert(p.priceVariant.includes('256 GB'));assert.equal(p.priceSource,'https://shop.example/nova88-256');
 const detail=await (await original(`${base}/api/phones/${p.id}`)).json();assert.equal(detail.phone.estimatedPrice,650);assert.equal(detail.phone.image,p.image);
 const history=await (await original(`${base}/api/phones/${p.id}/price-history`)).json();assert.equal(history.observations.length,1);assert.equal(history.observations[0].price,650);
 const offers=await (await original(`${base}/api/phones/${p.id}/prices`)).json();assert.equal(offers.offers.length,1);
 await original(base+'/api/phones/find?q=Nova');assert.deepEqual(calls,{search:1,details:1,prices:1});
});
test('local prefix search requires no external requests',async()=>{
 const r=await (await original(base+'/api/phones/find?q=iph')).json();assert(r.phones.length>10);assert.equal(r.source,'database');assert.deepEqual(calls,{search:1,details:1,prices:1});
});
