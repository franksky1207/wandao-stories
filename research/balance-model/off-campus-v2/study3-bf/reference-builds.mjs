// Extract historic legal ownership capsules as test inputs, never historic battle outcomes.
import fs from 'node:fs';import {gunzipSync} from 'node:zlib';import {createHash} from 'node:crypto';
import {adaptLegacyOwnership,normalizeBuild} from '../catalog.mjs';
const path=process.argv[2];const raw=fs.readFileSync(path),data=JSON.parse(gunzipSync(Buffer.from(JSON.parse(raw).raw.value,'base64'))),source= createHash('sha256').update(raw).digest('hex');
const builds={},provenance={};
for(const policy of ['balanced','battle','gear','casual','optimize']){
 const a=data.byOwner.find(x=>x.policy===policy&&Object.keys(x.provenance??{}).length);if(!a)throw Error(policy);
 const rows=Object.entries(a.provenance).map(([slot,p])=>({slot,p,n:p.skillRanks?.length??[...p.rankCode].filter(x=>x!=='0').length}));
 for(let n of [1,4,10,20,35,50,64,"last","middle"]){
  // Active learned count computed from official rank order, not number of total skills.
  let enriched=rows.map(x=>({...x,active:a.rankOrder.reduce((z,id,i)=>z+(!id.endsWith('N')&&x.p.rankCode[i]!=='0'?1:0),0)})).sort((x,y)=>Number(x.slot)-Number(y.slot));let selected=n==='last'?enriched.at(-1):n==='middle'?enriched[Math.floor(enriched.length/2)]:enriched.sort((x,y)=>Math.abs(x.active-n)-Math.abs(y.active-n)||Number(x.slot)-Number(y.slot))[0];
  let q=adaptLegacyOwnership(selected.p,a.rankOrder),id=policy+'-'+n;
  let b={ranks:q.ranks,nonCombatRanks:q.nonCombatRanks,items:q.items.map(x=>x.id),equipment:q.equipment,spec:q.spec};normalizeBuild(b);builds[id]=b;
  provenance[id]={sourceSha256:source,policy,owner:a.id,seed:a.seed,slot:selected.slot,active:selected.active,rankCode:selected.p.rankCode,rankOrder:a.rankOrder,combatInputSha:selected.p.combatInputSha,gear:selected.p.gear,items:selected.p.items,spec:selected.p.spec};
 }
}
fs.writeFileSync(new URL('./reference-builds.json',import.meta.url),JSON.stringify(builds,null,2));
fs.writeFileSync(new URL('./reference-provenance.json',import.meta.url),JSON.stringify(provenance,null,2));
for(let [k,v] of Object.entries(builds)){let p=normalizeBuild(v);console.log(k,p.skills.length,p.items.length,p.equipment.map(x=>x.tier).join(','),Math.round(p.maxHp),p.skills.reduce((s,x)=>s+x.tier,0));}
