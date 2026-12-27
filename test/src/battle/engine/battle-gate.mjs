// Shared official participation gate and transaction boundary. Debug samples never touch persistence.
// OwnershipProvider and progressStore are injected trusted game-base adapters; no whole-game store built here.
import {normalizeBuild,skillRequirements,damageSkillIds,stableJSON,catalog,enemy} from './catalog.mjs';
import {buildFormalEncounter,formalEnemyStats,formalStageConfig,formalParams,validateFormalEncounter,validateFormalParams} from './formal-stages.mjs';
import {validateDebugEnemyAbilities} from './enemy-debug-config.mjs';
const check=(v,m)=>{if(!v)throw new Error(m);};
const clone=o=>JSON.parse(JSON.stringify(o));
export const PARTICIPATION_HINT='學會任一具傷害能力的主動技能後，即可參加校外對戰。';
const uint32=n=>Number.isInteger(n)&&n>=0&&n<=0xffffffff;
const plain=x=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
const seed32=()=>{check(globalThis.crypto?.getRandomValues,'secure browser randomness unavailable');return globalThis.crypto.getRandomValues(new Uint32Array(1))[0];};
const ownKeys=(x,allowed)=>plain(x)&&Object.keys(x).every(k=>allowed.includes(k));
const rawKeys=['id','name','skills','ranks','nonCombatRanks','items','equipment','spec','progress'];
// Actual ownership/slots only. No developer raw stats, configurable enemy fields, or silent ignored options.
function validateRawPlayer(raw,{requireWitness=false}={}){
 check(ownKeys(raw,rawKeys),'player input must contain actual ranks/items/equipment, not raw HP/ATK/gear or overrides');
 check(raw.id===undefined||raw.id==='player','illegal player identity');
 check(raw.skills!==undefined||raw.ranks!==undefined,'missing actual acquired active rank snapshot');
 if(requireWitness)check(plain(raw.progress)&&plain(raw.progress.storyByRoute)&&plain(raw.progress.attainedStudy),'formal ownership witness required');
 const input=clone(raw);const n=normalizeBuild(input);
 return {player:input,normalized:n,eligible:n.entryEligible===true};
}
export function validateDebugBuild(player){try{const n=validateRawPlayer(player);return {ok:true,eligible:n.eligible,normalized:n.normalized,hint:n.eligible?'':PARTICIPATION_HINT};}catch(e){return {ok:false,eligible:false,error:e.message,hint:PARTICIPATION_HINT};}}
// These fictional isolated development profiles exhibit valid actual rank structures; not a player's owned abilities.
function makeProfile(id,name,skills,spec='直擊',items=[],nonCombatRanks={},equipment=[]){
 const all={...skills,...nonCombatRanks},storyByRoute={},attainedStudy={};const limit=[0,40,120,360,1080];
 for(const [sid,tier] of Object.entries(all)){storyByRoute[sid]=tier*10;for(const axis of skillRequirements[sid]??[])attainedStudy[axis]=Math.max(attainedStudy[axis]??0,limit[tier]);}
 for(const id of items)storyByRoute[id]=40;
 const player={skills,items,nonCombatRanks,equipment,spec,progress:{storyByRoute,attainedStudy}};
 const verified=validateRawPlayer(player,{requireWitness:true});
 return {id,name,description:'隔離開發用合法養成樣本；非實際玩家持有或通關證據。',eligible:verified.eligible,player};
}
const profiles=[
 makeProfile('starter','入門直擊 I',{'01A':1}),
 makeProfile('balanced','多技中階 II–III',{'01A':3,'07A':2,'09A':2,'12A':3,'14A':2,'35A':2}),
 makeProfile('direct','多技高階直擊',{'01A':4,'01B':4,'04B':4,'07A':4,'08A':4,'13A':4,'17B':4,'24B':4,'31A':4,'35A':4,'40B':4,'09A':4},'直擊',['01D']),
 makeProfile('summon','原生召物混合高階',{'10A':4,'14A':3,'14B':4,'18A':4,'18B':3,'20A':4,'35A':4,'09A':3},'召喚'),
 makeProfile('dot','持續效果混合高階',{'07B':4,'11A':4,'14A':4,'19A':4,'26B':4,'36A':3,'36B':4,'40A':4},'持續'),
 makeProfile('healer-only','純治療（資格反例）',{'09A':4,'36A':4})
];
export function getLegalProfiles(){return profiles.map(clone);}
// Debug-only menu data sourced from the same immutable formal enemy catalog.
export function listDebugEnemyChoices(){return catalog.enemies.map(e=>({id:e.id,name:e.name,kind:e.kind,sizeClass:e.sizeClass,skills:e.skills.map(s=>s.effectId),items:e.items.map(i=>i.id)}));}
function buildDebugEncounter(stage,config){
 const encounter=buildFormalEncounter(stage);
 check(ownKeys(config,['enabled','enemyId','bossId','overrides'])&&config.enabled===true,'explicit debug enemy customization required');
 check(config.enemyId!==undefined||config.bossId!==undefined||Array.isArray(config.overrides)&&config.overrides.length>0,'empty debug enemy customization');
 let regular=null,boss=null;
 if(config.enemyId!==undefined){check(typeof config.enemyId==='string','enemyId must be existing official ordinary enemy ID');regular=enemy(config.enemyId);check(regular.kind==='enemy','ordinary replacement requires ordinary enemy');}
 if(config.bossId!==undefined){check(typeof config.bossId==='string'&&encounter.kind==='boss','boss replacement only on boss stage');boss=enemy(config.bossId);check(boss.kind==='boss','boss replacement requires existing boss');}
 const present=new Set();
 for(const w of encounter.waves)for(const a of w.actors){
   const old=enemy(a.enemyId);const e=old.kind==='boss'?boss??old:regular??old;
   if(e.id!==old.id){const radius=formalStageConfig.geometry.radiusByClass[e.sizeClass];check(a.x>=radius-1e-9&&a.x<=1-radius+1e-9&&a.y>=radius-1e-9&&a.y<=formalParams.playerY-radius+1e-9,'selected enemy cannot fit this original spawn position');a.enemyId=e.id;Object.assign(a,formalEnemyStats(stage,e.id));}
   present.add(e.id);
 }
 if(config.overrides!==undefined){check(Array.isArray(config.overrides)&&Object.keys(config.overrides).length===config.overrides.length&&config.overrides.length<=80,'invalid enemy override list');}
 const chosen=new Map();
 for(const o of config.overrides??[]){check(plain(o)&&typeof o.enemyId==='string'&&present.has(o.enemyId)&&!chosen.has(o.enemyId),'override enemy must be unique and present in resulting roster');chosen.set(o.enemyId,validateDebugEnemyAbilities(enemy(o.enemyId),o));}
 for(const w of encounter.waves)for(const a of w.actors){const o=chosen.get(a.enemyId);if(o){a.skills=o.skills.slice();a.items=o.items.slice();}}
 // This marker enters the encounter fingerprint; the permanent official entrypoint never creates or accepts one.
 return {...encounter,debugEnemyConfig:true};
}
export function validateDebugEnemyConfig(stage,config){try{const e=buildDebugEncounter(stage,config);return {ok:true,encounterPreview:{stage:e.stage,kind:e.kind,plannedEnemies:e.waves.reduce((n,w)=>n+w.actors.length,0),waveCount:e.waves.length,enemyIds:[...new Set(e.waves.flatMap(w=>w.actors.map(a=>a.enemyId)))]}};}catch(error){return {ok:false,error:error.message};}}
export function prepareDebugBattle(options={}){
 check(ownKeys(options,['profileId','stage','seed','player','step','observation','enemyConfig']),'unsupported debug option');
 const {profileId='starter',stage=1,seed=20261227,player:custom,step,observation='minimal',enemyConfig}=options;
 check(uint32(seed),'debug seed must be uint32');
 check(['minimal','debug'].includes(observation),'invalid debug observation');
 const profile=profiles.find(x=>x.id===profileId);check(custom||profile,'unknown debug profile');
 const b=validateRawPlayer(custom??profile.player);check(b.eligible,PARTICIPATION_HINT);
 // Exact formal roster and C values; finer steps are isolated diagnostics, never saved official mode.
 const params=step===undefined?clone(formalParams):{...clone(formalParams),step};
 if(step!==undefined)check([.05,.025,.0125,.00625].includes(step),'unsupported debug precision');
 const encounter=enemyConfig===undefined?buildFormalEncounter(stage):buildDebugEncounter(stage,enemyConfig);
 return {player:b.player,encounter,params,seed,mode:'minimal',observation,...(enemyConfig===undefined?{}:{debugEnemyConfig:true})};
}
function ownershipSnapshot(s){
 check(plain(s),'ownership provider unavailable');
 check(s.freeActivity===true,'only weekly free activity may enter official battle');
 check(Number.isSafeInteger(s.week)&&s.week>=1,'invalid current week authority');
 check(Number.isSafeInteger(s.storyFirstClearCount)&&s.storyFirstClearCount>=0&&s.storyFirstClearCount<=4800,'invalid official cumulative story completion count');
 check(plain(s.player)&&plain(s.progress),'actual learned-rank and story/study witness required');
 if(s.player.progress!==undefined)check(stableJSON(s.player.progress)===stableJSON(s.progress),'conflicting ownership witness');
 const raw={...s.player,progress:s.progress};const v=validateRawPlayer(raw,{requireWitness:true});
 return {...v,week:s.week,storyFirstClearCount:s.storyFirstClearCount};
}
export function canEnterFromOwnership(snapshot){try{const v=ownershipSnapshot(snapshot);return {ok:true,eligible:v.eligible,hint:v.eligible?'':PARTICIPATION_HINT};}catch(error){return {ok:false,eligible:false,error:error.message,hint:PARTICIPATION_HINT};}}
export function unlockedSpeeds(storyFirstClearCount){
 check(Number.isSafeInteger(storyFirstClearCount)&&storyFirstClearCount>=0&&storyFirstClearCount<=4800,'invalid story clear count');
 // 4x remains a conditional candidate; stage 8/device and consistency verification cannot be pre-empted.
 return storyFirstClearCount>=160?[1,2,3]:storyFirstClearCount>=40?[1,2]:[1];
}
export const emptyBattleProgress=()=>({firstClearWeeks:[]});
export function validateBattleProgress(p){
 check(ownKeys(p,['firstClearWeeks'])&&Array.isArray(p.firstClearWeeks)&&p.firstClearWeeks.length<=200,'invalid battle progress fragment');
 check(Object.keys(p.firstClearWeeks).length===p.firstClearWeeks.length&&p.firstClearWeeks.every((w,i)=>own(p.firstClearWeeks,i)&&Number.isSafeInteger(w)&&w>=1&&(i===0||w>=p.firstClearWeeks[i-1])),'invalid first-clear week sequence');
 return clone(p);
}
export function nextOfficialStage(progress){const n=validateBattleProgress(progress).firstClearWeeks.length;return n===200?null:n+1;}
export function progressSummary(progress){const p=validateBattleProgress(progress);return {completed:p.firstClearWeeks.length,nextStage:nextOfficialStage(p),lineComplete:p.firstClearWeeks.length===200};}
// The game-base adapter must commit the entire updated fragment as one transaction with its existing save.
// read(): snapshot; atomicUpdate(mutator): invokes synchronous pure mutator against latest committed fragment;
// commits next fragment (or aborts whole transaction when mutator throws), then resolves mutator result.
const storeContract=store=>check(store&&typeof store.read==='function'&&typeof store.atomicUpdate==='function','official atomic progress store not available');
async function obtainSnapshot(provider){check(provider&&typeof provider.readBattleOwnership==='function','trusted battle ownership provider not connected');return await provider.readBattleOwnership();}
export async function prepareFormalBattle(options={}){
 check(ownKeys(options,['stage','ownershipProvider','progressStore']),'formal cannot accept seed, player, stats or debug overrides');
 const {stage,ownershipProvider,progressStore}=options;storeContract(progressStore);
 const snapshot=await obtainSnapshot(ownershipProvider),v=ownershipSnapshot(snapshot);
 check(v.eligible,PARTICIPATION_HINT);
 const progress=validateBattleProgress(await progressStore.read()),next=nextOfficialStage(progress);
 check(next!==null,'all 200 official stages cleared; replay prohibited');
 check(stage===next,'only next uncleared official stage can be played');
 check(!progress.firstClearWeeks.length||v.week>=progress.firstClearWeeks.at(-1),'ownership week precedes saved progress');
 const encounter=buildFormalEncounter(stage),params=clone(formalParams);
 validateFormalEncounter(encounter);validateFormalParams(params);
 // Actual random draw from browser crypto, not debug seeds, fake outcomes or dynamic difficulty.
 const seed=seed32(),runId='battle-'+seed32().toString(16)+'-'+seed32().toString(16);
 return {args:{player:v.player,encounter,params,seed,mode:'minimal',observation:'minimal'},runId,week:v.week,stage,speeds:unlockedSpeeds(v.storyFirstClearCount)};
}
function stageClearMutation(state,stage,week,runId){
 const p=validateBattleProgress(state),next=nextOfficialStage(p);
 if(p.firstClearWeeks.length>=stage)return {next:p,result:{status:'already-cleared',stage,firstClearWeek:p.firstClearWeeks[stage-1],runId}};
 check(next===stage,'cannot grant skipped official stage');
 check(!p.firstClearWeeks.length||week>=p.firstClearWeeks.at(-1),'first-clear week precedes saved progress');
 const updated={firstClearWeeks:[...p.firstClearWeeks,week]};
 return {next:updated,result:{status:'committed',stage,firstClearWeek:week,runId}};
}
// Compose trusted core; caller cannot submit a plain result object. Core is constructed here from validated args,
// completion read from this same session and immediately atomically committed once before exposing terminal result.
export async function startFormalBattle(options={}){
 check(ownKeys(options,['stage','ownershipProvider','progressStore','engineFactory']),'formal cannot accept seed, player, stats or debug overrides');const {stage,ownershipProvider,progressStore,engineFactory}=options;
 check(typeof engineFactory==='function','trusted battle engine factory required');
 const ticket=await prepareFormalBattle({stage,ownershipProvider,progressStore}),session=engineFactory(ticket.args);
 check(session&&typeof session.result==='function'&&typeof session.advanceTo==='function'&&typeof session.step==='function'&&typeof session.dispose==='function','battle session contract invalid');
 let terminal=null,settled=null,pending=null,abandoned=false,busy=false;
 async function settle(){
   if(settled)return settled;if(pending)return pending;
   check(terminal,'cannot settle before terminal result');
   if(terminal.outcome!=='win'){settled={status:'no-progress',stage:ticket.stage,runId:ticket.runId};return settled;}
   pending=(async()=>{try{
     const result=await progressStore.atomicUpdate(state=>stageClearMutation(state,ticket.stage,ticket.week,ticket.runId));
     check(result&&['committed','already-cleared'].includes(result.status)&&result.stage===ticket.stage&&Number.isSafeInteger(result.firstClearWeek),'atomic adapter failed to confirm full commit');
     settled=result;return settled;
   }finally{pending=null;}})();return pending;
 }
 async function run(fn){
   check(!abandoned,'battle abandoned');check(!busy,'battle step already in progress');
   if(terminal){await settle();return {done:true,time:terminal.time,outcome:terminal.outcome};}
   busy=true;
   try{const state=fn();if(state.done){const r=session.result();check(r&&['win','loss','timeout'].includes(r.outcome)&&Number.isFinite(r.time)&&r.time>=0&&r.time<=ticket.args.encounter.timeout+1e-9&&r.seed===ticket.args.seed,'invalid authoritative terminal result');if(r.outcome==='win'){const planned=ticket.args.encounter.waves.reduce((n,w)=>n+w.actors.length,0);check(r.win===true&&r.reason==='all-planned-dead'&&r.playerHp>0&&r.counts?.planned===planned&&r.counts.spawned===planned&&r.counts.killed===planned,'invalid authoritative win completion');}terminal=r;await settle();}return state;}
   finally{busy=false;}
 }
 return {stage:ticket.stage,runId:ticket.runId,speeds:[...ticket.speeds],
   advanceTo:(t,o)=>run(()=>session.advanceTo(t,o)),step:()=>run(()=>session.step()),
   snapshot:()=>session.snapshot(),drainEvents:()=>session.drainEvents(),
   getSettlement:()=>settled?{...settled}:null,settle,
   result:()=>{check(terminal&&settled,'terminal result not atomically settled');return clone({...terminal,progressSettlement:settled});},
   dispose:()=>{if(terminal&&!settled)throw Error('terminal progress commit pending; retry settlement before leaving');if(busy)throw Error('battle step in progress');abandoned=!terminal;session.dispose();}
 };
}
// Only an isolated test fixture, never silently chosen for official game saving.
export function createMemoryProgressStore(initial=emptyBattleProgress()){
 let data=validateBattleProgress(initial),tail=Promise.resolve();
 return {read:async()=>clone(data),atomicUpdate(mutator){const job=tail.then(()=>{const m=mutator(clone(data));check(m&&m.next&&m.result,'invalid atomic mutation');const next=validateBattleProgress(m.next);data=next;return clone(m.result);});tail=job.catch(()=>{});return job;}};
}
