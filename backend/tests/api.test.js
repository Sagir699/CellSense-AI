import test,{before,after} from 'node:test'
import assert from 'node:assert/strict'
process.env.DATA_MODE='snapshot'
const {app}=await import('../server.js')
let server,base
before(async()=>{server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s))});base=`http://127.0.0.1:${server.address().port}`})
after(()=>new Promise(resolve=>server.close(resolve)))
test('health and readiness endpoints',async()=>{for(const path of ['health','ready'])assert.equal((await fetch(`${base}/api/${path}`)).status,200)})
test('catalogue and detail API agree',async()=>{const a=await (await fetch(`${base}/api/phones`)).json();assert(a.total>400);const b=await (await fetch(`${base}/api/phones/1`)).json();assert.equal(b.phone.id,1)})
test('invalid and missing IDs get explicit status',async()=>{assert.equal((await fetch(`${base}/api/phones/abc`)).status,400);assert.equal((await fetch(`${base}/api/phones/999999`)).status,404)})
test('no offers and no reviews is a usable empty response',async()=>{assert.deepEqual((await (await fetch(`${base}/api/phones/517/prices`)).json()).offers,[]);assert.deepEqual((await (await fetch(`${base}/api/phones/517/reviews`)).json()).reviews,[])})
test('chat validates input and gives labeled fallback without credentials',async()=>{const post=(body)=>fetch(`${base}/api/ai/chat`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});assert.equal((await post({message:''})).status,400);assert.equal((await post({message:'x'.repeat(2001)})).status,400);const r=await (await post({message:'iPhone 15 Pro'})).json();assert.equal(r.mode,'database-fallback');assert(r.answer.includes('phones that match'));assert(!/database|records|catalogue/i.test(r.answer));assert.equal(r.phones[0].id,1)})
test('review writes require configured verified sessions',async()=>{const r=await fetch(`${base}/api/phones/1/reviews`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({rating:5,body:'Good camera'})});assert([401,503].includes(r.status))})
test('CORS allowlist does not authorize hostile origins',async()=>{const r=await fetch(`${base}/api/phones`,{headers:{Origin:'https://evil.example'}});assert.equal(r.headers.get('access-control-allow-origin'),null)})
test('malformed JSON is rejected without internal details',async()=>{const r=await fetch(`${base}/api/ai/chat`,{method:'POST',headers:{'Content-Type':'application/json'},body:'{bad'});assert.equal(r.status,400);assert.equal((await r.json()).error,'Invalid JSON')})
