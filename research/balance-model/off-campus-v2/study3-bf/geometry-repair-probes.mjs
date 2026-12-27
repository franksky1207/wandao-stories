// Local regression only: 15A cast-lock contour and 16A pre-hit branching.
import assert from 'node:assert/strict';
import {createContext} from '../model.mjs';
import {castSkill} from '../skills.mjs';
import {skill,effectiveGear,modelFingerprint} from '../catalog.mjs';
import fs from 'node:fs';const out=[];
const gear=effectiveGear({},{critChance:0,critDamage:1}).effective;
const p={id:'p',kind:'player',team:'player',sizeClass:'player',hp:1150,maxHp:1150,attack:108,x:.5,y:.85,gear};
const e={id:'e',kind:'enemy',team:'enemy',sizeClass:'medium',hp:10000,maxHp:10000,attack:1,x:.5,y:.777,gear};
function probe(id,tier,step,move=false,reverse=false){const c=createContext({actors:[p,e],params:{step},seed:122,mode:'debug'});let caster=c.actor(reverse?'e':'p'),target=c.actor(reverse?'p':'e'),root=c.newRoot(caster,id);
 assert.ok(castSkill(c,caster,skill(id,tier),root));if(move)target.x=.85;c.runUntil(5);
 let hits=c.getTrace().filter(x=>x.type==='hit'&&x.rootId===root),split=c.getTrace().find(x=>x.type==='hook'&&x.eventName==='splitResolved');
 if(move&&id==='15A')assert.equal(hits.length,0);else{assert.ok(hits.length>0);assert.ok(hits.every(x=>x.ownerId===caster.id&&x.targetId===target.id));}
 if(id==='16A'){assert.ok(split);assert.ok(hits.every(x=>x.t+1e-10>=split.t),'no hit before pre-split');if(tier===1)assert.ok(hits.length<=2);}
 if(id==='15A'&&tier===1)assert.ok(hits.length<=1);
 out.push({id,tier,step,move,reverse,hitCount:hits.length,damage:hits.reduce((s,x)=>s+x.actual,0),splitAt:split?.t??null,firstHit:hits[0]?.t??null});
}
for(let step of [.025,.0125]){for(let id of ['15A','16A'])for(let tier of [1,2,3,4])probe(id,tier,step);probe('15A',1,step,true);probe('15A',1,step,false,true);probe('16A',1,step,false,true);}
fs.writeFileSync(new URL('./geometry-repair-probes.json',import.meta.url),JSON.stringify({scope:'targeted candidate geometry corrections only; no complete battle',modelHash:modelFingerprint(),probes:out},null,2));
console.log('PASS',out.length,modelFingerprint())
