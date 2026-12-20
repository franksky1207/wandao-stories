/** 第十批唯讀候選模型：正式規則＋明示的玩家政策／現實時間假設，非遊戲實作。 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {availableParallelism} from 'node:os';
import {createHash} from 'node:crypto';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {MATERIALS,OFFICIAL_CYCLE,sealedRound,createState,settleOutcome,checkDocument} from './contest-final.mjs';

const load=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const source=load('../../遊戲玩法構想.md'), sealed=load('../../研習數值系統研究.md');
const rows=s=>s.split('\n').filter(l=>l.startsWith('|')).map(l=>l.split('|').slice(1,-1).map(w=>w.trim()));
export const AXES=['推理','感知','操控','構造','轉化','生命','精神','時序','協調','策略'];
const idx=w=>AXES.indexOf(w);
const SCH=rows(sealed).filter(r=>/^\d\d$/.test(r[0])&&r.length===4).map(([id,name,primary,other])=>({id,name,v:AXES.map(x=>x===primary?3:other.split('、').includes(x)?1:0)}));
const AUTH=rows(sealed).filter(r=>/^\d\d[ABN]$/.test(r[0])).map(([id,school,name,a,b])=>({id,school,name,need:[a,b].filter(w=>w!=='—').map(idx)}));
const SHORT=Object.fromEntries(AUTH.map(({id,need})=>[id,need])), IDs=AUTH.map(a=>a.id), ACT=IDs.filter(id=>!id.endsWith('N'));
const ART=SCH.map(s=>s.id+'D'), routes=[...IDs,...ART], materials=Object.values(MATERIALS).flat();
const MID=Object.fromEntries(materials.map(m=>[m,AUTH.find(a=>a.name===m+'生產')?.id]));
const CRAFT=[['20N','20D','武器','W'],['23N','23D','防具','A'],['27N','27D','飾品','X']];
const D=id=>id.slice(0,2)+'D', weights=[1,1.5,2,2.5], limits=[40,120,360,1080], clocks=[4,13,52,156,260,520,1040,2600,5200];
const MAT=[2.5,10,20,40,80], CASH=[100,400,800,1600,3200], WASH=[20,30,50,80,120];
const GEAR=JSON.parse(load('./combat-candidates.json')).gear.detail;
const gearById=Object.fromEntries(GEAR.map(row=>[row.id,row]));
const checked=checkDocument(source);
assert.ok(checked && /40／120／360／1,080/.test(source) && /每次離線最多12小時/.test(source) && /12／10／8／5／3／2/.test(source) && /返還原始製作配方各項材料的40%/.test(source));
assert.equal(SCH.length,40);assert.equal(AUTH.length,80);assert.equal(ACT.length,64);assert.equal(routes.length,120);
assert.ok(AUTH.every(a=>a.need.length>=1&&a.need.length<=2&&a.need.every(i=>i>=0)));
assert.ok(materials.every(k=>MID[k]));
const MISSING=Object.fromEntries(materials.map(m=>[m,0]));
const clone=x=>structuredClone(x);
const sum=a=>a.reduce((s,x)=>s+x,0), eps=1e-6;
export const lifeHorizon=5200;
const ACH=['firstBattleSkill','firstAnySkill','firstTierII','firstTierIII','firstTierIV','allSkillsIV','storiesAll','firstArtifact','artifactsAll','firstGear','gearFull','threeIV','firstPremium','firstWash','firstTrophy','firstCrown','firstWin','battle50','battle100','battle150','battle200','firstCosmetic','allLooks','allHousing','allCosmetics'];
const Wg=['20N','23N','27N','21N'], Eg=['31N','31A'], Bg=['25A','01B','11A','09A','38B','20A','36B','40B','07B','24B','06A','39A','16A','12A','13A','33A','30A','29B'];
const mg=Object.values(MID);
const order=(...a)=>[...new Set(a.flat())];
/** Policies are voluntary timing/activity preferences; no game limits. Different visible focus/priorities, not player-specific combat buffs. */
export const POLICIES=[
 {id:'balanced',label:'均衡型',starts:order(Bg.slice(0,5),Wg,Eg,mg),story:.50,battle:2,gear:1,wash:1,shop:1,contest:1,art:1},
 {id:'battle',label:'戰鬥型',starts:order(Bg,Wg,mg),story:.57,battle:5,gear:1,wash:2,shop:0,contest:.3,art:2},
 {id:'study',label:'研習型',starts:order(Bg.slice(0,2),Eg,Wg),story:.24,battle:0,gear:0,wash:0,shop:0,contest:1,art:0},
 {id:'story',label:'故事型',starts:order(Bg.slice(0,1)),story:.85,battle:0,gear:0,wash:0,shop:0,contest:.3,art:0},
 {id:'gear',label:'裝備型',starts:order(Wg,mg,Bg.slice(0,5)),story:.50,battle:2,gear:3,wash:3,shop:0,contest:.6,art:2},
 {id:'collection',label:'收藏型',starts:order(Eg,Bg.slice(0,1)),story:.50,battle:0,gear:0,wash:0,shop:3,contest:.8,art:3},
 {id:'contest',label:'競賽型',starts:order(Bg.slice(0,1),Eg),story:.15,battle:0,gear:0,wash:0,shop:1,contest:1,art:0},
 {id:'casual',label:'隨興型',starts:order(Bg.slice(0,1)),story:.58,battle:1,gear:1,wash:0,shop:1,contest:.5,art:0},
 {id:'optimize',label:'最佳化型',starts:order(Bg.slice(0,5),Wg,Eg,mg,Bg),story:.55,battle:5,gear:2,wash:3,shop:2,contest:1,art:3}
];
export const HABITS=[
 {id:'daily',label:'每日一次 30 分鐘',sessions:d=>[[8*60,30]]},
 {id:'twice',label:'每日兩次，各 45 分鐘',sessions:d=>[[8*60,45],[20*60,45]]},
 {id:'weekend',label:'週末兩天各一次 60 分鐘',sessions:d=>d%7>=5?[[10*60,60]]:[]}
];
const START_SEED=2026122023;
const mix=(a,b)=>{let t=(a^Math.imul(b,0x9e3779b1))>>>0;t=Math.imul(t^(t>>>16),0x21f0aaad);t=Math.imul(t^(t>>>15),0x735a2d97);return (t^(t>>>15))>>>0};
const rng=s=>()=>{let t=s=(s+0x6D2B79F5)|0;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
export function rollQuality(r){
 let z;do{z=Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());}while(Math.abs(z)>3);
 return 1+z/12;
}
const DISCOUNT=.75;
const gearPreference={dmg:1.3,typ:.86,crit:1.03,critd:.83,mob:.88,boss:1.08,hp:1.3,hpp:1.3,regen:.9,dodge:.85,onkill:.75,cd:1.3,qty:1.3,area:1.07,dur:.9,speed:.60,reach:.85,dotrate:1.04,summonrate:1.04};
export function craftDraw({kind,tier,main,r}){
 const matched=GEAR.filter(x=>x.kind===kind);
 assert.ok(Number.isInteger(tier)&&tier>=1&&tier<=4&&matched.some(x=>x.id===main&&x.pool.includes('主')));
 const available=matched.filter(x=>x.pool.includes('副')).map(x=>x.id);
 for(let j=0;j<tier;j++){const i=j+Math.floor(r()*(available.length-j));[available[i],available[j]]=[available[j],available[i]];}
 const rolls=[main,...available.slice(0,tier)].map((id,i)=>({id,q:rollQuality(r),main:i===0}));
 return {tier,kind,rolls};
}
function gearScore(g,bossBias=false){
 return weights[g.tier-1]*sum(g.rolls.map(({id,q,main})=>q*(gearPreference[id]??1)*(main?2:1)*(id==='boss'&&bossBias?1.1:1)));
}
export const gearValue=g=>g.rolls.map(({id,q,main})=>[id,q*weights[g.tier-1]*(id==='hp'?200:gearById[id].b*(main?2:1))]);
export const combatInventory=a=>{
 const out={};for(const g of a){if(!g)continue;for(const [id,q] of gearValue(g))out[id]=(out[id]??0)+q;}
 return out;
};
export const scaledSpeed=levels=>levels>=1200?5:levels>=480?4:levels>=120?3:2;
export const idleCredit=(minutes,online=false)=>Math.max(0,online?minutes:Math.min(minutes,720))/60;
const combatCost=speed=>.25+3/speed; // Reserve worst case; actual playback is debited using terminal clock.
const REAL={storyDay:4,studyDay:1.5,competition:.75,shop:.08,craft:.12,wash:.12}; // Candidate real interaction minutes, not playtest.
function trialSeed(i){return mix(START_SEED,i+1)}
let BattleModule=null,StagesModule=null;
async function battles(allowOld) {
 if(allowOld){
  const old=await import('./battle-third-model.mjs');return {
   simulateBattle:old.simulateBattle,makeEncounter:(stage)=>({boss:{hp:300+15*stage,attack:14+stage/4},mobs:Array.from({length:9+Math.floor(stage/6)},(_,i)=>({at:i*117/(9+Math.floor(stage/6)),hp:95+stage*4,attack:11+stage/8}))}),evidence:'DRY-RUN_ONLY_old_proxy'};
 }
 BattleModule??=await import('./battle-integrated-model.mjs');
 StagesModule??=await import('./battle-stages.mjs');
 assert.equal(typeof BattleModule.simulateBattle,'function');assert.equal(typeof StagesModule.makeEncounter,'function');
 const candidate=JSON.parse(load('./battle-integrated-candidates.json'));
 return {simulateBattle:args=>BattleModule.simulateBattle({...args,catalog:candidate}),makeEncounter:StagesModule.makeEncounter,evidence:'current-integrated-battle-and-stages'};
}
const queue=(p)=>{
 const a=order(p.starts,IDs);
 const milestones=(xs,t)=>xs.map(id=>({id,target:t*10}));
 const linked=(d)=>IDs.filter(id=>D(id)===d);
 const taskArt=d=>[...milestones(linked(d),3),{id:d,target:40}];
 if(p.id==='story')return [...routes.map(id=>({id,target:40}))];
 const urgent=(p.id==='collection'?['31D']:p.id==='gear'?['20D','23D','27D','21D']:p.id==='optimize'?['31D','20D','23D','27D','21D']:[]);
 return [...milestones(a.slice(0,Math.min(p.starts.length,8)),1),...urgent.flatMap(taskArt),
  ...(p.art>0?milestones(a.slice(0,12),2):[]),...milestones(a,1),...milestones(a,2),...milestones(a,3),
  ...ART.flatMap(taskArt),...milestones(a,4)];
};
const costs=(q,mats,art)=>mats.map(m=>q*(art.has(D(MID[m]))?DISCOUNT:1));
const homes=[12,10,8,5,3,2].flatMap((n,i)=>Array.from({length:n},()=>20000*2**i));
const WASHM=MATERIALS['洗煉'];
export function simulateLife({profile,habit,seed,weeksMax=lifeHorizon,engine,curve='mix',combatEvery:nullVal=null,onBattleSlot=null,onOutcome=null,attemptSeed=null,logicStep=.25,maxUnchangedFailures=null}){
 const p=profile,h=habit;
 const e0=mix(seed,913), e1=mix(seed,931), e2=mix(seed,929),rStudy=rng(e0),rPolicy=rng(e1),rGear=rng(e2);
 const ledger=createState(), rights=Object.fromEntries(routes.map(k=>[k,0])), ranks=Object.fromEntries(IDs.map(k=>[k,0])), stats=AXES.map(()=>0),art=new Set();
 const needsChoice=queue(p), life={first:Object.fromEntries(ACH.map(a=>[a,null])),snapshots:[],firstClears:[],lastFight:null,policy:p.id,habit:h.id,seed};
 const inv={cash:0,materials:{...MISSING},prod:{...MISSING},spent:{...MISSING},refund:{...MISSING},cashProduced:0,cashSpent:0};
 const gear=[null,null,null], equipLedger=[null,null,null];
 let cachedCombat=null,battleRevision=0,attemptedRevision=-1,repeatFails=0;
 let phase=null, week=0,real=0,online=0,credited=0,offlineLost=0,sessions=0,story=0,study=0,cleared=0,attempt=0,fought=0,maxQuiet=0,quiet=0,stamp=0,rankPoints=0,
   chapter=0,lastFailWeek=-999,playedSeconds=0,lastFailedStage=0,drawn=0,crafted=0,washes=0,look=0,home=0,clock=0,
   milestoneIndex=0,seq='',prevProgress=0;
 const failCauses={death:0,timeout:0}, stageAttempts=attemptSeed?new Map():null;
 const setFirst=(id)=>{if(life.first[id]==null)life.first[id]={week,hour:real/60};};
 function produce(dt,active){
  if(dt<=0)return;
  const k=idleCredit(dt,active);credited+=k;real+=dt;
  if(active)online+=dt/60;else offlineLost+=dt/60-k;
  const cash=CASH[ranks['31N']]*k;inv.cash+=cash;inv.cashProduced+=cash;
  for(const m of materials){const val=k*MAT[ranks[MID[m]]];inv.materials[m]+=val;inv.prod[m]+=val;}
 }
 function activate(){
  let nextPoints=0;
  for(const id of IDs){
   const available=Math.floor(rights[id]/10), v=Math.min(...SHORT[id].map(i=>stats[i]));
   const k=Math.min(available,v>=1080?4:v>=360?3:v>=120?2:v>=40?1:0);
   if(ranks[id]<k){
    setFirst('firstAnySkill'); if(!id.endsWith('N'))setFirst('firstBattleSkill');
    for(let j=Math.max(2,ranks[id]+1);j<=k;j++)setFirst(['','','firstTierII','firstTierIII','firstTierIV'][j]);
   }
   ranks[id]=k;nextPoints+=k;
  }
  if(nextPoints!==rankPoints){cachedCombat=null;battleRevision++;}
  rankPoints=nextPoints;
  for(const id of ART)if(!art.has(id)&&rights[id]===40&&IDs.filter(k=>D(k)===id).every(k=>ranks[k]>=3)){art.add(id);setFirst('firstArtifact');cachedCombat=null;battleRevision++;}
  if(rankPoints===320)setFirst('allSkillsIV');if(art.size===40)setFirst('artifactsAll');
 }
 // All goals use known unlock/owned stats, never future battle/loot or NPC draws.
 function nextStudy(){
  let target=null;
  for(const {id,target:k} of needsChoice){
   if(id.endsWith('D'))continue;
   const t=limits[Math.min(Math.floor(k/10),Math.floor(rights[id]/10))-1];
   if(t!==undefined&&SHORT[id].some(j=>stats[j]<t)){target={id,t};break;}
  }
  const deficits=AXES.map(()=>0), forecast=AXES.map(()=>0);
  if(target) for(const j of SHORT[target.id])deficits[j]=Math.max(0,target.t-stats[j]);
  // Only thresholds and axes of the publicly described upcoming four editions are used.
  if(p.contest>0){
   for(let j=0;j<4;j++){
    const event=OFFICIAL_CYCLE[(week-1+j)%13],q=ledger.Q[event.id];
    for(const k of event.indices)forecast[k]+=Math.max(0,Math.min(54,q*1.35+22-stats[k]))*(1/(j+1));
   }
  }
  if(p.id==='casual'&&rPolicy()<.65)return SCH[Math.floor(rPolicy()*SCH.length)];
  const rarity=AXES.map((_,i)=>1/(1+stats[i]/200)), w=p.id==='contest'?1.2:p.id==='study'?.45:.13;
  let best=null,gain=-Infinity;
  for(const c of SCH){
   let val=0;
   for(let i=0;i<10;i++)val+=(target?Math.min(deficits[i],6*c.v[i]):0)+w*c.v[i]*forecast[i]/10+.18*c.v[i]*rarity[i];
   if(val>gain){best=c;gain=val;}
  }
  return best;
 }
 function beginWeek(){
  assert.ok(week<weeksMax);
  week++;
  while(milestoneIndex<needsChoice.length&&rights[needsChoice[milestoneIndex].id]>=needsChoice[milestoneIndex].target)milestoneIndex++;
  const stagger=chapter<20||story/(week-1||1)<p.story;
  let mode=chapter<4800&&stagger?'story':'study';
  if(p.id==='casual'&&chapter>=20&&chapter<4800) mode=rPolicy()<p.story?'story':'study';
  if(p.id==='optimize'&&chapter>=20&&chapter<4800&&rankPoints<320&&needsChoice.slice(milestoneIndex,milestoneIndex+2).some(t=>SHORT[t.id]?.some(i=>stats[i]<limits[Math.floor(t.target/10)-1]))&&week%3===0)mode='study';
  phase={mode,day:0,free:[],studyDaysEffective:0,reservedStudy:mode==='study'?nextStudy():null};
  if(mode==='story')story++;else study++;
 }
 function storyDay(){
  for(let i=0;i<5&&chapter<4800;i++){
   while(milestoneIndex<needsChoice.length&&rights[needsChoice[milestoneIndex].id]>=needsChoice[milestoneIndex].target)milestoneIndex++;
   const approach=needsChoice[milestoneIndex]?.id;
   assert.ok(approach&&rights[approach]<40);
   assert.ok(Object.hasOwn(rights,approach));rights[approach]++;chapter++;
  }
  if(chapter===4800)setFirst('storiesAll');
 }
 function settleContest(enter){
  const event=OFFICIAL_CYCLE[(week-1)%13], attend=enter&&rPolicy()<p.contest;
  const v=event.indices.map(i=>stats[i]), Q=ledger.Q[event.id];
  const result=sealedRound({stats:v,Q,attend,week,eventId:event.id,seed:mix(seed,42312)});
  const out=settleOutcome({state:ledger,week,event,result});
  assert.ok(out.applied);const q=result.place;
  seq+=String(q);inv.cash+=out.reward.cash;
  assert.equal(out.reward.cash,Math.max(0,q-1)*3200);assert.equal(out.reward.perMaterial,Math.max(0,q-1)*80);
  for(const m of out.reward.materialNames)inv.materials[m]+=out.reward.perMaterial;
  if(q>=2)setFirst('firstTrophy');if(q===5)setFirst('firstCrown');
  if(q>=2)stamp++;
 }
 const can=(mm,cc)=>mm.every((m,i)=>inv.materials[m]+1e-8>=cc[i]);
 function consume(mm,cc){assert.ok(can(mm,cc));for(let i=0;i<mm.length;i++){inv.materials[mm[i]]-=cc[i];inv.spent[mm[i]]+=cc[i];}}
 function refund(slot,g){
  for(const m of MATERIALS[CRAFT[slot][2]]){const q=.4*40*g.tier;inv.refund[m]+=q;inv.materials[m]+=q;}
 }
 function recordGear(g,i){
  if(!life.first.firstGear)setFirst('firstGear');
  if(gear.filter(Boolean).length===3)setFirst('gearFull');
  if(gear.every(x=>x?.tier===4))setFirst('threeIV');
  if(g.rolls.some(t=>t.q>1.19))setFirst('firstPremium'); // Research high roll, not official quality class.
  stamp++;cachedCombat=null;battleRevision++;
 }
 function make(slot){
  const [id,box,materialType,kind]=CRAFT[slot], tier=ranks[id];
  if(!tier||(!p.gear))return false;
  const old=gear[slot], regular=p.gear>=2&&week%((p.gear===3)?4:8)===0&&(!old||old.rolls.some(x=>x.q<1.103));
  if(old&&tier<=old.tier&&!regular)return false;
  const mats=MATERIALS[materialType], c=costs(40*tier,mats,art);
  if(!can(mats,c))return false;
  const main=kind==='W'?'dmg':kind==='A'?'hp':p.id==='battle'?'qty':'cd', args={kind,tier,main,r:rGear};
  assert.ok(c.every(v=>v>.4*40*tier));consume(mats,c);crafted++;
  const a=craftDraw(args), b=art.has(box)?craftDraw(args):null;drawn+=b?2:1;
  const choose=b&&gearScore(b)>gearScore(a)?b:a;
  if(!old||tier>old.tier||gearScore(choose)>gearScore(old)){gear[slot]=choose;
   if(onBattleSlot||onOutcome)equipLedger[slot]={craftedAt:week,quality:choose.rolls.map(x=>x.q),washAttempts:0,washImprovements:0};
   if(old)refund(slot,old);recordGear(choose,slot);}
  else refund(slot,choose);
  return true;
 }
 function wash(slot){
  const old=gear[slot];
  if(!p.wash||!old||ranks['21N']<old.tier||week%p.wash!==0||old.rolls.every(t=>t.q>=1.14))return false;
  const locked=new Set(old.rolls.map((t,i)=>t.q>=1.1?i:-1).filter(i=>i>=0).slice(0,old.tier)), c=costs(WASH[locked.size],WASHM,art);
  if(!can(WASHM,c))return false;
  consume(WASHM,c);washes++;setFirst('firstWash');
  if(onBattleSlot||onOutcome)equipLedger[slot].washAttempts++;
  const draw=()=>({...old,rolls:old.rolls.map((t,i)=>locked.has(i)?t:{...t,q:rollQuality(rGear)})});
  const options=[old,draw(),...(art.has('21D')?[draw()]:[])],best=options.reduce((a,b)=>gearScore(b)>gearScore(a)?b:a);
  if(best!==old){gear[slot]=best;if(onBattleSlot||onOutcome)equipLedger[slot].washImprovements++;recordGear(best,slot);}
  return true;
 }
 function shop(){
  if(!p.shop||look+home>=160)return false;
  let category=look<120&&(home===40||look<(home+1)*3||home===0);
  const lookCost=2000*(look%3===2?3:1), homeCost=homes[home];
  if(!category&&home<40&&look<120&&(homeCost>inv.cash&&lookCost<inv.cash))category=true;
  const q=(category?lookCost:homeCost)*(art.has('31D')?DISCOUNT:1);
  if(inv.cash+1e-8<q)return false;
  assert.ok(Number.isFinite(q));
  inv.cash-=q;inv.cashSpent+=q;stamp++;
  if(category)look++;else home++;
  setFirst('firstCosmetic');if(look===120)setFirst('allLooks');if(home===40)setFirst('allHousing');if(look+home===160)setFirst('allCosmetics');
  return true;
 }
 function combatSnapshot(){
  return {ranks:Object.fromEntries(ACT.filter(id=>ranks[id]).map(id=>[id,ranks[id]])),items:[...art],gear:combatInventory(gear),spec:'直擊'};
 }
 function observedBuild(){return {player:combatSnapshot(),skillRanks:[1,2,3,4].map(t=>IDs.filter(id=>ranks[id]===t).length),ranks:{...ranks},gear:clone(gear),equipLedger:clone(equipLedger),crafted,washes};}
 function fight(){
  if(!p.battle||cleared>=200||!ACT.some(id=>ranks[id]))return 0;
  if(onOutcome&&!cachedCombat)cachedCombat=combatSnapshot();
  const revision=onOutcome?JSON.stringify(cachedCombat):battleRevision;
  const unchanged=lastFailedStage===cleared+1&&attemptedRevision===revision;
  // Voluntary strategy: after observed repeated failures on the same setup wait for a real build change.
  if(unchanged&&(repeatFails>=(maxUnchangedFailures??(p.id==='casual'?3:6))||week-lastFailWeek<(nullVal??(p.id==='casual'?13:4))))return 0;
  if(!unchanged)repeatFails=0;
  const stage=cleared+1,speed=scaledSpeed(chapter);
  const own=stageAttempts?(stageAttempts.get(stage)??0)+1:0;
  if(stageAttempts)stageAttempts.set(stage,own);
  const roll=attemptSeed?attemptSeed(seed,stage,own):mix(seed,671+attempt), encounter=engine.makeEncounter(stage,roll,curve);
  if(!cachedCombat)cachedCombat=combatSnapshot();
  const res=engine.simulateBattle({player:cachedCombat,encounter,seed:roll,step:logicStep,speed});
  assert.ok(res.time>=0&&res.time<=180&&['win','timeout','death'].includes(res.outcome));
  attempt++;fought++;playedSeconds+=res.time;
  attemptedRevision=revision;
  if(/^win$/.test(res.outcome)){assert.ok(res.time>=120&&res.remaining===0);cleared++;life.firstClears.push(week);stamp++;setFirst('firstWin');if([50,100,150,200].includes(cleared))setFirst('battle'+cleared);}
  else {lastFailWeek=week;lastFailedStage=stage;repeatFails++;failCauses[res.outcome]++;}
  life.lastFight={stage,week,seconds:res.time,outcome:res.outcome,healthRatio:res.healthRatio};
  if(onOutcome)onOutcome({week,stage,chapter,realMinutes:real,speed,build:observedBuild(),outcome:res.outcome,time:res.time,lifeRatio:res.healthRatio,remaining:res.remaining});
  return .25+res.time/60/speed;
 }
 const tcounts=()=>[0,1,2,3].map(i=>sum(ledger.trophies.map(t=>t.counts[i])));
 function snapshot(){
  return {week,realHours:real/60,creditedHours:credited,offlineLost,onlineHours:online,sessions,studyWeeks:study,storyWeeks:story,stats:stats.slice(),story:chapter,
   skillRanks:[1,2,3,4].map(t=>IDs.filter(id=>ranks[id]===t).length),battleRanks:[1,2,3,4].map(t=>ACT.filter(id=>ranks[id]===t).length),
   artifactOwned:ART.filter(id=>rights[id]===40).length,artifactActive:art.size,
   gear:clone(gear),material:clone(inv.materials),cash:inv.cash,look,home,
   contests:tcounts(),contestAttempts:seq.length-(seq.match(/0/g)?.length??0),battle:cleared,fought,crafted,washes,maxQuiet,
   realBattleMinutes:clock,gameBattleSeconds:playedSeconds,alternateLootDraws:drawn-crafted };
 }
 for(let day=0;week<weeksMax||phase;day++){
  assert.ok(day<weeksMax*85,'session schedule never advanced');
  for(const [start,mins] of h.sessions(day)){
   if(week>=weeksMax&&!phase)break;
   const open=day*1440+start;
   if(open<real-1e-7)throw new Error('schedule overlap');
   produce(open-real,false);sessions++;
   const close=open+mins;
   while(real+1e-7<close&&(week<weeksMax||phase)){
    if(!phase)beginWeek();
    let left=close-real;
    if(phase.day<6){
     const d=phase.mode==='study'?REAL.studyDay:REAL.storyDay;
     if(left+eps<d)break;
     produce(d,true);
     phase.day++;
     if(phase.mode==='story'){storyDay();activate();}
     else{
      phase.studyDaysEffective+=rStudy()<.10?2:1;
      if(phase.day===6){
       for(let i=0;i<10;i++)stats[i]+=phase.studyDaysEffective*phase.reservedStudy.v[i];
       activate();
      }
     }
     continue;
    }
    if(!phase.initFree){
     phase.initFree=true;phase.free=[['contest']];
     if(p.gear)for(const slot of [0,1,2])phase.free.push(['craft',slot],['wash',slot]);
     for(let i=0;i<p.shop;i++)phase.free.push(['buy']);
     for(let i=0;i<p.battle;i++)phase.free.push(['fight']);
    }
    if(!phase.free.length){
     const progress=stamp+rankPoints+chapter+art.size;
     quiet=progress===prevProgress?quiet+1:0;maxQuiet=Math.max(maxQuiet,quiet);prevProgress=progress;
     if(clocks.includes(week)||week===weeksMax)life.snapshots.push(snapshot());
     phase=null;continue;
    }
    const [type,i]=phase.free[0];
    if(type==='fight'&&cleared<200&&ACT.some(id=>ranks[id])){
     const budget=combatCost(scaledSpeed(chapter));
     if(left+eps<budget)break;
     if(onBattleSlot){
      // Controlled matched experiment, not an in-game restriction; charge the
      // same window with or without an actual attempt, so real-time resources
      // and research outcomes cannot drift between difficulty curves.
      onBattleSlot({week,chapter,realMinutes:real,speed:scaledSpeed(chapter),build:observedBuild()});
      produce(budget,true);
     } else {
      const dt=fight();if(dt){produce(dt,true);clock+=dt;}
     }
    } else if(type==='contest'){
      const attend=p.contest>0;
      if(attend&&left+eps<REAL.competition)break;
      if(attend)produce(REAL.competition,true);
      settleContest(attend);
    } else if(type==='craft'||type==='wash'||type==='buy'){
      const dt=REAL[type==='buy'?'shop':type];
      if(left+eps<dt)break;
      if(type==='craft'?make(i):type==='wash'?wash(i):shop())produce(dt,true);
    }
    phase.free.shift();
   }
   if((week<weeksMax||phase)&&real<close)produce(close-real,true);
  }
 }
 assert.equal(story+study,weeksMax);assert.equal(seq.length,weeksMax);assert.equal(chapter,sum(Object.values(rights)));assert.equal(cleared,life.firstClears.length);assert.equal(attempt,cleared+sum(Object.values(failCauses)));
 assert.ok(Object.values(rights).every(n=>n>=0&&n<=40));assert.ok(Object.values(ranks).every(n=>n>=0&&n<=4));
 assert.ok(art.size<=40&&look<=120&&home<=40);
 assert.ok(Math.abs(inv.cash-(inv.cashProduced+ledger.cash-inv.cashSpent))<.0001,JSON.stringify(inv));
 for(const m of materials)assert.ok(inv.materials[m]>=-eps&&Math.abs(inv.materials[m]-(inv.prod[m]+ledger.materials[m]+inv.refund[m]-inv.spent[m]))<.0001,m);
 assert.ok(life.firstClears.every((w,i,a)=>i===0||w>=a[i-1]));
 assert.ok(life.snapshots.every((x,i,a)=>i===0||x.realHours>=a[i-1].realHours));
 life.contestPlacements=seq;
 life.final={...snapshot(),right:clone(rights),ranks:clone(ranks),art:[...art],ledger,inventory:inv,failCauses,runtime:engine.evidence};
 return life;
}
const stratum=(a)=>{
 if(!a.length)return {n:0,p10:null,p50:null,p90:null,mean:null,min:null,max:null};
 const b=a.slice().sort((x,y)=>x-y),q=p=>b[Math.floor((b.length-1)*p)];
 return {n:a.length,p10:q(.1),p50:q(.5),p90:q(.9),mean:sum(a)/a.length,min:b[0],max:b.at(-1)};
};
function wilson(k,n){
 const z=1.959963984540054,p=k/n,q=1+z*z/n;
 const a=(p+z*z/(2*n))/q,b=z*Math.sqrt(p*(1-p)/n+(z*z)/(4*n*n))/q;
 return [Math.max(0,a-b),Math.min(1,a+b)];
}
function summarize(lives){
 const metrics=['realHours','creditedHours','offlineLost','onlineHours','sessions','story','storyWeeks','studyWeeks','artifactOwned','artifactActive','cash','look','home','battle','fought','crafted','washes','maxQuiet','contestAttempts','gameBattleSeconds','realBattleMinutes'];
 return POLICIES.flatMap(p=>HABITS.map(h=>{
  const a=lives.filter(z=>z.policy===p.id&&z.habit===h.id);if(!a.length)return null;
  const first=Object.fromEntries(ACH.map(k=>{
   const valid=a.map(y=>y.first[k]).filter(Boolean);
   return [k,{obtained:valid.length,denominator:a.length,wilson95:wilson(valid.length,a.length),gameWeek:stratum(valid.map(t=>t.week)),realDays:stratum(valid.map(t=>t.hour/24))}];
  }));
  const weeks=a[0].snapshots.map(v=>v.week);
  return {policy:p.id,habit:h.id,n:a.length,first,at:weeks.map((w,i)=>{
   const s=a.map(z=>z.snapshots[i]);assert.ok(s.every(q=>q.week===w));
   const out={week:w};for(const k of metrics)out[k]=stratum(s.map(v=>v[k]));
   out.skillsI=stratum(s.map(v=>v.skillRanks[0]));out.skillsIV=stratum(s.map(v=>v.skillRanks[3]));
   out.axes=Object.fromEntries(AXES.map((axis,j)=>[axis,stratum(s.map(v=>v.stats[j]))]));
   out.materials=Object.fromEntries(materials.map(m=>[m,stratum(s.map(v=>v.material[m]))]));
   out.trophies=[0,1,2,3].map(i=>stratum(s.map(v=>v.contests[i])));
   out.gearTier=s[0].gear.map((_,j)=>stratum(s.map(x=>x.gear[j]?.tier??0)));
   out.gearQuality=s[0].gear.map((_,j)=>stratum(s.filter(x=>x.gear[j]).map(x=>sum(x.gear[j].rolls.map(y=>y.q))/x.gear[j].rolls.length)));
   return out;
  })};
 }).filter(Boolean));
}
async function run({ns=8,max=lifeHorizon,output,curve,allowOld=false,only=null,jobs=null,workers=4}){
 const seeds=Array.from({length:ns},(_,j)=>trialSeed(j));assert.equal(new Set(seeds).size,seeds.length);
 const todo=jobs??POLICIES.flatMap((p,i)=>!only||only.includes(p.id)?HABITS.flatMap((h,j)=>seeds.map(seed=>[i,j,seed])):[]);
 const nWorkers=Math.min(workers,availableParallelism(),todo.length),done=[];
 let position=0;
 // Each worker claims one career at a time so long-player archetypes don't block short ones.
 if(nWorkers<=1){
  const eng=await battles(allowOld);
  for(const [i,j,seed] of todo)done.push(simulateLife({profile:POLICIES[i],habit:HABITS[j],seed,weeksMax:max,engine:eng,curve}));
 } else await Promise.all(Array.from({length:nWorkers},()=>new Promise((ok,err)=>{
  const worker=new Worker(new URL(import.meta.url),{workerData:{role:"wandao-final-life-worker"}});
  function next(){
   if(position>=todo.length){worker.postMessage(null);return;}
   worker.postMessage(todo[position++]);
  }
  worker.on('message',z=>{if(z.error)err(new Error(z.error));else if(z.farewell){ok();}else if(z.ready){next();}else {done.push(z);if(done.length%24===0)console.error('完成',done.length,'/',todo.length);next();}});
  worker.on('exit',k=>{if(k!==0)err(new Error('worker '+k));});
  worker.on('error',err);worker.postMessage({init:true,max,curve,allowOld});
 })));
 done.sort((a,b)=>a.policy.localeCompare(b.policy)||a.habit.localeCompare(b.habit)||a.seed-b.seed);
 const attempts=sum(done.map(d=>d.final.fought)), results={basis:'981ae82f43e8009b2af19a8cbc5e98c512d4145c',exercises:done.length,weeks:done.length*max,battleAttempts:attempts,curve:curve??'mix',ns,horizon:max,seeds,
  provenance:{inputs:Object.fromEntries((allowOld?['battle-third-model.mjs']:['battle-integrated-model.mjs','battle-integrated-candidates.json','battle-stages.mjs','../../遊戲玩法構想.md','../../研習數值系統研究.md']).map(f=>[f,createHash('sha256').update(load('./'+f)).digest('hex')])),simulation:done[0]?.final.runtime,gear:'19 formal affix bases, truncated normal; current engine caps',study:'10 axes,40 schools,6x3:1:1, independent x2 at p=.1; six days applied at the weekly batch',story:'6 sequential days, each <=5 first clears (candidate no unknown story failure)',qualification:'sealedRound + settleOutcome',battle:'current legal equipped pieces, whole eligible skill & artifact set; no retroactive knowledge, no replay',pace:REAL,summary:'descriptive seed P10/P50/P90; first timing conditioned on observed; attainment Wilson 95% across each seed stratum',playerIntent:'Finite weekly activity budgets, spacing after an unchanged-build failure, and voluntarily pausing after 3 casual / 6 other observed same-build failures are analyst policies, never game limits'},
  policies:POLICIES,habits:HABITS.map(({id,label})=>({id,label})),summary:summarize(done),raw:{encoding:'JSON packed with gzip-9+base64',lives:''}};
 const {gzipSync}=await import('node:zlib');
 results.raw.lives=gzipSync(JSON.stringify(done),{level:9}).toString('base64');
 if(output)writeFileSync(output,JSON.stringify(results)+'\n');
 console.log(JSON.stringify({output,nCareer:done.length,weeks:results.weeks,battleAttempts:attempts,weekMax:max,mode:results.provenance.simulation}));
 return results;
}
if(!isMainThread&&workerData?.role==="wandao-final-life-worker"){
 let session;
 parentPort.on('message',async m=>{
  if(!m){parentPort.postMessage({farewell:true});parentPort.close();return;}
  if(m.init){
   try{session={...m,engine:await battles(m.allowOld)};parentPort.postMessage({ready:true});}
   catch(err){parentPort.postMessage({error:err.stack});}return;
  }
  const [i,j,seed]=m;
  try{parentPort.postMessage(simulateLife({profile:POLICIES[i],habit:HABITS[j],seed,weeksMax:session.max,engine:session.engine,curve:session.curve}));}
  catch(err){parentPort.postMessage({error:err.stack});}
 });} else if(isMainThread&&process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const args=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('=')));
 await run({ns:+(args.seeds??8),max:+(args.weeks??lifeHorizon),output:resolve(args.output??'lifecycle-final-results.json'),curve:args.curve,allowOld:args.smoke==='1',only:args.only?.split(','),workers:+(args.workers??5)});
}
