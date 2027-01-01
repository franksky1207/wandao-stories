// D-03 horizontal review, not fifth-round research and not content generation.
// Read approved Round 4 synthesis against current authoritative world/C tables.
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {ACQUISITION_TARGETS} from '../../src/progression/acquisition.mjs';
import {taskBattleBounds} from '../../src/tasks/domain.mjs';
import {getWorldMap,getScene} from '../../src/exploration/world.mjs';
import {loadAcademyPoints} from '../../src/academies/points.mjs';
import {invariant} from '../../src/player-state/model.mjs';
import {acquisitionGraph,REPO_ROOT} from './authoring.mjs';
const json=async f=>JSON.parse(await readFile(f,'utf8'));
const unique=xs=>[...new Set(xs)];
const countTypes=()=>({Q:0,C:0,N:0,B:0});
export async function inspectPlanning({repoRoot=REPO_ROOT,round4Dir=path.join(repoRoot,'research/new-design-round4/C')}={}){
 const base=pathToFileURL(path.resolve(repoRoot)+path.sep);
 const [schools,sceneIndex,npcIndex,roster,input,synthesis,manifest]=await Promise.all([
  json(new URL('world/academies/academy-index.json',base)),json(new URL('assets/backgrounds/scene-index.json',base)),json(new URL('assets/characters/npc-index.json',base)),json(new URL('src/interaction/catalogue.json',base)),
  json(path.join(round4Dir,'input.json')),readFile(path.join(round4Dir,'proposed-configuration.json.gz')).then(v=>JSON.parse(gunzipSync(v))),json(new URL('assets/manifest.json',base))
 ]);
 const assetPaths=new Set(manifest.items.map(x=>x.path));
 const ids=schools.academies.map(x=>x.number);
 const canonical=ACQUISITION_TARGETS.filter(x=>x.stage===1),routes=new Map();
 invariant(ids.length===40&&new Set(ids).size===40&&canonical.length===120,'invalid school or route catalogue');
 // Research 1/2/3 seat numbers do not imply lexical skill ordering (N sorts
 // after D); map by actual authoritative ability name and kind instead.
 for(const old of input.routes){
  const choices=canonical.filter(t=>t.academyId===old.home&&old.label.includes(t.name)&&old.type===(t.kind==='fragment'?'D':t.skillType==='production'?'P':'S'));
  invariant(choices.length===1&&!routes.has(old.route),'unmatched research route '+old.route);routes.set(old.route,choices[0]);
 }
 invariant(routes.size===120&&new Set([...routes.values()].map(x=>x.abilityId)).size===120,'research route IDs missing or duplicated');
 const versions=new Map(roster.playgrounds.filter(p=>p.category==='challenge').flatMap(p=>p.versions.map(v=>[v.id,{core:p.id,academies:v.applicableAcademies??p.applicableAcademies}])));
 const scenes=new Map(sceneIndex.scenes.map(s=>[s.id,s])),npcs=new Map(npcIndex.characters.map(n=>[n.id,n]));
 invariant(scenes.size===120&&npcs.size===80&&versions.size===158,'catalogue coverage mismatch');
 const rows=new Map(ids.map(id=>[id,{academyId:id,abilityRoutes:[],targets:0,scenes:[],coreNpcs:[],positions:{},hosted:countTypes(),outbound:countTypes(),inbound:countTypes(),hostedHome:0,foreignOriginAcademies:new Set(),foreignDestinationAcademies:new Set(),referenceSpaces:{},attention:[]}]));
 const synopsisRows=[];
 for(const school of schools.academies){
  const id=school.number,r=rows.get(id),map=getWorldMap('academy-'+id);
  const registry=await loadAcademyPoints(map,{repoBase:base,fetchImpl:async url=>({ok:true,json:()=>json(url)})});
  const points=registry.points;
  r.positions={total:points.length,npcCandidates:points.filter(p=>p.uses.includes('npc')).length,allowedPerAcademy:32,byUse:Object.fromEntries(['npc','item','investigate','narrative','battle','guidance','entrance'].map(use=>[use,points.filter(p=>p.uses.includes(use)).length]))};
  invariant(r.positions.npcCandidates>=32,'insufficient reviewed possible NPC sites '+id);
  const sourcePath='world/academies/'+school.directory+'/完整創作稿.md';
  const text=await readFile(new URL(sourcePath,base),'utf8');
  // Use explicit next-section slicing because regex multiline $ matches lines.
  const lines=text.split('\n'),start=lines.findIndex(x=>x.startsWith('## 四、')),end=lines.findIndex((x,i)=>i>start&&x.startsWith('## 五、'));
  invariant(start>=0&&end>start,'missing ability source section '+id);const portion=lines.slice(start,end).join('\n');
  for(const t of canonical.filter(x=>x.academyId===id)){
   const candidates=lines.slice(start,end);let line=candidates.findIndex(x=>x.includes(t.name)&&/^### |^\*\*/.test(x));if(line<0)line=candidates.findIndex(x=>x.includes(t.name));invariant(line>=0,'missing authoritative ability name in world source '+t.abilityId);
   const match=[...routes.entries()].find(([,x])=>x.abilityId===t.abilityId)[0];
   const source={abilityId:t.abilityId,name:t.name,kind:t.kind==='fragment'?'fragment':t.skillType,researchRoute:match,sourcePath,sourceLine:start+line+1,sourceAnchor:candidates[line].trim().slice(0,100),sourceStatus:'worldbuilding seed, NOT authored quest',review:'設計獨立動機與收束；四階型態、人物關係、跨院理由待正文設計'};
   r.abilityRoutes.push(source);synopsisRows.push(source);
  }
  invariant(r.abilityRoutes.length===3&&r.abilityRoutes.filter(x=>x.kind==='fragment').length===1,'same-school route contract '+id);
  r.targets=ACQUISITION_TARGETS.filter(t=>t.academyId===id).length;invariant(r.targets===12,'wrong acquisition coverage '+id);
  r.coreNpcs=[...npcs.values()].filter(n=>n.academyNumber===id).map(n=>{invariant(assetPaths.has(n.path),'NPC asset not in register '+n.id);return {id:n.id,name:n.name};});
  r.scenes=[...scenes.values()].filter(s=>s.academyNumber===id).map(s=>{const scene=getScene({mapId:map.id,sceneId:s.id});invariant(scene.scenePath===s.path&&assetPaths.has(s.path)&&assetPaths.has(s.panorama.path),'scene/index asset mismatch '+s.id);return {id:s.id,name:s.name,isStudyBackground:scene.isStudyBackground};});
  invariant(r.scenes.length===3&&r.scenes.filter(s=>s.isStudyBackground).length===1&&r.coreNpcs.length===2,'wrong academy world catalog '+id);
  r.historicalRouteTextPresent=/40關|40 關|步長|每週|故事權限/.test(portion);
  // The three existing ability narratives are context, not another prerequisite.
  // Distinguish shared setting/people from arbitrary forced order between routes.
  r.sameSchoolRelationship='共用本院世界觀、2核心NPC、3代表場景與核准定位點；兩技升階各自獨立；只第4碎片有本院兩技能III階依存；不引入任一路線任意結局前置';
 }
 let total=0,foreign=0,fourFive=0,forbidden=0,positive=0;
 const counts=countTypes(),seen=new Set(),usedVersions=new Set(),pairs=new Set(),seenScenes=new Set(),typeByRoute=new Map(),byAbility=new Map();
 const routeNarrative={independent:0,continuous:0,mixed:0,unresolved:120};
 for(const task of synthesis){
  const k=task.key.split(':'),key=k.slice(0,2).join(':'),route=routes.get(key);invariant(route&&task.stage===Number(k[2])&&route.academyId===task.home,'invalid research route '+task.key);
  const target=getCurrent(route.abilityId+'-'+task.stage),band=taskBattleBounds(target);
  invariant(!seen.has(target.id)&&task.points.length===task.L,'duplicate or invalid synthesis target '+target.id);seen.add(target.id);
  const local=countTypes(),stageHosts=new Map();for(const p of task.points){
   const r=rows.get(p.academy),origin=rows.get(task.home);
   invariant(r&&Object.hasOwn(counts,p.kind),'invalid host/point kind');
   local[p.kind]++;counts[p.kind]++;r.hosted[p.kind]++;total++;stageHosts.set(p.academy,(stageHosts.get(p.academy)??0)+1);
   if(p.academy!==task.home){foreign++;origin.outbound[p.kind]++;origin.foreignDestinationAcademies.add(p.academy);r.inbound[p.kind]++;r.foreignOriginAcademies.add(task.home);}else r.hostedHome++;
   if(p.space.startsWith('bg-')){const s=scenes.get(p.space);invariant(s?.academyNumber===p.academy,'scene/host mismatch '+task.key);seenScenes.add(p.space);}
   else invariant(p.space==='map-'+p.academy,'invalid outdoor host '+task.key);
   r.referenceSpaces[p.space]??=countTypes();r.referenceSpaces[p.space][p.kind]++;
   if(p.kind==='C'){
    const v=versions.get(p.version);invariant(v&&v.academies.includes(p.academy)&&v.core===p.core,'invalid R4 challenge/academy combination '+task.key);usedVersions.add(p.version);pairs.add(p.version+':'+p.academy);
   }
   if(p.kind==='B')invariant(band&&Number.isSafeInteger(p.equivalentBandSample)&&p.equivalentBandSample>=band[0]&&p.equivalentBandSample<=band[1],'R4 forbidden or out-of-band battle '+task.key);
  }
  invariant(Object.keys(local).every(k=>local[k]===task.counts[k]),'research counts mismatched '+task.key);
  if(band){positive++;invariant(local.B>0,'R4 positive research assumption missing B '+task.key);}else{forbidden++;invariant(local.B===0,'R4 forbidden B '+task.key);}
  if(local.B>=4)fourFive++;
  const footprints=byAbility.get(route.abilityId)??[];footprints.push({targetId:target.id,stage:target.stage,points:task.L,kinds:local,hosted:Object.fromEntries(stageHosts),requiresMultiBattleCausalReview:local.B>=4});byAbility.set(route.abilityId,footprints);
  const prior=typeByRoute.get(key)??[];prior.push({stage:task.stage,n:task.L});typeByRoute.set(key,prior);
 }
 // Existing synthesis only; not validator hard quotas for authored work.
 for(const route of typeByRoute.values()){route.sort((a,b)=>a.stage-b.stage);invariant(route.length===4&&route.every((x,i)=>!i||x.n>route[i-1].n),'R4 length progression mismatch');}
 invariant(seen.size===ACQUISITION_TARGETS.length,'R4 targets missing');
 const hostedValues=[...rows.values()].map(r=>Object.values(r.hosted).reduce((n,x)=>n+x,0));
 const mean=total/rows.size;
 const result=[];
 for(const r of rows.values()){
  r.hostedTotal=Object.values(r.hosted).reduce((n,x)=>n+x,0);
  r.inboundTotal=Object.values(r.inbound).reduce((n,x)=>n+x,0);r.outboundTotal=Object.values(r.outbound).reduce((n,x)=>n+x,0);
  r.foreignOriginAcademies=[...r.foreignOriginAcademies].sort();r.foreignDestinationAcademies=[...r.foreignDestinationAcademies].sort();
  for(const route of r.abilityRoutes){const stage=byAbility.get(route.abilityId).sort((a,b)=>a.stage-b.stage);route.round4Hosts=unique(stage.flatMap(x=>Object.keys(x.hosted))).sort();route.round4Lengths=stage.map(x=>x.points);route.round4ForeignPoints=stage.reduce((n,x)=>n+x.points-(x.hosted[r.academyId]??0),0);route.multiBattleReviewTargets=stage.filter(x=>x.requiresMultiBattleCausalReview).map(x=>x.targetId);}
  r.sharedForeignHosts=Object.fromEntries(r.abilityRoutes.flatMap((a,i)=>r.abilityRoutes.slice(i+1).map(b=>[a.abilityId+' / '+b.abilityId,a.round4Hosts.filter(x=>x!==r.academyId&&b.round4Hosts.includes(x))])));
  r.attention.push('同一院三路如有重疊參訪，只能以各自獨立動機、可辨識角色關係與不同實質支點合理化；不把重疊當固定前置，也不為數字避免共享世界');
  if(r.hostedTotal>mean*1.15||r.hostedTotal<mean*.85)r.attention.push('R4 hosting skew: examine narrative/travel reasons, not mandatory redistribution');
  for(const scene of r.scenes){const uses=r.referenceSpaces[scene.id]??countTypes();if(Object.values(uses).reduce((n,x)=>n+x,0)===0)r.attention.push('R4 no use '+scene.id+'; no forced placement');}
  r.attention.push('NPC actual assignments and story cross-links not yet authored; choose registered candidate points only after narrative purpose is clear');
  if(r.historicalRouteTextPresent)r.attention.push('舊40關/步長/週制/權限文字只供背景，不承接為正式規則');
  result.push(r);
 }
 return {scope:'D-03 pre-content read-only planning audit; Round 4 is SYNTHETIC, no formal quest/NPC/quiz generation',
  acquisition:acquisitionGraph().report,sourceBackgrounds:{academies:result.length,routes:synopsisRows.length,recognizedNames:synopsisRows.length,storyStructure:routeNarrative,note:'原稿只提供能力起源/人物/素材/舊路線；120條正式四階敘事型態不先預設或量產，E前須就實際提案檢視連續/獨立/混合及跨院理由'},
  r4Reference:{targets:seen.size,total,counts,foreign,home:total-foreign,hostedMin:Math.min(...hostedValues),hostedMax:Math.max(...hostedValues),mean,stageLengthIncreasing:120,forbidden,positive,fourFiveBattles:fourFive,challengeVersions:usedVersions.size,challengeAcademyPairs:pairs.size,sceneIdsUsed:seenScenes.size},
  world:{academies:40,scenes:scenes.size,coreNpcs:npcs.size,npcCandidates:result.reduce((n,r)=>n+r.positions.npcCandidates,0),points:result.reduce((n,r)=>n+r.positions.total,0),npcCapPerAcademy:32,npcAssignmentsAuthored:0,formalTaskDefinitionsAuthored:0},
  academies:result,remaining:['四階敘事結構、跨院人物動機及具體支點/盤面/題庫品質需待E前整體內容審核；本次只盤點來源、法定前置及結構參考。','現有正難度標籤不證明實戰難度或全局養成可達性；C3/D-03階段二再驗代表真戰力與遭遇，不重平衡正式數值。']};
}
const targets=new Map(ACQUISITION_TARGETS.map(t=>[t.id,t]));
function getCurrent(id){const t=targets.get(id);invariant(t,'unknown acquisition target '+id);return t;}
if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url){
 const args=process.argv.slice(2);invariant(args.length===0||args.length===2&&args[0]==='--round4-dir','usage: node tools/tasks/inspect-planning.mjs [--round4-dir directory]');
 const out=await inspectPlanning(args.length?{round4Dir:path.resolve(args[1])}:{});console.log(JSON.stringify(out,null,2));
}
