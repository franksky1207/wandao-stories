import test from 'node:test';
import assert from 'node:assert/strict';
import {buildStudioFixture,makeStudioScene} from './studio-fixture.mjs';
import {profiles} from './fixtures.mjs';
import {FORMAL_VISUAL} from './formal-mappings.generated.mjs';
import {normalizeEvent,BattlePresentation} from './renderer.mjs';
const visuals=new Set(['segment','hit','heal','control','spawn','summonEnd','death','bossEnter']);
const actual=(f,id)=>f.events.filter(e=>e.effectId===id&&visuals.has(e.type));
const key=e=>e.type+'|'+(e.segmentIndex??e.segment??'*');
const standardIds=makeStudioScene().actors.map(a=>a.id).sort();
test('each formal effect and every one of 829 source segments gets an actual legal presentation event',()=>{
 let count=0,segments=0;
 for(const p of profiles){
  const f=buildStudioFixture(p.id),own=actual(f,p.id);
  assert(own.length>0,p.id);
  assert.equal(f.unprocessedQueue,0,p.id);
  assert(f.synthetic&&f.isolated);
  assert(f.events.every(e=>e.synthetic&&e.previewOnly&&e.type!=='terminal'),p.id);
  assert(f.events.every((e,i)=>i===0||e.t>=f.events[i-1].t),p.id);
  assert(f.events.some(e=>e.type==='move'&&e.visualMoveType==='walk'),p.id);
  assert.equal(new Set(f.scene.actors.map(a=>a.id)).size,p.id==='SYS-BOSS'?12:13);
  for(const s of p.segments){
   assert(own.some(e=>e.segmentIndex===s.index),p.id+' source '+s.index);
   segments++;
  }
  if(p.category!=='system'){
   const mapping=FORMAL_VISUAL.rows[p.id];
   assert(own.some(e=>mapping[key(e)]?.length||mapping[e.type+'|*']?.length),p.id+' no formal asset mapping');
   count++;
  }
  for(const e of f.events)normalizeEvent(e);
 }
 assert.equal(count,296);assert.equal(segments,829);
});
test('all supported declared branches normalize, share the standard slots, and retain explicit negative semantics',()=>{
 for(const p of profiles)for(const variant of p.supportedVariants.filter(v=>v!=='default')){
  const f=buildStudioFixture(p.id,{variant});
  assert.deepEqual(f.scene.actors.map(a=>a.id).sort(),standardIds,p.id+' '+variant);
  assert(f.synthetic&&f.isolated);assert.equal(f.variant,variant);
  for(const e of f.events)normalizeEvent(e);
  if(variant==='miss')assert(!f.events.some(e=>e.effectId===p.id&&e.type==='hit'),p.id);
  if(p.id==='30D'&&variant==='wall')assert(!f.events.some(e=>e.effectId==='30D'&&e.type==='hit'));
  if(p.id==='35A-IV'&&variant==='earlyDeath')assert(f.events.some(e=>e.type==='summonEnd'&&!e.normalEnd));
 }
});
test('basic single-target hit chooses the nearest real target; multi-target count stays bounded; heal owns no hostile target',()=>{
 let f=buildStudioFixture('01A-I'),hits=actual(f,'01A-I').filter(e=>e.type==='hit');
 assert.equal(hits[0].targetId,'studio-enemy-01');assert.equal(hits.length,1);
 f=buildStudioFixture('01A-II');hits=actual(f,'01A-II').filter(e=>e.type==='hit');assert(hits.length>1&&hits.length<=3);
 f=buildStudioFixture('09A-IV');let heals=actual(f,'09A-IV').filter(e=>e.type==='heal');assert(heals.length);assert(heals.every(e=>e.targetId==='player'&&e.hpAfter<=e.maxHp));
});
test('triggered items have their own actual terminal hit/control, periodic, heal and recorded status events',()=>{
 for(const p of profiles.filter(x=>x.category==='item')){
  const f=buildStudioFixture(p.id);const own=actual(f,p.id);
  assert(own.length,p.id);
  if(p.id==='08D'){assert(own.some(e=>e.kind==='vulnerability'&&e.markerOnly&&e.duration>0));continue;}
  assert(own.some(e=>['hit','control','heal'].includes(e.type)),p.id);
 }
 const f=buildStudioFixture('17D'),roots=f.events.filter(e=>e.type==='cast'&&e.effectId==='01A-I');
 assert.equal(roots.length,6);assert.equal(new Set(roots.map(e=>e.rootId)).size,6);
 assert(actual(f,'17D').every(e=>e.t>=roots.at(-1).t));
 const ledger=buildStudioFixture('31A-I'),casts=ledger.events.filter(e=>e.type==='cast'&&e.effectId==='31A-I');
 assert.equal(casts.length,3);assert(actual(ledger,'31A-I').some(e=>e.segmentIndex===1&&e.t>=casts.at(-1).t));
});
test('only necessary native kill/execute/system samples get a synthetic death; common actors stay alive otherwise',()=>{
 const specials=new Set(['13D','19A-III','19A-IV','19D','31D','34D','37D','SYS-DEATH']);
 for(const p of profiles){const f=buildStudioFixture(p.id);assert.equal(f.events.some(e=>e.type==='death'),specials.has(p.id),p.id);}
 const b=buildStudioFixture('SYS-BOSS');const e=b.events.find(e=>e.type==='bossEnter');
 assert(e.actor?.kind==='boss');assert(!b.scene.actors.some(a=>a.id===e.actor.id));
});
test('actual common-scene combinations preserve stable actor slots, schedules, conditional item triggers, deterministic replay',()=>{
 const ids=['01A-IV','09D','03D','35A-IV','13D','SYS-BOSS','02D','24D'];
 for(const mode of ['simultaneous','sequential','random']){
  const f=buildStudioFixture(ids,{mode,seed:91}),g=buildStudioFixture(ids,{mode,seed:91});
  assert.deepEqual(f,g);
  assert.equal(f.unprocessedQueue,0);assert.equal(f.fixtureNote,'');
  assert.equal(f.scene.actors.length,12);assert.equal(new Set(f.scene.actors.map(a=>a.id)).size,12);
  for(const id of ids)assert(actual(f,id).length,id+' '+mode);
  for(const e of f.events)normalizeEvent(e);
  const offsets=f.plan.map(e=>e.start);
  if(mode==='simultaneous')assert(offsets.every(t=>t===0));
  if(mode==='sequential')assert(f.plan.every((e,i)=>!i||e.start>=f.plan[i-1].start+f.plan[i-1].duration-1e-9));
  if(mode==='random')assert(offsets.some(t=>t>0));
 }
});
test('preview walk does not falsely produce control-displacement animation and replay resets the original scene',async()=>{
 const canvas={width:360,height:360,getContext(){return {};}};
 const renderer=new BattlePresentation(canvas,{autoStart:false});
 const s=makeStudioScene(),e=s.actors[1];renderer.scene={actors:s.actors};
 renderer.clear();renderer.play([{type:'move',t:.1,targetId:e.id,point:{x:e.x,y:e.y-.01},previewOnly:true,visualMoveType:'walk'}],{duration:.4});
 renderer.update(.2);const a=renderer.actors.get(e.id);
 assert(a._motionAt!==undefined);assert.equal(a._displacedAt,undefined);
 renderer.play([],{duration:.2});assert.equal(renderer.actors.get(e.id).y,e.y);
 renderer.push({type:'move',t:0,targetId:e.id,point:{x:e.x,y:e.y-.01}});
 assert.equal(renderer.actors.get(e.id)._displacedAt,0);
 renderer.destroy();
});

test('full single-clip tails fit sequential allocation, including 17B-IV needle flight',()=>{
 for(const p of profiles){
  const f=buildStudioFixture(p.id,{seed:314159});
  if(!f.plan)continue;
  const end=Math.max(0,...f.events.filter(e=>e.type!=='move').map(e=>e.t+(e.duration??.8)));
  assert(end<=f.plan[0].duration+1e-8,p.id+' tail '+end+' allocated '+f.plan[0].duration);
 }
 const f=buildStudioFixture(['17B-IV','01A-I'],{mode:'sequential',seed:314159});
 const firstEnd=Math.max(...f.events.filter(e=>e.effectId==='17B-IV').map(e=>e.t+(e.duration??.8)));
 assert(firstEnd<=f.plan[1].start+.15);
});
