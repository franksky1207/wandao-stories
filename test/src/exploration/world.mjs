import {observeScene,observeDialogue,npcPresentation} from '../player-state/discovery.mjs';
// Shared formal exploration navigation. Reuses the approved maps, collision
// authority, scene assets, semantic points and owning player-state service.
import {MAPS} from '../main-city/maps.mjs';
import {Movement} from '../main-city/movement.mjs';
import {ACADEMY_MAPS} from '../academies/maps.mjs';
import {loadAcademyPoints} from '../academies/points.mjs';
import {layouts} from '../study/layouts.mjs';
import {makeLocation,validateLocation,copy,invariant} from '../player-state/model.mjs';
import {ensureFree,movePlayer} from '../player-state/activities.mjs';
import {FIXTURE_NPCS} from './fixtures.mjs';

export const WORLD_MAPS=Object.freeze([...MAPS,...ACADEMY_MAPS]);
const byId=new Map(WORLD_MAPS.map(m=>[m.id,m]));
const geometries=new Map();
const arrivals=new Map();
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const getGeometry=map=>{
 if(!geometries.has(map.id))geometries.set(map.id,new Movement(map,{radius:8}));
 return geometries.get(map.id);
};
export function getWorldMap(mapId){
 const map=byId.get(mapId);invariant(map,'unknown world map');return map;
}
function entrance(map){
 if(arrivals.has(map.id))return arrivals.get(map.id);
 const m=getGeometry(map);
 let x=map.start.x,y=map.start.y,direction='down';
 if(map.kind==='academy'){
  const door=map.doors.find(d=>d.kind==='exit');
  invariant(door&&m.isLegal(door.x,door.y),'invalid academy gateway');
  // A legal point alone does not make a natural entrance. Each academy
  // has an art-reviewed exact arrival and inward heading, bound to this
  // same map authority rather than inferred from the old spawn vector.
  const anchor=map.arrival;
  invariant(anchor&&m.isLegal(anchor.x,anchor.y)&&dist(anchor,door)<=160&&
    m._clear(door,anchor)&&map.doors.every(d=>dist(anchor,d)>42),
    'invalid reviewed gateway arrival '+map.id);
  ({x,y,direction}=anchor);
 }
 invariant(m.isLegal(x,y),'illegal world arrival '+map.id);
 const location=Object.freeze(makeLocation(map.id,x,y,direction));
 arrivals.set(map.id,location);return location;
}
export function travelDestinations(){
 return WORLD_MAPS.map(map=>({mapId:map.id,label:map.id==='radial'?'萬道廣場':map.label,entrance:copy(entrance(map))}));
}
const scenesByMap=new Map(WORLD_MAPS.map(map=>[map.id,map.doors.flatMap(door=>{
 if(map.kind==='academy'){
  if(door.kind!=='scene')return [];
  const match=/^assets\/backgrounds\/(\d\d)\/(\d\d-\d\d)\.webp$/.exec(door.scenePath);
  invariant(match,'invalid canonical scene path '+door.scenePath);
  return [Object.freeze({id:'bg-'+match[2],mapId:map.id,doorId:door.id,kind:'academy-scene',
    label:door.label,scenePath:door.scenePath,panoramaPath:door.scenePath.replace(/\.webp$/,'-pano.webp'),
    isStudyBackground:layouts.some(l=>l.background===door.scenePath)})];
 }
 const scenePath=door.id==='residence'?'assets/residences/00.webp':'assets/main-city/halls/'+door.id+'.webp';
 return [Object.freeze({id:'city-hall-'+door.id,mapId:map.id,doorId:door.id,kind:'hall',label:door.label,
  scenePath,panoramaPath:scenePath.replace(/\.webp$/,'-pano.webp'),isStudyBackground:false})];
 })]));
export function getScene(location){
 if(!location||location.sceneId===null)return null;
 const scene=scenesByMap.get(location.mapId)?.find(s=>s.id===location.sceneId);
 invariant(scene,'unknown scene or scene belongs to different map');return scene;
}
function near(map,p,target){
 return dist(p,target)<=42+1e-6 && getGeometry(map)._clear(p,target);
}
export function assertWorldLocation(location){
 validateLocation(location);
 const map=getWorldMap(location.mapId);
 invariant(getGeometry(map).isLegal(location.x,location.y),'illegal exact world position');
 const scene=getScene(location);
 if(scene){
  const door=map.doors.find(d=>d.id===scene.doorId);
  invariant(door&&near(map,location,door),'scene return position not at its doorway');
 }
 return location;
}
function exactOutdoorPose(current,pose){
 invariant(current.sceneId===null,'exit scene first');
 invariant(pose&&pose.mapId===current.mapId&&(pose.sceneId===undefined||pose.sceneId===null),'pose belongs to wrong map or scene');
 return assertWorldLocation(makeLocation(pose.mapId,pose.x,pose.y,pose.direction??current.direction));
}
/** Resolve static NPC placement from verified permanent point IDs. For future
 * authored content this resolver is reusable without storing any position in
 * mutable player state. No NPC is made a movement obstacle. */
