// Formal stage authority adapter: pure, read-only, no simulation, dynamic difficulty or variant overlays.
import {adoptedStageData,rosterRows,stageSourceFiles as rawStageSources} from './formal-stages.generated.mjs';
import {enemy,bossAtStage,sourceFiles,stableJSON,catalog} from './catalog.mjs';
import {RADIUS,DEFAULT_GEOMETRY} from './geometry.mjs';
const assert=(v,m)=>{if(!v)throw new Error(m);};
const freeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){for(const v of Object.values(o))freeze(v);Object.freeze(o);}return o;};
const clone=o=>JSON.parse(JSON.stringify(o));
export const stageSourceFiles=freeze(rawStageSources);
export const formalStageConfig=freeze(adoptedStageData);
const roster=freeze(rosterRows),C=formalStageConfig;
const F=C.formula,counts=C.statistics;
export const BATTLE_PRECISION_STEP=.0125; // fixed candidate precision for implementation; not final device performance or convergence assertion.
export const formalParams=freeze({...C.parameters,step:BATTLE_PRECISION_STEP});
const bounds=C.geometry.radiusByClass;
const keysOk=(o,keys)=>Object.keys(o).every(k=>keys.includes(k));
const stageNo=s=>{assert(Number.isInteger(s)&&s>=1&&s<=200,'invalid formal stage');return s;};
assert(C.status==='formal-adopted'&&['off-campus-200-C-20261227','off-campus-200-horde-20261228'].includes(C.version),'formal stage authority version mismatch');
assert(stableJSON(C.geometry.radiusByClass)===stableJSON(RADIUS),'formal collision radii mismatch');
const {radiusByClass:ignoredRadius,...geo}=C.geometry;assert(stableJSON(geo)===stableJSON(DEFAULT_GEOMETRY),'formal geometry defaults mismatch');
const sourcePaths={enemyAbilities:'research/enemy-ability/battle-enemy-ability-candidates.json',abilityNumerics:'research/balance-model/battle-integrated-candidates.json'};
for(const key of ['enemyAbilities','abilityNumerics']){
 const hash=C[key].sha256;
 assert(sourceFiles[sourcePaths[key]]===hash&&stageSourceFiles[sourcePaths[key]]===hash,'catalog and stage pin mismatch '+key);
}
assert(catalog.counts.enemies===80&&catalog.counts.bosses===40&&catalog.counts.enemySkillSlots===177&&catalog.counts.enemyItemSlots===23,'formal enemy catalog mismatch');
assert(F.anchors[0]===1&&F.anchors.at(-1)===200&&F.anchors.every((x,i)=>Number.isInteger(x)&&(i===0||x>F.anchors[i-1])),'invalid anchor sequence');
for(const kind of ['regular','boss'])for(const stat of ['hp','attack'])assert(F[kind][stat].length===F.anchors.length&&F[kind][stat].every(x=>Number.isFinite(x)&&x>0),'invalid stat anchors');
assert(roster.length===200,'formal roster must include 200 stages');
let total=0,waves=0,regular=0,bosses=0,ordinaryInRegular=0,ordinaryInBoss=0;
const seenBoss=new Set(),first=new Map(),meta=[];
for(let i=0;i<roster.length;i++){
 const r=roster[i],s=i+1,isBoss=s%5===0,configuredBoss=bossAtStage(s);
 const expectedTimeout=C.timing.mode==='last-spawn-plus-grace'?Math.max(C.timing.minimumLimitGameSeconds,Math.ceil(r.waves.at(-1).at+C.timing.graceGameSeconds)):(isBoss?C.timing.bossLimitGameSeconds:C.timing.regularLimitGameSeconds);
 assert(r.stage===s&&r.timeout===expectedTimeout,'formal stage timing '+s);
 assert((configuredBoss!=null)===isBoss&&r.waves.length>0,'stage kind mismatch '+s);
 let planned=0,kingCount=0,lastAt=-1;
 for(let j=0;j<r.waves.length;j++){
  const w=r.waves[j];assert(keysOk(w,['at','early','actors','trigger'])&&Number.isFinite(w.at)&&w.at>=0&&w.at<r.timeout&&w.at>=lastAt&&typeof w.early==='boolean'&&w.actors.length>0,'invalid wave '+s+'/'+j);lastAt=w.at;
  if(w.trigger)assert(keysOk(w.trigger,['kind','waveIndex'])&&w.trigger.kind==='afterClear'&&Number.isInteger(w.trigger.waveIndex)&&w.trigger.waveIndex>=0&&w.trigger.waveIndex<j,'illegal trigger '+s+'/'+j);
  const placed=new Set();
  for(const a of w.actors){
   assert(keysOk(a,['enemyId','x','y']),'formal actor may not override HP/ATK/skills');const e=enemy(a.enemyId);const radius=bounds[e.sizeClass];assert(Number.isFinite(radius)&&radius>0,'enemy size mismatch '+e.id);
   assert(Number.isFinite(a.x)&&Number.isFinite(a.y)&&a.x>=radius-1e-9&&a.x<=1-radius+1e-9&&a.y>=radius-1e-9&&a.y<=C.parameters.playerY-radius+1e-9,'invalid front-side position '+s+'/'+e.id);
   const pos=a.x+','+a.y;assert(!placed.has(pos),'duplicate spawn coordinates '+s+'/'+j);placed.add(pos);
   assert(e.first_stage<=s,'enemy appeared before adopted entry '+e.id+'/'+s);if(!first.has(e.id))first.set(e.id,s);
   if(e.kind==='boss'){assert(configuredBoss?.id===e.id&&!seenBoss.has(e.id),'wrong or reused boss '+s);seenBoss.add(e.id);kingCount++;}else if(isBoss)ordinaryInBoss++;else ordinaryInRegular++;
   planned++;
  }
 }
 assert(kingCount===(isBoss?1:0),'boss count '+s);
 if(s===200&&C.version==='off-campus-200-C-20261227'){const last=r.waves.at(-1);assert(last.trigger?.kind==='afterClear'&&last.trigger.waveIndex===r.waves.length-2&&last.actors.length===1&&last.actors[0].enemyId===C.finalStage.bossId,'final boss front-wave gate changed');}
 total+=planned;waves+=r.waves.length;isBoss?bosses++:regular++;
 const backgroundId=String(Math.ceil(s/10)).padStart(2,'0');
 meta.push({stage:s,kind:isBoss?'boss':'regular',timeout:r.timeout,bossId:configuredBoss?.id??null,bossName:configuredBoss?.name??null,plannedEnemies:planned,waveCount:r.waves.length,backgroundId,backgroundPath:'assets/battle/backgrounds/'+backgroundId+'.webp'});
}
assert(total===counts.plannedEnemies&&waves===counts.waves&&regular===counts.regular&&bosses===counts.boss&&ordinaryInRegular===counts.regularInRegularStages&&ordinaryInBoss===counts.regularInBossStages&&seenBoss.size===counts.bossCount&&first.size===80,'formal stage aggregate coverage');
assert(catalog.enemies.every(e=>first.get(e.id)===e.first_stage),'actual first appearance differs from adopted enemy order');
export const stageCoverage=freeze({stages:roster.length,regular,bosses,waves,plannedEnemies:total,regularInRegularStages:ordinaryInRegular,regularInBossStages:ordinaryInBoss,bossCount:seenBoss.size,firstAppearance:Object.fromEntries(first)});
export function listStages(){return meta.map(x=>({...x}));}
export function stageInfo(stage){return {...meta[stageNo(stage)-1]};}
// Existing research runner's geometric interpolation and rounding, no new curve or variant.
export function geometricPiece(s,anchors,values){const i=anchors.findIndex(x=>x>=s);assert(i>=0,'stage outside anchors');if(i===0)return values[0];const t=(s-anchors[i-1])/(anchors[i]-anchors[i-1]);return values[i-1]*Math.pow(values[i]/values[i-1],t);}
export function formalEnemyStats(stage,id){stageNo(stage);const e=enemy(id),k=e.kind==='boss'?'boss':'regular',c=k==='boss'?{hp:1,attack:1}:F.classFactors[e.sizeClass],o=C.stageOverrides?.[stage]??{},v=o.enemies?.[id]??{};
 assert(c&&Number.isFinite(c.hp)&&Number.isFinite(c.attack),'missing class multiplier');
 const hp=Math.max(1,Math.round(geometricPiece(stage,F.anchors,F[k].hp)*c.hp*(o.hp??1)*(v.hp??1)));
 const attack=Math.round(geometricPiece(stage,F.anchors,F[k].attack)*c.attack*(o.attack??1)*(v.attack??1)*10000)/10000;
 return {hp,attack};
}
export function buildFormalEncounter(stage){const r=roster[stageNo(stage)-1];let i=0;return {stage,kind:stage%5?'regular':'boss',timeout:r.timeout,waves:r.waves.map(w=>({at:w.at,early:w.early,...(w.trigger?{trigger:clone(w.trigger)}:{}),actors:w.actors.map(a=>({id:'s'+stage+'-'+(++i),enemyId:a.enemyId,x:a.x,y:a.y,...formalEnemyStats(stage,a.enemyId)}))}))};}
export function validateFormalEncounter(input){assert(input&&Number.isInteger(input.stage),'formal encounter missing stage');assert(stableJSON(input)===stableJSON(buildFormalEncounter(input.stage)),'encounter differs from formal roster or stats');return true;}
export function validateFormalParams(input){assert(stableJSON(input)===stableJSON(formalParams),'cannot override formal parameters or fixed logical precision');return true;}
const end=formalEnemyStats(200,C.finalStage.bossId);assert(end.hp===C.finalStage.bossHP&&end.attack===C.finalStage.bossATK,'final boss override applied incorrectly');
