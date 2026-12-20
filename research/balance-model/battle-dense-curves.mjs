// Fixed stage-only experimental curves, without arena occupancy or queue caps.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeStage as historicStage,mobs,bosses} from './battle-stages.mjs';
export {mobs,bosses};
export const BASIS='af847d493895db9a71b130b4d4a69ea2468e5a45';
export const random=seed=>{let a=seed>>>0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};};
const seedsAt=first=>{const rand=random(first);return Array.from({length:256},()=>Math.floor(rand()*4294967296));};
export const calibrationSeeds=Object.freeze(seedsAt(20027931));
export const holdoutSeeds=Object.freeze(seedsAt(42172099));
export const families=Object.freeze({
 D15:{density:1.5,group:2,mobHP:.98,power:1,weighted:{mob:1.12,pack:1.00,tank:1.06,striker:.95,caster:.95}},
 D20:{density:2,group:3,mobHP:.88,power:1,weighted:{mob:1,pack:1.18,tank:1.03,striker:1.03,caster:.91}},
 D30:{density:3,group:5,mobHP:.71,power:1,weighted:{mob:1,pack:1.28,tank:.87,striker:1.08,caster:.94}},
 D45:{density:4.5,group:7,mobHP:.55,power:1,weighted:{mob:1,pack:1.39,tank:.80,striker:1.12,caster:.90}},
 D60:{density:6,group:9,mobHP:.49,power:1,weighted:{mob:1,pack:1.46,tank:.72,striker:1.12,caster:.85}},
 D80:{density:8,group:11,mobHP:.355,power:1,weighted:{mob:1,pack:1.50,tank:.70,striker:1.10,caster:.85}},
 D120:{density:12,group:15,mobHP:.24,power:1,weighted:{mob:1,pack:1.55,tank:.68,striker:1.08,caster:.85}}
});
const fallback={
 A:{family:'D20',mobHP:1,mobAttack:1,bossHP:1,bossAttack:1},
 B:{family:'D30',mobHP:1,mobAttack:1,bossHP:1,bossAttack:1},
 C:{family:'D45',mobHP:1,mobAttack:1,bossHP:1,bossAttack:1}
};
export function loadDenseSettings() {
 try {return JSON.parse(readFileSync(new URL('./battle-dense-tuning.json',import.meta.url),'utf8'));} catch(e){if(e.code!=='ENOENT')throw e;return fallback;}
}
const chosen=loadDenseSettings();
const mobBy=Object.fromEntries(mobs.map(m=>[m.id,m]));
const bossBy=Object.fromEntries(bosses.map(b=>[b.id,b]));
const blend=(a,b,t)=>a+(b-a)*t;
function smooth(x){const q=Math.min(1,Math.max(0,x));return q*q*(3-2*q);}
const bracket=(base)=>Math.max(1,Math.round(base));
const pins=[1,12,18,28,34,42,50,62,74,83,100,200];
// Locked stage-independent correction tapered on both sides. Prior late/early reports are the comparison,
// not new runtime rules. Early envelope avoids repeatedly putting more health than the 90s boss window.
const bossSmooth=[1,1,.92,.65,.75,.96,.86,.97,.82,.98,1,1];
function early(p){
 const i=pins.findIndex(x=>x>=p);
 return i<1?bossSmooth[0]:blend(bossSmooth[i-1],bossSmooth[i],(p-pins[i-1])/(pins[i]-pins[i-1]));
}
function resolve(curve){
 if(typeof curve==='object') return curve;
 if(families[curve])return {family:curve,mobHP:1,mobAttack:1,bossHP:1,bossAttack:1};
 return chosen[curve];
}
const cache=new Map();
export function makeDenseStage(stage,curve='A') {
 assert.ok(Number.isInteger(stage)&&stage>=1&&stage<=200);
 const cacheKey=typeof curve==='string'?curve+':'+stage:null;
 if(cacheKey&&cache.has(cacheKey))return cache.get(cacheKey);
 const settings=resolve(curve); assert.ok(settings,curve);
 const f=families[settings.family];assert.ok(f,settings.family);
 const base=historicStage(stage,'mix');
 const densityFade=smooth((stage-1)/132);
 const calibrationFade=smooth((stage-60)/140);
 const multiplier=blend(1,f.density,densityFade);
 const count=bracket(base.count*multiplier);
 const bossM=early(stage);
 const weighted=base.weights.map((w,i)=>+(w*f.weighted[mobBy[base.pool[i]].type]).toFixed(6));
 const result={stage,id:typeof curve==='string'?curve:'probe',family:settings.family,archetype:base.archetype,appearances:base.appearances,pool:base.pool,weights:weighted,count,
   group:Math.max(1,Math.round(blend(1,f.group,smooth((stage-6)/100)))),
   mobHp:bracket(base.mobHp*blend(1,f.mobHP,densityFade)*blend(1,settings.mobHP,calibrationFade)),
   mobAttack:bracket(base.mobAttack*blend(1,settings.mobAttack,calibrationFade)),
   bossHp:bracket(base.bossHp*bossM*blend(1,settings.bossHP,calibrationFade)),
   bossAttack:bracket(base.bossAttack*blend(1,settings.bossAttack,calibrationFade)),
   bossAt:90,lastSpawnBefore:120,deadline:180};
 if(cacheKey)cache.set(cacheKey,result);
 return result;
}
export function makeDenseEncounter(stageOrConfig,seed,curve='A') {
 const c=typeof stageOrConfig==='number'?makeDenseStage(stageOrConfig,curve):stageOrConfig;
 const rand=random((seed^0x3fa832f1)>>>0),weight=c.weights.reduce((a,v)=>a+v,0),groups=Math.ceil(c.count/c.group);
 const phases=Array.from({length:groups},()=>[rand()*Math.PI*2,rand()]);
 const make=(t,at,angle,d)=>({at,type:t.type,archetype:t.id,hp:bracket(t.type==='boss'?c.bossHp:c.mobHp*t.health),
   attack:bracket(t.type==='boss'?c.bossAttack:c.mobAttack*t.power),reach:t.reach,speed:t.speed,cd:t.cd,
   distance:+(10+d*1.6+(t.reach>2.5?.5:0)).toFixed(6),angle:+angle.toFixed(6)});
 const mobs=Array.from({length:c.count},(_,i)=>{
   const r=rand(),v=rand(),d=rand(),ix=Math.floor(i/c.group),within=i%c.group;
   let left=r*weight,k=0;while(k<c.weights.length-1&&left>=c.weights[k]){left-=c.weights[k];k++;}
   const [lane,jitter]=phases[ix],t=mobBy[c.pool[k]], phi=(lane+.96*(v-.5)+2*Math.PI)%(2*Math.PI);
   const at=i===0?0:Math.min(119.8,119.6*(ix+.54*within/c.group+.09*jitter)/(groups-.30));
   return make(t,+at.toFixed(6),phi,d);
 });
 const boss=make(bossBy[c.archetype],90,rand()*Math.PI*2,rand());
 return {mobs,boss};
}
