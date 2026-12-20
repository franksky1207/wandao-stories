// Prospective early pacing comparison ONLY; never changes frozen C.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {makeFinalCEncounter,BASIS} from './battle-c-final-stages.mjs';
import {simulateBattle} from './battle-precision-model.mjs';
const C=JSON.parse(readFileSync(new URL('./battle-integrated-candidates.json',import.meta.url)));
const ids=C.skills.filter(s=>s.numeric.tiers[0].segments.some(x=>x.coefficientPct>0)).map(x=>x.id);
assert.equal(ids.length,62);
const seeds=[1701938123,2201718481,3104679831,4008271121];
const patterns={
  frozen:null,
  evenlyEarly:[0,8,17,28,40,53,66,79,94,110],
  firstSight:null
};
const output=[];
for(const id of ids)for(const seed of seeds)for(const [label,schedule] of Object.entries(patterns)){
 const e=makeFinalCEncounter(1,seed);
 if(schedule)e.mobs=e.mobs.map((x,i)=>({...x,at:schedule[i]}));
 if(label==='firstSight')e.mobs[0]={...e.mobs[0],distance:e.mobs[0].distance-1.25};
 assert.ok(e.mobs.length===10&&e.mobs.every(x=>x.at>=0&&x.at<120));
 const r=simulateBattle({player:{ranks:{[id]:1},gear:{},items:[]},encounter:e,seed,step:.125,catalog:C,trace:true});
 const first=r.events.find(x=>x.type==='cast');
 output.push({id,seed,label,firstCast:first?.t??null,result:r.outcome,time:r.time,hp:r.healthRatio,pre90Idle:r.phases[0].emptySeconds,
   idle:r.idleSeconds,ready:r.evt.cooldownReadyOpportunities,noTarget:r.evt.cooldownReadyWithoutTarget});
}
function stat(a){const v=a.filter(Number.isFinite).sort((x,y)=>x-y);return [.1,.5,.9].map(p=>v[Math.floor((v.length-1)*p)]??null);}
const groups=Object.fromEntries(Object.keys(patterns).map(k=>{
 const a=output.filter(x=>x.label===k);
 return [k,{wins:a.filter(x=>x.result==='win').length,n:a.length,firstCast:stat(a.map(x=>x.firstCast)),pre90Idle:stat(a.map(x=>x.pre90Idle)),
 idle:stat(a.map(x=>x.idle)),noTargetRatio:stat(a.map(x=>x.ready?x.noTarget/x.ready:null)),hp:stat(a.map(x=>x.hp)),time:stat(a.map(x=>x.time))}];
}));
writeFileSync(process.argv[2]??'battle-c-first-cadence-probe.json',JSON.stringify({basis:BASIS,scope:'same 62 damage skills, naked, 4 seeds; controls and alternatives separate from selected configuration',n:output.length,groups,seeds,patterns,output})+'\n');
console.log(JSON.stringify(groups));
