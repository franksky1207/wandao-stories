import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';
import {loadTaskDomain,createTaskDomain,validateTaskQuizBank,narrativeFromData,compileTaskEncounter,taskActionKey} from '../../src/tasks/domain.mjs';
import {CDV_TASKS,CDV_NPCS} from '../../src/tasks/sample.mjs';
import {createCDVInitialState,createProgressionInitialState} from '../../src/progression/economy.mjs';
import {lockStudyResult} from '../../src/progression/study-authority.mjs';
import {readAcquisitionStatus,buildBattlePlayer} from '../../src/progression/acquisition.mjs';
import {beginActivity,finishActivity,interruptActivity,applyKill} from '../../src/player-state/activities.mjs';
import {makeLocation} from '../../src/player-state/model.mjs';
import {getWorldMap} from '../../src/exploration/world.mjs';
import {createQuizPrototype} from '../../src/interaction/shared/prototypes.mjs';
import {createGridPrototype} from '../../src/interaction/challenge/batch1-grid.mjs';
import {createBattleSession} from '../../src/battle/engine/model.mjs';
import {formalParams} from '../../src/battle/engine/formal-stages.mjs';
const fetchImpl=async url=>({ok:true,json:()=>fs.readFile(url,'utf8').then(JSON.parse)});
const d=await loadTaskDomain({repoBase:new URL('../../',import.meta.url),fetchImpl,definitions:CDV_TASKS,npcs:CDV_NPCS,mode:'cdv'});
const npc=(s,id)=>{const n=d.npcs.find(x=>x.id===id);s.location=makeLocation(n.mapId,n.x,n.y,'down')};
const ids={g:'cdv-npc-math-guide',a:'cdv-npc-astro-guide',c:'cdv-npc-math-contact',main:'cdv-task-01A-1',b1:'cdv-task-01D-1',b2:'cdv-task-02D-1'};
let seq=0;
const begin=(s,kind,taskId,pointId)=>beginActivity(s,{id:'local-'+(++seq),type:kind,payload:d.payload(s,kind,{taskId,pointId})});
function finish(s,a,outcome){finishActivity(s,a.id,outcome);d.finishTargets(s,[a.payload.taskId]);d.validate(s);}
function learn(s){
 const door=getWorldMap('academy-01').doors.find(x=>x.scenePath==='assets/backgrounds/01/01-02.webp');s.location=makeLocation('academy-01',door.x,door.y,'down','bg-01-02');
 for(const count of [10,4]){const payload=lockStudyResult(s,{academyId:'01',count,gender:'male'},()=>.99),a=beginActivity(s,{id:'study-'+(++seq),type:'study',payload});finishActivity(s,a.id);}
 assert.equal(s.abilities['推理'],42);
 npc(s,ids.g);d.accept(s,ids.main,ids.g);
 let a=begin(s,'task-quiz',ids.main,'q');const q=createQuizPrototype(CDV_TASKS[0].points[0].config.questions,()=>.7);let st={...q.initial(),status:'active'};for(let i=0;i<10;i++){st=q.reduce(st,{type:'answer',index:st.question.correctIndex});st=q.reduce(st,{type:'next'});}assert.equal(st.result.correct,10);finish(s,a,st.result);
 a=begin(s,'task-narrative',ids.main,'n');const n=narrativeFromData(CDV_TASKS[0].points[1].config);let ns=n.initial();for(let i=0;i<3;i++)ns=n.reduce(ns,{type:'next'});finish(s,a,ns.result);
 d.item(s,{taskId:ids.main,npcId:ids.g,objectId:'observation-sheet',action:'pickup'});npc(s,ids.a);
 a=begin(s,'task-challenge',ids.main,'c');const c=createGridPrototype('C14-1:02',CDV_TASKS[0].points[2].config.config);let cs=c.initial();for(const i of [0,8])cs=c.reduce(cs,{type:'tile',index:i});assert(cs.result.success);finish(s,a,cs.result);
 npc(s,ids.g);d.item(s,{taskId:ids.main,npcId:ids.g,objectId:'observation-sheet',action:'deliver'});const r=d.report(s,{taskId:ids.main,npcId:ids.g});assert.equal(r.acquired[0].abilityId,'01A');d.validate(s);
}
test('480 projection, formal empty dataset, strict namespace and external bank metadata',()=>{
 const s=createCDVInitialState(1,{representative:false});assert.equal(d.overview(s).length,480);assert.equal(readAcquisitionStatus(s,'01A-1').status,'locked');assert.equal(Object.keys(s.tasks).length,0);assert.equal(createTaskDomain().overview(createProgressionInitialState(1)).length,480);assert.throws(()=>createTaskDomain().overview(s),/namespace/);
 assert.throws(()=>validateTaskQuizBank(CDV_TASKS[0].points[0].config,'02',{isolated:true}),/academy/);assert.throws(()=>validateTaskQuizBank(CDV_TASKS[0].points[0].config,'01'),/300/);
 assert.throws(()=>compileTaskEncounter(CDV_TASKS[1].points[0].config,'01A-1'),/range/);
 npc(s,ids.g);assert.throws(()=>d.accept(s,ids.main,ids.g),/locked/);
});
test('zero legitimate study, real Q/C/N reducers, inter-academy dependency, item/report and unique acquisition',()=>{
 const s=createCDVInitialState(1,{representative:false});learn(s);assert.equal(s.quotas.study.points,86);assert.equal(s.quotas.story.points,97);assert.equal(s.skills['01A'],1);assert.equal(s.tasks[ids.main].items['observation-sheet'].delivered,1);assert.throws(()=>d.report(s,{taskId:ids.main,npcId:ids.g}),/missing/);assert.throws(()=>d.payload(s,'task-quiz',{taskId:ids.main,pointId:'q'}),/unavailable/);
});
test('owned battle actual enemy kill, two independent entered tasks atomically grant separate fragments with quota saturation',()=>{
 const s=createCDVInitialState(1,{representative:false});learn(s);npc(s,ids.a);d.accept(s,ids.b2,ids.a);npc(s,ids.c);d.accept(s,ids.b1,ids.c);const old=begin(s,'task-battle',ids.b2,'battle');interruptActivity(s,old.id);s.quotas.story.points=1;const active=begin(s,'task-battle',ids.b1,'battle');
 const e=compileTaskEncounter(CDV_TASKS[1].points[0].config,'01D-1'),b=createBattleSession({player:buildBattlePlayer(s),encounter:e.encounter,params:formalParams,seed:12});let hit=false;
 for(let t=0;t<120&&!hit;t+=.25){b.advanceTo(t+.25);for(const event of b.drainEvents())if(event.type==='death'&&event.actor?.planned&&event.actor.enemyId===e.enemyId){const r=applyKill(s,{sceneId:e.sceneId,enemyId:e.enemyId});assert.equal(r.completed.length,2);d.finishTargets(s,r.completed.map(x=>x.taskId));finishActivity(s,active.id,{success:true});hit=true;break;}}
 b.dispose();assert(hit,'owned skill must kill actual encounter enemy');assert.equal(s.quotas.story.points,0);assert.equal(s.fragments['01D'],1);assert.equal(s.fragments['02D'],1);d.validate(s);assert.throws(()=>beginActivity(s,{id:'more',type:'task-battle',payload:{}}),/quota/);
});
test('tracked guidance exposes legal parallel actions, masks range/clue sites and respects item/report dependencies',()=>{
 const s=createCDVInitialState(1);
 d.track(s,ids.main);let g=d.guidance(s);
 assert.equal(g.accepted,false);assert.equal(g.actions.length,1);assert.equal(g.actions[0].kind,'accept');assert.equal(g.actions[0].npc.id,ids.g);
 assert.equal(Object.keys(s.tasks).length,0,'tracking never accepts');
 npc(s,ids.g);d.accept(s,ids.main,ids.g);g=d.guidance(s);
 assert.deepEqual(g.actions.map(a=>a.kind),['quiz','narrative']);assert(!g.actions.some(x=>x.kind==='pickup'||x.kind==='report'));
 let a=begin(s,'task-quiz',ids.main,'q');finish(s,a,{success:true,correct:6});
 g=d.guidance(s);const range=g.actions.find(a=>a.level==='range');
 assert.equal(range.academy,'academy-02');assert(!range.npc&&!range.point&&!range.mapId&&!range.sceneId&&!range.doorId);
 assert(!g.actions.some(x=>x.kind==='pickup'||x.kind==='report'));
 a=begin(s,'task-narrative',ids.main,'n');finish(s,a,{success:true});
 g=d.guidance(s);assert(g.actions.some(x=>x.kind==='pickup'));assert(!g.actions.some(x=>x.kind==='deliver'||x.kind==='report'));
 d.item(s,{taskId:ids.main,npcId:ids.g,objectId:'observation-sheet',action:'pickup'});
 g=d.guidance(s);assert.deepEqual(g.actions.map(x=>x.kind),['challenge']);
 npc(s,ids.a);d.accept(s,ids.b2,ids.a);d.track(s,ids.b2);g=d.guidance(s);assert.equal(g.actions.length,1);const clue=g.actions[0];
 assert.equal(clue.level,'clue');assert(clue.clue.includes('調查聯絡員'));assert(!clue.npc&&!clue.point&&!clue.mapId&&!clue.academy&&!clue.sceneId&&!clue.doorId);assert(clue.blockedReason);
 d.track(s,ids.main);npc(s,ids.a);a=begin(s,'task-challenge',ids.main,'c');finish(s,a,{success:true});
 g=d.guidance(s);assert.deepEqual(g.actions.map(x=>x.kind),['deliver']);
 npc(s,ids.g);d.item(s,{taskId:ids.main,npcId:ids.g,objectId:'observation-sheet',action:'deliver'});
 g=d.guidance(s);assert.deepEqual(g.actions.map(x=>x.kind),['report']);
 d.report(s,{taskId:ids.main,npcId:ids.g});assert.equal(d.guidance(s),null);assert.equal(s.skills['01A'],1);
});
test('exact guidance distinguishes a scene entrance from an authored permanent point',async()=>{
 const def=structuredClone(CDV_TASKS[0]);delete def.points[0].npcId;def.points[0].trigger={mapId:'academy-01',sceneId:'bg-01-01'};
 delete def.points[1].npcId;def.points[1].trigger={mapId:'academy-01',pointId:'academy-01:p02'};
 const domain=await loadTaskDomain({repoBase:new URL('../../',import.meta.url),fetchImpl,definitions:[def],npcs:CDV_NPCS,mode:'cdv'}),s=createCDVInitialState(1);
 npc(s,ids.g);domain.accept(s,ids.main,ids.g);domain.track(s,ids.main);
 const actions=domain.guidance(s).actions,scene=actions.find(x=>x.kind==='quiz'),point=actions.find(x=>x.kind==='narrative');
 const marks=domain.mapMarkers(s,'academy-01');assert.equal(marks.length,2);assert(marks.every(m=>m.marker==='tracked'&&m.mapId==='academy-01'&&Number.isFinite(m.x)&&Number.isFinite(m.y)));assert.deepEqual(domain.mapMarkers(s,'academy-02'),[]);domain.track(s,null);assert(domain.mapMarkers(s,'academy-01').every(m=>m.marker==='continue'));domain.track(s,ids.main);
 assert.equal(scene.sceneId,'bg-01-01');assert.equal(scene.doorId,getWorldMap('academy-01').doors.find(d=>d.scenePath.endsWith('/01-01.webp')).id);assert(!scene.npc&&!scene.point);
 assert.equal(point.point.id,'academy-01:p02');assert(Number.isFinite(point.point.x)&&Number.isFinite(point.point.y));assert(!point.npc&&!point.sceneId&&!point.doorId);
 assert.deepEqual(domain.locationActions(s),[],'must be present at exact authorized site to launch');
 assert.equal(domain.mapMarkers(s,'academy-02').length,0,'non-exact academy never marks coordinates');
});

