// Deterministic extraction of short specification facts from captured manufacturer pages.
// Regional IDs are never merged; existing hand-reviewed patches take precedence.
import fs from 'node:fs/promises'
const root=new URL('../',import.meta.url),patches={}
for(const file of await fs.readdir(new URL('research/manufacturers/',root))){
 const a=JSON.parse(await fs.readFile(new URL(`research/manufacturers/${file}`,root),'utf8'))
 const lines=a.text.split('\n').filter(s=>/^L\d+:/.test(s)).map(s=>s.replace(/^L\d+:\s*/,''));if(!lines.length)continue
 function section(pattern){const i=lines.findIndex(s=>pattern.test(s));return i<0?'':lines.slice(i+1).find(s=>s.trim())||''}
 const cpu=section(/^Processor$/i),mem=section(/^Storage (&|and) RAM$/i),screen=section(/^Display$/i),camera=section(/^Rear Camera$/i),battery=section(/^Battery (&|and) Charging$/i),os=section(/^Operating System$/i),net=section(/^Network (&|and) Connectivity$/i)
 const pairs=[...mem.matchAll(/(\d+)\s*(?:GB)?\s*\+\s*(\d+)\s*(GB|TB)/gi)]
 const ram=[...new Set(pairs.map(m=>+m[1]))],storage=[...new Set(pairs.map(m=>+m[2]*(m[3].toUpperCase()==='TB'?1024:1)))];
 const size=screen.match(/(\d+\.\d+)\s*["”]/)?.[1],type=screen.match(/LTPO AMOLED|AMOLED|LCD|OLED|Dot Drop|DotDisplay/i)?.[0],resolution=screen.match(/\b(\d{3,4})\s*[x×*]\s*(\d{3,4})\b/i),hz=screen.match(/(?:Refresh rate[^0-9]*)(\d+)\s*Hz/i)?.[1]
 const mAh=battery.match(/(\d{4})\s*mAh/i)?.[1],watts=battery.match(/(\d+)\s*W\b/)?.[1],mps=[...new Set([...camera.matchAll(/(\d+)\s*MP/g)].map(m=>+m[1]))]
 if(!cpu||!ram.length||!storage.length||!size||!mAh||!mps.length)continue
 patches[a.id]={processor:cpu.replace(/[®™]/g,'').split(/ TSMC| \d+nm| CPU| Octa| Manufacturing| Mobile Platform/i)[0].trim(),ram:ram.map(n=>`${n} GB`).join(' / '),storage:storage.map(n=>`${n} GB`).join(' / '),display:`${size}-inch ${type||'display'}${resolution?`, ${resolution[1]} × ${resolution[2]}`:''}${hz?`, up to ${hz} Hz`:''}`,camera:`Rear camera resolutions: ${mps.map(n=>`${n} MP`).join(' + ')}; see source for lens roles`,battery:`${mAh} mAh typical${watts?`, up to ${watts}W charging`:''}`,battery_mah:+mAh,operating_system:os.split(/\*|Package/)[0].replace(/^Powered by /i,'').trim(),network_5g:/5G (?:SA|NSA)|Supports 5G|5G:/i.test(net),spec_source:a.url,verification:'Manufacturer specifications extracted for the global variant; see linked source for regional details.'}
}
await fs.writeFile(new URL('research/manufacturer-facts.json',root),JSON.stringify(patches,null,2));console.log('Extracted complete core facts for',Object.keys(patches).length,'models')
