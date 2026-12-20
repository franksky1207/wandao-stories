/** Fixed-trajectory comparison of legal player profiles, not a replacement game engine. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {availableParallelism} from 'node:os';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {Worker,isMainThread,parentPort} from 'node:worker_threads';
import {simulateLife,POLICIES,HABITS} from './lifecycle-final.mjs';

const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const hash=value=>createHash('sha256').update(typeof value==='string'?value:JSON.stringify(value)).digest('hex');
const basis='af847d493895db9a71b130b4d4a69ea2468e5a45';
export const goals=[1,25,50,75,100,125,150,175,200];
export const curves=['A','B','C'];
export const seeds=[2521700301,1826651038,32223311,1740201182];
const mix=(a,b)=>{let t=(a^Math.imul(b,0x9e3779b1))>>>0;t=Math.imul(t^(t>>>16),0x21f0aaad);t=Math.imul(t^(t>>>15),0x735a2d97);return (t^(t>>>15))>>>0;};
const mean=x=>x.length?x.reduce((a,b)=>a+b,0)/x.length:null;
const norm=(v,d=8)=>typeof v==='number'?+v.toFixed(d):v;
export const matchedFightSeed=(seed,stage,attempt)=>mix(seed,mix(stage,attempt)^0x276badaf);
const testSource={evidence:'reserved fixed control window, replay only',makeEncounter(){throw new Error('trajectory must not fight')},simulateBattle(){throw new Error('trajectory must not fight')}};
const selectGear=(o)=>o.map((x,i)=>x?{tier:x.tier,quality:mean(x.rolls.map(y=>y.q)),rolls:x.rolls}:null);
const chief=['20N','23N','27N','21N'];
const takeMarks=life=>Object.fromEntries(['firstBattleSkill','threeIV','firstWash','allSkillsIV','artifactsAll','firstArtifact','storiesAll','firstTierIV','firstGear'].map(k=>[k,life.first[k]]));
export function capture({policy,seed,weekMax,habit=HABITS[0]}){
 const slots=[],builds=[];
 let lastBuild=null,keys=null, combatNo=-1,last=null;
 const life=simulateLife({profile:policy,habit,seed,weeksMax:weekMax,engine:testSource,onBattleSlot({week,chapter,realMinutes,speed,build}){
  if(!last||last.week!==week)last={week,chapter,speed,moments:[]},slots.push(last);
  const combatKey=JSON.stringify(build.player);
  if(combatKey!==keys){combatNo++;keys=combatKey;}
  const signature=JSON.stringify(build);
  if(signature!==lastBuild){
   builds.push({...build,combatNo});
   lastBuild=signature;
  }
  assert.ok(last.build===undefined||last.build===builds.length-1);
  last.moments.push(norm(realMinutes/60));
  last.build=builds.length-1;
 }});
 assert.equal(life.final.battle,0);assert.equal(life.final.fought,0);
 return {id:policy.id+'/'+seed,policy:policy.id,seed,habit:habit.id,marks:takeMarks(life),slots,builds,ownershipHash:hash({slots,builds}),
  snapshots:life.snapshots,final:{week:life.final.week,story:life.final.story,ranks:life.final.ranks,gear:life.final.gear,art:life.final.art,cash:life.final.cash,material:life.final.material,
   inventory:life.final.inventory,ledger:life.final.ledger,look:life.final.look,home:life.final.home,crafted:life.final.crafted,washes:life.final.washes,real:life.final.realHours,credit:life.final.creditedHours},
  idling:'fixed shared reserved time even when a curve opts to rest'};
}
export function describeMilestone({stage,week,chapter,realHours,speed,build,win,time,hp,priorAttempts,lastFailure,lastImproved,stageOpened}){
 const gear=selectGear(build.gear), overall=gear.every(x=>x?.tier===4), full=build.skillRanks[3]===80;
 return {stage,week,chapter,realHours:realHours===undefined?null:norm(realHours),speed,skillRanks:build.skillRanks,activeSkills:Object.keys(build.player.ranks).length,
   activeIV:Object.values(build.player.ranks).filter(v=>v===4).length,activeItems:build.player.items.length,
   gear,wearingWashed:build.equipLedger.map(q=>q?.washAttempts??0),wearingImproved:build.equipLedger.map(q=>q?.washImprovements??0),equipLedger:build.equipLedger,
   careerCrafted:build.crafted,careerWashes:build.washes,craftAndWashRanks:chief.map(id=>build.ranks[id]),
   missingSkillIV:80-build.skillRanks[3],missingGearIV:gear.filter(x=>x?.tier!==4).length,fullSkillsAndEquipment:overall&&full,
   cleared:win,combatSeconds:time,remainingHpRatio:norm(hp),priorFailures:priorAttempts,stageOpenedWeek:stageOpened,
   weeksSinceOpen:week-stageOpened,mostRecentFailureWeek:lastFailure??null,relevantBuildLastChanged:lastImproved??null};
}
export function replay(trajectory,{curve,engine,step=.125,weekMax}){
 assert.ok(curves.includes(curve));
 const {seed,policy}=trajectory, stops=2, pause=policy==='casual'?13:8;
 const firstWins=[],attempts=[],unlocks=[], milestones=[], episodes=[],players=new Map(); 
 let stage=1,repeats=0,stateNo=-1,lastFailure=null,lastImproved=null,opened=0,ordinal=0,before=0,episode=null,totalReserved=0,runtime=0;
 for(const slot of trajectory.slots){
  const build=trajectory.builds[slot.build];
  if(stage>200)break;
  if(build.combatNo!==stateNo){
   if(episode){episode.nextRelevantBuildWeek=slot.week;episode.waitWeeks=slot.week-episode.startWeek;episodes.push(episode);episode=null;}
   stateNo=build.combatNo;repeats=0;lastImproved=slot.week;
  }
  if(!opened)opened=slot.week;
  for(const at of slot.moments){
   if(stage>200)break;
   totalReserved+=.25+3/slot.speed;
   if(repeats>0&&(repeats>=stops||slot.week-lastFailure<pause)){
    if(repeats>=stops&&!episode)episode={stage,ranks:build.skillRanks,gear:build.gear.map(x=>x?.tier??0),build:slot.build,startWeek:lastFailure,nextRelevantBuildWeek:null,waitWeeks:null,reason:'unchanged-build-after-observed-failures'};
    continue;
   }
   const trySeed=matchedFightSeed(seed,stage,++ordinal);
   const e=engine.makeEncounter(stage,trySeed,curve);
   if(!players.has(slot.build)){
    const p=build.player;
    players.set(slot.build,Object.freeze({...p,ranks:Object.freeze({...p.ranks}),items:Object.freeze([...p.items]),gear:Object.freeze({...p.gear})}));
   }
   const r=engine.simulateBattle({player:players.get(slot.build),encounter:e,seed:trySeed,step,speed:slot.speed});
   assert.ok(r.time>=0&&r.time<=180&&['win','death','timeout'].includes(r.outcome));
   runtime+=.25+r.time/60/slot.speed;
   attempts.push({stage,attempt:ordinal,week:slot.week,seed:trySeed,build:slot.build,outcome:r.outcome,time:r.time,remaining:r.remaining,hp:norm(r.healthRatio)});
   if(r.outcome==='win'){
    assert.ok(r.remaining===0&&r.time>=120);
    firstWins.push(slot.week);
    const m=describeMilestone({stage,week:slot.week,chapter:slot.chapter,realHours:at,speed:slot.speed,build,win:true,time:r.time,hp:r.healthRatio,priorAttempts:before,lastFailure,lastImproved,stageOpened:opened});
    unlocks.push({stage,week:slot.week,build:slot.build,failed:before,elapsed:m.weeksSinceOpen});
    if(goals.includes(stage))milestones.push(m);
    stage++;ordinal=0;before=0;opened=slot.week;repeats=0;lastFailure=null;
   }else {before++;repeats++;lastFailure=slot.week;}
  }
 }
 if(episode)episodes.push({...episode,censoredAt:weekMax,waitWeeksObserved:weekMax-episode.startWeek});
 const lastMilestone=milestones.at(-1)??null, completed=stage===201;
 const achieved=trajectory.marks;
 const final={maxStage:stage-1,completed,lastMilestone,failures:attempts.length-firstWins.length,n:attempts.length,trialCap:weekMax,
  completionWeek:completed?firstWins.at(-1):null,completionVsAllSkillsIV:completed&&achieved.allSkillsIV?firstWins.at(-1)-achieved.allSkillsIV.week:null,
  completionVsAllGearIV:completed&&achieved.threeIV?firstWins.at(-1)-achieved.threeIV.week:null,fullIVOnClear:completed?lastMilestone.fullSkillsAndEquipment:null,
  lastOpen:completed?null:stage,weeksOpenAtCensor:completed||!opened?null:weekMax-opened,openFailures:completed?null:before,
  lastAttempt:attempts.at(-1)??null,battleMinutes:norm(runtime),timeReserved:norm(totalReserved)};
 assert.equal(new Set(unlocks.map(x=>x.stage)).size,firstWins.length);
 return {id:trajectory.id,curve,ownershipHash:trajectory.ownershipHash,firstWins,unlocks,milestones,episodes,attempts,final};
}
export function coupled({seed,curve,engine,step=.125,weekMax,policy=POLICIES[0]}){
 const ages=[],raw=[],seen={};
 let opened=0,lastStage=1,lastFailure=null,before=0;
 const life=simulateLife({profile:policy,habit:HABITS[0],seed,curve,weeksMax:weekMax,engine,
  attemptSeed:matchedFightSeed,logicStep:step,combatEvery:policy.id==='casual'?13:8,maxUnchangedFailures:2,onOutcome(x){
   if(x.stage!==lastStage){opened=raw.at(-1)?.week??x.week;before=0;lastFailure=null;lastStage=x.stage;}
   if(!opened)opened=x.week;
   const r={stage:x.stage,attempt:(seen[x.stage]=(seen[x.stage]??0)+1),week:x.week,outcome:x.outcome,time:x.time,hp:norm(x.lifeRatio)};
   raw.push(r);
   if(x.outcome==='win'&&goals.includes(x.stage))ages.push(describeMilestone({...x,realHours:x.realMinutes/60,build:x.build,
     win:true,time:x.time,hp:x.lifeRatio,priorAttempts:before,lastFailure,lastImproved:null,stageOpened:opened}));
   if(x.outcome!=='win'){lastFailure=x.week;before++;}
  }});
 const f=life.final;
 return {curve,policy:policy.id,seed,marks:takeMarks(life),milestones:ages,firstWins:life.firstClears,raw,
  final:{maxStage:f.battle,completionWeek:f.battle===200?life.firstClears.at(-1):null,n:raw.length,inventory:f.inventory,ledger:f.ledger,stats:f.stats,story:f.story,washes:f.washes,crafted:f.crafted,battleMinutes:f.realBattleMinutes,realHours:f.realHours}};
}
const stats=a=>{
 const s=a.filter(Number.isFinite).sort((x,y)=>x-y);
 const at=p=>s.length?s[Math.floor((s.length-1)*p)]:null;
 return {n:s.length,min:s[0]??null,p10:at(.1),p50:at(.5),p90:at(.9),max:s.at(-1)??null,mean:mean(s)};
};
function wilson(s,n){
 if(!n)return null;
 const z=1.959963984540054,p=s/n,a=1+z*z/n,m=(p+z*z/(2*n))/a,r=z*Math.sqrt((p*(1-p)+z*z/(4*n))/n)/a;
 return [Math.max(0,m-r),Math.min(1,m+r)];
}
function compare(all,tracks){
 const battle=tracks.filter(t=>t.slots.length>0);
 const summary=curves.map(curve=>{
  const a=all.filter(z=>z.curve===curve);
  const q=a.filter(z=>z.final.completed);
  return {curve,n:a.length,reached200:q.length,wilson95:wilson(q.length,a.length),actualAttempts:a.reduce((n,r)=>n+r.final.n,0),moats:a.reduce((n,r)=>n+r.episodes.length,0),
   frontier:stats(a.map(t=>t.final.maxStage)),clearWeek:stats(q.map(r=>r.final.completionWeek)),reachedBeforeAllIV:q.filter(r=>r.final.fullIVOnClear===false).length,
   deltaAllSkillsIV:stats(q.map(r=>r.final.completionVsAllSkillsIV)),deltaAllGearIV:stats(q.map(r=>r.final.completionVsAllGearIV)),
   namedStage:goals.map(stage=>{
    const achieved=a.map(z=>z.milestones.find(m=>m.stage===stage)).filter(Boolean);
    return {stage,reached:achieved.length,n:a.length,wilson95:wilson(achieved.length,a.length),week:stats(achieved.map(t=>t.week)),remainingLife:stats(achieved.map(t=>t.remainingHpRatio)),
     seconds:stats(achieved.map(t=>t.combatSeconds)),timeAfterOpen:stats(achieved.map(t=>t.weeksSinceOpen)),
     failuresBeforeWin:stats(achieved.map(t=>t.priorFailures)),all80IV:achieved.filter(t=>t.missingSkillIV===0).length,missingSkillsIV:stats(achieved.map(t=>t.missingSkillIV)),
     threeIV:achieved.filter(t=>t.missingGearIV===0).length,allIVskillsAndGear:achieved.filter(t=>t.fullSkillsAndEquipment).length,
     actualGearQuality:stats(achieved.map(t=>mean(t.gear.filter(Boolean).map(g=>g.quality)))),
     washes:stats(achieved.map(t=>t.careerWashes)),equippedWashAttempts:stats(achieved.map(t=>t.wearingWashed.reduce((a,b)=>a+b,0))),equippedWashImprovements:stats(achieved.map(t=>t.wearingImproved.reduce((a,b)=>a+b,0))),activeSkills:stats(achieved.map(t=>t.activeSkills)),activeSkillIV:stats(achieved.map(t=>t.activeIV)),items:stats(achieved.map(t=>t.activeItems))};
   }),
   byPolicy:POLICIES.map(p=>{
    const b=a.filter(z=>z.id.startsWith(p.id+'/')), c=b.filter(z=>z.final.completed);
    return {id:p.id,n:b.length,optedOut:tracks.filter(t=>t.policy===p.id&&t.slots.length===0).length,observe:c.length,
     frontier:stats(b.map(z=>z.final.maxStage)),open:stats(b.map(z=>z.final.lastOpen)),completion:stats(c.map(z=>z.final.completionWeek)),
     untilImprovement:stats(b.flatMap(z=>z.episodes.map(e=>e.waitWeeks))),censoredEpisode:b.flatMap(z=>z.episodes).filter(e=>!e.nextRelevantBuildWeek).length};
   })};
 });
 const comparisons=[];
 for(let i=0;i<curves.length;i++)for(let j=i+1;j<curves.length;j++){
  const [x,y]=[curves[i],curves[j]], left=Object.fromEntries(all.filter(z=>z.curve===x).map(z=>[z.id,z])),right=Object.fromEntries(all.filter(z=>z.curve===y).map(z=>[z.id,z]));
  const pairs=battle.map(t=>[left[t.id],right[t.id]]);
  const both=pairs.filter(([a,b])=>a.final.completed&&b.final.completed);
  const count=(fn)=>pairs.filter(fn).length;
  assert.ok(pairs.every(([a,b])=>a.ownershipHash===b.ownershipHash));
  comparisons.push({x,y,n:pairs.length,both:both.length,onlyX:count(([a,b])=>a.final.completed&&!b.final.completed),onlyY:count(([a,b])=>!a.final.completed&&b.final.completed),
   neither:count(([a,b])=>!a.final.completed&&!b.final.completed),frontierDifference:stats(pairs.map(([a,b])=>a.final.maxStage-b.final.maxStage)),
   completionWeekDifferenceBothOnly:stats(both.map(([a,b])=>a.final.completionWeek-b.final.completionWeek))});
 }
 return {summary,comparisons};
}
async function getEngine(stub=false){
 if(stub) return {evidence:'stub only, not numerical evidence',makeEncounter:(stage)=>({stage}),simulateBattle:({encounter})=>({outcome:'win',time:120,remaining:0,healthRatio:.632})};
 const {simulateBattle}=await import('./battle-precision-model.mjs'),{makeDenseEncounter}=await import('./battle-dense-curves.mjs');
 const catalog=JSON.parse(read('./battle-integrated-candidates.json'));
 return {evidence:'precision and frozen dense curve',simulateBattle:args=>simulateBattle({...args,catalog}),makeEncounter:makeDenseEncounter};
}
function runJob(engine,job){
 return job.kind==='coupled'?coupled({...job,engine}):replay(job.trajectory,{...job,engine});
}
async function execute(opts){
 const weekMax=Number(opts.weeks??780),ns=Number(opts.seeds??2),step=Number(opts.step??.125),stub=opts.stub==='1',seedList=seeds.slice(0,ns);
 assert.ok(Number.isInteger(weekMax)&&weekMax>=4);assert.ok(seedList.length>0&&seedList.length===ns);
 const policies=POLICIES.filter(p=>!opts.only||opts.only.split(',').includes(p.id));
 const tracks=policies.flatMap(policy=>seedList.map(seed=>capture({policy,seed,weekMax})));
 const priority=['balanced','casual','battle','gear','optimize'];
 const fighter=tracks.filter(t=>t.slots.length>0).sort((a,b)=>priority.indexOf(a.policy)-priority.indexOf(b.policy)||a.seed-b.seed);
 const matched=fighter.flatMap(trajectory=>curves.map(curve=>({kind:'matched',trajectory,curve,weekMax,step})));
 const sensitivity=opts.coupled==='0'||!policies.some(p=>p.id==='balanced')?[]:curves.map(curve=>({kind:'coupled',seed:seedList[0],curve,weekMax:Math.min(weekMax,Number(opts.coupledWeeks??52)),step}));
 const jobs=[...matched,...sensitivity];
 assert.ok(jobs.length>0);
 const out=await pool(jobs,opts,stub);
 const main=out.slice(0,matched.length), real=out.slice(matched.length);
 for(const row of main){
  const owned=tracks.find(t=>t.id===row.id);
  assert.equal(owned.ownershipHash,row.ownershipHash);
  if(row.final.completed)assert.equal(row.milestones.at(-1).stage,200);
 }
 const proof=compare(main,tracks);
 const {output='battle-dense-lifecycle-results.json'}=opts;
 const files=['lifecycle-final.mjs','battle-dense-lifecycle.mjs','contest-final.mjs','contest.mjs','contest-portfolio.mjs','combat-candidates.json','../../遊戲玩法構想.md','../../研習數值系統研究.md',...(stub?[]:['battle-precision-model.mjs','battle-stages.mjs','battle-dense-curves.mjs','battle-dense-tuning.json','battle-integrated-candidates.json'])];
 const report={basis,step,horizon:weekMax,seeds:seedList,profileCount:policies.length,curves,milestones:goals,
   provenance:{mode:stub?'mock only':'current exact owned build, frozen precision model and A/B/C',files:Object.fromEntries(files.map(f=>[f,hash(read(f))]))},
   cohorts:{ownerTracks:tracks.length,fightingTracks:fighter.length,voluntaryNoFight:tracks.length-fighter.length,
    weeksSimulated:tracks.length*weekMax,pairedCurveLives:main.length,actualCoupledLives:real.length,coupledWeeks:sensitivity.reduce((n,s)=>n+s.weekMax,0),
    nActualAttempts:main.reduce((a,b)=>a+b.final.n,0),nCoupledAttempts:real.reduce((a,b)=>a+b.final.n,0)},
   limitations:['主比較保留共同活動／休息時間，曲線無法以戰鬥快慢替自己調整生產、競賽、故事或研習；不是實際玩家操作時間預測。',
    '直接耦合敏感度使用精確敗後放棄／再試及實際播放用時，但只是均衡同一組種子的機制檢查。',
    '初始能力、研究門檻、大成功、裝備洗煉、市集活動、競賽均沿用原合法生命週期政策；不重新研究或改動第 1–7 批，不發給戰鬥勝利任何資源。',
    '同一生涯跨曲線共用同關同嘗試號的種子，只有當戰鬥規格仍符合時才代表同一幅敵配置；不會讀取未打過的敵人或未來成績。',
    '主比較自願在相同有效戰鬥配置失敗後等8遊戲週（隨興13週），相同配置兩敗後停到有效配置改變；不是遊戲限制。',
    `每政策 n=${ns} 個共通種子；P10/P50/P90 與區間僅供描述；關卡定案、真人試玩、手機及畫面快感尚未證明。`],
   ...proof, coupled:real.map(r=>({curve:r.curve,seed:r.seed,policy:r.policy,...r.final,marks:r.marks})),
   raw:{encoding:'gzip-9/base64 UTF-8 JSON',lives:gzipSync(JSON.stringify({ownershipTracks:tracks,matched:main,coupled:real}),{level:9}).toString('base64')}};
 writeFileSync(resolve(output),JSON.stringify(report)+'\n');
 console.log(JSON.stringify({output:resolve(output),...report.cohorts}));
}
async function pool(jobs,opts,stub){
 const count=Math.min(Number(opts.workers??4),Math.max(1,availableParallelism()-1),jobs.length);
 const out=Array(jobs.length);let next=0,done=0;
 await Promise.all(Array.from({length:count},()=>new Promise((yes,no)=>{
  const w=new Worker(new URL(import.meta.url));
  const schedule=()=>{if(next>=jobs.length){w.postMessage(null);return;}const i=next++;w.postMessage({i,job:jobs[i]});};
  w.on('message',x=>{
   if(x.error)no(new Error(x.error));
   else if(x.done)yes();
   else if(x.ready)schedule();
   else {out[x.i]=x.value;done++;if(done%6===0){
    console.error('完成',done,'/',jobs.length);
    if(opts.checkpoint)writeFileSync(resolve(opts.checkpoint),JSON.stringify(out.map((a,i)=>a===undefined?null:{index:i,data:a}))+'\n');
   }schedule();}
  });
  w.on('exit',code=>{if(code)no(new Error('worker exit '+code));});
  w.on('error',no);w.postMessage({init:true,stub});
 })));
 return out;
}
if(!isMainThread){
 let engine;
 parentPort.on('message',async m=>{
  if(!m){parentPort.postMessage({done:true});parentPort.close();return;}
  try{
   if(m.init){engine=await getEngine(m.stub);parentPort.postMessage({ready:true});return;}
   parentPort.postMessage({i:m.i,value:runJob(engine,m.job)});
  }catch(e){parentPort.postMessage({error:e.stack});}
 });
} else if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 await execute(Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('='))));
}
