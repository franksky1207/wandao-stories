// D-03 offline author workflow. No game/player state writes, no publication.
// Runtime definitions are the SAME objects consumed by loadTaskDomain; the
// author-only configFile shorthand is resolved before they reach the game.
import {readFile,realpath,access} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {clonePlainConfig} from '../../src/interaction/shared/external-config.mjs';
import {loadTaskDomain,taskBattleBounds} from '../../src/tasks/domain.mjs';
import {ACQUISITION_TARGETS,getAcquisitionTarget,readAcquisitionStatus} from '../../src/progression/acquisition.mjs';
import {createProgressionInitialState} from '../../src/progression/economy.mjs';
import {AXES,invariant} from '../../src/player-state/model.mjs';
import {getWorldMap,travelDestinations} from '../../src/exploration/world.mjs';
import {loadAcademyPoints,goToExactPoint} from '../../src/academies/points.mjs';
import {Movement} from '../../src/main-city/movement.mjs';
export const REPO_ROOT=fileURLToPath(new URL('../../',import.meta.url));
const stable=value=>JSON.stringify(value,(_,v)=>v&&Object.getPrototypeOf(v)===Object.prototype?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
const digest=value=>createHash('sha256').update(stable(value)).digest('hex');
const equal=(a,b)=>digest(a)===digest(b);
const uniq=xs=>[...new Set(xs)];
const count=(xs,key)=>Object.fromEntries(uniq(xs.map(key)).sort().map(k=>[k,xs.filter(x=>key(x)===k).length]));
const label=(t,p)=>t.id+'/'+p.id;
const readJson=async file=>JSON.parse(await readFile(file,'utf8'));
async function configFromFile(base,relative){
 invariant(typeof relative==='string'&&relative.endsWith('.json')&&!path.isAbsolute(relative)&&!relative.includes('\\')&&!relative.split('/').some(x=>x==='..'||x===''||x==='.'),'configFile must reference a JSON file within bundle directory');
 const f=await realpath(path.join(base,relative));
 invariant(f.startsWith(base+path.sep),'configFile escaped bundle directory');
 return clonePlainConfig(await readJson(f));
}
/** Read an author bundle. Per-point bounds remain identical to D02; do not
 * copy a 300-question bank into every authored JSON file. */
export async function readAuthorBundle(file){
 const base=await realpath(path.dirname(path.resolve(file))),raw=await readJson(file);
 invariant(raw&&raw.schemaVersion===1&&Object.keys(raw).every(k=>['schemaVersion','tasks','npcs'].includes(k))&&Array.isArray(raw.tasks)&&Array.isArray(raw.npcs),'invalid authoring bundle schemaVersion/tasks/npcs');
 // Validate each authored object separately; don't impose a whole-school
 // 100k-node cap or repeat the config payload in the author source.
 const npcs=raw.npcs.map(clonePlainConfig),tasks=[],cache=new Map();
 for(const authored of raw.tasks){
  invariant(authored&&Array.isArray(authored.points),'missing points');
  const task=clonePlainConfig({...authored,points:[]});task.points=[];
  for(const rawPoint of authored.points){
   const p=clonePlainConfig(rawPoint);
   const inline=Object.hasOwn(p,'config'),reference=Object.hasOwn(p,'configFile');
   invariant(inline!==reference, label(task,p)+': supply exactly one config or configFile');
   if(reference){
    const file=p.configFile;let config=cache.get(file);if(!config){try{config=await configFromFile(base,file);}catch(e){throw Error(label(task,p)+': '+e.message,{cause:e});}cache.set(file,config);}
    p.config=config;delete p.configFile;
   }
   task.points.push(p);
  }
  tasks.push(task);
 }
 return {schemaVersion:1,npcs,tasks};
}
const checkShared=tasks=>{
 const banks=new Map(),configs=new Map(),versions=new Map();
 for(const t of tasks)for(const p of t.points){
  const c=p.config;
  if(p.kind==='quiz'){
   const academy=c.academyId,old=banks.get(academy);invariant(!old||equal(old,c),label(t,p)+': one canonical question bank per academy in a bundle');banks.set(academy,c);
  }
  if(p.kind==='challenge'){
   const identity=c.configId,old=configs.get(identity);invariant(!old||equal(old,c),label(t,p)+': same challenge configId cannot have different content or revision in one bundle');configs.set(identity,c);
   versions.set(c.versionId,(versions.get(c.versionId)??0)+1);
  }
 }
 return {quizBanks:banks.size,challengeConfigs:configs.size,challengeVersions:versions.size};
};
/** Immutable task/target identity and version deltas. Dry-run never migrates
 * a live player's accepted definition or relocates a verified permanent NPC. */
export function compareAuthorBundles(previous,next){
 const oldTasks=new Map(previous.tasks.map(t=>[t.id,t])),newTasks=new Map(next.tasks.map(t=>[t.id,t]));
 const oldTargets=new Map(previous.tasks.map(t=>[t.targetId,t.id]));
 const changes={added:[],removed:[],changed:[],unchanged:[],newNpcs:[],removedNpcs:[],changedNpcs:[],migrationReviewRequired:false};
 for(const t of next.tasks){
  const prior=oldTasks.get(t.id);
  invariant(!oldTargets.has(t.targetId)||oldTargets.get(t.targetId)===t.id,'persistent target/task ID replaced '+t.targetId);
  if(!prior){changes.added.push(t.id);continue;}
  invariant(prior.targetId===t.targetId,'persistent task ID retargeted '+t.id);
  if(equal(prior,t))changes.unchanged.push(t.id);
  else {
   invariant(t.revision>prior.revision,'changed definition needs higher revision '+t.id);
   const pointIds=xs=>new Map(xs.map(p=>[p.id,p.kind]));
   const po=pointIds(prior.points),pn=pointIds(t.points);
   for(const [id,kind] of po)if(pn.has(id))invariant(pn.get(id)===kind,'persistent point ID repurposed '+t.id+'/'+id);
   changes.changed.push({id:t.id,from:prior.revision,to:t.revision,removedPoints:[...po.keys()].filter(k=>!pn.has(k)),addedPoints:[...pn.keys()].filter(k=>!po.has(k))});
  }
 }
 changes.removed=[...oldTasks.keys()].filter(k=>!newTasks.has(k));
 const configs=pack=>new Map(pack.tasks.flatMap(t=>t.points.filter(p=>p.kind==='quiz'||p.kind==='challenge').map(p=>[p.kind+':'+(p.kind==='quiz'?p.config.academyId:p.config.configId),p.config])));
 const beforeConfigs=configs(previous),afterConfigs=configs(next);
 for(const [id,c] of afterConfigs){const old=beforeConfigs.get(id);if(!old)continue;
  invariant(c.academyId===old.academyId&&(c.versionId??c.id)===(old.versionId??old.id),'persistent config identity repurposed '+id);
  if(!equal(old,c))invariant(c.revision>old.revision,'changed configuration needs higher revision '+id);
 }
 const oldNpcs=new Map(previous.npcs.map(n=>[n.id,n])),nextNpcs=new Set(next.npcs.map(n=>n.id));
 for(const n of next.npcs){
  const before=oldNpcs.get(n.id);if(!before){changes.newNpcs.push(n.id);continue;}
  invariant(n.mapId===before.mapId&&n.pointId===before.pointId,'permanent NPC coordinates changed '+n.id);
  if(!equal(n,before))changes.changedNpcs.push(n.id);
 }
 changes.removedNpcs=[...oldNpcs.keys()].filter(k=>!nextNpcs.has(k));
 changes.migrationReviewRequired=Boolean(changes.removed.length||changes.changed.length||changes.removedNpcs.length||changes.changedNpcs.length);
 return changes;
}
/** Derived prerequisite graph: probe the sole C authority at every target's
 * boundary, not an authored cross-task dependency file. */
export function acquisitionGraph(){
 const state=createProgressionInitialState(0),graph=new Map(),bands={forbidden:[],positive:[]},routeKinds={combat:0,production:0,fragment:0};
 for(const t of ACQUISITION_TARGETS){
  const req=readAcquisitionStatus(state,t.id).requirements,edges=req.filter(r=>['rank','fragment'].includes(r.type)).map(r=>r.id+'-'+r.required);
  edges.forEach(getAcquisitionTarget);
  graph.set(t.id,edges);
  (taskBattleBounds(t)?bands.positive:bands.forbidden).push(t.id);
  if(t.stage===1)routeKinds[t.kind==='fragment'?'fragment':t.skillType]++;
 }
 const completed=new Set(),add=[];
 while(true){const wave=[...graph].filter(([id,req])=>!completed.has(id)&&req.every(r=>completed.has(r))).map(([id])=>id);
  if(!wave.length)break;wave.forEach(x=>completed.add(x));add.push(wave);}
 invariant(completed.size===graph.size,'cyclic or missing acquisition dependencies');
 // Independent boundary probes using the C API's actual thresholds and
 // prerequisites. No grants or simulated rewards from this planning tool.
 let open=0,denied=0;
 for(const t of ACQUISITION_TARGETS){
  const s=createProgressionInitialState(0),requirements=readAcquisitionStatus(s,t.id).requirements;
  const set=(r,v)=>r.type==='ability'?s.abilities[r.id]=v:r.type==='rank'?s.skills[r.id]=v:s.fragments[r.id]=v;
  for(const r of requirements)set(r,r.required);
  invariant(readAcquisitionStatus(s,t.id).available,'target cannot open at legal boundary '+t.id);open++;
  for(const r of requirements){set(r,r.required-1);invariant(!readAcquisitionStatus(s,t.id).available,'missing prerequisite incorrectly opens '+t.id);denied++;set(r,r.required);}
 }
 return {graph,bands,report:{routes:uniq(ACQUISITION_TARGETS.map(x=>x.abilityId)).length,targets:graph.size,routeKinds,dependencyEdges:[...graph.values()].reduce((n,x)=>n+x.length,0),acyclic:true,topologicalLayers:add.map(x=>x.length),forbidden:bands.forbidden.length,positive:bands.positive.length,exactBoundaryOpen:open,individualMissingDenied:denied}};
}
const localFetch=async url=>({ok:true,json:()=>readJson(url)});
const productionReview=t=>taskBattleBounds(getAcquisitionTarget(t.targetId))!==null&&!t.points.some(p=>p.kind==='battle');
/** Normal runtime static loader + offline author checks. Returned domain can
 * be injected into the same isolated exploration workshop. No save writes. */
export async function dryRunAuthorBundle(data,{isolated=false,previous=null,repoRoot=REPO_ROOT}={}){
 invariant(data?.schemaVersion===1&&Array.isArray(data.tasks)&&Array.isArray(data.npcs),'invalid authoring bundle');
 const mode=isolated?'cdv':'formal',repoBase=pathToFileURL(path.resolve(repoRoot)+path.sep);
 const domain=await loadTaskDomain({repoBase,fetchImpl:localFetch,definitions:data.tasks,npcs:data.npcs,mode});
 const shared=checkShared(domain.definitions),graph=acquisitionGraph(),warnings=[],blockers=[],npcs=new Map(domain.npcs.map(n=>[n.id,n]));
 const defs=new Map(domain.definitions.map(t=>[t.targetId,t])),pointMaps=new Map(),refs=new Map(),summary=[];
 const addRef=(mapId,pointId)=>{let set=refs.get(mapId);if(!set){set=new Set();refs.set(mapId,set);}set.add(pointId);};
 for(const n of domain.npcs)addRef(n.mapId,n.pointId);
 const sceneIndex=await readJson(new URL('assets/backgrounds/scene-index.json',repoBase)),npcIndex=await readJson(new URL('assets/characters/npc-index.json',repoBase)),manifest=await readJson(new URL('assets/manifest.json',repoBase));
 const assetPaths=new Set(manifest.items.map(x=>x.path));
 const checkAsset=async file=>{invariant(assetPaths.has(file),'unregistered authored asset '+file);await access(new URL(file,repoBase));};
 // Asset index is authoritative, but authors also need to verify the actual
 // referenced world data file exists. No download or new assets are produced.
 const initial=createProgressionInitialState(0);
 if(isolated)initial.settings.progressionFixture='cdv-v1';
 for(const t of domain.definitions){
  const target=getAcquisitionTarget(t.targetId),missing=graph.graph.get(t.targetId).filter(x=>!defs.has(x));
  if(missing.length)warnings.push({task:t.id,kind:'partial-bundle-prerequisite',ids:missing});
  if(productionReview(t))blockers.push({task:t.id,kind:'positive-target-without-battle',reason:'個別正式難度承接待使用者裁決；不得靜默改為禁戰'});
  const publisher=npcs.get(t.publisher);if(publisher.mapId!=='academy-'+target.academyId)warnings.push({task:t.id,kind:'cross-academy-publisher-review'});
  const hosts=new Set([publisher.mapId]);
  const scenes=new Set(),usedNpcs=new Set([t.publisher]),pointKinds=count(t.points,p=>p.kind);
  let streak=0,last=null;
  for(const p of t.points){
   const site=p.npcId?npcs.get(p.npcId):p.trigger;hosts.add(site.mapId);if(p.npcId)usedNpcs.add(p.npcId);if(p.trigger?.pointId)addRef(site.mapId,site.pointId);if(p.trigger?.sceneId)scenes.add(p.trigger.sceneId);
   if(p.kind==='battle'){
    const x=sceneIndex.scenes.find(x=>x.path===p.config.background);invariant(x,'unknown battle background');await checkAsset(x.path);scenes.add(x.id);
   }
   if(p.kind==='narrative'){
    const scene=sceneIndex.scenes.find(s=>s.id===p.config.sceneId);scenes.add(scene.id);await checkAsset(scene.path);if(scene.panorama)await checkAsset(scene.panorama.path);
    for(const id of p.config.npcIds){const n=npcIndex.characters.find(x=>x.id===id);await checkAsset(n.path);}
   }
   streak=last===p.kind?streak+1:1;last=p.kind;if(streak===4)warnings.push({task:t.id,point:p.id,kind:'consecutive-kind-review'});
  }
  for(const o of t.objects)for(const id of [o.pickupNpc,o.deliveryNpc]){usedNpcs.add(id);hosts.add(npcs.get(id).mapId);}
  if(t.reportNpc){usedNpcs.add(t.reportNpc);hosts.add(npcs.get(t.reportNpc).mapId);}
  const bands=[[6,10],[9,15],[12,20],[15,25]],band=bands[target.stage-1];
  if(t.points.length<band[0]||t.points.length>band[1])warnings.push({task:t.id,kind:'reference-length-review',actual:t.points.length,reference:band});
  if((pointKinds.battle??0)>=4)warnings.push({task:t.id,kind:'multi-battle-causal-review'});
  if(!pointKinds.narrative)warnings.push({task:t.id,kind:'narrative-motivation-review',reason:'免費開場／回報可含劇情；不能只憑N數量判斷'});
  const prior=defs.get(target.abilityId+'-'+(target.stage-1));if(prior&&prior.points.length>=t.points.length)blockers.push({task:t.id,kind:'non-increasing-stage-length',previous:prior.points.length,current:t.points.length});
  summary.push({taskId:t.id,targetId:t.targetId,revision:t.revision,points:t.points.length,kinds:pointKinds,hosts:[...hosts].sort(),scenes:[...scenes].sort(),npcs:[...usedNpcs].sort(),ownershipRequirements:graph.graph.get(t.targetId)});
 }
 // Only validate author-selected sites using the already accepted movement
 // authority. Do NOT re-run the whole AB 2,121-point suite for one bundle.
 let exactPaths=0;
 const entrances=new Map(travelDestinations().map(x=>[x.mapId,x.entrance]));
 for(const [mapId,ids] of refs){
  const map=getWorldMap(mapId),registry=await loadAcademyPoints(map,{repoBase,fetchImpl:localFetch});pointMaps.set(mapId,registry);
  const movement=new Movement(map),entry=entrances.get(mapId);
  for(const id of ids){const point=registry.points.find(x=>x.id===id);movement.pos={x:entry.x,y:entry.y};invariant(goToExactPoint(movement,point),'unreachable exact author site '+id);movement.cancel();exactPaths++;}
 }
 // The formal target projection exists even while no task is connected.
 const projection=domain.overview(initial);invariant(projection.length===480&&projection.every(x=>x.contentConnected&&x.available||!Object.hasOwn(x,'title')&&!Object.hasOwn(x,'publisher')),'locked target leaks authored data');
 const delta=previous?compareAuthorBundles(previous,data):null;
 if(delta?.migrationReviewRequired)blockers.push({kind:'accepted-save-migration-review',reason:'不可直接覆寫已承接任務/固定內容；需另案版本相容授權'});
 return {domain,report:{mode,bundleSha256:digest(data),domainStructure:'valid',definedTargets:domain.definitions.length,fixedNpcs:domain.npcs.length,exactAuthorSites:exactPaths,...shared,acquisition:graph.report,connectedProjection:projection.filter(x=>x.contentConnected).length,summary,warnings,blockers,delta,structureOnly:true,gameplayWitness:'required independently; no claim of solved, equivalent difficulty, factually reviewed, or publication-ready content',authorCandidate:!isolated&&blockers.length===0,publicationAuthorized:false}};
}
