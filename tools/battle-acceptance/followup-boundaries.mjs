import assert from 'node:assert/strict';import fs from 'node:fs';
import {createContext,simulateBattle} from '../../src/battle/engine/model.mjs';import {castSkill} from '../../src/battle/engine/skills.mjs';import {skill,item,modelFingerprint} from '../../src/battle/engine/catalog.mjs';import {segmentCircle,circleOverlap,contactRange,inRange,RADIUS} from '../../src/battle/engine/geometry.mjs';
const out={modelHash:modelFingerprint(),cases:[]},P=(over={})=>({id:'P',team:'player',kind:'player',x:.2,y:.5,hp:550,maxHp:1150,attack:108,skills:[],items:[],gear:{crit:0,critd:1},...over}),E=(id,x,y,over={})=>({id,team:'enemy',kind:'enemy',x,y,hp:200000,maxHp:200000,attack:100,skills:[],items:[],gear:{crit:0,critd:1},...over});
for(let step of [.025,.0125,.00625]){
 let c=createContext({actors:[P(),E('a',.37,.5),E('b',.45,.5),E('z',.5,.5,{kind:'boss',sizeClass:'boss'})],params:{step},seed:1213,mode:'debug'});
 const p=c.actor('P'),a=c.actor('a'),boss=c.actor('z');
 const accepted=c.control(a,p,{kind:'freeze',seconds:1});
 assert.equal(accepted.duration,1);assert.equal(c.isActionBlocked(p),true);assert.equal(c.control(a,p,{kind:'stun',seconds:1}).duration,.5);
 assert.equal(c.control(p,boss,{kind:'stun',seconds:1}).reason,'immune');assert.equal(c.control(a,p,{kind:'root',seconds:10}).reason,'not-applicable');
 c.runUntil(.999999999);assert.equal(c.isActionBlocked(p),true);c.runUntil(1);assert.equal(c.isActionBlocked(p),false);c.runUntil(6);assert.equal(c.control(a,p,{kind:'freeze',seconds:1}).duration,1);
 const d=createContext({actors:[P(),E('a',.37,.5),E('b',.45,.5),E('c',.5,.5)],params:{step},seed:1213,mode:'debug'});const root=d.newRoot(d.actor('P'),'11A');assert.ok(castSkill(d,d.actor('P'),skill('11A',4),root));d.runUntil(5);
 const h=d.getTrace().filter(e=>e.rootId===root&&e.type==='hit'),periodic=h.filter(x=>x.kind==='dotTransfer');assert.ok(periodic.length>0);assert.deepEqual([...new Set(periodic.map(x=>x.targetId))],['b']);assert.ok(periodic.every((x,i)=>i===0||x.t>=periodic[i-1].t));
 const zone=createContext({actors:[P({items:[item('03D')]}),E('a',.37,.5)],params:{step},seed:1213,mode:'debug'});zone.hook('tick',{actorId:'P'});zone.runUntil(1.001);const inside=zone.getTrace().filter(x=>x.itemId==='03D'&&x.type==='control'&&x.accepted);assert.ok(inside.length>0);assert.equal(zone.movementFactor(zone.actor('a')),.7);zone.actor('a').x=.9;zone.runUntil(3);let all=zone.getTrace().filter(x=>x.itemId==='03D'&&x.type==='control'&&x.accepted);assert.equal(all.length,inside.length);assert.ok(inside.at(-1).until<=1.501+1e-9);assert.equal(zone.movementFactor(zone.actor('a')),1);out.cases.push({step,zonePollsBeforeExit:inside.length,zoneFirst:inside[0].t,lastRefresh:inside.at(-1).t,expires:inside.at(-1).until,exitAt:1.001,normalSpeedAfterExpiry:true});
 const input={player:{skills:{'03A':1}},seed:123,mode:'debug',encounter:{kind:'regular',timeout:.4,waves:[{at:0,actors:[{id:'a',hp:120,attack:1000,x:.5,y:.65,skills:[skill('03A',1)]}]}]},params:{step,movementBase:0}};
 const at=simulateBattle(input);assert.equal(at.outcome,'loss');assert.equal(at.time,.4);assert.equal(at.trace.filter(e=>e.type==='death'&&e.t===.4).length,2);
 const below=simulateBattle({...input,encounter:{...input.encounter,timeout:.399999999}});assert.equal(below.outcome,'timeout');
 out.cases.push({step,hardControlEndsExactly:1,thirdControlDuration:1,bossStun:'immune',transferTicks:periodic.map(e=>e.t),mutualDeath:at.outcome,priorCap:below.outcome});
}
for(const sizeClass of ['small','medium','large','boss']){
 const p={x:.5,y:.85,r:RADIUS.player},e={x:.5,y:.85-(RADIUS.player+RADIUS[sizeClass]),r:RADIUS[sizeClass]};
 assert.ok(circleOverlap(p,e));assert.ok(inRange(p,e,contactRange(p,e,.012))); e.y-=.001;assert.equal(circleOverlap(p,e),false);
 out.cases.push({sizeClass,contactBoundary:'accepted tangent, rejected .001 separation',radius:RADIUS[sizeClass]});
}
const a={x:0,y:0},b={x:1,y:0},c={x:.5,y:.1,r:.1};assert.ok(Math.abs(segmentCircle(a,b,c)-.5)<1e-9);assert.equal(segmentCircle(a,b,{...c,y:.1001}),null);
out.segmentBoundary='exact tangent hit; .0001 beyond tangent miss';
fs.writeFileSync(process.argv[2]??'boundary-followup-results.json',JSON.stringify(out,null,2));console.log(out);
