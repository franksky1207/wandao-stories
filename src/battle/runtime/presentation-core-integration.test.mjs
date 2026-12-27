import assert from 'node:assert/strict';
import {createPresentationBridge} from './presentation-bridge.mjs';
const coreRoot=process.env.WANDAO_CORE_TEST_ROOT??new URL('../engine/',import.meta.url).href.replace(/\/$/,'');
if(!coreRoot)throw Error('WANDAO_CORE_TEST_ROOT must identify compiled core for integration');
const {createBattleSession,simulateBattle}=await import(coreRoot+'/model.mjs');
const {skill}=await import(coreRoot+'/catalog.mjs');
const args={player:{skills:{'01A':4,'13A':4,'35A':4,'09A':2}},encounter:{kind:'regular',timeout:4,waves:[{at:0,actors:[{id:'a',hp:10000,attack:8,x:.5,y:.62,skills:[skill('07A',2)]},{id:'b',hp:5000,attack:1,x:.42,y:.4}]},{at:1.2,actors:[{id:'c',hp:600,attack:0,x:.55,y:.2}]}]},params:{step:.0125},seed:123};
let visual=[],audioEvents=[],finished=[],err=[];
const renderer={actors:new Map(),time:0,realTime:0,stop(){},clear(){this.actors.clear();this.time=0;this.realTime=0;},setScene(s){this.actors=new Map(s.actors.map(a=>[a.id,{...a}]))},setSpeed(v){assert.equal(v,1)},update(dt){assert.equal(dt,0)},push(e){assert.equal(e.t,this.time);visual.push(e);if(e.actor)this.actors.set(e.actor.id,{...e.actor});if(e.type==='death'||e.type==='summonEnd'){let a=this.actors.get(e.targetId??e.actorId);if(a)a._deadAt=this.time}},render(){},getStats(){return{time:this.time}}};
const b=createPresentationBridge({renderer,audio:{beginBattle(){},handleEvent(e){audioEvents.push(e)},finishBattle(r){finished.push(r)},stop(){}},onError:e=>err.push(e),now:()=>0});
const s=createBattleSession(args);b.beginBattle('general',{snapshot:s.snapshot()});let events=[],t=0;while(!s.done){t+=.053;s.advanceTo(t,{maxTimestamps:8});let ev=s.drainEvents();events.push(...structuredClone(ev));b.consume(ev,s.snapshot(),{realDeltaSeconds:.053});}
let ref=simulateBattle(args),r=s.result();
assert.equal(r.authorityDigest,ref.authorityDigest);assert.equal(r.playerHp,ref.playerHp);assert.equal(r.outcome,ref.outcome);
assert.equal(err.length,0);assert.equal(finished.length,1);assert.equal(finished[0],r.outcome==='win'?'win':'loss');const hit=events.filter(e=>e.type==='hit'&&e.actual>0).length;assert.equal(visual.filter(e=>e.type==='hit').length,hit);assert.equal(audioEvents.filter(e=>e.type==='hit').length,hit);assert.ok(visual.some(e=>e.type==='segment'));assert.ok(visual.some(e=>e.type==='cast'&&e.effectId==='01A-IV'));assert.ok(visual.some(e=>e.type==='spawn'&&e.actor.kind==='decoy'));assert.equal(b.getStatus().time,s.snapshot().time);
console.log(JSON.stringify({scope:'actual migrated core, same authoritative digest as headless',digest:r.authorityDigest,events:events.length,visual:visual.length,audio:audioEvents.length,hits:hit,geometryUnavailable:b.getStatus().stats.geometryUnavailable,terminal:r.outcome,time:r.time,errors:err.length}));
