/** C-only career research. Deterministic ownership, exact replay, resumable per career. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {existsSync,mkdirSync,readFileSync,readdirSync,renameSync,writeFileSync} from 'node:fs';
import {availableParallelism} from 'node:os';
import {basename,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {fork} from 'node:child_process';
import {gzipSync,gunzipSync} from 'node:zlib';
import {POLICIES,HABITS,combatInventory} from './lifecycle-final.mjs';
import {capture,describeMilestone,matchedFightSeed,goals} from './battle-dense-lifecycle.mjs';

export const BASIS='b2e7299c2f1625a9d246302e14c2097a50cb9bc7';
const read=f=>readFileSync(new URL(f,import.meta.url));
const hash=x=>createHash('sha256').update(typeof x==='string'||Buffer.isBuffer(x)?x:JSON.stringify(x)).digest('hex');
const deps=fs=>Object.fromEntries(fs.map(f=>[f,hash(read(f))]));
const rand=(s)=>()=>{let t=s=(s+0x6D2B79F5)|0;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0);};
export const C_LIFE_SEEDS=Object.freeze((()=>{const r=rand(0xc7226107),a=Array.from({length:128},()=>r());assert.equal(new Set(a).size,a.length);return a;})());
const OWN_FILES=['lifecycle-final.mjs','battle-dense-lifecycle.mjs','contest-final.mjs','contest.mjs','contest-portfolio.mjs','combat-candidates.json','../../遊戲玩法構想.md','../../研習數值系統研究.md'];
const args=()=>Object.fromEntries(process.argv.slice(2).map(v=>v.replace(/^--/,'').split('=')));
export const parse=f=>JSON.parse(gunzipSync(readFileSync(f)));
const pack=(f,obj)=>{
 const tmp=f+'.partial';writeFileSync(tmp,gzipSync(JSON.stringify(obj),{level:4}));renameSync(tmp,f);
};
const log=record=>console.error(JSON.stringify(record));
export function ownerKey({weekMax,seedList,habit='daily'}){
 return {basis:BASIS,weekMax,seedList,habit,files:deps(OWN_FILES)};
}
function fileOf(root,kind,policy,seed){return resolve(root,kind,policy+'-'+seed+'.json.gz');}
function loadValidated(file,id){
 if(!existsSync(file))return null;
 const obj=parse(file);assert.equal(obj.id,id,'checkpoint inputs changed: '+file);
 return obj;
}
function makeJobs(root,key,stage,filter=()=>true){
 return POLICIES.flatMap((p,i)=>filter(p)?key.seedList.map(seed=>({root,kind:stage,pi:i,policy:p.id,seed,weekMax:key.weekMax,habit:key.habit,ownerId:hash(key)})):[]);
}
async function workerActive(engine,job){
 const [root,pi,seed,weekMax,habit]=[job.root,job.pi,job.seed,job.weekMax,job.habit];
 const f=fileOf(root,'owners',job.policy,seed);
 if(job.kind==='owners'){
  const existing=loadValidated(f,job.ownerId);
  if(existing)return {cached:true,j:job.policy,seed,slots:existing.value.slots.length};
  const value=capture({policy:POLICIES[pi],seed,weekMax,habit:HABITS.find(x=>x.id===habit)});
  assert.equal(value.id,job.policy+'/'+seed);assert.equal(value.final.week,weekMax);
  pack(f,{id:job.ownerId,value});return {cached:false,j:job.policy,seed,slots:value.slots.length,ownerHash:value.ownershipHash};
 }
 return battlePhase(engine,job,loadValidated(f,job.ownerId)?.value);
}
async function pool(jobs,{workers,mode}){
 const cap=Math.min(workers,Math.max(1,availableParallelism()),jobs.length);
 const queue=jobs.map((_,i)=>i);let done=0;
 if(!cap)return [];
 const out=Array(jobs.length);
 await Promise.all(Array.from({length:cap},()=>new Promise((ok,bad)=>{
 const w=fork(new URL(import.meta.url),[],{serialization:'advanced',stdio:['ignore','inherit','inherit','ipc']});
 function schedule(){
  if(queue.length===0){w.send(null);return;}
  const j=mode==='end'?queue.findIndex(i=>existsSync(fileOf(jobs[i].root,'prefix',jobs[i].policy,jobs[i].seed))):
    mode==='prefix'&&jobs[queue[0]].waitReuse?queue.findIndex(i=>existsSync(fileOf(jobs[i].reusePrefix,'prefix',jobs[i].policy,jobs[i].seed))):0;
  if(j<0){setTimeout(schedule,2200);return;}
  const [i]=queue.splice(j,1);w.send({i,job:jobs[i]});
 }
 w.on('message',msg=>{
  if(msg.error){bad(new Error(msg.error));return;}
  if(msg.ready){schedule();return;}
  if(msg.done){ok();return;}
  out[msg.i]=msg.value;done++;
  log({type:'job-written',mode,done,total:jobs.length,...msg.value});
  schedule();
 });
 w.on('error',bad);w.on('exit',code=>{if(code)bad(Error('worker '+code));});w.send({init:true,mode});
 })));
 return out;
}
async function run(o){
 const mode=o.mode??'owners',root=resolve(o.output??'.'),weekMax=Number(o.weeks??780),ns=Number(o.seeds??32),workers=Number(o.workers??(mode==='owners'?3:6));
 assert.ok(Number.isInteger(weekMax)&&weekMax>=13);assert.ok(Number.isInteger(ns)&&ns>=1&&ns<=C_LIFE_SEEDS.length);
 const seedList=C_LIFE_SEEDS.slice(0,ns),key=ownerKey({weekMax,seedList});
 for(const name of ['owners','prefix','end'])mkdirSync(resolve(root,name),{recursive:true});
 const lockPath=resolve(root,'ownership-manifest.json');
 if(existsSync(lockPath))assert.deepEqual(JSON.parse(readFileSync(lockPath,'utf8')),key,'Do not mix ownership manifests.');
 else writeFileSync(lockPath,JSON.stringify(key)+'\n');
 if(mode==='summarize')return aggregate(root,key);
 if(mode==='diagnose')return diagnose(root,key);
 if(mode==='compare'){assert.ok(o['reuse-prefix']);return comparePrefixes(root,resolve(o['reuse-prefix']),key);}
 const selection=p=>!o.only||o.only.split(',').includes(p.id);
 const jobs=makeJobs(root,key,mode,mode==='owners'?selection:p=>p.battle>0&&selection(p)).sort((a,b)=>key.seedList.indexOf(a.seed)-key.seedList.indexOf(b.seed)||a.pi-b.pi);
 if(mode==='prefix'&&o['reuse-prefix'])for(const j of jobs){j.reusePrefix=resolve(o['reuse-prefix']);j.waitReuse=o['wait-reuse']==='1';}
 if(o['job-seed']){assert.ok(seedList.includes(+o['job-seed']));jobs.splice(0,jobs.length,...jobs.filter(j=>j.seed===+o['job-seed']));}
 const out=await pool(jobs,{workers,mode});
 console.log(JSON.stringify({mode,root,ownerId:hash(key),jobs:out.length,cached:out.filter(x=>x.cached).length}));
}
const CORE_FILES=['battle-precision-model.mjs','battle-integrated-candidates.json','battle-dense-curves.mjs','battle-dense-tuning.json','battle-stages.mjs','battle-c-final-stages.mjs'];
const endpointFile='battle-c-final-endpoint-lock.json';
const TOL=1e-7;
const rnd=(n,d=8)=>n==null?null:+n.toFixed(d);
function orderedVec(x){return Object.values(x).reduce((a,b)=>a+b,0);}
function epi(){return {win:0,death:0,timeout:0};}
export function createCursor(){
 return {stage:1,si:0,mi:0,ordinal:0,fail:0,repeats:0,lastBuild:null,lastFailure:null,lastImproved:null,opened:null,episode:null,
  attempts:[],milestones:[],risks:[],unlocks:[],status:'active',counts:epi(),computed:0,cached:0,lastAttempt:null,realBattleMinutes:0,timeReserved:0};
}
function endEpisode(state,next,censored,cause){
 if(!state.episode)return;
 const p=state.episode;
 state.risks.push({...p,endWeek:next,waitWeeksObserved:next-p.failedAt,endedBy:cause,censored});
 state.episode=null;
}
export function walk(track,state,{engine,cap,step=.125,progress=null}){
 assert.ok(state.status==='active'||state.status==='prefix200');
 state.status='active';
 const spacing=track.policy==='casual'?13:8;
 const slots=track.slots,constSeed=track.seed, builds=track.builds;
 const memo=new Map();
 while(state.si<slots.length&&state.stage<=cap){
  const slot=slots[state.si],b=builds[slot.build];
  if(state.lastBuild!==b.combatNo){
   endEpisode(state,slot.week,false,'owned-build-change');
   state.lastBuild=b.combatNo;state.repeats=0;state.lastImproved=slot.week;
  }
  if(state.opened==null)state.opened=slot.week;
  if(state.mi>=slot.moments.length){state.si++;state.mi=0;continue;}
  const realHours=slot.moments[state.mi++];
  state.timeReserved+=.25+3/slot.speed;
  if(state.repeats>0&&(state.repeats>=2||slot.week-state.lastFailure<spacing)){
   if(state.repeats>=2&&state.episode===null)state.episode={stage:state.stage,failedAt:state.lastFailure,build:slot.build};
   continue;
  }
  const stage=state.stage,seed=matchedFightSeed(constSeed,stage,++state.ordinal);
  if(!memo.has(slot.build)){
   const p=b.player;
   memo.set(slot.build,Object.freeze({...p,ranks:Object.freeze({...p.ranks}),items:Object.freeze([...p.items]),gear:Object.freeze({...p.gear})}));
  }
  const r=engine.compute({stage,seed,player:memo.get(slot.build),step,speed:slot.speed});
  assert.ok(r.time>=0&&r.time<=180+TOL&&['win','death','timeout'].includes(r.outcome));
  if(r.computed===false)state.cached++;else state.computed++;
  const attempt={stage,ordinal:state.ordinal,week:slot.week,seed,build:slot.build,outcome:r.outcome,time:rnd(r.time),remaining:r.remaining,hp:rnd(r.healthRatio),secondsToFirstBossImpact:rnd(r.firstBossImpactTime)};
  state.attempts.push(attempt);state.lastAttempt=attempt;state.counts[r.outcome]++;
  state.realBattleMinutes+=.25+r.time/(60*slot.speed);
  if(r.outcome==='win'){
   assert.ok(r.remaining===0&&r.time>=120-TOL&&r.healthRatio>0);
   state.unlocks.push({stage,week:slot.week,build:slot.build,failures:state.fail,time:rnd(r.time),terminalHp:rnd(r.healthRatio)});
   if(goals.includes(stage))state.milestones.push(describeMilestone({stage,week:slot.week,chapter:slot.chapter,realHours,speed:slot.speed,build:b,win:true,time:r.time,hp:r.healthRatio,priorAttempts:state.fail,lastFailure:state.lastFailure,lastImproved:state.lastImproved,stageOpened:state.opened}));
   state.stage++;state.repeats=0;state.fail=0;state.ordinal=0;state.opened=slot.week;state.lastFailure=null;
  } else {state.fail++;state.repeats++;state.lastFailure=slot.week;}
  if(progress&&state.attempts.length%25===0)progress(state);
 }
 if(state.stage>200)state.status='cleared';
 else if(state.stage>cap)state.status='prefix200';
 else if(state.si>=slots.length){state.status='horizon';endEpisode(state,track.final.week,true,'horizon');}
 assert.equal(state.computed+state.cached,state.attempts.length);
 assert.equal(orderedVec(state.counts),state.attempts.length);
 assert.equal(state.unlocks.length,state.stage-1);
 return state;
}
function caseView(track,state){
 const clear=state.stage>200?state.milestones.at(-1):null;
 return {policy:track.policy,seed:track.seed,ownerHash:track.ownershipHash,stageReached:state.stage-1,status:state.status,attemptCounts:state.counts,
  computed:state.computed,reused:state.cached,all80IVWeek:track.marks.allSkillsIV?.week??null,all3IVWeek:track.marks.threeIV?.week??null,
  stage200DeltaAll80IV:clear&&track.marks.allSkillsIV?clear.week-track.marks.allSkillsIV.week:null,
  stage200DeltaAll3IV:clear&&track.marks.threeIV?clear.week-track.marks.threeIV.week:null,
  stage200GearTier:clear?.gear.map(x=>x?.tier??0)??null,
  stage200Clear:clear,lastAttempt:state.lastAttempt,lastMilestone:state.milestones.at(-1)??null,
  pauseSpans:state.risks,milestones:state.milestones,gameplayMinutes:rnd(state.realBattleMinutes),reservedMinutes:rnd(state.timeReserved)};
}
export function buildEncounter(generator,cfg,seed){
 const encounter=generator(cfg,seed),late=cfg.lateAttack;
 if(late)for(const m of encounter.mobs)if(m.at>=late.from)m.attack=Math.round(m.attack*late.ratio);
 return encounter;
}
async function loadEngine(kind){
 const curve=await import('./battle-c-final-stages.mjs');
 const model=await import('./battle-precision-model.mjs');
 const catalog=JSON.parse(read('battle-integrated-candidates.json'));
 const safeRegen=curve.makeFinalCEncounter;
 assert.equal(typeof curve.makeFinalCStage,'function');assert.equal(typeof safeRegen,'function');
 const stagePrefix=Array.from({length:199},(_,p)=>curve.makeFinalCStage(p+1));
 const prefixSpec={basis:BASIS,files:deps(CORE_FILES),prefixTable:hash(stagePrefix),logicStep:.125,attemptPolicy:hash(walk.toString()),seedListDomain:'per-stage per-attempt fixed (matchedFightSeed)'};
 let endpoint=null,spec=null;
 if(kind==='end'||kind==='summarize'){
  const selected=JSON.parse(read(endpointFile));
  const raw=selected.stage??selected.overrides??selected;
  const authorized=['mobHp','mobAttack','bossHp','bossAttack','mobHP','bossHP'];
  endpoint={...curve.makeFinalCStage(200)};
  for(const k of authorized)if(Object.hasOwn(raw,k)){
   const key=k==='mobHP'?'mobHp':k==='bossHP'?'bossHp':k;
   assert.ok(Number.isFinite(raw[k])&&raw[k]>0,'bad endpoint number '+k);
   endpoint[key]=raw[k];
  }
  if(raw.lateAttack){
   const {from,ratio}=raw.lateAttack;
   assert.ok(Number.isFinite(from)&&from>0&&from<120&&Number.isFinite(ratio)&&ratio>0,'invalid endpoint late attack');
   endpoint.lateAttack={from,ratio};
  }
  assert.equal(endpoint.stage,200);assert.equal(endpoint.count,1752);
  spec={...prefixSpec,endpointSource:hash(read(endpointFile)),endpointTable:hash(endpoint),endpoint};
 }
 const stages=stagePrefix.concat(endpoint?[endpoint]:[]);
 const store=new Map();
 return {prefixSpec,endSpec:spec,stages,encounterSource:safeRegen.toString(),compute({stage,seed,player,step,speed}){
  // Exact causal memo only: all model inputs used by this operation are in the key.
  // No outcome interpolation, pooling of unlike equipment, or weaker-event model.
  const k=hash({stage,seed,step,speed,player}),cached=store.get(k);
  if(cached)return {...cached,computed:false};
  const res=model.simulateBattle({encounter:buildEncounter(safeRegen,stages[stage-1],seed),player,catalog,seed,step,speed});
  const core={outcome:res.outcome,time:res.time,remaining:res.remaining,healthRatio:res.healthRatio,firstBossImpactTime:res.firstBossImpactTime??null};
  if(store.size===7000)store.delete(store.keys().next().value);
  store.set(k,core);return {...core,computed:true};
 }};
}
function reuseRecorded(engine,job,owner,prefix){
 if(!job.reusePrefix)return engine;
 const prevBase=job.reusePrefix;
 const evidencePath=resolve(prevBase,'battle-c-final-life-results.json');
 const specFile=resolve(prevBase,'prefix-spec.json');
 const src=existsSync(specFile)?JSON.parse(readFileSync(specFile,'utf8')):JSON.parse(readFileSync(existsSync(evidencePath)?evidencePath:resolve(prevBase,'battle-c-final-life-partial.json'),'utf8')).prefix;
 const prevStages=JSON.parse(readFileSync(resolve(prevBase,'prefix-stage-table.json'),'utf8'));
 assert.equal(hash(prevStages),src.prefixTable,'old stage table must be matched to old evidence');
 assert.equal(readFileSync(resolve(prevBase,'prefix-encounter-source.txt'),'utf8'),engine.encounterSource,'changed encounter generator');
 assert.equal(src.attemptPolicy,engine.prefixSpec.attemptPolicy);
 assert.equal(src.logicStep,engine.prefixSpec.logicStep);
 assert.equal(src.seedListDomain,engine.prefixSpec.seedListDomain);
 for(const [k,h] of Object.entries(src.files))if(k!=='battle-c-final-stages.mjs')assert.equal(engine.prefixSpec.files[k],h,'changed model dependency '+k);
 assert.equal(engine.prefixSpec.basis,src.basis);
 const p=resolve(prevBase,'prefix',job.policy+'-'+job.seed+'.json.gz');
 const id=hash({ownerId:job.ownerId,ownerHash:owner.ownershipHash,spec:src});
 const saved=loadValidated(p,id)??loadValidated(p.replace('.json.gz','.progress.json.gz'),id);
 if(!saved)return engine;
 const exactMilestones=new Map(saved.value.milestones.map(m=>[m.stage,m.combatSeconds]));
 const list=new Map(),speedBySlot=new Map(owner.slots.map(s=>[s.week+'/'+s.build,s.speed]));
 for(const a of saved.value.attempts){
  if(hash(prevStages[a.stage-1])!==hash(engine.stages[a.stage-1]))continue;
  const speed=speedBySlot.get(a.week+'/'+a.build),player=owner.builds[a.build].player;
  assert.ok(Number.isFinite(speed));
  const k=hash({stage:a.stage,seed:a.seed,step:src.logicStep,speed,player});
  const time=a.outcome==='win'?exactMilestones.get(a.stage)??a.time:a.time;
  assert.equal(rnd(time),a.time,'recorded milestone inconsistent with its attempt');
  const row={outcome:a.outcome,time,remaining:a.remaining,healthRatio:a.hp,firstBossImpactTime:a.secondsToFirstBossImpact,computed:false};
  const prior=list.get(k);
  if(prior)assert.deepEqual(prior,row);
  list.set(k,row);
 }
 return {...engine,compute(t){return list.get(hash({stage:t.stage,seed:t.seed,step:t.step,speed:t.speed,player:t.player}))??engine.compute(t);}};
}
async function battlePhase(engine,job,owner){
 assert.ok(owner&&owner.slots.length>0,'missing legal owner slots');
 const dir=job.root,mid=fileOf(dir,'prefix',job.policy,job.seed);
 const rule=hash({ownerId:job.ownerId,ownerHash:owner.ownershipHash,spec:engine.prefixSpec});
 if(job.kind==='prefix'){
  const ready=loadValidated(mid,rule);
  if(ready)return {cached:true,p:job.policy,seed:job.seed,frontier:ready.value.stage-1,actual:ready.value.computed};
  const tmp=mid.replace('.json.gz','.progress.json.gz');
  const prev=loadValidated(tmp,rule)?.value??createCursor();
  const value=walk(owner,prev,{engine:reuseRecorded(engine,job,owner),cap:199,progress(q){pack(tmp,{id:rule,value:q});}});
  pack(mid,{id:rule,value});
  return {cached:false,p:job.policy,seed:job.seed,frontier:value.stage-1,actual:value.computed,usingExactMemo:value.cached,status:value.status};
 }
 assert.equal(job.kind,'end');
 const prefix=loadValidated(mid,rule);
 assert.ok(prefix,'Missing prefix '+job.policy+' '+job.seed);
 const endRule=hash({rule,endpoint:engine.endSpec});
 const endpointBank='end/'+hash(engine.endSpec).slice(0,24);
 mkdirSync(resolve(dir,endpointBank),{recursive:true});
 const end=fileOf(dir,endpointBank,job.policy,job.seed);
 const ready=loadValidated(end,endRule);
 if(ready)return {cached:true,p:job.policy,seed:job.seed,frontier:ready.value.stage-1,actual:ready.value.computed};
 const v=prefix.value,prefixAttempts=v.attempts.length,prefixComputed=v.computed;
 const tmp=end.replace('.json.gz','.progress.json.gz');
 const prev=loadValidated(tmp,endRule)?.value??v;
 const value=prev.status==='horizon'?prev:walk(owner,prev,{engine,cap:200,progress(q){pack(tmp,{id:endRule,value:q});}});
 pack(end,{id:endRule,value,prefixAttempts,prefixComputed});
 return {cached:false,p:job.policy,seed:job.seed,frontier:value.stage-1,status:value.status,actual:value.computed,usingExactMemo:value.cached,
  endpointAttempts:value.attempts.length-prefixAttempts};
}

const stat=a=>{
 const s=a.filter(Number.isFinite).sort((x,y)=>x-y),q=p=>s.length?s[Math.floor(p*(s.length-1))]:null;
 return {n:s.length,min:s[0]??null,p10:q(.1),p50:q(.5),p90:q(.9),max:s.at(-1)??null,mean:s.length?s.reduce((x,y)=>x+y,0)/s.length:null};
};
function wilson(w,n){
 if(!n)return null;
 const p=w/n,z=1.959963984540054,q=1+z*z/n,a=(p+z*z/(2*n))/q,b=z*Math.sqrt((p*(1-p)+z*z/(4*n))/n)/q;
 return [Math.max(0,a-b),Math.min(1,a+b)];
}
function pairedSeedBootstrap(cases,seeds){
 const groups=seeds.map(seed=>cases.filter(c=>c.seed===seed)),n=groups[0].length;
 assert.ok(n&&groups.every(g=>g.length===n));
 const wins=groups.map(g=>g.filter(c=>c.status==='cleared').length),rnd=rand(0x71625ca1),draws=[];
 for(let b=0;b<4096;b++){
  let all=0;for(let i=0;i<groups.length;i++)all+=wins[rnd()%groups.length];
  draws.push(all/(n*groups.length));
 }
 draws.sort((a,b)=>a-b);
 return {low:draws[Math.floor(.025*(draws.length-1))],high:draws[Math.floor(.975*(draws.length-1))],clusters:groups.length,reps:draws.length};
}
function aggregateMilestones(cases){
 return goals.map(stage=>{
  const x=cases.map(k=>k.milestones.find(y=>y.stage===stage)).filter(Boolean);
  return {stage,observed:x.length,observationDenominator:cases.length,arrivalWilson95:wilson(x.length,cases.length),week:stat(x.map(v=>v.week)),time:stat(x.map(v=>v.combatSeconds)),finalHp:stat(x.map(v=>v.remainingHpRatio)),
   activeSkills:stat(x.map(v=>v.activeSkills)),IVActive:stat(x.map(v=>v.activeIV)),items:stat(x.map(v=>v.activeItems)),
   withoutAll80IV:x.filter(v=>v.missingSkillIV>0).length,withoutAll3IV:x.filter(v=>v.missingGearIV>0).length,
   activeWashOnWorn:stat(x.map(v=>v.wearingWashed.reduce((s,t)=>s+t,0))),
   naturalWorn:x.filter(v=>v.gear.every(Boolean)&&v.wearingWashed.every(a=>a===0)).length,
   preClearFailures:stat(x.map(v=>v.priorFailures)),waitSinceOpen:stat(x.map(v=>v.weeksSinceOpen))};
 });
}
function compactOwner(track,state){
 const used=new Set(state?.attempts.map(a=>a.build)??[]),provenance={},rankOrder=Object.keys(track.final.ranks);
 for(const i of used){
  const b=track.builds[i];
  assert.ok(b,'missing build '+i);
  assert.ok(Object.keys(b.player.ranks).length<=64,'illegal skill count');
  assert.ok(b.player.items.length<=40,'illegal item count');
  const rankCode=rankOrder.map(id=>b.ranks[id]).join(''),items=b.player.items,spec=b.player.spec;
  const recreated={ranks:Object.fromEntries(rankOrder.filter((id,j)=>!id.endsWith('N')&&Number(rankCode[j])>0).map(id=>[id,b.ranks[id]])),items,gear:combatInventory(b.gear),spec};
  assert.deepEqual(recreated,b.player,'exact compact loadout');
  provenance[i]={rankCode,items,spec,combatInputSha:hash(recreated),skillRanks:b.skillRanks,gear:b.gear,equipLedger:b.equipLedger,crafted:b.crafted,washes:b.washes};
 }
 const i=track.final.inventory,q=track.final.ledger;
 assert.ok(Math.abs(i.cash-(i.cashProduced-i.cashSpent+q.cash))<1e-4,'cash ledger');
 for(const m of Object.keys(i.materials))assert.ok(Math.abs(i.materials[m]-(i.prod[m]+q.materials[m]+i.refund[m]-i.spent[m]))<1e-4,'material ledger '+m);
 return {id:track.id,seed:track.seed,policy:track.policy,weekMax:track.final.week,marks:track.marks,ownerHash:track.ownershipHash,slots:track.slots.length,
  rankOrder,provenance,final:{ranks:track.final.ranks,story:track.final.story,art:track.final.art.length,gear:track.final.gear,crafted:track.final.crafted,washes:track.final.washes,inventory:i,ledger:q,
   look:track.final.look,home:track.final.home,real:track.final.real,credit:track.final.credit}};
}
// The denominator is actual reach/attempt, not all owners or all weeks.
function summarizeWalls(battles){
 const tracked=[28,74,90,118,120,166,182,184,190,191,194,195,199,200];
 return tracked.map(stage=>{
  const rows=battles.map(b=>({attempts:b.attempts.filter(a=>a.stage===stage),
   spells:b.case.pauseSpans.filter(w=>w.stage===stage),
   unresolved:b.case.stageReached+1===stage&&b.case.status==='horizon'}))
   .filter(b=>b.attempts.length>0);
  const fails=rows.map(b=>b.attempts.filter(a=>a.outcome!=='win'));
  const noWin=rows.filter(b=>b.unresolved);
  const spanCut=n=>rows.filter(b=>b.spells.some(s=>s.waitWeeksObserved>=n)).length;
  const spanCensored=n=>rows.filter(b=>b.spells.some(s=>s.censored&&s.waitWeeksObserved>=n)).length;
  return {stage,attemptedCareers:rows.length,wonCareers:rows.filter(b=>b.attempts.some(a=>a.outcome==='win')).length,
   atLeastTwoFailures:fails.filter(f=>f.length>=2).length,
   careersWithLateDeath:fails.filter(f=>f.some(a=>a.outcome==='death'&&a.time>=90)).length,
   lateDeaths:fails.flat().filter(a=>a.outcome==='death'&&a.time>=90).length,
   timeouts:fails.flat().filter(a=>a.outcome==='timeout').length,
   longestPolicyWaitAtStageWeeks:stat(rows.flatMap(r=>r.spells.map(w=>w.waitWeeksObserved))).max,
   observedWaitAtLeast26:spanCut(26),observedWaitAtLeast52:spanCut(52),
   censoredWaitAtLeast26:spanCensored(26),censoredWaitAtLeast52:spanCensored(52),
   unresolvedAtHorizon:noWin.length};
 });
}
function describeEnds(clears){
 const groupRows=[
  ['full80IV+full3IV',v=>v.missingSkillIV===0&&v.missingGearIV===0],
  ['pre80IV+full3IV',v=>v.missingSkillIV>0&&v.missingGearIV===0],
  ['pre3IV',v=>v.missingGearIV>0],
  ['current-set-never-washed',v=>v.gear.every(Boolean)&&v.wearingWashed.every(a=>a===0)],
  ['career-never-washed',v=>v.careerWashes===0],
  ['firstL200-attempt',v=>v.priorFailures===0]
 ];
 return groupRows.map(([id,valid])=>{
  const selected=clears.filter(r=>valid(r.stage200Clear));
  const x=selected.map(r=>r.stage200Clear);
  return {id,n:x.length,week:stat(x.map(v=>v.week)),ivs:stat(x.map(v=>80-v.missingSkillIV)),
   wornIVs:stat(x.map(v=>3-v.missingGearIV)),items:stat(x.map(v=>v.activeItems)),
   effectiveWashesOnCurrent:stat(x.map(v=>v.wearingWashed.reduce((a,b)=>a+b,0))),
   failuresAt200:stat(x.map(v=>v.priorFailures)),
   weeksFromFull80IV:stat(selected.map(r=>r.stage200DeltaAll80IV)),weeksFromFull3IV:stat(selected.map(r=>r.stage200DeltaAll3IV))};
 });
}
async function aggregate(root,key){
 const endpointExists=existsSync(new URL(endpointFile,import.meta.url));
 const engine=await loadEngine(endpointExists?'summarize':'prefix');
 const j=makeJobs(root,key,'owners'),byOwner=[],byBattle=[],pending=[],views=[];
 for(const box of j){
  const f=fileOf(root,'owners',box.policy,box.seed), track=loadValidated(f,box.ownerId)?.value;
  if(!track){pending.push({phase:'ownership',policy:box.policy,seed:box.seed});continue;}
  let state=null,mid=null,end=null;
  if(track.slots.length){
   const rule=hash({ownerId:box.ownerId,ownerHash:track.ownershipHash,spec:engine.prefixSpec});
   mid=loadValidated(fileOf(root,'prefix',box.policy,box.seed),rule);
   if(mid&&endpointExists){
    const id=hash({rule,endpoint:engine.endSpec});
    end=loadValidated(fileOf(root,'end/'+hash(engine.endSpec).slice(0,24),box.policy,box.seed),id);
   }
   if(!mid)pending.push({phase:'prefix',policy:box.policy,seed:box.seed});
   else if(!end)pending.push({phase:'end',policy:box.policy,seed:box.seed,frontier:mid.value.stage-1});
   state=end?.value??mid?.value??null;
  }
  byOwner.push(compactOwner(track,state));
  if(state){
   const v=caseView(track,state), attempts=state.attempts;
   let stage=1,n=0;
   for(const a of attempts){assert.equal(a.stage,stage);assert.equal(a.ordinal,++n);
    assert.equal(a.seed,matchedFightSeed(track.seed,stage,n));
    if(a.outcome==='win'){assert.equal(a.remaining,0);assert.ok(a.time>=120-TOL);stage++;n=0;}
   }
   assert.equal(v.stageReached,stage-1);
   assert.equal(attempts.length,v.computed+v.reused);
   views.push(v);byBattle.push({policy:box.policy,seed:box.seed,endpointResolved:Boolean(end),prefixResolved:Boolean(mid),attempts,unlocks:state.unlocks,case:v});
  }
 }
 const completed=byBattle.filter(b=>b.endpointResolved), checked=completed.map(b=>b.case), metric=checked.filter(b=>b.status==='cleared');
 const newest=byBattle.map(b=>b.case);
 // Ownership, exact simulator invocations, and reuses are reported independently.
 const eligible=byOwner.filter(x=>x.slots>0);
 const summary={
  controlledOwnerships:byOwner.length,nonfighters:byOwner.length-eligible.length,willingFighters:eligible.length,
  ownershipWeeks:byOwner.reduce((a,b)=>a+b.weekMax,0),expectedFightingCases:POLICIES.filter(x=>x.battle>0).length*key.seedList.length,
  resolvedPrefix:byBattle.length,resolvedEndpoint:completed.length,cleared200:metric.length,cutoffs:checked.length-metric.length,endpointArrivalWilson95:pending.length?null:wilson(metric.length,checked.length),
  endpointSeedCluster95:pending.length?null:pairedSeedBootstrap(checked,key.seedList),
  confirmedAttempts:newest.reduce((a,b)=>a+orderedVec(b.attemptCounts),0),modelComputations:newest.reduce((a,b)=>a+b.computed,0),exactReuses:newest.reduce((a,b)=>a+b.reused,0),
  clear200Week:stat(metric.map(k=>k.stage200Clear.week)),preFull80IV:metric.filter(k=>k.stage200Clear.missingSkillIV>0).length,
  preFull64CombatIV:metric.filter(k=>k.stage200Clear.activeIV<64).length,
  preFullGearIV:metric.filter(k=>k.stage200Clear.missingGearIV>0).length,
  noWashCareerBeforeAll80IV:metric.filter(k=>k.stage200Clear.careerWashes===0&&k.stage200Clear.missingSkillIV>0).length,
  noWashesOnWornBeforeAll80IV:metric.filter(k=>k.stage200Clear.wearingWashed.every(a=>a===0)&&k.stage200Clear.missingSkillIV>0).length,
  noWashCareerClear200:metric.filter(k=>k.stage200Clear.careerWashes===0).length,all40Items:metric.filter(k=>k.stage200Clear.activeItems===40).length,
  endpointWinTime:stat(metric.map(k=>k.stage200Clear.combatSeconds)),endpointWinTerminalHP:stat(metric.map(k=>k.stage200Clear.remainingHpRatio)),
  distribution:aggregateMilestones(checked),observedPrefixDistribution:aggregateMilestones(newest),
  blockedStages:summarizeWalls(completed),observedPrefixWalls:summarizeWalls(byBattle).filter(w=>w.stage<200),endpointClearGroups:describeEnds(metric),
  policies:POLICIES.map(p=>{
   const t=byOwner.filter(b=>b.policy===p.id), all=newest.filter(b=>b.policy===p.id), x=checked.filter(b=>b.policy===p.id),
    done=x.filter(b=>b.status==='cleared');
   return {id:p.id,label:p.label,owners:t.length,noFight:t.filter(k=>!k.slots).length,
    prefix:all.length,resolved:x.length,cleared200:done.length,arrivalWilson95:x.length===t.filter(y=>y.slots>0).length?wilson(done.length,x.length):null,frontier:stat(x.map(v=>v.stageReached)),
    clearWeek:stat(done.map(v=>v.stage200Clear.week)),beforeAll80IV:done.filter(v=>v.stage200Clear.missingSkillIV>0).length,
    beforeAll64CombatIV:done.filter(v=>v.stage200Clear.activeIV<64).length,
    endedBelowIVGear:done.filter(v=>v.stage200Clear.missingGearIV>0).length,
     neverWashedClear200:done.filter(k=>k.stage200Clear.careerWashes===0).length,currentlyWornNeverWashedClear200:done.filter(k=>k.stage200Clear.wearingWashed.every(y=>y===0)).length,
    firstUnresolvedStage:stat(x.filter(r=>r.status!=='cleared').map(v=>v.stageReached+1)),progression:aggregateMilestones(x)};
  })
 };
 const isFinal=byOwner.length===j.length&&pending.length===0&&completed.length===summary.expectedFightingCases;
 const capsule={basis:BASIS,kind:isFinal?'complete':'partial',ownership:key,prefix:engine.prefixSpec,endpoint:engine.endSpec,summary,pending,
   independentNonfitSeeds:key.seedList,
   method:'780週、既有九種策略、每日30分鐘共同視窗；只依可見的既有養成及實際失敗重試；沒有假通關、額外獎勵或全IV強制門檻。逐關經定案時鐘代理計算；時鐘效能不是瀏覽器驗收。',
   raw:{encoding:'gzip/base64 UTF-8 JSON',value:gzipSync(JSON.stringify({byOwner,byBattle}),{level:9}).toString('base64')}};
 const name=resolve(root,isFinal?'battle-c-final-life-results.json':'battle-c-final-life-partial.json');
 writeFileSync(name+'.partial',JSON.stringify(capsule)+'\n');renameSync(name+'.partial',name);
 console.log(JSON.stringify({name,kind:capsule.kind,...summary}));
 return capsule;
}

const phaseOf=t=>t<90?0:t<120?1:2;
async function comparePrefixes(root,oldRoot,key){
 const base=JSON.parse(readFileSync(resolve(oldRoot,'prefix-spec.json'),'utf8'));
 const curr=(await loadEngine('prefix')).prefixSpec;
 assert.notDeepEqual(base,curr,'comparison must use distinct stage banks');
 assert.equal(base.attemptPolicy,curr.attemptPolicy);
 assert.equal(base.seedListDomain,curr.seedListDomain);
 for(const [k,h] of Object.entries(base.files))if(k!=='battle-c-final-stages.mjs')assert.equal(curr.files[k],h,k);
 const oldTable=JSON.parse(readFileSync(resolve(oldRoot,'prefix-stage-table.json'),'utf8'));
 const newTable=JSON.parse(readFileSync(resolve(root,'prefix-stage-table.json'),'utf8'));
 assert.equal(hash(oldTable),base.prefixTable);assert.equal(hash(newTable),curr.prefixTable);
 const changed=newTable.flatMap((c,i)=>hash(c)===hash(oldTable[i])?[]:[c.stage]);
 assert.deepEqual(changed,[184,185]);
 const j=makeJobs(root,key,'prefix',p=>p.battle>0),stages=[183,184,185,186,190,191,194,195,199],rows=[];
 let sameAttempts=0,fromArchive=0,recomputed=0;
 for(const box of j){
  const t=loadValidated(fileOf(root,'owners',box.policy,box.seed),box.ownerId)?.value;
  if(!t)continue;
  const id=spec=>hash({ownerId:box.ownerId,ownerHash:t.ownershipHash,spec});
  const a=loadValidated(fileOf(oldRoot,'prefix',box.policy,box.seed),id(base))?.value;
  const b=loadValidated(fileOf(root,'prefix',box.policy,box.seed),id(curr))?.value;
  if(!a||!b)continue;
  const earlyA=a.attempts.filter(x=>x.stage<184),earlyB=b.attempts.filter(x=>x.stage<184);
  assert.deepEqual(earlyA,earlyB);assert.deepEqual(a.unlocks.filter(x=>x.stage<184),b.unlocks.filter(x=>x.stage<184));
  const summary=(m,s)=>{
   const at=m.attempts.filter(x=>x.stage===s),failed=at.filter(x=>x.outcome!=='win'),win=at.find(x=>x.outcome==='win');
   return {firstWeek:at[0]?.week??null,winWeek:win?.week??null,failed:failed.length,lateDeaths:failed.filter(x=>x.outcome==='death'&&x.time>=90).length,
    waitMax:Math.max(0,...m.risks.filter(x=>x.stage===s).map(x=>x.waitWeeksObserved)),censored:m.status==='horizon'&&m.stage===s};
  };
  sameAttempts+=earlyB.length;fromArchive+=b.cached;recomputed+=b.computed;
  rows.push({policy:box.policy,seed:box.seed,ownerHash:t.ownershipHash,oldHighest:a.stage-1,newHighest:b.stage-1,oldAttempts:a.attempts.length,
   sameBefore184:earlyB.length,newAttempts:b.attempts.length,newComputed:b.computed,newExactlyReused:b.cached,
   stages:stages.map(stage=>({stage,before:summary(a,stage),after:summary(b,stage)}))});
 }
 const metrics=stages.map(stage=>{
  const x=rows.map(r=>r.stages.find(s=>s.stage===stage)),paired=x.filter(r=>r.before.winWeek!==null&&r.after.winWeek!==null);
  const delta=paired.map(r=>r.after.winWeek-r.before.winWeek);
  return {stage,pairedObserved:paired.length,earlier:delta.filter(n=>n<0).length,same:delta.filter(n=>n===0).length,later:delta.filter(n=>n>0).length,
   deltaWeeks:stat(delta),oldRepeat2:x.filter(r=>r.before.failed>=2).length,newRepeat2:x.filter(r=>r.after.failed>=2).length,
   old26:x.filter(r=>r.before.waitMax>=26).length,new26:x.filter(r=>r.after.waitMax>=26).length,
   old52:x.filter(r=>r.before.waitMax>=52).length,new52:x.filter(r=>r.after.waitMax>=52).length};
 });
 const out={basis:BASIS,kind:rows.length===j.length?'complete':'partial',expected:j.length,paired:rows.length,sameAttemptsBefore184:sameAttempts,exactlyReused:fromArchive,
   recomputed,changed,oldSpec:base,newSpec:curr,metrics,rows};
 const name=resolve(root,'battle-c-final-life-seam-'+(out.kind==='complete'?'comparison':'partial')+'.json');
 writeFileSync(name+'.partial',JSON.stringify(out)+'\n');renameSync(name+'.partial',name);
 console.log(JSON.stringify({name,kind:out.kind,paired:out.paired,sameAttemptsBefore184:sameAttempts,exactlyReused:fromArchive,recomputed,metrics}));
}
function traceStats(res){
 const e=res.events??[],mobs={},dealt={},hurtBy={},phases=Array.from({length:3},()=>({bossHurt:0,mobHurt:0,primary:0,summon:0,periodic:0,item:0}));
 for(const x of e){
  const phase=phases[phaseOf(x.t)];
  if(x.type==='spawn')mobs[x.id]={boss:x.boss,type:x.mobType};
  if(x.type==='hit'){
   const k=x.category==='S'?'summon':x.category==='T'?'periodic':x.category==='I'?'item':'primary';
   phase[k]+=x.amount;
   dealt[x.source]=(dealt[x.source]??0)+x.amount;
  }
  if(x.type==='hurt'){
   const a=mobs[x.id],k=a?.boss?'boss':'mob';
   phase[k==='boss'?'bossHurt':'mobHurt']+=x.amount;
   const lab=k+':'+(a?.type??'unknown');hurtBy[lab]=(hurtBy[lab]??0)+x.amount;
  }
 }
 return {topDamage:Object.fromEntries(Object.entries(dealt).sort((a,b)=>b[1]-a[1]).slice(0,10)),hurtBy,phases};
}
async function diagnose(root,key){
 const probe=await loadEngine('summarize'),models=await import('./battle-precision-model.mjs'),
  {makeFinalCStage,makeFinalCEncounter}=await import('./battle-c-final-stages.mjs'), catalog=JSON.parse(read('battle-integrated-candidates.json'));
 const endGroup='end/'+hash(probe.endSpec).slice(0,24),rows=[];
 for(const box of makeJobs(root,key,'owners',p=>p.battle>0)){
  const r=loadValidated(fileOf(root,'owners',box.policy,box.seed),box.ownerId)?.value;
  if(!r)continue;
  const rule=hash({ownerId:box.ownerId,ownerHash:r.ownershipHash,spec:probe.prefixSpec});
  const z=loadValidated(fileOf(root,endGroup,box.policy,box.seed),hash({rule,endpoint:probe.endSpec}))?.value;
  if(z)rows.push({owner:r,state:z});
 }
 const wins=rows.filter(r=>r.state.status==='cleared').map(r=>{
  const m=r.state.milestones.find(k=>k.stage===200),a=r.state.attempts.find(x=>x.stage===200&&x.outcome==='win');
  return {...r,m,a};
 });
 const order=(a,b)=>a.m.week-b.m.week||a.owner.seed-b.owner.seed||a.owner.policy.localeCompare(b.owner.policy);
 const heroes=[
  ['earliest-worn-set-unwashed-before-full-IV',wins.filter(r=>r.m.missingSkillIV>0&&r.m.wearingWashed.every(q=>q===0)).sort(order)[0]],
  ['earliest-no-washing-career-before-full-IV',wins.filter(r=>r.m.missingSkillIV>0&&r.m.careerWashes===0&&r.m.wearingWashed.every(q=>q===0)).sort(order)[0]],
  ['earliest-below-three-IV-gear',wins.filter(r=>r.m.missingGearIV>0).sort(order)[0]],
  ['lowest-hp-full-IV-clear',wins.filter(r=>r.m.fullSkillsAndEquipment).sort((a,b)=>a.m.remainingHpRatio-b.m.remainingHpRatio||order(a,b))[0]]
 ];
 const wall=rows.filter(r=>r.state.status==='horizon'&&r.state.lastAttempt).sort((a,b)=>
  (b.owner.final.week-b.state.opened)-(a.owner.final.week-a.state.opened)||a.owner.seed-b.owner.seed)[0];
 if(wall)heroes.push(['longest-observed-cutoff-wall',{...wall,m:null,a:wall.state.lastAttempt}]);
 const seen=new Set(),samples=[];
 for(const [kind,x] of heroes){
  if(!x)continue;
  const id=x.owner.id+'/'+x.a.stage+'/'+x.a.ordinal;if(seen.has(id))continue;seen.add(id);
  const build=x.owner.builds[x.a.build],cfg=x.a.stage===200?probe.endSpec.endpoint:makeFinalCStage(x.a.stage);
  const e=models.simulateBattle({player:build.player,encounter:buildEncounter(makeFinalCEncounter,cfg,x.a.seed),catalog,
   seed:x.a.seed,step:.125,speed:1,trace:true,timeline:false,healthTrajectory:true});
  // Observer and trace have no authority. Compare outcome, exact time digest, HP, and survivors before interpreting.
  assert.equal(e.outcome,x.a.outcome);assert.equal(rnd(e.time),x.a.time);assert.equal(rnd(e.healthRatio),x.a.hp);assert.equal(e.remaining,x.a.remaining);
  const h=e.healthTrajectory;
  assert.ok(h&&Number.isFinite(h.minHp));
  samples.push({kind,id,policy:x.owner.policy,seed:x.owner.seed,attempt:x.a,ownedBuild:build,milestone:x.m,
    stageConfig:cfg,status:x.state.status,phaseCombat:e.phases,damageChannels:e.damage,eventTotals:e.evt,bossDeath:e.bossDeath,lastMobDeath:e.lastMobDeath,
    health:{...h,minHpRatio:h.minHp/h.maxHp},observed:traceStats(e),nextRelevantWait:x.state.risks.at(-1)??null});
  log({type:'exact-diagnosis',kind,id,terminalHp:e.healthRatio,minHp:h.minHp/h.maxHp});
 }
 // Diagnostics are bounded exact replays of observed attempts, not additional independent lifetimes or endpoint samples.
 const f=resolve(root,'battle-c-final-life-diagnosis.json'),doc={basis:BASIS,checkedCareerCount:rows.length,endpoint:probe.endSpec,
  selection:'predeclared early worn-set-unwashed / early no-washing-career / early lower tier / lowest terminal-HP full IV / horizon wall; exact observed attempts, duplicate cases omitted',
  limitations:'Sources and phase aggregates are observed effects, not proof of counterfactual contribution. Final healthy HP does not imply no earlier danger. No further knowledge granted to player.',
  count:samples.length,samples};
 writeFileSync(f+'.partial',JSON.stringify(doc)+'\n');renameSync(f+'.partial',f);console.log(JSON.stringify({f,cases:rows.length,diagnosticReplays:samples.length}));
}

if(process.send){
 let engine;
 process.on('message',async m=>{
  if(!m){process.send({done:true});process.disconnect();return;}
  try{
   if(m.init){engine=m.mode==='owners'?null:await loadEngine(m.mode);process.send({ready:true});return;}
   process.send({i:m.i,value:await workerActive(engine,m.job)});
  }catch(e){process.send({error:e.stack});}
 });
} else if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 await run(args());
}
