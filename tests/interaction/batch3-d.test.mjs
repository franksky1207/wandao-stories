import test from 'node:test';
import assert from 'node:assert/strict';
import * as d from '../../src/interaction/challenge/batch3-d.mjs';
import {placements,probeWitness,enactTangram,enactPlacement,enactProbe,enactQuery,scaleStrategy,codeStrategy,anchoredSearch} from '../../tools/interaction/batch3-d-witness.mjs';
for(const key of d.listTangramFixtures())test(key+' geometry: 7 real polygons, no overlap, full silhouette, alternate order, rejects outside/anchor/overlap',()=>{
 const f=d.getTangramFixture(key),{state,stats}=enactTangram(key);
 assert.equal(state.status,'success');assert.equal(stats.count,7);assert.equal(stats.success,true);assert(Math.abs(stats.covered-8)<1e-7);
 assert.equal(enactTangram(key,[...placements[key]].reverse()).stats.success,true);
 let s=d.createTangramState(f),[first,...rest]=placements[key],a={type:'select',id:first[0]};
 s=d.tangramReduce(f,s,a);const old=s.placed;
 s=d.tangramReduce(f,s,{type:'place',x:-8,y:-8});assert(s.error);assert.deepEqual(s.placed,old);
 if(f.anchors.length){s=d.tangramReduce(f,s,{type:'select',id:f.anchors[0].id});const before=s.placed;s=d.tangramReduce(f,s,{type:'remove'});assert(s.error);assert.deepEqual(s.placed,before);assert.equal(f.anchors.length,3);}
 s=d.createTangramState(f);s=enactPlacement(f,s,first);assert(!s.error);
 const placed=structuredClone(s.placed);
 // Pick a shape and attempt overlap inside a fully occupied piece or anchor, authoritative rejection.
 const candidate=rest.find(v=>v[0]!==first[0]);
 s=d.tangramReduce(f,s,{type:'select',id:candidate[0]});
 s=d.tangramReduce(f,s,{type:'place',x:first[1],y:first[2]});
 assert(s.error);assert.deepEqual(s.placed,placed);
 s=d.tangramReduce(f,s,{type:'select',id:first[0]});s=d.tangramReduce(f,s,{type:'remove'});assert(!s.placed[first[0]]);assert(!s.result);
});
test('parallelogram mirror is distinct from rotation (same orientation and bounds)',()=>{
 const a=d.piecePolygon({id:'P',x:0,y:0,rot:0,flip:false}),b=d.piecePolygon({id:'P',x:0,y:0,rot:0,flip:true});
 assert.notDeepEqual(a,b);assert.notDeepEqual(a.map(p=>p.join(',')).sort(),b.map(p=>p.join(',')).sort());
 for(const key of ['C01-2:01','C01-2:36']){
  const f=d.getTangramFixture(key),seq=placements[key];let s=d.createTangramState(f);
  for(const p of seq.slice(0,-1))s=enactPlacement(f,s,p);
  const p=seq.at(-1);assert.equal(p[4],true);
  const wrong=enactPlacement(f,s,[...p.slice(0,4),false]);assert(wrong.error);assert(!wrong.result);
 }
});
for(const key of d.listProbeFixtures())test(key+' finite public experiments: legal success, wrong answer, guess refusal, bad experiment fail, reset',()=>{
 const f=d.getProbeFixture(key),w=probeWitness[key];assert(!Object.hasOwn(f,'secret'));
 let s=d.createProbeStateD(key);s=d.probeReduceD(key,s,{type:'select',value:w.truth});
 s=d.probeReduceD(key,s,{type:'submit'});assert.equal(s.status,'active');assert(s.error);assert(!s.result);
 let good=enactProbe(key);assert(good.result.success);assert.equal(good.status,'success');
 const wrong=Array.isArray(w.truth)?f.codes.find(c=>JSON.stringify(c)!==JSON.stringify(w.truth)):(w.truth+1)%9;
 let bad=enactProbe(key,w.queries,w.truth,wrong);assert.equal(bad.status,'failure');assert(bad.result.recordIndex>=0);
 bad=enactProbe(key,w.bad,w.truth);assert.equal(bad.status,'failure');assert(!bad.result.success);assert.equal(bad.result.recordIndex,null);
 assert.deepEqual(d.createProbeStateD(key),d.createProbeStateD(key));
 assert(!Object.keys(d.createProbeStateD(key)).some(k=>/secret|truth|surviv|answer/i.test(k)));
 assert(!Object.keys(d.probeProgressD(key,s)).some(k=>/secret|truth|surviv|answer|count/i.test(k)));
 if(f.kind==='scale'){const blank=d.createProbeStateD(key),r=d.probeReduceD(key,blank,{type:'probe'});assert(r.error);assert.equal(r.used,0);}
});
for(const key of d.listProbeFixtures())test(key+' every public candidate admits an information-only strategy within budget',()=>{
 const f=d.getProbeFixture(key),candidates=f.kind==='code'?f.codes:Array.from({length:9},(_,i)=>i);
 for(const truth of candidates){const q=f.kind==='code'?codeStrategy(key,truth):scaleStrategy(key,truth);assert(q.length<=f.limit);const s=enactProbe(key,q,truth);assert(s.result?.success,JSON.stringify({key,truth,q,s}));}
});
test('repeated symbols use multiset counts, not duplicate matching',()=>{assert.deepEqual(d.codeEvidence([0,1,1],[0,0,1]),{exact:2,wrong:0});assert.deepEqual(d.codeEvidence([0,0,1],[0,1,0]),{exact:1,wrong:2});});

for(const key of ['C01-2:01','C01-2:36'])test(key+' exhaustive finite half-grid eight-direction anchored mirror necessity',()=>{const no=anchoredSearch(key,{mirror:false}),yes=anchoredSearch(key,{mirror:true});assert.equal(no.path,null);assert(yes.path?.some(p=>p[0]==='P'&&p[4]));assert(enactTangram(key,yes.path).stats.success);});
