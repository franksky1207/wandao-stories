// Test center ONLY. Fresh disposable in-memory context uses the existing
// authority kernel's skill/item selectors and guards, but never creates a
// battle session, ownership, progression, rewards, or result. All displayed
// HP/damage/kill data are isolated sample values, not formal combat statistics.
import {createContext} from '../engine/model.mjs';
import {skill,item,defaultParams} from '../engine/catalog.mjs';
import {castSkill} from '../engine/skills.mjs';
import {moveActors,distance,contactRange} from '../engine/geometry.mjs';
import {createPresentationBridge} from '../runtime/presentation-bridge.mjs';
import {getProfile,buildFixture} from './fixtures.mjs';
import {scheduleFixtures,combinationLimit} from './studio-schedule.mjs';

const origin={x:.5,y:.85},STEP=.0125,WALK=.1,highHp=1e7;
const rows=[
 [.50,.776,'medium'],[.50,.64,'small'],[.50,.53,'medium'],
 [.39,.70,'medium'],[.61,.70,'medium'],[.39,.58,'small'],[.61,.58,'small'],
 [.26,.53,'large'],[.74,.53,'large'],[.45,.40,'medium'],[.59,.38,'medium'],
 [.50,.26,'large']
];
const point=a=>({x:a.x,y:a.y}),roman=['I','II','III','IV'];
const tierNumber=id=>roman.indexOf(id.split('-')[1])+1;
const linkSkill={
 '01D':'01A-IV','04D':'04A-IV','05D':'05A-IV','06D':'06A-IV','07D':'07A-IV',
 '10D':'10A-IV','12D':'12A-IV','14D':'14A-IV','16D':'16B-IV','18D':'18B-IV',
 '20D':'20A-IV','21D':'21A-IV','22D':'22B-IV','23D':'23A-IV','26D':'26B-IV',
 '27D':'27A-IV','28D':'28A-IV','29D':'29A-IV','30D':'04B-IV','32D':'32A-IV',
 '33D':'33A-IV','35D':'35A-IV','36D':'36A-IV','40D':'40B-IV'
};
const incoming=new Set(['09D','11D','24D']),periodic=new Set(['02D','03D','39D']),
 kills=new Set(['13D','19D','31D','34D','37D']);
