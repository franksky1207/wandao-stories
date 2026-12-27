import test from 'node:test';
import assert from 'node:assert/strict';
import {createContext} from '../../src/battle/engine/model.mjs';
import {item,skill} from '../../src/battle/engine/catalog.mjs';
import {ITEM_IDS,itemVulnerability,retargetCannon} from '../../src/battle/engine/items.mjs';
const links={'04D':'04A','05D':'05A','06D':'06A','07D':'07A','10D':'10A','12D':'12A','14D':'14A','16D':'16A','18D':'18A','20D':'20A','21D':'21A','22D':'22A','23D':'23A','26D':'26A','27D':'27A','28D':'28B','29D':'29A','32D':'32A','33D':'33A','35D':'35B','36D':'36A','40D':'40A'};
const direction={x:0,y:-1};
function fixture(id){const p={id:'p',team:'player',kind:'player',x:.5,y:.7,r:.032,hp:500,maxHp:1000,attack:100,skills:[skill(links[id]??'01A',4)],items:[item(id)],gear:{}};
 const E=(id,x,y)=>({id,team:'enemy',kind:'enemy',x,y,r:.03,hp:1000,maxHp:1000,attack:100,state:{},skills:[],items:[],gear:{}});
 const ctx=createContext({actors:[p,E('e1',.5,.58),E('e2',.52,.55),E('e3',.5,.49),E('e4',.48,.6)],params:{scale:.07,step:.05},mode:'debug',seed:91});
 return {ctx,a:ctx.actor('p'),t:ctx.actor('e1'),v:ctx.actor('e2'),w:ctx.actor('e3')};
}
const m=(f,id,n=0,extra={})=>({actorId:'p',ownerId:'p',sourceId:'p',skillId:links[id]??'01A',rootId:'p:'+id+':'+n,segment:0,family:'P',kind:'direct',targetId:f.t.id,point:{x:f.t.x,y:f.t.y},direction,coefficientPct:100,geometry:{kind:'area',point:{x:f.t.x,y:f.t.y},radius:.15},...extra});
const hit=(f,id,n=0,extra={})=>f.ctx.damage(f.a,f.t,10,m(f,id,n,{canCrit:false,...extra}));
const name=(f,id,eventName,extra={})=>f.ctx.hook('named',m(f,id,0,{eventName,...extra}));
const tick=(f)=>f.ctx.hook('tick',{actorId:'p',ownerId:'p'});
function outputs(f,id){const z=f.ctx.metrics;return (z.damageBySource['p|'+id]??0)+(z.healingBySource['p|'+id]??0)+(z.controlBySource['p|'+id]??0);}
function positive(id,f){const {ctx,a,t,v,w}=f;
 switch(id){
 case '01D': {const e=m(f,id);const h1=ctx.damage(a,t,10,e),h2=ctx.damage(a,v,10,{...e,targetId:v.id});ctx.batch(e,[h1,h2]);break;}
 case '02D':case '03D':case '39D':tick(f);break;
 case '04D': name(f,id,'portalExit',{point:{x:.5,y:.65}});break;
 case '05D':case '07D':case '08D':case '12D':case '14D':case '26D':case '29D':case '38D':case '40D':hit(f,id);break;
 case '06D':name(f,id,'tideConverge',{moved:[{targetId:t.id,from:{x:.4,y:.58},to:{x:t.x,y:t.y},accepted:true},{targetId:v.id,from:{x:.6,y:.55},to:{x:v.x,y:v.y},accepted:true}]});break;
 case '09D': a.hp=310;ctx.damage(t,a,25,{actorId:t.id,ownerId:t.id,rootId:'att1',family:'B',canCrit:false});break;
 case '10D':{const s=ctx.spawnSummon(a,{id:'beast',kind:'summon',x:.5,y:.63,lifeSeconds:50,skillId:'10A',rootId:'beast1'},{});ctx.damage(a,t,10,m(f,id,0,{sourceId:s.id,family:'S',kind:'summonBite'}));break;}
 case '11D':case '24D':ctx.damage(t,a,50,{actorId:t.id,ownerId:t.id,rootId:'att1',family:'B',canCrit:false});break;
 case '13D':t.hp=2;hit(f,id);break;
 case '15D':hit(f,id,0,{sourceBasePct:100});tick(f);break;
 case '16D':name(f,id,'splitResolved',{point:{x:.5,y:.48},direction:{x:0,y:-1}});break;
 case '17D':for(let i=0;i<6;i++)hit(f,id,i);break;
 case '18D':{const s=ctx.spawnSummon(a,{id:'totem',kind:'summon',x:.5,y:.63,lifeSeconds:50,skillId:'18A',rootId:'totem1'},{});ctx.damage(a,t,10,m(f,id,0,{sourceId:s.id,family:'S',kind:'summon'}));break;}
 case '19D':hit(f,id);t.hp=2;hit(f,id,1);break;
 case '20D':{const s=ctx.spawnSummon(a,{id:'cannon',kind:'summon',x:.5,y:.63,lifeSeconds:50,skillId:'20A',rootId:'cannon1'},{});ctx.damage(a,t,10,m(f,id,0,{sourceId:s.id,family:'S',kind:'summon'}));break;}
 case '21D':name(f,id,'mainBottleBreak',{mainBottle:true});break;
 case '22D':name(f,id,'returnComplete');break;
 case '23D':name(f,id,'archCreated');break;
 case '25D':{const e=m(f,id);const h=ctx.damage(a,t,30,e);ctx.batch(e,[h]);break;}
 case '27D':name(f,id,'join');break;
 case '28D':name(f,id,'firstWave');break;
 case '30D':{const e=m(f,id,{},{kind:'stun',accepted:false,rejectedReason:'immune'});ctx.hook('control',e);break;}
 case '31D':t.hp=2;hit(f,id);break;
 case '32D':name(f,id,'audioFinish',{point:{x:.5,y:.66},direction:{x:-.5,y:-.8660254}});break;
 case '33D':{const e=m(f,id);const h1=ctx.damage(a,t,10,e),h2=ctx.damage(a,v,10,{...e,targetId:v.id});ctx.batch(e,[h1,h2]);break;}
 case '34D':t.hp=60;hit(f,id);break;
 case '35D':name(f,id,'normalExit',{normalEnd:true});break;
 case '36D':name(f,id,'mealComplete');break;
 case '37D':t.hp=2;hit(f,id);break;
 default:throw Error(id);
 }
 ctx.runUntil(9);
 if(id==='08D')assert.ok(t.state.itemVulnerability); // after expiration, retained data shows it was created; separate expiry test below
 else assert.ok(outputs(f,id)>0,'no executed '+id+' '+JSON.stringify(ctx.getTrace().slice(-5)));
}
for(const id of ITEM_IDS)test(id+' actual legal effect; reject wrong owner, terminal I and unsupported hook',()=>{
 let f=fixture(id);positive(id,f);
 f=fixture(id);const e=m(f,id,0,{family:'I',terminal:true,actual:500,raw:500,hpBefore:600,killed:true,hits:[{targetId:f.t.id,actual:100},{targetId:f.v.id,actual:100}]});
 for(const type of ['hit','death','batch','control','move','named','summonEnd'])f.ctx.hook(type,{...e,eventName:'portalExit',accepted:false,rejectedReason:'immune'});
 for(const type of ['hit','death','batch','control','move','named','summonEnd'])f.ctx.hook(type,{...e,family:'P',terminal:false,ownerId:f.v.id});
 f.ctx.runUntil(9);assert.equal(outputs(f,id),0);assert.equal(itemVulnerability(f.t,0),0);
});
test('12D remaining venom transfers once with unchanged next tick, not duplicate or terminal K',()=>{
 const f=fixture('12D');hit(f,'12D');f.ctx.runUntil(1);assert.equal(outputs(f,'12D'),12);
 f.t.hp=1;hit(f,'12D',1,{skillId:'01A'});f.ctx.runUntil(2);
 assert.equal(outputs(f,'12D'),24);
 const target=f.a.state.itemRuntime['12D'].dots.size;assert.equal(target,1);
 const [host]=f.a.state.itemRuntime['12D'].dots.values();assert.equal(host.transfers,1);assert.equal(host.remaining,2);
 f.ctx.runUntil(5);assert.equal(outputs(f,'12D'),48);
});
test('08D only later native P/S/T; terminal raw not multiplied; cross-owner same vulnerability slot',()=>{
 const f=fixture('08D');let r=hit(f,'08D');assert.equal(r.raw,10);assert.equal(itemVulnerability(f.t,0),8);r=hit(f,'08D',1);assert.equal(r.raw,10.8);
 let i=f.ctx.damage(f.a,f.t,10,{...m(f,'08D',2),family:'I',terminal:true,rawAmount:10});assert.equal(i.raw,10);f.ctx.runUntil(3.1);assert.equal(itemVulnerability(f.t,f.ctx.now),0);
});
test('09D no low-health repeated proc; lethal no resurrection',()=>{
 const f=fixture('09D');f.a.hp=280;f.ctx.damage(f.t,f.a,1,{actorId:f.t.id,ownerId:f.t.id,rootId:'e1',family:'B',canCrit:false});assert.equal(outputs(f,'09D'),0);f.a.hp=310;
 f.ctx.damage(f.t,f.a,400,{actorId:f.t.id,ownerId:f.t.id,rootId:'e2',family:'B',canCrit:false});assert.equal(f.a.hp,0);assert.equal(outputs(f,'09D'),0);
});
test('20D lost legal cannon target reassigns exactly once, no terminal reuse',()=>{
 const f=fixture('20D'),s=f.ctx.spawnSummon(f.a,{id:'gun',kind:'summon',x:.5,y:.65,lifeSeconds:10,skillId:'20A'},{});const e=m(f,'20D',0,{actorId:s.id,family:'S'});
 f.t.alive=false;f.t.hp=0;const r=retargetCannon(f.ctx,e,f.t,s,.5);assert.ok(r&&r.id!==f.t.id);assert.equal(e.retargeted,true);r.alive=false;r.hp=0;assert.equal(retargetCannon(f.ctx,e,r,s,.5),null);
});
test('28D paired objects mutually exclusive, single pending suppressed after pair',()=>{
 const f=fixture('28D');f.a.skills.push(skill('28A',4));name(f,'28D','firstWave');f.ctx.hook('named',m(f,'28D',1,{skillId:'28A',eventName:'bladeReturn',point:{x:.5,y:.55}}));f.ctx.runUntil(2);assert.ok(outputs(f,'28D')>0);assert.equal(f.a.state.itemRuntime['28D'].objects.size,0);
 assert.ok(!f.ctx.getTrace().filter(x=>x.type==='hit'&&x.itemId==='28D').some(x=>Math.abs(x.raw-40)<1e-8));
});
test('34D boss/player/locked hp immune, native ordinary low eligible',()=>{
 const f=fixture('34D');f.t.kind='boss';f.t.hp=60;hit(f,'34D');assert.ok(f.t.hp>0);assert.equal(outputs(f,'34D'),0);f.t.kind='enemy';f.t.state.lockedHp=true;hit(f,'34D',1);assert.ok(f.t.hp>0);f.t.state.lockedHp=false;hit(f,'34D',2);assert.equal(f.t.hp,0);
});
test('07D independent different owner refresh not shared; same owner not duplicate',()=>{
 const f=fixture('07D');f.t.team='player';f.a.team='enemy';const q=f.ctx.actor('e2');q.skills=[skill('07A',4)];q.items=[item('07D')];
 f.ctx.damage(f.a,f.t,10,{...m(f,'07D'),family:'P',skillId:'07A'});f.ctx.damage(q,f.t,10,{actorId:q.id,ownerId:q.id,rootId:'other',family:'P',skillId:'07A',segment:0,kind:'direct'});f.ctx.runUntil(1);
 assert.equal(f.ctx.metrics.damageBySource['p|07D'],12);assert.equal(f.ctx.metrics.damageBySource['e2|07D'],12);
});