export function bindFixedNpcs(map,registry,definitions){
 invariant(registry?.mapId===map.id&&definitions.length<=32,'invalid fixed NPC collection');
 const ids=new Set(),occupied=new Set();
 return Object.freeze(definitions.map(def=>{
  invariant(def.mapId===map.id&&!ids.has(def.id)&&!occupied.has(def.pointId),'duplicate NPC or occupied location');
  const point=registry.points.find(p=>p.id===def.pointId);
  invariant(point?.uses.includes('npc')&&getGeometry(map).isLegal(point.x,point.y),'NPC not at legal permanent point');
  ids.add(def.id);occupied.add(def.pointId);
  return Object.freeze({...def,x:point.x,y:point.y,pointName:point.name});
 }));
}
function presentNpc(fixed,state){
 const actions=fixed.actions.filter(a=>{
  const p=state.tasks?.[a.taskId]?.points?.[a.pointId];
  return !p||p.status==='available'||p.status==='entered';
 }).map(copy);
 return {...fixed,actions,marker:actions.length?'available':null};
}
/** Navigation and persisted exact location use the single player service.
 * Fixture definitions are opt-in, in the isolated exploration workshop only. */
export function createWorldNavigation(service,{fixtureNpcs=false,taskDomain=null,repoBase,fetchImpl,signal,actionKey=null}={}){
 invariant(service&&typeof service.command==='function','player service required');
 function state(){const s=service.getSnapshot()?.state;invariant(s,'player service not open');return s;}
 function getLocation(){return copy(assertWorldLocation(state().location));}
 const loaded=new Map();
 async function fixedNpcs(map){
  if(taskDomain)return taskDomain.npcs.filter(n=>n.mapId===map.id);
  if(!fixtureNpcs)return [];
  invariant(state().settings?.explorationFixture==='ab02-v1','fixture NPCs require isolated AB02 state');
  if(!FIXTURE_NPCS.some(n=>n.mapId===map.id))return [];
  if(!loaded.has(map.id)){
   loaded.set(map.id,loadAcademyPoints(map,{repoBase,fetchImpl,signal}).then(reg=>bindFixedNpcs(map,reg,FIXTURE_NPCS.filter(n=>n.mapId===map.id))).catch(e=>{loaded.delete(map.id);throw e;}));
  }
  return loaded.get(map.id);
 }
 return {
  getLocation,
  travelDestinations,
  getScene(location=getLocation()){return getScene(location);},
  travel(mapId){
   const dest=getWorldMap(mapId);
   return service.command('world-travel',{mapId},s=>{
    ensureFree(s);assertWorldLocation(s.location);
    invariant(s.location.sceneId===null,'exit scene first');
    invariant(s.location.mapId!==mapId,'same-map teleport not allowed');
    return movePlayer(s,copy(entrance(dest)));
   });
  },
  savePose(pose){
   const s=state();ensureFree(s);service.queueLocation(exactOutdoorPose(s.location,pose));
  },
  enterScene(doorId,currentPose){
   return service.command('world-enter-scene',{doorId,pose:currentPose??null},s=>{
    ensureFree(s);const p=currentPose?exactOutdoorPose(s.location,currentPose):assertWorldLocation(s.location);
    invariant(p.sceneId===null,'already in scene');
    const map=getWorldMap(p.mapId),door=map.doors.find(d=>d.id===doorId);
    const scene=scenesByMap.get(map.id).find(d=>d.doorId===doorId);
    invariant(door&&scene&&near(map,p,door),'not at valid scene entrance');
    const location=movePlayer(s,assertWorldLocation({...p,sceneId:scene.id}));observeScene(s,scene);return location;
   });
  },
  exitScene(){
   return service.command('world-exit-scene',null,s=>{
    ensureFree(s);const p=assertWorldLocation(s.location);
    invariant(p.sceneId!==null,'not in scene');
    return movePlayer(s,{...p,sceneId:null});
   });
  },
  async getNpcs(location=getLocation()){
   assertWorldLocation(location);
   if(location.sceneId!==null)return [];
   const list=await fixedNpcs(getWorldMap(location.mapId));
   return list.map(n=>taskDomain?{...n,actions:taskDomain.actions(n,state()),marker:taskDomain.actions(n,state()).some(a=>!a.hiddenMark)?'available':null}:presentNpc(n,state()));
  },
  async interactNpc(npcId,currentPose,{requestedActionKey=null}={}){
   const from=getLocation(),list=await fixedNpcs(getWorldMap(from.mapId));
   const npc=list.find(n=>n.id===npcId);invariant(npc,'unknown fixed NPC');
   const result=await service.command('world-interact-npc',{npcId,pose:currentPose??null,requestedActionKey},s=>{
    ensureFree(s);const p=currentPose?exactOutdoorPose(s.location,currentPose):assertWorldLocation(s.location);
    invariant(p.sceneId===null&&p.mapId===npc.mapId&&near(getWorldMap(p.mapId),p,npc),'NPC interaction out of reach');
    movePlayer(s,p);
    const view=taskDomain?{...npc,actions:taskDomain.actions(npc,s)}:presentNpc(npc,s);
    const mode=view.actions.length===0?'dialogue':view.actions.length===1?'direct':'select',presentation=npcPresentation(view.actions,requestedActionKey,actionKey),text=presentation.kind==='task-opening'?(presentation.action?.opening??view.dialogue):view.dialogue;observeDialogue(s,npc,presentation.kind,text);return {npc:view,mode,actions:view.actions,dialogue:view.dialogue,presentation};
   });
   invariant(result.result?.result?.status!=='blocked-by-sleep','interaction blocked by sleep');
   return result.result?.result;
  }
 };
}
