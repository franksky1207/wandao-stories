import assert from 'node:assert/strict';import fs from 'node:fs';
import {createContext,createBattleSession} from '../../src/battle/engine/model.mjs';
import {castSkill} from '../../src/battle/engine/skills.mjs';
import {skill,effectiveGear,modelFingerprint} from '../../src/battle/engine/catalog.mjs';
const gear=effectiveGear({},{critChance:0,critDamage:1}).effective;
let out={modelHash:modelFingerprint(),cases:[]};
for(let reverse of [false,true])for(let distance of [.52,.08])for(let step of [.025,.0125,.00625]){
 const p={id:'p',kind:'player',team:'player',sizeClass:'player',hp:100000,maxHp:100000,attack:108,x:.5,y:.85,gear},e={id:'e',kind:'enemy',team:'enemy',sizeClass:'medium',hp:100000,maxHp:100000,attack:108,x:.5,y:.85-distance,gear};
 const c=createContext({actors:[p,e],params:{step},seed:122,mode:'debug'}),caster=c.actor(reverse?'e':'p'),target=c.actor(reverse?'p':'e'),root=c.newRoot(caster,'13A');
 assert.ok(castSkill(c,caster,skill('13A',4),root));c.runUntil(6);
 let t=c.getTrace(),hit=t.filter(x=>x.type==='hit'&&x.rootId===root),seg=t.filter(x=>x.type==='skillSegment'&&x.rootId===root&&x.index===2),timeout=seg.filter(x=>x.reason==='dependency-timeout'),inter=hit.filter(x=>Number(x.segment)===2);
 assert.ok(hit.every(x=>x.ownerId===caster.id&&x.targetId===target.id));assert.equal(inter.length,1);assert.equal(timeout.length,0);
 let phases=[0,1,2].map(i=>hit.filter(x=>Number(x.segment)===i).map(x=>({t:x.t,coefficient:x.coefficientPct})));assert.ok(phases[0].length&&phases[1].length);assert.ok(phases[0][0].t<=phases[1][0].t&&phases[1][0].t<=phases[2][0].t);
 if(distance===.52)assert.ok(phases[2][0].t>2.575,'crossing old fine-step wait cap');
 out.cases.push({reverse,distance,step,phases,timeout:timeout.length,lastSegment:seg.at(-1)});
}
fs.writeFileSync(process.argv[2]??'flight-followup-results.json',JSON.stringify(out,null,2));console.log(out.cases.map(x=>[x.reverse,x.distance,x.step,x.phases.map(y=>y[0]?.t),x.timeout]));