const clone=x=>structuredClone(x);
function idSkill(id){return skill(id.split('-')[0],tierNumber(id));}
function getItemSource(id){return linkSkill[id]??(id==='15D'?'01B-I':['01D','25D','33D'].includes(id)?'01A-IV':'01A-I');}
export function makeStudioScene(){
 return {actors:[{id:'player',team:'player',kind:'player',sizeClass:'player',...origin,r:.032,hp:650,maxHp:1000,attack:100,skills:[],items:[],gear:{}},
  ...rows.map(([x,y,sizeClass],i)=>({id:'studio-enemy-'+String(i+1).padStart(2,'0'),kind:'enemy',team:'enemy',sizeClass,x,y,hp:highHp,maxHp:highHp,attack:80,skills:[],items:[],gear:{},planned:false}))]};
}
function durationOfSkill(sk){
 const n=sk.numeric??{},maxDelay=Math.max(0,...sk.segments.map(s=>s.delaySeconds??0));
 return Math.max(2.1,maxDelay+1.25,(n.durationSeconds??0)+1,(n.summon?.lifespanCandidateSeconds??0)+1,
   sk.id==='13A'?5:0,
   // IV core needle can traverse the full remaining reach before its hit tail.
   sk.id==='17B'&&sk.tier===4?maxDelay+(n.range?.reach??sk.range)/(n.projectileSpeed||5.5)+.95:0,sk.id==='31A'?2*sk.cd+maxDelay+1.25:0);
}
function planFor(id,variant){
 const p=getProfile(id);if(!p)throw Error('未知展示效果 '+id);
 if(p.category==='system')return {id,variant,system:true,duration:3,events:[]};
 if(p.category==='skill'){
  const sk=idSkill(id),duration=durationOfSkill(sk);return {id,variant,sk,duration,events:[]};
 }
 const it=item(id),sk=idSkill(getItemSource(id)),duration=Math.max(6,durationOfSkill(sk)+2,
  (it.numeric.ticks??0)*(it.numeric.tickSeconds??0)+durationOfSkill(sk)+1,
  (it.numeric.durationSeconds??0)+durationOfSkill(sk)+1,
  id==='17D'?5*sk.cd+3:0,id==='19D'?5:0);
 return {id,variant,it,sk,duration,events:[]};
}
function rngFor(seed){let s=seed>>>0||1;return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296}}
function validatedVariant(id,variant){const p=getProfile(id);return p?.supportedVariants?.includes(variant)?variant:'default';}
const readyActor=a=>{const {skills,items,gear,attack,...x}=a;return x;};
function sampleFor(entries,{seed=1,mode='simultaneous'}={}){
 const standard=makeStudioScene(),initial=standard.actors.map(clone),raw=[],walk=[],notes=[],jobs=[],explicit=[],player0=initial[0];
  // Branches which require a failed cast, no legal neighbor or boundary are
 // explicitly separated below by using the existing legal representative.
 const closeBoss=entries.some(e=>e.fixture.id==='30D'||e.fixture.variant==='boss');
 const boss=closeBoss||entries.some(e=>e.fixture.id==='SYS-BOSS'||e.fixture.id==='SYS-DEATH');
 const bossSlot=closeBoss?1:10;
 if(boss){const a=initial[bossSlot];a.kind='boss';a.sizeClass='boss';a.r=.06;if(closeBoss)a.y=.74;}
 if(entries.some(e=>e.fixture.variant==='fullHp'))player0.hp=player0.maxHp;
 if(entries.some(e=>incoming.has(e.fixture.id)))player0.hp=340;
 if(entries.some(e=>/^19A-(III|IV)$/.test(e.fixture.id))){
  for(const [i,a] of initial.slice(1).entries())if(a.kind!=='boss'){a.hp=i===0?200:20;a.maxHp=1000;}
 }
 if(entries.some(e=>kills.has(e.fixture.id))){
  const a=initial[1];if(a.kind!=='boss'){a.hp=entries.some(e=>e.fixture.id==='19D')?200:entries.some(e=>e.fixture.id==='34D')?150:20;a.maxHp=1000;}
 }
 const pendingBoss=entries.some(e=>e.fixture.id==='SYS-BOSS')&&!closeBoss&&!entries.some(e=>e.fixture.id==='SYS-DEATH');
 const sceneInitial=pendingBoss?initial.filter((_,i)=>i!==bossSlot):initial;
 const ctx=createContext({seed,params:{...defaultParams,step:STEP,movementBase:.018},actors:sceneInitial,eventSink:e=>raw.push(e),mode:'minimal'});
 const player=ctx.actor('player');
 const primary=()=>ctx.hostiles(player).sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y)||a.id.localeCompare(b.id))[0];
 const addSkill=(sk,a=player)=>{if(!a.skills.some(s=>s.id===sk.id&&s.tier===sk.tier))a.skills.push(sk);};
 const doCast=(sk,a=player)=>{
  addSkill(sk,a);const root=ctx.newRoot(a,sk.id);if(!root)return false;
  const ok=castSkill(ctx,a,sk,root);
  if(ok){ctx.trace({type:'root',actorId:a.id,ownerId:a.id,rootId:root,skillId:sk.id,tier:sk.tier,family:'P'});ctx.hook('cast',{actorId:a.id,ownerId:a.id,skillId:sk.id,tier:sk.tier,rootId:root,family:'P'});}
  else ctx.discardRoot(root);
  return ok;
 };
 const addJob=(t,fn)=>jobs.push({t,fn});
 const nearContact=()=>{
  const t=primary();if(t&&distance(t,player)<=contactRange(t,player,ctx.params.basicGap)+1e-10){const rootId=ctx.newRoot(t,'B');ctx.trace({type:'root',actorId:t.id,ownerId:t.id,rootId,skillId:'B',family:'B'});ctx.damage(t,player,100,{actorId:t.id,ownerId:t.id,rootId,family:'B',kind:'basic',canCrit:false});}
  else if(t)doCast(idSkill('01B-I'),t);
 };
 for(const entry of entries){
  const p=entry.fixture,start=entry.offset+.15;
  if(p.system){
   if(p.id==='SYS-BOSS')addJob(start,()=>{const b=ctx.actor(initial[bossSlot].id)??ctx.addActor(initial[bossSlot]);explicit.push({t:ctx.now,type:'bossEnter',effectId:p.id,module:'V16',targetId:b.id,actorId:b.id,actor:readyActor(ctx.actorView(b)),point:point(b),large:true,team:'enemy',duration:1});});
   else for(const [slot,delay] of [[2,0],[bossSlot,.7]])addJob(start+delay,()=>{const a=ctx.actor(initial[slot].id);if(a?.alive)explicit.push({t:ctx.now,type:'death',effectId:p.id,module:'V12',targetId:a.id,actorId:'player',point:point(a),major:a.kind==='boss',duration:.8,isolatedDeathSample:true});});
   continue;
  }
  if(!p.it){
   // The formal fixture branch remains the explicit exception for a deliberate
   // miss, solo fallback, boundary or premature summon death. See below.
   addJob(start,()=>{if(!doCast(p.sk))notes.push(p.id+'：目前無合法施放（滿血／射程等條件），不假造。')});
   if(p.sk.id==='31A')for(let k=1;k<=2;k++)addJob(start+k*p.sk.cd,()=>doCast(p.sk));
   continue;
  }
  addJob(start-.001,()=>{if(!player.items.some(x=>x.id===p.it.id))player.items.push(p.it);addSkill(p.sk);});
  addJob(start,()=>{
   // Combination may consume a carefully chosen threshold before this item
   // starts. Re-establish only that isolated trigger input, never fabricate
   // the downstream damage, heal, death or item outcome.
   if(entries.length>1&&p.id==='09D')player.hp=340;
   if(entries.length>1&&kills.has(p.id)){const target=primary();if(target?.kind==='enemy'){target.hp=p.id==='19D'?200:p.id==='34D'?150:20;target.maxHp=1000;}}
   if(periodic.has(p.id)){ctx.hook('periodic',{actorId:player.id,ownerId:player.id,itemId:p.id});return;}
   if(incoming.has(p.id)){nearContact();return;}
   doCast(p.sk);
  });
  if(p.id==='15D')addJob(start+.8,()=>ctx.hook('periodic',{actorId:'player',ownerId:'player',itemId:p.id}));
  if(p.id==='17D')for(let k=1;k<=5;k++)addJob(start+k*p.sk.cd,()=>doCast(p.sk));
  if(p.id==='19D')addJob(start+p.sk.cd,()=>doCast(p.sk));
  if(p.id==='08D')addJob(start+.001,()=>{
   for(const a of ctx.hostiles(player)){const v=a.state.itemVulnerability;if(!v||v.expires<=ctx.now)continue;
    explicit.push({t:ctx.now,type:'segment',effectId:'08D',rootId:'08D-status-'+a.id,module:'V14',actorId:'player',targetId:a.id,point:point(a),geometry:{kind:'point',point:point(a)},duration:v.expires-ctx.now,markerOnly:true,previewOnly:true,conditionalPreview:true,kind:'vulnerability',family:'I',team:'player'});
   }
  });
  // A sequential item leaves the sample only after its whole legal lifecycle.
  // No earlier item is allowed to keep proc'ing unrelated later clips.
  addJob(entry.offset+entry.duration,()=>{player.items=player.items.filter(x=>x.id!==p.id);});
 }
 jobs.sort((a,b)=>a.t-b.t);
 const duration=Math.max(2,...entries.map(e=>e.offset+e.duration))+.4;
 let nextWalk=WALK,idx=0;
 while(idx<jobs.length||nextWalk<=duration+1e-9){
  const j=jobs[idx],t=Math.min(j?.t??Infinity,nextWalk<=duration+1e-9?nextWalk:Infinity);if(!Number.isFinite(t))break;
  ctx.runUntil(t);
  // Hold body impacts in the real context; walk through the same geometry
  // and accepted controls. Keep sample movement low enough for inspection.
  if(Math.abs(nextWalk-t)<1e-8){const before=new Map(ctx.living().map(a=>[a.id,point(a)]));moveActors(ctx,WALK);for(const a of ctx.living()){const prev=before.get(a.id);if(prev&&a.kind!=='player'&&Math.hypot(prev.x-a.x,prev.y-a.y)>1e-8)walk.push({t,type:'move',actorId:a.id,targetId:a.id,point:point(a),from:prev,to:point(a),visualMoveType:'walk',team:a.team,duration:0});}nextWalk=Math.round((nextWalk+WALK)*1e8)/1e8;}
  while(idx<jobs.length&&Math.abs(jobs[idx].t-t)<1e-8){jobs[idx++].fn();ctx.runUntil(t);}
 }
 ctx.runUntil(duration);
 // Actual bridge normalizes segments, targets and geometry exactly like combat,
 // with a detached renderer receiver. No audio, no terminal, no committed store.
 const converted=[],receiver={pushCommitted:e=>converted.push(e),stop(){},clear(){},setSpeed(){},setScene(){},update(){},render(){}};
 const bridge=createPresentationBridge({renderer:receiver,actorVisualResolver:()=>({}),now:()=>0});
 bridge.beginBattle('regular',{actors:sceneInitial.map(readyActor)});
 bridge.consume(raw,undefined,{realDeltaSeconds:0});
 const events=[...converted,...walk,...explicit].map(e=>({...e,synthetic:true,previewOnly:true})).sort((a,b)=>a.t-b.t||(a.type==='bossEnter'?-1:b.type==='bossEnter'?1:0));
 for(const e of entries){if(!events.some(x=>x.effectId===e.fixture.id&&x.type!=='cast'))notes.push(e.fixture.id+'：此組合未出現合法觸發，未新增假演出。');}
 // No persistent record or result survives. Damage numbers are explicitly sample
 // only. In combination, a defeated sample target becomes a preview casualty
 // (no real stats); renderer replay restores the initial standard stage.
 const unprocessedQueue=ctx.queue.length;
 ctx.clearFuture();
 return {unprocessedQueue,scene:{actors:sceneInitial.map(readyActor)},events,duration,synthetic:true,isolated:true,fixtureNote:notes.join('；'),description:'標準多敵場景；以同一技能與道具合法選靶、命中、條件、時序產生隔離預覽，不計正式傷害、勝負或進度。'};
}
function oldBranch(id,variant){
 // Preserve the already-audited deliberately negative branch. Named sample
 // participants occupy stable standard-stage slots, not a second copied army.
 const base=makeStudioScene(),f=buildFixture(id,{variant}),actors=f.scene.actors;
 const map=new Map([['player','player']]);let i=0;
 for(const a of actors)if(a.id!=='player'&&['enemy','boss'].includes(a.kind))map.set(a.id,base.actors[++i].id);
 const mapId=k=>map.get(k)??k;
 const mapped=actors.map(a=>({...base.actors.find(x=>x.id===mapId(a.id)),...a,id:mapId(a.id)}));
 const occupied=new Set(mapped.map(a=>a.id));
 let spectators=0;for(const a of base.actors)if(!occupied.has(a.id)){const i=spectators++;mapped.push({...a,x:.12+(i%6)*.145,y:.14+Math.floor(i/6)*.095,previewSpectator:true});}
 // The remaining visible bodies are nonparticipating observers solely for the
 // deliberate negative branch; a single-target/failure cannot gain new targets.
 const events=f.events.map(e=>({...e,actorId:mapId(e.actorId),targetId:mapId(e.targetId),sourceId:mapId(e.sourceId),actor:e.actor?{...e.actor,id:mapId(e.actor.id)}:undefined,previewOnly:true,synthetic:true}));
 return {...f,scene:{actors:mapped},events,synthetic:true,isolated:true,variant,ids:[id],mode:'simultaneous',
  description:'明確合法反例／條件分支；同一標準場景槽位，其餘敵人為非判定觀察背景，不增加命中或正式結算。'};
}
export function buildStudioFixture(ids,{mode='simultaneous',seed=1,variant='default'}={}){
 if(typeof ids==='string')ids=[ids];
 if(!Array.isArray(ids)||!ids.length||ids.length>combinationLimit)throw Error('預覽需1至'+combinationLimit+'項合法效果');
 const unique=[...new Set(ids)];
 const branch=unique.length===1?validatedVariant(unique[0],variant):'default';
 if(branch!=='default'&&['miss','solo','wall','earlyDeath'].includes(branch))return oldBranch(unique[0],branch);
 const plans=unique.map(id=>planFor(id,branch));
 const schedule=scheduleFixtures(plans,mode,rngFor(seed));
 const out=sampleFor(schedule.entries,{seed,mode});
 return {...out,effectId:unique.length===1?unique[0]:undefined,ids:unique,variant:branch,mode,
  plan:schedule.entries.map(e=>({id:e.fixture.id,start:e.offset,duration:e.duration}))};
}
