import test from 'node:test';import assert from 'node:assert/strict';
import {BattleShake,impactClass,observeImpact,IMPACT_POSES} from './impact-feedback.mjs';
import {actorMotionPose} from './actor-motion.mjs';
const hit=(id,root='cast',extra={})=>({type:'hit',amount:5,maxHp:100,targetId:id,rootId:root,kind:'shot',family:'P',...extra});
const mob={kind:'enemy',team:'enemy',maxHp:100};
const boss={kind:'boss',team:'enemy',maxHp:1000};
const player={kind:'player',team:'player',maxHp:100};
const death=id=>({type:'death',targetId:id,targetTeam:'enemy',targetKind:'enemy'});
const group=(s,t,n,root='cast')=>{for(let i=0;i<n;i++)s.observe(hit('e'+i,root),player,mob,t);};
test('local direct, critical, heavy and explicit periodic item/tick; stronger in-flight upgrade never restarts the envelope',()=>{
 const actor={id:'e',...mob,x:.5,y:.5},p={x:.5,y:.5},from={x:.25,y:.5};
 assert.equal(impactClass(hit('e'),actor),'direct');
 assert.equal(impactClass(hit('e','r',{critical:true}),actor),'critical');
 assert.equal(impactClass(hit('e','r',{amount:25}),actor),'heavy');
 assert.equal(impactClass(hit('e','r',{kind:'dot',family:'T',critical:true}),actor),'dot');
 assert.equal(impactClass(hit('e','r',{kind:'endingShatter',family:'T',critical:true}),actor),'critical');
 for(const itemId of ['07D','11D','12D','14D','21D','23D'])assert.equal(impactClass(hit('e','r',{kind:'item',family:'I',itemId}),actor),'dot');
 observeImpact(actor,hit('e'),0,p,from);const at=actor._impact.at,until=actor._impact.until;
 for(let i=1;i<13;i++)observeImpact(actor,hit('e'),i*.012,p,from);
 assert.equal(actor._impact.at,at);assert.equal(actor._impact.until,until);
 observeImpact(actor,hit('e','r',{critical:true}),.15,p,from);
 assert.equal(actor._impact.kind,'critical');assert.equal(actor._impact.at,at);assert.equal(actor._impact.until,until);
 const pose=actorMotionPose(actor,.15,.15);assert.equal(actor.x,.5);assert.equal(actor.y,.5);
 assert(pose.brightness>1);assert.equal(actorMotionPose(actor,.19,.19).brightness,1);
 const values=['dot','direct','critical','heavy'].map(kind=>{const a={...actor,_impact:{kind,at:0,until:IMPACT_POSES[kind].duration,direction:1}};return actorMotionPose(a,.03,.03).brightness});
 assert(values.every((v,i)=>!i||v>values[i-1]));
});
test('ordinary and periodic contacts never shake without a qualifying distinct group',()=>{
 const s=new BattleShake();
 for(let i=0;i<1000;i++)s.observe(hit('e','root'),player,mob,i*.001);
 assert.deepEqual(s.offset(.999,720,1),{x:0,y:0});
 for(let i=0;i<10;i++)s.observe(hit('e'+i,'r',{kind:'dot',family:'T'}),player,mob,1.1);
 assert.deepEqual(s.offset(1.1,720,1),{x:0,y:0});assert.equal(s.count,0);
 group(s,1.2,5,'first');s.offset(1.2,720,1);assert.equal(s.active.level,1);
 group(s,1.21,10,'second');s.offset(1.21,720,1);assert.equal(s.active.level,2);assert.equal(s.active.duration,.10);
 assert.equal(s.count,1);
});
test('group death unique target, boss entry/death, damage from boss and no fake cues',()=>{
 const s=new BattleShake();
 for(let i=0;i<50;i++)s.observe(death('e'),player,mob,0);
 s.offset(0,720);assert.equal(s.count,0);
 for(let i=0;i<8;i++)s.observe(death('e'+i),player,mob,.2);
 s.offset(.2,720);assert.equal(s.active.level,2);
 s.observe({type:'bossEnter',cueOnly:true},boss,boss,2);s.offset(2,720);assert.equal(s.count,1);
 s.observe({type:'bossEnter'},boss,boss,2.2);s.offset(2.2,720);assert.equal(s.active.level,2);
 s.observe(hit('player','r',{amount:15}),boss,player,3.5);s.offset(3.5,720);assert.equal(s.active.level,3);
 s.observe({type:'death',targetKind:'boss',targetId:'boss'},player,boss,3.51);
 s.offset(3.51,720);assert.equal(s.count,3);assert.equal(s.active.level,3);
 s.offset(4,720);s.observe({type:'death',targetKind:'boss',targetId:'boss'},player,boss,4.1);s.offset(4.1,720);assert.equal(s.count,3);
});
test('12-second representative high frequency synthetic groups respect rolling duty and count, cap and reset',()=>{
 const s=new BattleShake('strong'),started=[];
 let previous=0,peak=0;
 for(let i=0;i<1200;i++){
  const t=i/100;
  group(s,t,10,'root'+i);
  // no scene/body scans; only once per render.
  const p=s.offset(t,1440,2);peak=Math.max(peak,Math.abs(p.x)/2,Math.abs(p.y)/2);
  if(s.count!==previous){started.push({...s.active});previous=s.count;}
 }
 assert(started.length>0&&started.length<=24);assert(peak<=3);assert(s.peakRoots<=64);
 for(const item of started){
  const t=item.start;
  const window=started.filter(x=>x.start<=t&&x.start>t-1);
  assert(window.length<=2);
  const overlap=started.reduce((a,x)=>a+Math.max(0,Math.min(x.start+x.duration,t+1)-Math.max(x.start,t)),0);
  assert(overlap<=.250001,overlap);
 }
 const metrics={pulses:started.length,totalPulseS:s.seconds,peakCssPx:peak};console.log('12s synthetic impact evidence',JSON.stringify(metrics));
 s.setStrength('off');assert.deepEqual(s.offset(12,1440,2),{x:0,y:0});s.setStrength('light');
 s.clear();assert.equal(s.count,0);assert.equal(s.active,null);assert.equal(s.pending,null);
});
test('expired backlog requests and paused cleanup never replay; unique root memory remains bounded',()=>{
 const s=new BattleShake();group(s,0,10,'stale');s.offset(.2,720);assert.equal(s.count,0);
 group(s,1,10,'fresh');s.offset(1,720);assert(s.active);
 s.resetTransient();assert.deepEqual(s.offset(1.1,720),{x:0,y:0});assert.equal(s.pending,null);
 for(let i=0;i<500;i++)group(s,2,10,'root'+i);assert(s.roots.size<=64);
});