test('action list auto-adds acceptance, preserves joining order, exact keys distinguish same NPC, completion atomically removes both',()=>{
 const s=createCDVInitialState(1);
 npc(s,ids.g);d.accept(s,ids.main,ids.g);
 assert.deepEqual(s.collections.actions.ordered,[{kind:'task',id:ids.main}]);
 let g=d.guidance(s,ids.main);assert.equal(g.actions.length,2);assert.equal(g.actions[0].npc.id,g.actions[1].npc.id);
 assert.notEqual(g.actions[0].actionKey,g.actions[1].actionKey);
 for(const a of g.actions){const real=d.actions(g.actions[0].npc,s).find(x=>x.pointId===a.pointId);assert.equal(taskActionKey(real),a.actionKey)}
 d.track(s,ids.main,g.actions[1].actionKey);assert.equal(s.collections.actions.selected.actionKey,g.actions[1].actionKey);
 npc(s,ids.a);d.accept(s,ids.b2,ids.a);assert.deepEqual(s.collections.actions.ordered.map(x=>x.id),[ids.main,ids.b2]);
 d.track(s,ids.b2);assert.equal(s.collections.actions.ordered.length,2);
 d.track(s,ids.main);npc(s,ids.g);
 let a=begin(s,'task-quiz',ids.main,'q');finish(s,a,{success:true,correct:6});a=begin(s,'task-narrative',ids.main,'n');finish(s,a,{success:true});
 d.item(s,{taskId:ids.main,npcId:ids.g,objectId:'observation-sheet',action:'pickup'});npc(s,ids.a);a=begin(s,'task-challenge',ids.main,'c');finish(s,a,{success:true});
 npc(s,ids.g);d.item(s,{taskId:ids.main,npcId:ids.g,objectId:'observation-sheet',action:'deliver'});d.report(s,{taskId:ids.main,npcId:ids.g});
 assert.deepEqual(s.collections.actions.ordered.map(x=>x.id),[ids.b2]);assert.equal(s.collections.actions.selected,null);
 d.validate(s);
});
