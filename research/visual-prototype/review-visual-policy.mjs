// Reproducible source-row audit of the existing studio authority kernel.
// No battle session, player state, formula, art or public configuration changes.
import fs from 'node:fs';
import {buildStudioFixture} from '../../src/battle/presentation/studio-fixture.mjs';
import {profiles} from '../../src/battle/presentation/fixtures.mjs';
const effectProfiles=profiles.filter(p=>p.category==='skill'||p.category==='item');
const trail=new Set('13A 16A 17B 20A 24B'.split(' '));
const area=new Set('05A 06A 07B 12A 14A 21A 23A 26B 28B 32A 35B 38A 40B'.split(' '));
const contact=new Set('01A 01B 07B 13A 16A 17B 18B 20A 21A 24B 25B 28B 31A 32B 37A 38A 40B'.split(' '));
const m=JSON.parse(fs.readFileSync(new URL('../../assets/battle/effects/index.json',import.meta.url)));
const observed=new Map();
for(const p of effectProfiles){
 const f=buildStudioFixture([p.id],{seed:314159}),rows={};
 // Item samples can legitimately exercise another skill; filter by exact owner effect ID.
 for(const e of f.events)if(e.effectId===p.id){
  const k=[e.type,e.segmentIndex??'*',e.geometryRawKind??e.geometry?.kind??'',e.family??'',e.kind??''].join('|');rows[k]=(rows[k]??0)+1;
 }
 observed.set(p.id,{id:p.id,name:p.name,category:p.category,rows,events:Object.values(rows).reduce((a,b)=>a+b,0)});
}
const refs=new Map(),rules={},coverage=[];
for(const e of m.stage3.coverage){
 const o=observed.get(e.effectId),family=e.effectId.split('-')[0],segments=[];
 for(const s of e.segments){
  const seen=Object.keys(o?.rows??{}).filter(k=>k.split('|')[1]===String(s.segmentIndex));let bits=0;
  if(trail.has(family)&&seen.some(k=>k.startsWith('segment|')&&k.includes('|sweep-projectile|')))bits|=1;
  if(contact.has(family)&&seen.some(k=>k.startsWith('hit|')&&k.includes('|P|')))bits|=2;
  if(area.has(family)&&seen.some(k=>k.startsWith('segment|')&&k.includes('|area|P|')))bits|=4;
  const key=e.effectId+'|'+s.segmentIndex;if(bits)rules[key]=bits;
  const adopt=[bits&1?'實際掃掠歷史尾跡':null,bits&2?'正傷害接觸短閃':null,bits&4?'真實圓域內側輪廓':null].filter(Boolean);
  segments.push({segmentIndex:s.segmentIndex,event:s.event,assets:s.assetIds,observed:seen,adopt,reason:adopt.length?adopt.join('；'):seen.length?'原美術具完整動作、輪廓或特有機制；不重疊通用效果':'本次單效觀察未觸發該段；保留原畫與權威事件，不猜測'});
  for(const id of s.assetIds){if(!refs.has(id))refs.set(id,[]);refs.get(id).push({effectId:e.effectId,segmentIndex:s.segmentIndex,bits});}
 }
 coverage.push({effectId:e.effectId,name:o?.name,segments,eventCount:o?.events});
}
const assets=m.assets.map(a=>({id:a.id,name:a.name,mode:a.mode,frameCount:a.frames.length,action:'保留原檔',reason:a.mode==='program-motion'?'保留實體與方向；僅在對應真實掃掠段疊尾跡':a.mode==='static'?'保留常駐輪廓與識別，無新增貼圖':a.mode==='hybrid'?'原圖機構／動作及階段變換優先，不替換':'原序列保留命中、消散、姿勢及角色特色；有合法映射才允許少量疊層',references:refs.get(a.id)??[]}));
const evidence={source:'formal manifest and authority fixture 314159; asset contact sheets first/mid/last',counts:{assets:assets.length,effects:coverage.length,segments:coverage.reduce((n,c)=>n+c.segments.length,0),adopted:Object.keys(rules).length,flags:[1,2,4].map(b=>Object.values(rules).filter(x=>x&b).length)},assets,coverage};
const policy='// Formal review: exact effect/segment whitelist; 1=flight, 2=contact, 4=area.\nexport const VISUAL_RULES=Object.freeze('+JSON.stringify(rules,null,1)+');\n';
if(process.argv.includes('--write')){fs.writeFileSync(new URL('../../src/battle/visual-policy.generated.mjs',import.meta.url),policy);fs.writeFileSync(new URL('formal-battle-review.json',import.meta.url),JSON.stringify(evidence,null,1)+'\n');}else{if(fs.readFileSync(new URL('../../src/battle/visual-policy.generated.mjs',import.meta.url),'utf8')!==policy)throw Error('policy drift');}
console.log(evidence.counts);
