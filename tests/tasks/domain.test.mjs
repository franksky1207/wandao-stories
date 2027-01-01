import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';
import {loadTaskDomain,createTaskDomain,validateTaskQuizBank,narrativeFromData,compileTaskEncounter} from '../../src/tasks/domain.mjs';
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
