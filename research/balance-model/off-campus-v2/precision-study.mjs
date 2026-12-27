// 3A supplemental bounded precision research, no official stage simulations.
// Existing fixture construction copied verbatim from benchmark.mjs (digest readback checked).
import {performance} from 'node:perf_hooks';
import {cpuUsage,argv} from 'node:process';
import {writeFileSync,readFileSync} from 'node:fs';
import {cpus,platform,arch} from 'node:os';
import {createHash} from 'node:crypto';
import {simulateBattle} from './model.mjs';
import {affixBaseline,modelFingerprint,sourceFingerprint,defaultParams,stableJSON,paramsFingerprint,inputFingerprint,skill} from './catalog.mjs';
const raw=JSON.parse(readFileSync(new URL('../battle-integrated-candidates.json',import.meta.url)));
const source=JSON.parse(readFileSync(new URL('../../enemy-ability/battle-enemy-ability-candidates.json',import.meta.url)));
const allSkillIds=raw.skills.map(s=>s.id),allNonCombat=raw.nonCombat.map(s=>s.id),allItems=raw.items.map(s=>s.id);
const fx=(ids,n)=>Object.fromEntries(ids.map(id=>[id,n]));
function gear(tier){
 const cols={W:['dmg','crit','critd','typ','mob'],A:['hp','hpp','regen','dodge','onkill'],X:['cd','qty','area','dur','reach']};
 return Object.entries(cols).map(([kind,ids])=>({kind,tier,lines:ids.slice(0,tier+1).map((id,i)=>({id,main:i===0,value:affixBaseline(id,tier,i===0)}))}));
}
const bossIds=['battle-boss-16','battle-boss-37','battle-boss-40'];
const regularIds=source.rows.filter(x=>x.id.startsWith('battle-enemy-')).map(x=>x.id);
function build(kind){
 if(kind==='early')return {ranks:fx(['01A'],1),equipment:[],items:[]};
 if(kind==='mid')return {ranks:fx(['01A','01B','03A','04A','04B','07A','07B','09A','09B','11A','19A','19B','20A'],3),nonCombatRanks:fx(allNonCombat,3),items:['01D','04D','07D','09D','11D','19D','20D'],equipment:gear(2)};
 if(kind==='late')return {ranks:fx(allSkillIds.slice(0,36),4),nonCombatRanks:fx(allNonCombat,4),items:[],equipment:gear(4)};
 if(kind==='boss')return {ranks:fx(allSkillIds.filter(id=>['07','09','10','11','12','13','18','19','20','24','30','35','36','40'].includes(id.slice(0,2))),4),nonCombatRanks:fx(allNonCombat,4),items:['07D','09D','10D','11D','12D','13D','18D','19D','20D','24D','30D','35D','36D','40D'],equipment:gear(4)};
 return {ranks:fx(allSkillIds,4),nonCombatRanks:fx(allNonCombat,4),items:allItems,equipment:gear(4)};
}
function createFixture(kind){
 const settings={early:[6,1,17,130,8],mid:[24,3,18,700,20],late:[80,4,20,2200,28],boss:[42,3,22,1800,22],peak:[160,4,22,3500,32],dense:[240,1,6,8000,30]}[kind];
 const [count,wn,timeout,hp,attack]=settings;
 const waves=[];
 for(let w=0;w<wn;w++){
  let actors=[];
  for(let i=w;i<count;i+=wn){
   const local=i/wn|0;
   const enemyId=kind==='early'?['battle-enemy-05','battle-enemy-10'][i%2]:regularIds[(i*7)%regularIds.length];
   // Deterministic legal front or diagonal center, same fixtures under all observations/modes.
   actors.push({id:'e'+(i+1),enemyId,hp,attack,x:.12+(local%9)*.095,y:kind==='dense'?.13+(Math.floor(local/9)%14)*.025:.10+Math.floor(local/9)*.075});
  }
  waves.push({at:w*2.5,actors});
 }
 if(kind==='boss'||kind==='peak'){
  waves[kind==='boss'?1:2].actors.push({id:'boss',enemyId:kind==='boss'?bossIds[1]:bossIds[2],hp:kind==='boss'?18000:42000,attack:kind==='boss'?38:52,x:.5,y:.22});
 }
 return {player:build(kind),encounter:{kind:kind==='boss'||kind==='peak'?'boss':'regular',timeout,waves,...(kind==='boss'||kind==='peak'?{bossId:'boss'}:{})}};
}
const kinds=['early','mid','late','boss','peak'],steps=[.05,.025,.0125];
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const risk={
 'late-near-win':()=>createFixture('late'),
 'late-near-win-pressure':()=>{const f=createFixture('late');for(const w of f.encounter.waves)for(const a of w.actors)a.attack*=1.04;return f;},
 'contact-boundary':()=>({player:build('early'),encounter:{kind:'regular',timeout:.11,waves:[{at:0,actors:[{id:'near',hp:10000,attack:20,x:.5,y:.7725,sizeClass:'medium'}]}]},params:{movementBase:.12}}),
 'control-cooldown':()=>({player:build('early'),encounter:{kind:'regular',timeout:5.01,waves:[{at:0,actors:[{id:'anchor',hp:10000,attack:0,x:.48,y:.65}]},{at:4,early:false,actors:[{id:'stun',hp:10000,attack:1,x:.52,y:.65,skills:[skill('17A',1)]}]}]},params:{movementBase:0}}),
 'dense-interaction':()=>createFixture('dense'),
};
const fixture=k=>risk[k]?.()??createFixture(k);
function union(xs){let total=0,end=-Infinity;for(let [a,b] of xs.sort((x,y)=>x[0]-y[0])){if(b<=a)continue;total+=Math.max(0,b-Math.max(a,end));end=Math.max(end,b);}return total;}
function run(kind,seed,step,observation='debug'){
 const f=fixture(kind),params={...(f.params??{}),step},input={player:f.player,encounter:f.encounter,params,seed,mode:'research',observation};
 const c0=cpuUsage(),w0=performance.now(),r=simulateBattle(input),wallMs=performance.now()-w0,c=cpuUsage(c0);
 let t=r.trace??[],p='player',minHp=r.playerMaxHp,taken=0,healed=0,dealt=0,pRoots=0,eRoots=0,playerControls=0,intervals=[],allIntervals=new Map(),controlSeconds=0,actions=[];
 for(const e of t){
  if(e.type==='hit'){if(e.targetId===p){taken+=e.actual;minHp=Math.min(minHp,e.hpBefore-e.actual);}if(e.ownerId===p)dealt+=e.actual;}
  if(e.type==='death'&&e.targetId===p)minHp=0;
  if(e.type==='heal'&&e.targetId===p)healed+=e.actual;
  if(e.type==='root'&&e.family==='P'){if(e.ownerId===p)pRoots++;else eRoots++;}
  if(e.type==='control'&&e.accepted){let duration=Math.min(e.duration??0,Math.max(0,r.time-e.t));controlSeconds+=duration;let a=allIntervals.get(e.targetId)??[];a.push([e.t,e.t+duration]);allIntervals.set(e.targetId,a);if(e.targetId===p){playerControls++;if(['freeze','stun'].includes(e.kind))intervals.push([e.t,e.t+duration]);}}
  if(['root','hit','death','heal','control','spawn','summon-end'].includes(e.type))actions.push({t:e.t,key:[e.type,e.ownerId??null,e.targetId??null,e.rootId??null,e.skillId??null,e.segment??null,e.family??null,e.kind??null,e.accepted??null],actual:e.actual??null,reason:e.reason??null});
 }
 let controlUnion=[...allIntervals.values()].reduce((a,x)=>a+union(x),0);
 const row={kind,seed,step,observation,modelHash:modelFingerprint(),sourceHash:sourceFingerprint,inputHash:r.fingerprints.input,baseFixtureHash:sha(f),stepHash:paramsFingerprint({...defaultParams,...params}),outcome:r.outcome,reason:r.reason,time:r.time,hp:r.playerHp,maxHp:r.playerMaxHp,minHp:observation==='debug'?minHp:null,
 counts:r.counts,damage:r.stats.damage,healed:r.stats.healed,playerDamage:dealt,playerTaken:taken,playerHealed:healed,playerSkillRoots:pRoots,enemySkillRoots:eRoots,controlSeconds,controlUnion,playerControls,playerHardSeconds:union(intervals),stats:Object.fromEntries(Object.entries(r.stats).filter(([k,v])=>typeof v==='number')),
 authorityDigest:r.authorityDigest,semanticOrderHash:sha(actions.map(a=>a.key)),actionCount:actions.length,cpuMs:(c.user+c.system)/1000,wallMs,perGameCpuMs:(c.user+c.system)/1000/r.time,perGameWallMs:wallMs/r.time,profile:r.profile??null};
 if(kind==='contact-boundary'||kind==='control-cooldown')row.targetedEvents=t.filter(e=>e.type==='root'||e.type==='control'||e.type==='hit'&&e.family==='B').map(e=>({t:e.t,type:e.type,ownerId:e.ownerId??null,targetId:e.targetId??null,skill:e.skillId??null,family:e.family??null,kind:e.kind??null,accepted:e.accepted??null,duration:e.duration??null,point:e.point??null,sourcePoint:e.sourcePoint??null}));
 return {row,actions};
}
const fields=['time','hp','minHp','playerDamage','playerTaken','playerHealed','damage','healed','playerSkillRoots','enemySkillRoots','controlSeconds','controlUnion','playerControls','playerHardSeconds','counts.spawned','counts.killed','stats.controlAccepted','stats.hits','stats.pairCorrections'];
const val=(o,k)=>k.split('.').reduce((x,y)=>x[y],o);
function compare(a,b){
 const x=a.row,y=b.row;
 if(!a.actions||!b.actions)return {kind:x.kind,seed:x.seed,from:x.step,to:y.step,outcomeChanged:x.outcome!==y.outcome,reasonChanged:x.reason!==y.reason,digestSame:x.authorityDigest===y.authorityDigest,semanticOrderSame:x.semanticOrderHash===y.semanticOrderHash,firstSemanticDifference:null,firstEventDifference:null,summaryOnlyReused:true,deltas:Object.fromEntries(fields.map(k=>[k,val(y,k)-val(x,k)])),cpuRatio:y.cpuMs/x.cpuMs,wallRatio:y.wallMs/x.wallMs};
 let index=0;
 while(index<a.actions.length&&index<b.actions.length&&JSON.stringify(a.actions[index].key)===JSON.stringify(b.actions[index].key))index++;
 let semanticDiverged=index<Math.max(a.actions.length,b.actions.length);
 let j=0;while(j<a.actions.length&&j<b.actions.length&&JSON.stringify(a.actions[j])===JSON.stringify(b.actions[j]))j++;
 return {kind:x.kind,seed:x.seed,from:x.step,to:y.step,outcomeChanged:x.outcome!==y.outcome,reasonChanged:x.reason!==y.reason,digestSame:x.authorityDigest===y.authorityDigest,semanticOrderSame:!semanticDiverged,commonSemanticPrefix:index,firstSemanticDifference:semanticDiverged?[a.actions[index]??null,b.actions[index]??null]:null,firstEventDifference:j<Math.max(a.actions.length,b.actions.length)?[a.actions[j]??null,b.actions[j]??null]:null,deltas:Object.fromEntries(fields.map(k=>[k,val(y,k)-val(x,k)])),cpuRatio:y.cpuMs/x.cpuMs,wallRatio:y.wallMs/x.wallMs};
}
const args=Object.fromEntries(argv.slice(2).map(x=>x.replace(/^--/,'').split('=')));
const mode=args.mode??'base',old=JSON.parse(readFileSync(new URL('./benchmark-results.json',import.meta.url)));
let jobs=mode==='base'?kinds.flatMap(k=>Array.from({length:4},(_,i)=>[k,2026122700+i])):mode==='risk'?Object.keys(risk).map(k=>[k,k.startsWith('late-near-win')?2026122704:2026122700]):JSON.parse(args.jobs??'[]');
if(mode==='verify'){
 const files=[args.base,args.risk,args.fine],rows=files.flatMap(f=>JSON.parse(readFileSync(f)).rows);
 for(const row of rows){
  const f=fixture(row.kind),params={...defaultParams,...f.params,step:row.step};
  if(row.modelHash!==modelFingerprint()||row.sourceHash!==sourceFingerprint||row.baseFixtureHash!==sha(f)||row.stepHash!==paramsFingerprint(params)||row.inputHash!==inputFingerprint({player:f.player,encounter:f.encounter,params,seed:row.seed,modelHash:modelFingerprint()}))throw Error('fingerprint mismatch '+row.kind+' '+row.seed+' '+row.step);
 }
 console.log('verified '+rows.length+' stored rows by full input hash; no simulation');process.exit(0);
}
if(!jobs.length)throw Error('no jobs');
const chosen=mode==='fine'?[.0125,.00625]:steps;
const out={scope:'3A supplemental synthetic cases, not official stages',mode,environment:{node:process.version,platform:platform(),arch:arch(),cpu:cpus()[0].model},modelHash:modelFingerprint(),sourceHash:sourceFingerprint,steps:chosen,warm:[],rows:[],pairs:[],historicComparisons:[]};
if(mode==='base')for(const k of kinds){const z=run(k,1,.025);out.warm.push({kind:k,cpuMs:z.row.cpuMs,wallMs:z.row.wallMs});}
for(let [i,[k,seed]] of jobs.entries()){
 const order=chosen.map((_,j)=>chosen[(j+i)%chosen.length]);
 const a=order.map(step=>{
   if(mode==='fine'&&step===.0125){
     const source=[...JSON.parse(readFileSync(args.base)).rows,...JSON.parse(readFileSync(args.risk)).rows];
     const row=source.find(r=>r.kind===k&&r.seed===seed&&r.step===step),f=fixture(k),params={...defaultParams,...f.params,step};
     if(!row||row.modelHash!==modelFingerprint()||row.sourceHash!==sourceFingerprint||row.baseFixtureHash!==sha(f)||row.stepHash!==paramsFingerprint(params)||row.observation!=='debug'||row.inputHash!==inputFingerprint({player:f.player,encounter:f.encounter,params,seed,modelHash:modelFingerprint()}))throw Error('inexact reuse '+k);
     return {row:{...row,reused:true},actions:null};
   }
   return run(k,seed,step);
 }).sort((a,b)=>b.row.step-a.row.step);
 out.rows.push(...a.map(x=>x.row));for(let j=1;j<a.length;j++)out.pairs.push(compare(a[j-1],a[j]));
 for(const x of a){let h=x.row.step===.05?old.single.find(r=>r.job.kind===k&&r.job.seed===seed):x.row.step===.025?old.fine.find(r=>r.job.kind===k&&r.job.seed===seed):null;if(h)out.historicComparisons.push({kind:k,seed,step:x.row.step,match:h.authorityDigest===x.row.authorityDigest});}
 console.log(k,seed,a.map(x=>[x.row.step,x.row.outcome,x.row.time,Math.round(x.row.hp),Math.round(x.row.cpuMs)]));
}
if(mode==='base'){out.profiles=steps.map(step=>run('peak',2026122700,step,'profile').row);for(const p of out.profiles)p.matchesDebug=out.rows.find(x=>x.kind===p.kind&&x.seed===p.seed&&x.step===p.step).authorityDigest===p.authorityDigest;}
writeFileSync(args.out??'/tmp/3a-precision.json',JSON.stringify(out,null,2)+'\n');
