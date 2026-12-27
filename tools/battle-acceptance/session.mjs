// Independent exact same-input checks through the real runtime session.
// No full 200 replay. UI speed is represented by logical target partitioning led by wall delta.
import fs from 'node:fs';import path from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';import assert from 'node:assert/strict';import {performance} from 'node:perf_hooks';
const root=path.resolve(process.argv[2]??fileURLToPath(new URL('../../',import.meta.url))),out=process.argv[3]??path.join(root,'research/art/battle-8-evidence/session-results.json'),imp=p=>import(pathToFileURL(p).href),e=path.join(root,'src/battle/engine'),r=path.join(root,'research/balance-model/off-campus-v2');
const M=await imp(path.join(e,'model.mjs')),C=await imp(path.join(e,'catalog.mjs')),F=await imp(path.join(e,'formal-stages.mjs')),O=await imp(path.join(r,'model.mjs')),OC=await imp(path.join(r,'catalog.mjs'));
const builds=JSON.parse(fs.readFileSync(path.join(r,'study3-bf/builds-v3.json'),'utf8'));
const all={schema:'batch8-independent-runtime-session-v1',runAt:new Date().toISOString(),modelHash:C.modelFingerprint(),sourceHash:C.sourceFingerprint,oldModelHash:OC.modelFingerprint(),tests:[],failures:[]};
const simple=(name,player,waves,timeout,kind='regular')=>({name,input:{seed:123,player,encounter:{kind,timeout,waves},params:{...F.formalParams,movementBase:0},mode:'debug'}});
const wave=(at,...actors)=>({at,actors});const actor=(id,extra={})=>({id,x:.5,y:.65,hp:500,maxHp:500,attack:0,...extra});
const cases=[
 simple('exact-final-impact-win',{skills:{'03A':1}},[wave(0,actor('a',{hp:120,maxHp:120,skills:[OC.skill('03A',1)]}))],.4),
 simple('same-final-mutual-death-loss',{skills:{'03A':1}},[wave(0,actor('a',{hp:120,maxHp:120,attack:1000,skills:[OC.skill('03A',1)]}))],.4),
 simple('prior-fractional-timeout',{skills:{'03A':1}},[wave(0,actor('a',{hp:120,maxHp:120,skills:[OC.skill('03A',1)]}))],.399999999),
 simple('full-wave-advance-next-not-same-step',{skills:{'01A':1}},[{at:0,early:true,actors:[actor('a',{hp:1,maxHp:1})]},{at:6,early:true,actors:[actor('b',{hp:1,maxHp:1})]}],7),
 simple('13A-IV-long-return',{skills:{'13A':4}},[wave(0,actor('a',{x:.11,y:.45,hp:100000,maxHp:100000}),actor('b',{x:.2,y:.35,hp:100000,maxHp:100000}))],8),
 {name:'formal-first-stage-current',input:{seed:2026122712,player:builds['I-01A'],encounter:F.buildFormalEncounter(1),params:F.formalParams,mode:'debug'}},
 {name:'formal-boss-stage5-current',input:{seed:2026122720,player:builds['balanced-10'],encounter:F.buildFormalEncounter(5),params:F.formalParams,mode:'debug'}}
];
const summarize=x=>({outcome:x.outcome,reason:x.reason,time:x.time,counts:x.counts,playerHp:x.playerHp,authorityDigest:x.authorityDigest,fingerprints:x.fingerprints,timing:x.timing});
const exactResult=(a,b)=>{for(const key of ['authorityDigest','outcome','reason','time','counts','playerHp'])assert.deepEqual(a[key],b[key],key)};
function splitRun(input,speed,mode='debug'){let session=M.createBattleSession({...input,mode}),logical=0,events=[],batches=0;while(!session.done){let prev=session.time;logical+=.037*speed;let next=session.advanceTo(logical,{maxTimestamps:19});events.push(...session.drainEvents());batches++;
 if(batches===3){const snap=session.snapshot(); // No calls to authority during pause; snapshot reads must not advance or mutate.
 const clock=session.time;assert.deepEqual(session.snapshot(),snap);assert.equal(session.time,clock);let copied=session.snapshot();if(copied.actors[0])copied.actors[0].hp=-999;assert.deepEqual(session.snapshot(),snap);}
 if(batches>10000)throw Error('test driver runaway, not engine cap');
 assert.ok(session.time>=prev-1e-9);
 }
 const z=session.result();assert.ok(z);assert.equal(events.filter(x=>x.type==='terminal').length,1);assert.ok(events.every((x,i)=>i===0||x.t+1e-9>=events[i-1].t),'event order');session.dispose();return {result:z,eventCount:events.length,eventTypes:[...new Set(events.map(x=>x.type))],batches};}
for(const row of cases){try{let start=performance.now(),old=O.simulateBattle(row.input),now=M.simulateBattle(row.input);exactResult(old,now);let evidence={name:row.name,input:row.input,old:summarize(old),runtime:summarize(now),directDigestEqual:true};
 // 1/2/3 partitions are tested against actual runtime result on one nontrivial actual encounter and exact boundary fixture.
 if(['formal-first-stage-current','same-final-mutual-death-loss'].includes(row.name)){evidence.partitions=[];for(let speed of [1,2,3,4]){let z=splitRun(row.input,speed);exactResult(now,z.result);evidence.partitions.push({speed,result:summarize(z.result),eventCount:z.eventCount,eventTypes:z.eventTypes,batches:z.batches});}}
 if(row.name==='exact-final-impact-win')assert.equal(now.outcome,'win');if(row.name==='same-final-mutual-death-loss')assert.equal(now.outcome,'loss');if(row.name==='prior-fractional-timeout')assert.equal(now.outcome,'timeout');
 evidence.wallMs=performance.now()-start;all.tests.push(evidence);
 }catch(err){all.failures.push({name:row.name,error:err.stack??String(err)})}}
fs.writeFileSync(out,JSON.stringify(all,null,2));console.log({tests:all.tests.map(x=>[x.name,x.runtime.outcome,x.runtime.time]),failures:all.failures});if(all.failures.length)process.exitCode=1;
