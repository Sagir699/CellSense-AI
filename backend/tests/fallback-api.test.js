import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
process.env.DATA_MODE='snapshot';process.env.MOBILE_API_KEY='test-only-key';
const originalFetch=global.fetch;let calls=0;
global.fetch=async(url,opts)=>{
 const u=new URL(url);
 if(u.origin!=='https://api.mobileapi.dev')return originalFetch(url,opts);
 calls++;assert.equal(opts.headers.Authorization,'Token test-only-key');
 return {ok:true,json:async()=>({devices:[{id:55555,name:'Example Nova 27',manufacturer_name:'Example',image_url:'https://example.com/nova.png',hardware:'8GB RAM, Example Chip',storage:'128GB',battery_capacity:'5000 mAh',camera:'50 MP'}]})};
};
const {app}=await import('../server.js');let server,base;
before(async()=>{server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s))});base=`http://127.0.0.1:${server.address().port}`});
after(async()=>{global.fetch=originalFetch;await new Promise(resolve=>server.close(resolve))});
test('existing catalog matches skip MobileAPI',async()=>{
 const r=await (await originalFetch(base+'/api/phones/find?q=iPhone%2015%20Pro')).json();assert.equal(r.source,'database');assert.equal(r.phones[0].id,1);assert.equal(calls,0);
});
test('missing model fallback reaches search, detail, comparison catalog and empty trend',async()=>{
 const r=await (await originalFetch(base+'/api/phones/find?q=Example%20Nova%2027')).json();assert.equal(r.source,'mobileapi');assert.equal(r.phones.length,1);const p=r.phones[0];assert.equal(p.dataSource,'mobileapi');assert.equal(p.estimatedPrice,null);
 const detail=await (await originalFetch(`${base}/api/phones/${p.id}`)).json();assert.equal(detail.phone.name,'Example Nova 27');
 const all=await (await originalFetch(base+'/api/phones')).json();assert(all.phones.some(x=>x.id===p.id));
 const trend=await (await originalFetch(`${base}/api/phones/${p.id}/price-history`)).json();assert.equal(trend.method,'unavailable');assert.deepEqual(trend.forecast,[]);
 const offers=await (await originalFetch(`${base}/api/phones/${p.id}/prices`)).json();assert.deepEqual(offers.offers,[]);
 assert.equal(calls,1);
});
test('a missing longer model triggers lookup instead of silently stopping at its shorter sibling',async()=>{
 const before=calls;const r=await (await originalFetch(base+'/api/phones/find?q=iPhone%2017%20Pro%20Max')).json();assert.equal(calls,before+1);assert.equal(r.providerStatus,'no-matches');assert.deepEqual(r.phones,[]);
});
