import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createContext} from '../../../model.mjs';
import {castSkill} from '../../../skills.mjs';
import {skill,effectiveGear,modelFingerprint} from '../../../catalog.mjs';
const gear=effectiveGear({},{critChance:0,critDamage:1}).effective;
const out=[];
for(const reverse of [false,true])for(const distance of [.52,.08])for(const step of [.025,.0125,.00625]){
 const p={id:'p',kind:'player',team:'player',sizeClass:'player',hp:100000,maxHp:100000,attack:108,x:.5,y:.85,gear};
 const e={id:'e',kind:'enemy',team:'enemy',sizeClass:'medium',hp:100000,maxHp:100000,attack:108,x:.5,y:.85-distance,gear};
 let c=createContext({actors:[p,e],params:{step},seed:122,mode:'debug'});let caster=c.actor(reverse?'e':'p'),target=c.actor(reverse?'p':'e'),root=c.newRoot(caster,'13A');
 assert.ok(castSkill(c,caster,skill('13A',4),root));c.runUntil(6);
 let t=c.getTrace(),hit=t.filter(x=>x.type==='hit'&&x.rootId===root),seg=t.filter(x=>x.type==='skillSegment'&&x.rootId===root&&x.index===2),pending=seg.filter(x=>x.reason==='dependency-pending'),timeout=seg.filter(x=>x.reason==='dependency-timeout'),inter=hit.filter(x=>Number(x.segment)===2);
 assert.ok(hit.every(x=>x.ownerId===caster.id&&x.targetId===target.id),'illegal target');
 assert.ok(inter.length<=1);
 out.push({reverse,distance,step,modelHash:modelFingerprint(),outbound:hit.filter(x=>Number(x.segment)===0).map(x=>x.t),return:hit.filter(x=>Number(x.segment)===1).map(x=>x.t),intersection:inter.map(x=>({t:x.t,coefficient:x.coefficientPct})),pending:pending.length,timeout:timeout.length,lastSegment:seg.at(-1)});
}
const f=process.argv[2];if(!f)throw Error('path required');fs.writeFileSync(f,JSON.stringify(out,null,2)+'\n');console.log(out.map(x=>[x.reverse,x.distance,x.step,x.intersection[0]?.t??null,x.timeout]));