// Real native skill producers, not synthetic hooks: one bounded tier-IV root each.
// 06D is conditional on >=2 genuinely moved nearby hostiles; tested separately.
import {castSkill} from '../../src/battle/engine/skills.mjs';
const producerPairs=[['04D','04A'],['04D','04B'],['07D','07A'],['07D','07B'],['10D','10A'],['12D','12A'],['14D','14A'],['14D','14B'],['16D','16A'],['16D','16B'],['18D','18A'],['18D','18B'],['20D','20A'],['21D','21A'],['22D','22A'],['22D','22B'],['23D','23A'],['26D','26A'],['26D','26B'],['27D','27A'],['28D','28A'],['28D','28B'],['29D','29A'],['29D','29B'],['32D','32A'],['32D','32B'],['33D','33A'],['35D','35A'],['35D','35B'],['36D','36A'],['36D','36B'],['40D','40A'],['40D','40B']];
function producerFixture(id,sk,pts=[[.5,.58],[.52,.55],[.50,.49],[.48,.60],[.5,.35],[.45,.42],[.54,.46]]){
 const p={id:'p',team:'player',kind:'player',x:.5,y:.7,r:.032,hp:500,maxHp:1000,attack:100,skills:[skill(sk,4)],items:[item(id)],gear:{}};
 const es=pts.map(([x,y],i)=>({id:'e'+i,team:'enemy',kind:'enemy',x,y,r:.03,hp:2000,maxHp:2000,attack:100,state:{},skills:[],items:[],gear:{}}));
 const ctx=createContext({actors:[p,...es],params:{scale:.07,step:.05},mode:'debug',seed:91});
 return {ctx,a:ctx.actor('p')};
}
for(const [id,sk] of producerPairs)test(`${id} actual ${sk} IV producer delivers item output`,()=>{const f=producerFixture(id,sk,id==='16D'&&sk==='16A'?[[.5,.34]]:undefined);assert.equal(castSkill(f.ctx,f.a,skill(sk,4),'root-'+sk),true);if(id==='16D'&&sk==='16A'){f.ctx.addActor({id:'new-front',team:'enemy',kind:'enemy',x:.5,y:.62,r:.03,hp:2000,maxHp:2000,attack:100,state:{},skills:[],items:[],gear:{}});}f.ctx.runUntil(15);assert.ok(outputs(f,id)>0,`${id} did not receive a legitimate source from ${sk}`);});
test('06D actual 06A native accepted movements converge; one target cannot fabricate collision',()=>{
 const f=producerFixture('06D','06A');assert.equal(castSkill(f.ctx,f.a,skill('06A',4),'root-06A'),true);f.ctx.runUntil(15);assert.ok(outputs(f,'06D')>0);const moved=f.ctx.getTrace().filter(x=>x.type==='control'&&x.skillId==='06A'&&x.distance>0&&x.accepted);assert.ok(new Set(moved.map(x=>x.targetId)).size>=2);
 const one=producerFixture('06D','06A',[[.5,.58]]);assert.equal(castSkill(one.ctx,one.a,skill('06A',4),'root-single'),true);one.ctx.runUntil(15);assert.equal(outputs(one,'06D'),0);
});

test('16D original empty reversed route emits legitimate N16 but no fabricated damage',()=>{const f=producerFixture('16D','16A');assert.ok(castSkill(f.ctx,f.a,skill('16A',4),'r'));f.ctx.runUntil(15);assert.ok(f.ctx.getTrace().some(e=>e.type==='hook'&&e.eventName==='splitResolved'));assert.equal(outputs(f,'16D'),0);});
