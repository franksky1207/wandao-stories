import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {Movement} from '../../src/main-city/movement.mjs';
import {freshPlayerState,makeLocation,copy} from '../../src/player-state/model.mjs';
import {movePlayer} from '../../src/player-state/activities.mjs';
import {WORLD_MAPS,travelDestinations,getScene,assertWorldLocation,createWorldNavigation} from '../../src/exploration/world.mjs';
const index=JSON.parse(await fs.readFile(new URL('../../assets/backgrounds/scene-index.json',import.meta.url)));
const repoBase=new URL('../../',import.meta.url);
const fetchImpl=async url=>({ok:true,json:()=>fs.readFile(url,'utf8').then(JSON.parse)});
function harness({fixtures=false}={}){
 let state=freshPlayerState(1);
 if(fixtures)state.settings.explorationFixture='ab02-v1';
 let queued;
 const service={
  getSnapshot(){return {state:copy(state)};},
  queueLocation(p){queued=p;},
  async command(kind,input,mutator){
   if(queued){movePlayer(state,queued);queued=null;}
   const draft=copy(state),result=mutator(draft);state=draft;
   return {state:copy(state),result:{result}};
  }
 };
 return {get state(){return state;},world:createWorldNavigation(service,{fixtureNpcs:fixtures,repoBase,fetchImpl})};
}
test('all 41 maps and 40 academy gateway arrivals are exact, legal and outside automatic entry radius',async()=>{
 const {world}=harness();const destinations=travelDestinations();
 assert.equal(destinations.length,41);assert.equal(new Set(destinations.map(d=>d.mapId)).size,41);
 for(const map of WORLD_MAPS.filter(m=>m.kind==='academy')){
  const actual=(await world.travel(map.id)).state.location;
  const entrance=destinations.find(d=>d.mapId===map.id).entrance;
  assert.deepEqual(actual,entrance);
  const move=new Movement(map),door=map.doors.find(d=>d.kind==='exit');
  assert(move.isLegal(actual.x,actual.y));assert(move._clear(door,actual));
  assert(Math.hypot(actual.x-door.x,actual.y-door.y)<=160);
  assert(map.doors.every(d=>Math.hypot(actual.x-d.x,actual.y-d.y)>42));
  await assert.rejects(world.travel(map.id),/same-map/);
  await world.travel('radial');
  assert.deepEqual(world.getLocation(),destinations.find(d=>d.mapId==='radial').entrance);
 }
});
test('all 120 academy scenes and eight halls resolve real assets and return exact original pose/direction',async()=>{
 const h=harness(),world=h.world;
 let n=0,halls=0,study=0;
 const seen=new Set();
 for(const map of WORLD_MAPS){
  if(map.id!==world.getLocation().mapId)await world.travel(map.id);
  const move=new Movement(map);
  for(const door of map.doors.filter(d=>d.kind!=='exit')){
   const offset=[[9,0],[-9,0],[0,9],[0,-9]].map(([dx,dy])=>({x:door.x+dx,y:door.y+dy})).find(p=>move.isLegal(p.x,p.y)&&move._clear(p,door))??door;
   const original=makeLocation(map.id,offset.x,offset.y,'up');
   world.savePose(original);
   await world.enterScene(door.id,original);
   const s=world.getScene(),pos=world.getLocation();
   assert.equal(s.doorId,door.id);assert(!seen.has(s.id));seen.add(s.id);
   assert.equal(pos.sceneId,s.id);assert.deepEqual({...pos,sceneId:null},original);
   await fs.access(new URL(s.scenePath,repoBase));await fs.access(new URL(s.panoramaPath,repoBase));
   if(map.kind==='academy'){
    const reference=index.scenes.find(x=>x.id===s.id);
    assert(reference);assert.equal(s.label,reference.name);assert.equal(s.scenePath,reference.path);assert.equal(s.panoramaPath,reference.panorama.path);assert.equal(s.isStudyBackground,reference.isStudyBackground);
    n++;if(s.isStudyBackground)study++;
   }else halls++;
   await assert.rejects(world.travel(map.id==='radial'?'academy-01':'radial'),/exit scene/);
   await world.exitScene();assert.deepEqual(world.getLocation(),original);assert.equal(getScene(original),null);
  }
 }
 assert.equal(n,120);assert.equal(study,40);assert.equal(halls,8);assert.equal(h.state.collections.discovered.scenes.length,120);assert.deepEqual(h.state.collections.discovered.characters,[]);
});
test('exact world and scene authority rejects illegal positions, wrong IDs, distant doors and activity lock',async()=>{
 const h=harness(),world=h.world;
 assert.throws(()=>world.travel('not-a-map'),/unknown world map/);
 await world.travel('academy-01');
 assert.throws(()=>world.savePose(makeLocation('radial',768,490)),/wrong map/);
 assert.throws(()=>world.savePose(makeLocation('academy-01',-1,-1)),/illegal/);
 await assert.rejects(world.enterScene('math-plaza'),/not at valid scene entrance/);
 await assert.rejects(world.enterScene('academy-exit'),/not at valid scene entrance/);
 assert.throws(()=>assertWorldLocation({...world.getLocation(),sceneId:'bg-02-01'}),/different map/);
 assert.throws(()=>assertWorldLocation({...world.getLocation(),sceneId:'bg-01-01'}),/doorway/);
 h.state.activity={id:'locked'};
 await assert.rejects(world.travel('academy-02'),/blocks other actions/);
 assert.throws(()=>world.savePose(world.getLocation()),/blocks other actions/);
});
test('isolated fixed NPCs use certified points, keep placement after progress, and select only when needed',async()=>{
 const h=harness({fixtures:true}),world=h.world;
 await world.travel('academy-01');
 const npcs=await world.getNpcs();assert.equal(npcs.length,2);
 const direct=npcs.find(n=>n.actions.length===1),multi=npcs.find(n=>n.actions.length>1);
 assert(direct&&multi);
 await assert.rejects(world.interactNpc(direct.id),/out of reach/);
 const map=WORLD_MAPS.find(m=>m.id==='academy-01');
 const m=new Movement(map);
 async function approach(npc){
  const p=[[24,0],[-24,0],[0,24],[0,-24]].map(([dx,dy])=>({x:npc.x+dx,y:npc.y+dy})).find(p=>m.isLegal(p.x,p.y)&&m._clear(p,npc));
  assert(p);return makeLocation(npc.mapId,p.x,p.y,'right');
 }
 assert.equal((await world.interactNpc(direct.id,await approach(direct))).mode,'direct');
 assert.equal((await world.interactNpc(multi.id,await approach(multi))).mode,'select');
 h.state.tasks['ab02-fixture-task']={points:{quiz:{status:'completed'}}};
 const refreshed=(await world.getNpcs()).find(n=>n.id===direct.id);
 assert.equal(refreshed.x,direct.x);assert.equal(refreshed.y,direct.y);assert.equal(refreshed.pointId,direct.pointId);assert.equal(refreshed.marker,null);
 assert.equal((await world.interactNpc(direct.id,await approach(direct))).mode,'dialogue');
 await world.travel('academy-02');const others=await world.getNpcs();assert.equal(others.length,1);assert.equal(others[0].actions.length,0);
 const normal=harness();await normal.world.travel('academy-01');assert.deepEqual(await normal.world.getNpcs(),[]);
});
