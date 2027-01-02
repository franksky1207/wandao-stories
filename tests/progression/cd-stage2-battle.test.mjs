import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {CDV_NAMESPACE} from '../../src/player-state/repository.mjs';
import {makeLocation} from '../../src/player-state/model.mjs';
import {beginActivity,finishActivity} from '../../src/player-state/activities.mjs';
import {loadTaskDomain} from '../../src/tasks/domain.mjs';
import {CDV_TASKS,CDV_NPCS} from '../../src/tasks/sample.mjs';
import {createCDVInitialState} from '../../src/progression/economy.mjs';
import {createGridPrototype} from '../../src/interaction/challenge/batch1-grid.mjs';
import {createExplorationActivities} from '../../src/exploration/activities.mjs';
import {getWorldMap} from '../../src/exploration/world.mjs';
const fetchImpl=async url=>({ok:true,json:()=>fs.readFile(url,'utf8').then(JSON.parse)});

test('actual same-timestamp multi-enemy skill finishes active and peer targets before ending battle, floor 0',async()=>{
 const [skill,active,peer]=structuredClone(CDV_TASKS);
 skill.id='cdv-multikill-study';skill.targetId='03A-1';skill.publisher=peer.publisher;skill.points=[skill.points[2]];skill.points[0].requires=[];skill.objects=[];delete skill.reportNpc;
 for(const def of [active,peer]){def.points[0].config=structuredClone(def.points[0].config);def.points[0].config.waves[0].actors.push({enemyId:'battle-enemy-05',x:.51,y:.35});}
 peer.points[0].config.target=2;
 const domain=await loadTaskDomain({repoBase:new URL('../../',import.meta.url),fetchImpl,definitions:[skill,active,peer],npcs:CDV_NPCS,mode:'cdv'});
 // Explicit 40-axis isolated scenario, only learned skill is acquired through
 // the actual legal challenge and acquisition authority, not assigned.
 let state=createCDVInitialState(1);
 const npc=id=>{const n=domain.npcs.find(x=>x.id===id);state.location=makeLocation(n.mapId,n.x,n.y,'down');};
 npc(skill.publisher);domain.accept(state,skill.id,skill.publisher);
 const point=skill.points[0],challenge=beginActivity(state,{id:'learn-area',type:'task-challenge',payload:domain.payload(state,'task-challenge',{taskId:skill.id,pointId:point.id})});
 const game=createGridPrototype('C14-1:02',point.config.config);let gs=game.initial();for(const i of [0,8])gs=game.reduce(gs,{type:'tile',index:i});assert(gs.result.success);
 finishActivity(state,challenge.id,gs.result);domain.finishTargets(state,[skill.id]);assert.deepEqual(state.skills,{'03A':1});
 npc(peer.publisher);domain.accept(state,peer.id,peer.publisher);
 npc(active.publisher);domain.accept(state,active.id,active.publisher);domain.validate(state);
 const receipts=[];let interrupted=false;
 const service={namespace:CDV_NAMESPACE,getSnapshot:()=>({state}),async command(kind,input,mutator,{operationId}={}){if(kind==='activity-kill'&&!interrupted){interrupted=true;throw Error('foreground command unavailable');}const next=structuredClone(state);const result=mutator(next);state=next;receipts.push({kind,input,operationId,result});return {state,result:{result}};}};
 const controller=createExplorationActivities({service,taskDomain:domain,rng:()=>12/4294967296});
 try{
  await controller.start('task-battle',{taskId:peer.id,pointId:'battle'});await controller.interrupt();
  assert.equal(state.tasks[peer.id].points.battle.status,'entered');
  state.quotas.story.points=1; // isolated near-depletion contract fixture
  const v=await controller.start('task-battle',{taskId:active.id,pointId:'battle'});
  assert.deepEqual(v.battleEnemyIds,['battle-enemy-05']);
  let view=v;
  for(let i=0;i<240&&view.activity;i++){
   try{view=await controller.tickBattle(100);}catch(e){
    assert.equal(e.message,'foreground command unavailable');
    assert.equal(state.quotas.story.points,1);assert.equal(state.fragments['01D'],undefined);
    const pending=controller.getView();assert.equal(pending.battleBatch.events.filter(e=>e.type==='death'&&e.actor.planned).length,2);
    view=await controller.tickBattle(100);
    assert.equal(view.battleBatch.snapshot.time,pending.battleBatch.snapshot.time,'resume must not advance before retrying pending kill');
   }
  }
  assert(interrupted);
  assert.equal(view.activity,null);assert.equal(state.quotas.story.points,0);
  assert.equal(state.fragments['01D'],1);assert.equal(state.fragments['02D'],1);domain.validate(state);
  const award=receipts.filter(r=>r.kind==='activity-kill');
  assert.equal(award.length,1);assert.equal(award[0].input.killIds.length,2);assert.equal(award[0].result.applied.completed.length,2);
  assert.equal(award[0].result.applied.acquired.length,2);
  const kills=view.battleBatch.events.filter(e=>e.type==='death'&&e.actor.planned);assert.equal(kills.length,2);assert.equal(kills[0].t,kills[1].t);
  assert.equal(view.lastResult.success,true);
  await controller.tickBattle(100);assert.equal(receipts.filter(r=>r.kind==='activity-kill').length,1);
 }finally{controller.dispose();}
});
