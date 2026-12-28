import test from 'node:test';
import assert from 'node:assert/strict';
import {profiles,buildFixture} from '../../src/battle/presentation/fixtures.mjs';
import {formalEffects,legalVariants,legalVariant,randomEffects,effectQueue,fixtureDuration,scheduleFixtures,createPlaybackTransport} from './effect-playback.mjs';

const flatten=queue=>queue.flatMap(step=>step.ids);
const delay=()=>new Promise(resolve=>setImmediate(resolve));
const deferred=()=>{let resolve,reject;const promise=new Promise((ok,fail)=>{resolve=ok;reject=fail;});return {promise,resolve,reject};};
const step=id=>({ids:[id],mode:'simultaneous'});
test('formal catalogue exactly covers 256 tiers, 40 items; order ignores input order and excludes 2 SYS + nonbattle',()=>{
  const candidate=[...profiles].reverse();
  candidate.push({id:'01C-I',category:'skill'},profiles[0],{id:'41A-I',category:'skill'});
  const formal=formalEffects(candidate);
  assert.equal(formal.length,296);
  assert.equal(formal.filter(p=>p.category==='skill').length,256);
  assert.equal(formal.filter(p=>p.category==='item').length,40);
  assert.deepEqual(formal.slice(0,9).map(p=>p.id),['01A-I','01A-II','01A-III','01A-IV','01B-I','01B-II','01B-III','01B-IV','01D']);
  assert.equal(formal.at(-1).id,'40D');
  assert.deepEqual(flatten(effectQueue(candidate,{scope:'all'})),formal.map(p=>p.id));
});
test('single SYS retained, four tiers follow same skill, academy includes items, item tiers only once',()=>{
  assert.deepEqual(flatten(effectQueue(profiles,{scope:'single',effectId:'SYS-BOSS'})),['SYS-BOSS']);
  assert.deepEqual(flatten(effectQueue(profiles,{scope:'tiers',effectId:'01B-III'})),['01B-I','01B-II','01B-III','01B-IV']);
  assert.deepEqual(flatten(effectQueue(profiles,{scope:'tiers',effectId:'01D'})),['01D']);
  assert.deepEqual(flatten(effectQueue(profiles,{scope:'school',effectId:'01B-III'})),['01A-I','01A-II','01A-III','01A-IV','01B-I','01B-II','01B-III','01B-IV','01D']);
  assert.deepEqual(effectQueue(profiles,{scope:'school',effectId:'SYS-BOSS'}),[]);
  assert.deepEqual(effectQueue(profiles,{scope:'single',effectId:'missing'}),[]);
  for(const p of formalEffects(profiles))assert.ok(flatten(effectQueue(profiles,{scope:'school',effectId:p.id})).includes(p.id));
});
test('combination uses only real effects, deduplicates, rejects over eight and unknown/systems',()=>{
  assert.deepEqual(effectQueue(profiles,{scope:'combo',ids:['01A-I','01A-I','40D'],mode:'random'}),[{ids:['01A-I','40D'],mode:'random'}]);
  assert.throws(()=>effectQueue(profiles,{scope:'combo',ids:['01A-I','SYS-BOSS']}),/formal/);
  assert.throws(()=>effectQueue(profiles,{scope:'combo',ids:['unknown']}),/formal/);
  assert.throws(()=>effectQueue(profiles,{scope:'combo',ids:formalEffects(profiles).slice(0,9).map(p=>p.id)}),/most 8/);
  assert.throws(()=>effectQueue(profiles,{scope:'combo',ids:['01A-I'],mode:'unknown'}),/mode/);
});
test('random 1–8 chosen without duplicates from formal 296; variants only from compiler legality catalogue',()=>{
  let seed=132;const rng=()=>((seed=(seed*1664525+1013904223)>>>0)/2**32);
  const formal=new Set(formalEffects(profiles).map(p=>p.id));
  for(let i=0;i<100;i++){
    const chosen=randomEffects(profiles,8,rng);
    assert.equal(chosen.length,8);assert.equal(new Set(chosen).size,8);
    assert.ok(chosen.every(id=>formal.has(id)));
  }
  assert.equal(randomEffects(profiles,99,rng).length,8);
  assert.equal(randomEffects(profiles,0,rng).length,0);
  for(const p of profiles){
    const variants=legalVariants(p);assert.ok(variants.length>=1);
    for(let i=0;i<3;i++)assert.ok(variants.includes(legalVariant(p,'random',rng)));
    assert.ok(variants.includes(legalVariant(p,'unsupported-guess')));
  }
});
test('renderer-normalized event duration, including absent .8 and durationSeconds, determines clip end',()=>{
  const f={duration:1,events:[{time:4},{t:1,durationSeconds:5}]};
  assert.equal(fixtureDuration(f),6);
  assert.throws(()=>fixtureDuration({events:[{t:1,duration:-1}]}),/timing/);
  for(const p of profiles){
    const fixture=buildFixture(p.id);
    assert.ok(fixtureDuration(fixture)>=fixture.duration);
  }
});
test('simultaneous starts at t=0, sequential starts after full clip, interleave is randomized and bounded to full end',()=>{
  const clips=[{duration:1,events:[{t:1.5,duration:.9}]},{duration:7,events:[]},{duration:2,events:[]}];
  let p=scheduleFixtures(clips);
  assert.deepEqual(p.entries.map(e=>e.offset),[0,0,0]);assert.equal(p.duration,7);
  p=scheduleFixtures(clips,'sequential');
  assert.equal(p.entries[1].offset,2.4);assert.equal(p.entries[2].offset,9.4);assert.equal(p.duration,11.4);
  p=scheduleFixtures(clips,'random',()=>0);
  assert.notDeepEqual(p.entries.map(e=>e.index),[0,1,2]);
  assert.equal(new Set(p.entries.map(e=>e.index)).size,3);
  for(let i=1;i<p.entries.length;i++){
    const gap=p.entries[i].offset-p.entries[i-1].offset;
    assert.ok(gap>=.16-1e-9&&gap<=1.05+1e-9);
  }
  assert.equal(p.duration,Math.max(...p.entries.map(e=>e.offset+e.duration)));
  assert.deepEqual(clips.map(c=>c.duration),[1,7,2]); // source unchanged
});
test('transport advances only after matching renderer completion; pause freezes and loop creates a new clip token',async()=>{
  const played=[],stopped=[],changes=[];
  const t=createPlaybackTransport({onPlay:(s,c)=>played.push([s.ids[0],c.token]),onStop:c=>stopped.push(c),onChange:s=>changes.push(s.status)});
  await t.start([step('a'),step('b')],{loop:true});
  const a=t.getState().token;
  assert.equal(t.getState().status,'playing');assert.equal(t.pause(),true);
  assert.equal(t.complete(a),false);assert.equal(t.getState().index,0);
  assert.equal(t.resume(),true);assert.equal(t.complete(a),true);await delay();
  assert.equal(t.getState().index,1);const b=t.getState().token;
  assert.notEqual(a,b);assert.equal(t.complete(a),false);
  assert.equal(t.complete(b),true);await delay();
  assert.equal(t.getState().index,0);
  assert.deepEqual(played.map(x=>x[0]),['a','b','a']);
  assert.equal(stopped.filter(x=>x.reason==='advance').length,2);
  t.stop();assert.equal(t.complete(t.getState().token),false);assert.equal(t.getState().status,'idle');
});
test('transport cancel/replace ignores stale async clip, stale error and stale completion; replay restarts queue',async()=>{
  const first=deferred(),second=deferred(),errors=[],contexts=[];
  const t=createPlaybackTransport({onPlay:(s,c)=>{contexts.push(c);return s.ids[0]==='old'?first.promise:s.ids[0]==='new'?second.promise:undefined;},onError:e=>errors.push(e)});
  const stale=t.start([step('old')]);
  const live=t.start([step('new'),step('next')]);
  assert.equal(contexts[0].isCurrent(),false);assert.equal(contexts[1].isCurrent(),true);
  first.reject(new Error('late'));assert.equal(await stale,false);assert.deepEqual(errors,[]);
  assert.equal(t.complete(contexts[0].token),false);
  assert.equal(t.complete(contexts[1].token),false);
  second.resolve();await live;assert.equal(t.getState().status,'playing');
  t.complete(t.getState().token);await delay();assert.equal(t.getState().index,1);
  await t.replay();assert.equal(t.getState().index,0);
});
test('pause during async load holds renderer, resume and no-loop finish, stop cancels outstanding load',async()=>{
  const pending=deferred(),pauses=[],resumes=[],stops=[],contexts=[];
  const t=createPlaybackTransport({onPlay:(s,c)=>{contexts.push(c);return pending.promise;},onPause:c=>pauses.push(c.token),onResume:c=>resumes.push(c.token),onStop:c=>stops.push(c.reason)});
  const launched=t.start([step('a')]);const token=t.getState().token;
  assert.equal(t.pause(),true);assert.equal(contexts[0].isPaused(),true);assert.equal(t.complete(token),false);
  pending.resolve();await launched;assert.equal(t.getState().status,'paused');assert.ok(pauses.includes(token));
  assert.equal(t.resume(),true);assert.deepEqual(resumes,[token]);
  assert.equal(t.complete(token),true);assert.equal(t.getState().status,'finished');assert.ok(stops.includes('finished'));
  await t.replay();assert.equal(t.getState().status,'playing');t.stop();
  assert.equal(contexts.at(-1).isCurrent(),false);
});
