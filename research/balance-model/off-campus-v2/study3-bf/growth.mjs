/** 第3F純養成研究與實際戰鬥同步接口。改編歷史合法養成邏輯；沒有引擎、代理戰鬥或假通關。 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {normalizeBuild,skill,FORMAL_AFFIXES,stableJSON,modelFingerprint,inputFingerprint,defaultParams} from '../catalog.mjs';
const legacyRoot=process.env.WANDAO_HISTORICAL_MODEL_DIR ? pathToFileURL(resolve(process.env.WANDAO_HISTORICAL_MODEL_DIR)+'/') : new URL('../../',import.meta.url);
const legacyFiles={
 'lifecycle-final.mjs':'dbb38f34cce76b33df1c82e2719af20ab41a6c23',
 'contest-final.mjs':'212abd97f72185d3e1bdd838b88b2e3d674d57e9',
 'contest.mjs':'6273b2feac49ebdbc123b12671d749cef1a66e6f',
 'contest-portfolio.mjs':'81a78c136117edb21d09a41c292a98232ec2ea1f',
 'combat-candidates.json':'378c1acd348dfa7119ea4dc63e6170a9a5d39d59'
};
const blob=x=>createHash('sha1').update('blob '+x.length+'\0').update(x).digest('hex');
for(const [p,sha] of Object.entries(legacyFiles))assert.equal(blob(readFileSync(new URL(p,legacyRoot))),sha,'historical source mismatch '+p);
const {MATERIALS,OFFICIAL_CYCLE,sealedRound,createState,settleOutcome,checkDocument}=await import(new URL('contest-final.mjs',legacyRoot));
const root=new URL('../../../../',import.meta.url);
const load=p=>readFileSync(new URL(p.replace(/^\.\.\/\.\.\//,''),root),'utf8');
const source=load('../../遊戲玩法構想.md'),sealed=load('../../研習數值系統研究.md');
export const GROWTH_SEEDS=Object.freeze([2026122701,2026122702]);
const rows=s=>s.split('\n').filter(l=>l.startsWith('|')).map(l=>l.split('|').slice(1,-1).map(w=>w.trim()));
export const AXES=['推理','感知','操控','構造','轉化','生命','精神','時序','協調','策略'];
const idx=w=>AXES.indexOf(w);
const SCH=rows(sealed).filter(r=>/^\d\d$/.test(r[0])&&r.length===4).map(([id,name,primary,other])=>({id,name,v:AXES.map(x=>x===primary?3:other.split('、').includes(x)?1:0)}));
const AUTH=rows(sealed).filter(r=>/^\d\d[ABN]$/.test(r[0])).map(([id,school,name,a,b])=>({id,school,name,need:[a,b].filter(w=>w!=='—').map(idx)}));
const SHORT=Object.fromEntries(AUTH.map(({id,need})=>[id,need])), IDs=AUTH.map(a=>a.id), ACT=IDs.filter(id=>!id.endsWith('N'));
const ART=SCH.map(s=>s.id+'D'), routes=[...IDs,...ART], materials=Object.values(MATERIALS).flat();
const MID=Object.fromEntries(materials.map(m=>[m,AUTH.find(a=>a.name===m+'生產')?.id]));
const CRAFT=[['20N','20D','武器','W'],['23N','23D','防具','A'],['27N','27D','飾品','X']];
const D=id=>id.slice(0,2)+'D', weights=[1,1.5,2,2.5], limits=[40,120,360,1080];
const MAT=[2.5,10,20,40,80], CASH=[100,400,800,1600,3200], WASH=[20,30,50,80,120];
const GEAR=FORMAL_AFFIXES.map(a=>({...a,b:a.base}));
const gearById=Object.fromEntries(GEAR.map(row=>[row.id,row]));
const checked=checkDocument(source);
assert.ok(checked && /40／120／360／1,080/.test(source) && /每次離線最多12小時/.test(source) && /12／10／8／5／3／2/.test(source) && /返還原始製作配方各項材料的40%/.test(source));
assert.equal(SCH.length,40);assert.equal(AUTH.length,80);assert.equal(ACT.length,64);assert.equal(routes.length,120);
assert.ok(AUTH.every(a=>a.need.length>=1&&a.need.length<=2&&a.need.every(i=>i>=0)));
assert.ok(materials.every(k=>MID[k]));
const MISSING=Object.fromEntries(materials.map(m=>[m,0]));
const clone=x=>structuredClone(x);
const sum=a=>a.reduce((s,x)=>s+x,0), eps=1e-6;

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
export const scaledSpeed=levels=>levels>=160?3:levels>=40?2:1; // 4x (400 clears) remains conditional, never assumed.
export const idleCredit=(minutes,online=false)=>Math.max(0,online?minutes:Math.min(minutes,720))/60;
const combatCost=speed=>.25+3/speed; // Optional personal schedule reservation for <=180 seconds; not a game-entry condition.
const REAL={storyDay:4,studyDay:1.5,competition:.75,shop:.08,craft:.12,wash:.12}; // Candidate real interaction minutes, not playtest.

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
export function* createGrowthPath({policy,seed,weeksMax=780,habit='daily',integrated=false,retryPolicy='changed-build'}){
 const p=POLICIES.find(z=>z.id===policy),h=HABITS.find(z=>z.id===habit);
 assert.ok(p&&h&&Number.isInteger(seed)&&seed>=0&&seed<=0xffffffff&&Number.isInteger(weeksMax)&&weeksMax>0);
 // No battle is simulated by this module; on a linked path the caller must provide actual authoritative evidence.
 const e0=mix(seed,913), e1=mix(seed,931), e2=mix(seed,929),rStudy=rng(e0),rPolicy=rng(e1),rGear=rng(e2);
 const ledger=createState(), rights=Object.fromEntries(routes.map(k=>[k,0])), ranks=Object.fromEntries(IDs.map(k=>[k,0])), stats=AXES.map(()=>0),art=new Set();
 const needsChoice=queue(p), life={first:Object.fromEntries(ACH.map(a=>[a,null])),snapshots:[],firstClears:[],lastFight:null,policy:p.id,habit:h.id,seed};
 const inv={cash:0,materials:{...MISSING},prod:{...MISSING},spent:{...MISSING},refund:{...MISSING},cashProduced:0,cashSpent:0};
 const gear=[null,null,null], equipLedger=[null,null,null];
 let attemptedRevision=-1,repeatFails=0,legalWeek=null, lastDeferredStage=0,lastDeferredRevision=null;
 let phase=null, week=0,real=0,online=0,credited=0,offlineLost=0,sessions=0,story=0,study=0,cleared=0,attempt=0,fought=0,maxQuiet=0,quiet=0,stamp=0,rankPoints=0,
   chapter=0,lastFailWeek=-999,playedSeconds=0,lastFailedStage=0,drawn=0,crafted=0,washes=0,look=0,home=0,clock=0,
   milestoneIndex=0,seq='',prevProgress=0;
 const failCauses={loss:0,timeout:0}, stageAttempts=new Map();
 const firstLegal=[]; const actions=[]; const checkpoints=new Set([4,13,26,52,104,156,260,390,520,780,weeksMax]);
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
    setFirst('firstAnySkill'); if(!id.endsWith('N')&&skill(id,k).canDamage)setFirst('firstBattleSkill');
    for(let j=Math.max(2,ranks[id]+1);j<=k;j++)setFirst(['','','firstTierII','firstTierIII','firstTierIV'][j]);
   }
   ranks[id]=k;nextPoints+=k;
  }
  rankPoints=nextPoints;
  for(const id of ART)if(!art.has(id)&&rights[id]===40&&IDs.filter(k=>D(k)===id).every(k=>ranks[k]>=3)){art.add(id);setFirst('firstArtifact');}
  if(rankPoints===320)setFirst('allSkillsIV');if(art.size===40)setFirst('artifactsAll');
  if(legalWeek===null&&ACT.some(id=>ranks[id]&&skill(id,ranks[id]).canDamage)){legalWeek=week;firstLegal.push(ownership('first-legal'));}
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
  stamp++;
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
   equipLedger[slot]={craftedAt:week,quality:choose.rolls.map(x=>x.q),washAttempts:0,washImprovements:0};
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
  equipLedger[slot].washAttempts++;
  const draw=()=>({...old,rolls:old.rolls.map((t,i)=>locked.has(i)?t:{...t,q:rollQuality(rGear)})});
  const options=[old,draw(),...(art.has('21D')?[draw()]:[])],best=options.reduce((a,b)=>gearScore(b)>gearScore(a)?b:a);
  if(best!==old){gear[slot]=best;equipLedger[slot].washImprovements++;recordGear(best,slot);}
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
  return {ranks:Object.fromEntries(ACT.filter(id=>ranks[id]).map(id=>[id,ranks[id]])),nonCombatRanks:Object.fromEntries(IDs.filter(id=>id.endsWith('N')&&ranks[id]).map(id=>[id,ranks[id]])),items:[...art].sort(),equipment:clone(gear),spec:'直擊',progress:{storyByRoute:Object.fromEntries(Object.entries(rights).filter(([,v])=>v)),attainedStudy:Object.fromEntries(AXES.map((a,i)=>[a,stats[i]]))}};
 }
 function validateResource(){
  assert.ok(Math.abs(inv.cash-(inv.cashProduced+ledger.cash-inv.cashSpent))<.0001);
  for(const m of materials)assert.ok(inv.materials[m]>=-eps&&Math.abs(inv.materials[m]-(inv.prod[m]+ledger.materials[m]+inv.refund[m]-inv.spent[m]))<.0001,m);
  assert.equal(chapter,sum(Object.values(rights)));assert.equal(cleared,life.firstClears.length);
  assert.ok(story+study===week&&Object.values(rights).every(n=>n>=0&&n<=40)&&Object.values(ranks).every(n=>n>=0&&n<=4));
 }
 function ownership(tag='week-end'){
  const player=combatSnapshot(), build=normalizeBuild(player);
  validateResource();
  return {tag,week,mode:phase?.mode??null,activityDay:phase?.day??0,realMinutes:real,chapter,storyWeeks:story,studyWeeks:study,player,entryEligible:build.entryEligible,combatLevelCounts:[1,2,3,4].map(t=>ACT.filter(id=>ranks[id]===t).length),nonCombatLevelCounts:[1,2,3,4].map(t=>IDs.filter(id=>id.endsWith('N')&&ranks[id]===t).length),maxHp:build.maxHp,attack:build.attack,
    resources:{cash:inv.cash,material:clone(inv.materials),cashProduced:inv.cashProduced,cashSpent:inv.cashSpent,produced:clone(inv.prod),spent:clone(inv.spent),refund:clone(inv.refund),contestCash:ledger.cash,contestMaterials:clone(ledger.materials)},equipmentLedger:clone(equipLedger),crafted,washes,look,home,contestPlacementCounts:[0,1,2,3].map(i=>sum(ledger.trophies.map(t=>t.counts[i]))),contestAttempts:seq.length-(seq.match(/0/g)?.length??0),trueProgress:cleared,attemptCount:attempt};
 }
 function snapshot(){const p0=ownership();return {...p0,realHours:real/60,creditedHours:credited,offlineLost,onlineHours:online,sessions,artifactOwned:ART.filter(id=>rights[id]===40).length,artifactActive:art.size,realBattleMinutes:clock,gameBattleSeconds:playedSeconds,alternateLootDraws:drawn-crafted};}
 function nextBattleSlot(){
  if(!p.battle||cleared>=200||!ACT.some(id=>ranks[id]&&skill(id,ranks[id]).canDamage))return null;
  // Voluntary policy may skip retries on an unchanged build; no published gameplay cap.
  const player=combatSnapshot(), rev=stableJSON({ranks:player.ranks,items:player.items,equipment:player.equipment,spec:player.spec});
  const unchanged=lastFailedStage===cleared+1&&attemptedRevision===rev;
  // A research precision hold is not a lost battle. This voluntary policy waits for a combat-build change instead of recursively re-testing the same unresolved encounter.
  if(retryPolicy==='changed-build'&&lastDeferredStage===cleared+1&&lastDeferredRevision===rev)return null;
  if(unchanged&&retryPolicy==='changed-build')return null;
  if(unchanged&&retryPolicy==='legacy-spaced'&&(repeatFails>=(p.id==='casual'?3:6)||week-lastFailWeek<(p.id==='casual'?13:4)))return null;
  if(!unchanged)repeatFails=0;
  const stage=cleared+1,ordinal=(stageAttempts.get(stage)??0)+1,seed0=mix(seed,671+attempt),speed=scaledSpeed(chapter);
  return {kind:'battle-opportunity',policy:p.id,careerSeed:seed,stage,week,chapter,ordinal,attemptSeed:seed0,speed,player,ownership:ownership('pre-battle'),changedBuild:!unchanged,revision:rev};
 }
 function outcome(slot,response){
  // Evidence must be authority result paired with original full input (not a boolean, proxy score, or historic C result).
  if(response?.defer===true){lastDeferredStage=slot.stage;lastDeferredRevision=slot.revision;actions.push({week,stage:slot.stage,reason:response.reason??'voluntary defer / unresolved',deferred:true});return 0;}
  assert.ok(response&&response.input&&response.result,'true authoritative battle result required');
  const {input,result}=response;
  assert.equal(stableJSON(input.player),stableJSON(slot.player),'battle input ownership changed');
  assert.equal(input.encounter.stage,slot.stage);assert.equal(input.seed,slot.attemptSeed);
  const raw=input.params??{};const p0={...defaultParams,...raw,speedMultiplier:{...defaultParams.speedMultiplier,...raw.speedMultiplier},basicInterval:typeof raw.basicInterval==='number'?raw.basicInterval:{...defaultParams.basicInterval,...raw.basicInterval}};
  assert.ok([.025,.0125,.00625].includes(p0.step),'coarse .05 not legal for progress');
  assert.equal(inputFingerprint({player:input.player,encounter:input.encounter,params:p0,seed:input.seed,modelHash:modelFingerprint()}),result.fingerprints.input,'result fingerprint mismatch');
  assert.equal(result.seed,slot.attemptSeed);assert.ok(result.stateHash&&result.authorityDigest===result.stateHash&&result.counts&&Number.isFinite(result.time)&&result.time>=0&&result.time<=180&&['win','loss','timeout'].includes(result.outcome));
  if(result.outcome==='win'){assert.ok(result.win&&result.counts.planned>0&&result.counts.planned===result.counts.spawned&&result.counts.planned===result.counts.killed&&result.playerHp>0);cleared++;life.firstClears.push(week);stamp++;setFirst('firstWin');if([50,100,150,200].includes(cleared))setFirst('battle'+cleared);}
  else {assert.equal(result.win,false);lastFailWeek=week;lastFailedStage=slot.stage;repeatFails++;failCauses[result.outcome]++;}
  stageAttempts.set(slot.stage,slot.ordinal);attempt++;fought++;playedSeconds+=result.time;attemptedRevision=slot.revision;
  life.lastFight={stage:slot.stage,week,seconds:result.time,outcome:result.outcome,healthRatio:result.playerHp/result.playerMaxHp};
  actions.push({stage:slot.stage,week,ordinal:slot.ordinal,seed:slot.attemptSeed,outcome:result.outcome,time:result.time,playerHp:result.playerHp,counts:result.counts,step:p0.step,modelHash:modelFingerprint(),inputHash:result.fingerprints.input,stateHash:result.stateHash,exactReuse:response.exactReuse===true});
  return .25+result.time/60/slot.speed; // Research real-minute preference only; no game weeks or resource cost.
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
      if(phase.day===6){for(let i=0;i<10;i++)stats[i]+=phase.studyDaysEffective*phase.reservedStudy.v[i];activate();}
     }
     continue;
    }
    if(!phase.initFree){
     phase.initFree=true;phase.free=[['contest']];
     if(p.gear)for(const slot of [0,1,2])phase.free.push(['craft',slot],['wash',slot]);
     for(let i=0;i<p.shop;i++)phase.free.push(['buy']);
     // Pure layer is a policy choosing to omit every voluntary fight; no hypothetical victory or artificial reserved-time debit.
     if(integrated)for(let i=0;i<p.battle;i++)phase.free.push(['fight']);
    }
    if(!phase.free.length){
     const progress=stamp+rankPoints+chapter+art.size;
     quiet=progress===prevProgress?quiet+1:0;maxQuiet=Math.max(maxQuiet,quiet);prevProgress=progress;
     validateResource();
     if(checkpoints.has(week))life.snapshots.push(snapshot());
     phase=null;continue;
    }
    const [type,i]=phase.free[0];
    if(type==='fight'){
     const slot=nextBattleSlot();
     if(slot){
      if(left+eps<combatCost(slot.speed))break;
      const response=yield slot;
      const dt=outcome(slot,response);
      if(dt){produce(dt,true);clock+=dt;}
     }
    }else if(type==='contest'){
      const attend=p.contest>0;
      if(attend&&left+eps<REAL.competition)break;
      if(attend)produce(REAL.competition,true);
      settleContest(attend);
    }else if(type==='craft'||type==='wash'||type==='buy'){
      const dt=REAL[type==='buy'?'shop':type];
      if(left+eps<dt)break;
      if(type==='craft'?make(i):type==='wash'?wash(i):shop())produce(dt,true);
    }
    phase.free.shift();
   }
   if((week<weeksMax||phase)&&real<close)produce(close-real,true);
  }
 }
 assert.equal(story+study,weeksMax);assert.equal(seq.length,weeksMax);assert.equal(attempt,cleared+sum(Object.values(failCauses)));
 assert.ok(art.size<=40&&look<=120&&home<=40);
 validateResource();
 life.contestPlacements=seq;life.firstLegal=firstLegal;life.actions=actions;life.integrated=integrated;life.retryPolicy=retryPolicy;life.policyWouldFight=p.battle>0;
 life.final={...snapshot(),failCauses,stageAttempts:Object.fromEntries(stageAttempts),noBattleReason:integrated?null:'pure ownership trajectory; voluntary fights omitted',runtime:'growth-only; no local battle engine'};
 return life;
}
export function runPureGrowth(args){const iterator=createGrowthPath({...args,integrated:false});const r=iterator.next();assert.ok(r.done,'pure growth yielded battle');assert.equal(r.value.final.attemptCount,0);assert.equal(r.value.final.trueProgress,0);return r.value;}
export function pureGrowthSet({weeksMax=780,seeds=GROWTH_SEEDS,habit='daily'}={}){
 const t=performance.now(),cpu=process.cpuUsage(),lives=[];
 for(const seed of seeds)for(const p of POLICIES)lives.push(runPureGrowth({policy:p.id,seed,weeksMax,habit}));
 const c=process.cpuUsage(cpu),elapsed=performance.now()-t;
 return {status:'18 legal policy ownership paths; not integrated battle progress',basis:'6693ad88b1bd66f3dd1d0e7da2f84c481ee68482',seedList:[...seeds],weeksMax,habit,elapsedMs:elapsed,cpuMs:(c.user+c.system)/1000,legacyFiles,legalCareerCount:lives.length,integratedBattleCount:0,sourceDocs:{gameSha:blob(Buffer.from(source)),studySha:blob(Buffer.from(sealed))},lives};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const args=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('=')));
 const data=pureGrowthSet({weeksMax:+(args.weeks??780)});
 writeFileSync(resolve(args.out??'growth-data.json'),JSON.stringify(data)+'\n');
 console.log(JSON.stringify({n:data.legalCareerCount,weeks:data.weeksMax,cpuMs:data.cpuMs,elapsed:data.elapsedMs,battle:data.integratedBattleCount,first:data.lives.map(x=>[x.policy,x.seed,x.firstLegal[0]?.week,x.final.player.items.length,x.final.player.ranks&&Object.keys(x.final.player.ranks).length])}));
}
