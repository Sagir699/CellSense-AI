import test from 'node:test';
import assert from 'node:assert/strict';
import {createMobileProvider,normalizeMobileDevice,MOBILE_ID_BASE} from '../mobileApi.js';
const device={id:987,name:'Future Phone Z',brand:{name:'Example'},hardware:'12GB RAM, Example Chip',storage:'256GB, 512GB, 1TB',battery_capacity:'5000 mAh',screen_resolution:'6.7-inch OLED',camera:'50 MP',release_date:'Released 2026, November 01',image_url:'https://example.com/phone.png',price:'799'};
const response=data=>({ok:true,json:async()=>data});
test('provider normalization maps new phone without inventing prices or history',()=>{
 const p=normalizeMobileDevice(device);assert.equal(p.id,MOBILE_ID_BASE+987);assert.equal(p.brand,'Example');assert.equal(p.processor,'Example Chip');assert.equal(p.ram_gb,12);assert.deepEqual(p.storage_options,[256,512,1024]);assert.equal(p.release_date,'2026-11-01');assert.equal(p.reference_price,null);assert.deepEqual(p.price_history,[]);assert.equal(p.spec_source,null);
 assert.equal(normalizeMobileDevice({...device,type:'tablet'}),null);assert.equal(normalizeMobileDevice({...device,name:'Example Watch'}),null);assert.equal(normalizeMobileDevice({...device,id:'bad'}),null);
});
test('missing key and broad recommendation queries make no provider calls',async()=>{
 let calls=0;const p=createMobileProvider({key:()=>'',fetcher:async()=>{calls++}});
 assert.equal((await p.search('Future Phone Z')).status,'not-configured');assert.equal((await p.search('best phones under 500')).status,'not-applicable');assert.equal(calls,0);
});
test('duplicate searches coalesce, cache results and authenticate only on backend',async()=>{
 let calls=0;const p=createMobileProvider({key:()=> 'test-key',fetcher:async(url,opts)=>{calls++;assert.equal(url.origin,'https://api.mobileapi.dev');assert.equal(url.searchParams.get('name'),'Future Phone Z');assert.equal(url.searchParams.has('key'),false);assert.equal(opts.headers.Authorization,'Token test-key');return response({devices:[device]})}});
 const [a,b]=await Promise.all([p.search('Future Phone Z'),p.search('Future Phone Z')]);assert.equal(a.phones[0].id,b.phones[0].id);assert.equal(calls,1);await p.search('future phone z');assert.equal(calls,1);assert.equal((await p.get(a.phones[0].id)).name,device.name);
});
test('direct external detail can recover a phone after cache loss',async()=>{
 const p=createMobileProvider({key:()=> 'test',fetcher:async url=>{assert.equal(url.pathname,'/devices/987/');return response(device)}});assert.equal((await p.get(MOBILE_ID_BASE+987)).id,MOBILE_ID_BASE+987);assert.equal(await p.get(123),null);
});
test('provider failures and quota limits are controlled, not fake empty successes',async()=>{
 let calls=0;const p=createMobileProvider({key:()=> 'test',maxPerMinute:1,fetcher:async()=>{calls++;return {ok:false,status:429}}});assert.equal((await p.search('Future Phone Z')).status,'unavailable');assert.equal((await p.search('Other Phone Z')).status,'rate-limited');assert.equal(calls,1);
 const invalid=createMobileProvider({key:()=> 'test',fetcher:async()=>response({unexpected:true})});assert.equal((await invalid.search('Future Phone Z')).status,'unavailable');
});
test('empty provider responses are cached to protect credits',async()=>{
 let calls=0;const p=createMobileProvider({key:()=> 'test',fetcher:async()=>{calls++;return response({devices:[]})}});assert.equal((await p.search('Absent Phone')).status,'no-matches');await p.search('Absent Phone');assert.equal(calls,1);
});
test('conversational lookup strips only the request prefix',async()=>{
 const p=createMobileProvider({key:()=> 'test',fetcher:async url=>{assert.equal(url.searchParams.get('name'),'Future Phone Z');return response({devices:[device]})}});
 assert.equal((await p.search('Tell me about Future Phone Z?')).phones.length,1);
});
test('provider images allow raster base64 and reject SVG payloads',()=>{
 const png=Buffer.from([137,80,78,71,13,10,26,10]).toString('base64');
 assert.equal(normalizeMobileDevice({...device,image_url:null,main_image_b64:png}).image_url,`data:image/png;base64,${png}`);
 assert.equal(normalizeMobileDevice({...device,image_url:null,main_image_b64:Buffer.from('<svg/>').toString('base64')}).image_url,null);
});
