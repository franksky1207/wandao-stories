import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,readFile,rm,symlink} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {readAuthorBundle,dryRunAuthorBundle,acquisitionGraph,compareAuthorBundles} from '../../tools/tasks/authoring.mjs';
import {prepareSamplePackage} from './author-sample.mjs';
import {createCDVInitialState,createProgressionInitialState} from '../../src/progression/economy.mjs';
import {compileTaskEncounter,taskBattleBounds,validateTaskQuizBank} from '../../src/tasks/domain.mjs';
import {getAcquisitionTarget} from '../../src/progression/acquisition.mjs';
import {createGridPrototype} from '../../src/interaction/challenge/batch1-grid.mjs';
const dir=await mkdtemp(path.join(os.tmpdir(),'d03-author-test-'));
const file=await prepareSamplePackage(dir),baseline=await readAuthorBundle(file);
const clone=()=>structuredClone(baseline);
const valid=async data=>dryRunAuthorBundle(data,{isolated:true});
const invalid=async (change,message)=>{const b=clone();change(b);await assert.rejects(valid(b),message);};
after(()=>rm(dir,{recursive:true,force:true}));
test('read-only per-file author dry-run resolves external Q/C/N/B and exact permanent sites, preserves isolated scope',async()=>{
 const {report,domain}=await valid(baseline);assert.equal(report.definedTargets,3);assert.equal(report.fixedNpcs,3);assert.equal(report.exactAuthorSites,3);assert.equal(report.quizBanks,1);assert.equal(report.challengeConfigs,1);assert.equal(report.connectedProjection,3);assert.equal(report.structureOnly,true);assert.equal(report.publicationAuthorized,false);
 assert.equal(report.authorCandidate,false);assert.deepEqual(report.blockers,[]);assert.equal(domain.point(baseline.tasks[0].id,'c').config.configId,'d03-external-grid-test');
 const config=domain.point(baseline.tasks[0].id,'c').config.config,c=createGridPrototype('C14-1:02',config);
 let s=c.initial();s=c.reduce(s,{type:'tile',index:0});assert(!s.result?.success);s=c.reduce(s,{type:'tile',index:0});s=c.reduce(s,{type:'tile',index:4});assert(s.result.success,'changed external board has new legitimate solution');
 assert.throws(()=>domain.overview(createProgressionInitialState(0)),/namespace/);
 assert.equal(domain.overview(createCDVInitialState(0,{representative:false})).filter(x=>x.contentConnected&&x.available).length,2);
 assert.equal(domain.overview(createCDVInitialState(0,{representative:false})).find(x=>x.target.id==='01A-1').publisher,undefined);
 await assert.rejects(dryRunAuthorBundle(baseline),/300/);
});
test('120 true routes, 480 exact thresholds, 440 acyclic edges and formal battle boundaries',()=>{
 const {report,graph,bands}=acquisitionGraph();assert.deepEqual(report,{routes:120,targets:480,routeKinds:{combat:64,production:16,fragment:40},dependencyEdges:440,acyclic:true,topologicalLayers:[120,120,120,120],forbidden:112,positive:368,exactBoundaryOpen:480,individualMissingDenied:884});
 assert.deepEqual(graph.get('02D-4'),['02D-3','02A-3','02N-3']);assert.deepEqual(graph.get('01A-1'),[]);assert.deepEqual(graph.get('01A-4'),['01A-3']);
 const example=baseline.tasks[1].points[0].config;
 for(const id of bands.forbidden)assert.equal(taskBattleBounds(getAcquisitionTarget(id)),null);
 for(const id of bands.positive){const [lo,hi]=taskBattleBounds(getAcquisitionTarget(id));for(const stageBenchmark of [lo,hi])assert.equal(compileTaskEncounter({...example,stageBenchmark},id).stageBenchmark,stageBenchmark);assert.throws(()=>compileTaskEncounter({...example,stageBenchmark:lo-1},id),/range/);assert.throws(()=>compileTaskEncounter({...example,stageBenchmark:hi+1},id),/range/);}
});
test('stable version diffs prohibit silent overwrite, ID/target repurpose, point kind and fixed NPC relocation',()=>{
 const same=compareAuthorBundles(baseline,clone());assert.deepEqual(same.unchanged,baseline.tasks.map(x=>x.id));assert.equal(same.migrationReviewRequired,false);
 const changed=clone();changed.tasks[0].title+=' 新版';assert.throws(()=>compareAuthorBundles(baseline,changed),/higher revision/);changed.tasks[0].revision++;
 const delta=compareAuthorBundles(baseline,changed);assert.equal(delta.changed.length,1);assert(delta.migrationReviewRequired);
 const retarget=clone();retarget.tasks[0].targetId='01B-1';assert.throws(()=>compareAuthorBundles(baseline,retarget),/retargeted/);
 const newId=clone();newId.tasks[0].id+='-copy';assert.throws(()=>compareAuthorBundles(baseline,newId),/replaced/);
 const point=clone();point.tasks[0].points[0].kind='challenge';point.tasks[0].revision++;assert.throws(()=>compareAuthorBundles(baseline,point),/repurposed/);
 const npc=clone();npc.npcs[0].pointId='academy-01:p49';assert.throws(()=>compareAuthorBundles(baseline,npc),/coordinates/);
 const config=clone();config.tasks[0].points[2].config.config.label='新題材';config.tasks[0].revision++;assert.throws(()=>compareAuthorBundles(baseline,config),/configuration needs higher revision/);
});
test('author package prevents absolute/traversal/symlink config access and mixed inputs',async()=>{
 const raw=JSON.parse(await readFile(file,'utf8')),f=path.join(dir,'bad-bundle.json'),p=raw.tasks[0].points[0];
 p.configFile='../outside.json';await writeFile(f,JSON.stringify(raw));await assert.rejects(readAuthorBundle(f),/within bundle directory/);
 p.configFile='/etc/passwd';await writeFile(f,JSON.stringify(raw));await assert.rejects(readAuthorBundle(f),/within bundle directory/);
 const outside=await mkdtemp(path.join(os.tmpdir(),'d03-outside-'));
 try{await writeFile(path.join(outside,'config.json'),'{}');await symlink(path.join(outside,'config.json'),path.join(dir,'escape.json'));p.configFile='escape.json';await writeFile(f,JSON.stringify(raw));await assert.rejects(readAuthorBundle(f),/escaped bundle directory/);}finally{await rm(outside,{recursive:true,force:true});}
 p.config={};await writeFile(f,JSON.stringify(raw));await assert.rejects(readAuthorBundle(f),/exactly one/);
});
test('reject broken authored IDs, publication leaks, missing dependencies and conflicting canonical configs',async()=>{
 await invalid(b=>b.npcs[0].x=1,/permanent point/);
 await invalid(b=>b.npcs[0].actions.push({type:'task-accept'}),/invalid NPC identity/);
 await invalid(b=>b.npcs[0].pointId=b.npcs[1].pointId,/occupied location/);
 await invalid(b=>b.tasks[0].points[2].requires=['q','q'],/duplicate points or dependencies/);
 await invalid(b=>b.tasks[0].points[0].requires=['c'],/cyclic/);
 await invalid(b=>b.tasks[0].objects[0].deliverRequires=['absent'],/invalid task object/);
 await invalid(b=>b.tasks[0].points[0].config.questions[1]=structuredClone(b.tasks[0].points[0].config.questions[0]),/duplicate question/);
 await invalid(b=>b.tasks[0].points[2].config.versionId='C55-1',/不合法的正式挑戰版本或學院/);
 await invalid(b=>b.tasks[0].points[1].config.npcIds=['npc-01-01','npc-99-01'],/catalogue reference missing/);
 await invalid(b=>{let p=b.tasks[0].points[0];p.guidance='clue';},/requires authored clue/);
 await invalid(b=>b.tasks[1].points[0].config.waves[0].actors[0].hp=1,/illegal actor/);
 await invalid(b=>b.tasks[1].points[0].config.target=9,/insufficient designated enemies/);
 await invalid(b=>b.tasks[1].points[0].config.sceneId='academy-02:outdoor',/battle scene trigger mismatch/);
 await invalid(b=>{const p=b.tasks[1].points[0];p.config.stageBenchmark=61;},/range/);
 await invalid(b=>{const q=structuredClone(b.tasks[0].points[0]);q.id='q2';q.config.revision++;b.tasks[0].points.push(q);},/canonical question bank/);
});
test('formal authored review blocks positive stage without B rather than inventing a rule or forcing 6720; no save writes',async()=>{
 const b=clone(),a=b.tasks[0];a.targetId='01A-2';let result=await valid(b);
 assert(result.report.blockers.some(x=>x.kind==='positive-target-without-battle'));
 assert(result.report.warnings.some(x=>x.kind==='partial-bundle-prerequisite'));
 const c=clone(),next=structuredClone(c.tasks[0]);next.id='next';next.targetId='01A-2';c.tasks.push(next);result=await valid(c);
 assert(result.report.blockers.some(x=>x.kind==='non-increasing-stage-length'));
 assert(result.report.blockers.some(x=>x.kind==='positive-target-without-battle'));
 next.points.push({...structuredClone(c.tasks[1].points[0]),id:'b'});result=await valid(c);
 assert(!result.report.blockers.some(x=>x.kind==='positive-target-without-battle'||x.kind==='non-increasing-stage-length'));
 assert(result.report.warnings.some(x=>x.kind==='reference-length-review'));assert.equal(result.report.authorCandidate,false);
});
test('author-defined gameplay completes in existing atomic receipt authority, resources conserved, replay and stale writer denied',async()=>{
 const {domain}=await valid(baseline),{commitRecord,checksum}=await import('../../src/player-state/repository.mjs');
 const {beginActivity,finishActivity,movePlayer}=await import('../../src/player-state/activities.mjs');
 const {makeLocation}=await import('../../src/player-state/model.mjs');
 const {createQuizPrototype}=await import('../../src/interaction/shared/prototypes.mjs');
 const {narrativeFromData}=await import('../../src/tasks/domain.mjs');
 const def=baseline.tasks[0],guide=def.publisher,astro=def.points.find(p=>p.id==='c').npcId;
 const s=createCDVInitialState(1),body={state:s,receipts:{}};
 let r={revision:0,fence:1,owner:'d03-author-test',current:{body,checksum:checksum(body)},backup:null},serial=0;
 const req=(kind,input,op)=>({owner:r.owner,fence:r.fence,revision:r.revision,operationId:op??'d03-'+(++serial),kind,input});
 const tx=(kind,input,f,op)=>{const out=commitRecord(r,req(kind,input,op),d=>{const res=f(d);domain.validate(d);return res;});r=out.record;return out;};
 const moveTo=id=>{const n=domain.npcs.find(x=>x.id===id);tx('world-location',{id},d=>movePlayer(d,makeLocation(n.mapId,n.x,n.y,'down')));};
 moveTo(guide);tx('task-accept',{taskId:def.id,npcId:guide},d=>domain.accept(d,def.id,guide));
 const complete=(pointId,result)=>{
  const p=domain.point(def.id,pointId),a='author-activity-'+pointId;
  tx('activity-start',{id:a,pointId},d=>beginActivity(d,{id:a,type:'task-'+p.kind,payload:domain.payload(d,'task-'+p.kind,{taskId:def.id,pointId})}));
  return tx('activity-finish',{id:a},d=>({settled:finishActivity(d,a,result),acquired:domain.finishTargets(d,[def.id])}));
 };
 // Use actual reducers; this is a record-level test, not a browser result shortcut.
 const q=createQuizPrototype(def.points[0].config.questions,()=>.7);let qs={...q.initial(),status:'active'};
 for(let i=0;i<10;i++){qs=q.reduce(qs,{type:'answer',index:qs.question.correctIndex});qs=q.reduce(qs,{type:'next'});}
 assert.equal(qs.result.correct,10);complete('q',qs.result);
 const n=narrativeFromData(def.points[1].config);let ns=n.initial();for(let i=0;i<3;i++)ns=n.reduce(ns,{type:'next'});complete('n',ns.result);
 const item={taskId:def.id,npcId:guide,objectId:'observation-sheet',action:'pickup'};tx('task-item',item,d=>domain.item(d,item));
 moveTo(astro);const c=createGridPrototype('C14-1:02',def.points[2].config.config);const cs=c.reduce(c.initial(),{type:'tile',index:4});assert(cs.result.success);complete('c',cs.result);
 moveTo(guide);const delivery={...item,action:'deliver'};tx('task-item',delivery,d=>domain.item(d,delivery));
 const reportRequest={taskId:def.id,npcId:guide},operation='author-report-unique',mutator=d=>domain.report(d,reportRequest);
 const first=tx('task-report',reportRequest,mutator,operation),after=r.current.body.state;
 assert.equal(first.result.acquired[0].abilityId,'01A');assert.equal(after.skills['01A'],1);assert.equal(after.quotas.story.points,97);assert.equal(after.quotas.study.points,100);
 assert.deepEqual(after.resources,s.resources);assert.deepEqual(after.gear,s.gear);assert.deepEqual(after.appearance,s.appearance);assert.deepEqual(after.battle,s.battle);
 assert.deepEqual(after.tasks[def.id].completionReceipt.completedPointIds,['q','n','c']);
 const replay=commitRecord(r,req('task-report',reportRequest,operation),()=>{throw Error('must not execute duplicate');});assert(replay.duplicate);assert.deepEqual(replay.result,first.result);assert.equal(replay.record,r);
 assert.throws(()=>commitRecord(r,{...req('task-report',reportRequest,'stale'),fence:0},mutator),/stale/);
 assert.throws(()=>commitRecord(r,req('task-report',{...reportRequest,npcId:astro},operation),mutator),/different input/);
 assert.throws(()=>commitRecord(r,req('task-report',reportRequest,'not-duplicate'),mutator),/prerequisites/);
});
