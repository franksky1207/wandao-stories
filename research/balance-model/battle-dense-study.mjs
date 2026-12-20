// Independent tuners and held-out evidence for the candidate 200-stage maps.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {gzipSync} from 'node:zlib';
import {makeDenseStage,makeDenseEncounter,loadDenseSettings,mobs,bosses,families,calibrationSeeds,holdoutSeeds,BASIS} from './battle-dense-curves.mjs';
import {makeProfile} from './battle-stages.mjs';
const base=new URL('.',import.meta.url);
const engineFile=process.env.CURVE_PREVIEW?'battle-integrated-model.mjs':'battle-precision-model.mjs';
const engine=await import(new URL(engineFile,base));
const catalog=JSON.parse(readFileSync(new URL('battle-integrated-candidates.json',base)));
const loadoutFile=new URL('curve-loadouts.mjs',base);
const optional=existsSync(loadoutFile)?await import(loadoutFile):null;
const stageSlots=process.env.CURVE_STAGE_SAMPLES?Number(process.env.CURVE_STAGE_SAMPLES):6;
const holdout=process.env.CURVE_HOLDOUT?Number(process.env.CURVE_HOLDOUT):64;
const step=process.env.CURVE_STEP?Number(process.env.CURVE_STEP):.125;
const fullIDs=catalog.skills.map(s=>s.id);
const allItems=catalog.items.map(x=>x.id);
const idGroups=['ivInitial','ivOrdinary','ivMatched','ivWash','ivHigh','ivPerfect','ivPartial','iiiIVGear','iiiFull'];
const equipProxy={ivInitial:.91,ivOrdinary:.99,ivMatched:1,ivWash:1.06,ivHigh:1.15,ivPerfect:1.25,ivPartial:1,iiiIVGear:1,iiiFull:1};
function configPlayer(id,seed,stage){
 if(id.startsWith('naked:'))return {player:{ranks:{[id.slice(6)]:1},items:[],gear:{}},details:null};
 if(id==='none')return {player:{ranks:{},items:[],gear:{}},details:null};
 if(id.startsWith('route:'))return {player:makeProfile(stage,id.slice(6)),details:null};
 if(optional){
   const s=optional.makeCurveLoadout(id,seed);
   const p=s.combat??s.player;
   assert.ok(p?.ranks&&p.gear&&p.items,JSON.stringify(s).slice(0,200));
   return {player:p,details:{slots:s.slots.map(x=>({kind:x.kind,tier:x.tier,selected:x.selected})),paidCraft:s.ledger.paidCraftTransactions,paidWash:s.ledger.paidWashTransactions,materialPaid:s.ledger.materialPaid,perMaterialHours:s.ledger.perMaterialHours}};
 }
 assert.ok(process.env.CURVE_PREVIEW,'缺少合法抽裝備研究程式');
 const ranks=Object.fromEntries(fullIDs.slice(0,id==='ivPartial'?44:64).map(x=>[x,id.startsWith('iii')?3:4]));
 const items=id==='ivPartial'?allItems.slice(0,12):allItems;
 return {player:{ranks,items,gear:engine.makeGear(id==='iiiFull'?3:4,'tempo',equipProxy[id]??1),spec:'直擊'},details:null};
}
const phaseKeys=['durationSeconds','emptySeconds','exactlyOneEnemySeconds','multiEnemySeconds','enemySeconds','hits','nativeHits','terminalHits','enemyHits','legalTargetMisses','invalidImpacts','peak','damage','taken','heal','casts','cooldownReadyWithoutTarget','cooldownReadyOpportunities','effectiveRoots'];
const keys=['result','s','finalHp','ratio','bossDeath','lastMobDeath','peak','remaining','active','attacks','native','item','heal','damage','taken','idlePre90','idle','peakTick','pending','summonPeak','projectilePeak','eventInstants','killedMobs','spawnedMobs','killedPerSecond','at90Hp','at120Hp','at90Mobs','at120Mobs','cooldownReadyWithoutTarget','cooldownReadyOpportunities','effectiveRoots',...['pre90','mixed90_120','cleanup120_180'].flatMap(x=>phaseKeys.map(k=>x+'.'+k))];
const num=x=>typeof x==='number'&&Number.isFinite(x)?+x.toFixed(6):x??null;
function row(x){
  const e=x.evt, a=x.phases??[];
  return [x.outcome,x.time,x.hp,x.healthRatio,x.bossDeath,x.lastMobDeath,x.peak,x.remaining,x.active,e.roots,
    (e.P??0)+(e.S??0)+(e.T??0),e.I,e.heal,a.reduce((s,z)=>s+z.damage,0),a.reduce((s,z)=>s+z.taken,0),x.idleBefore90Seconds,x.idleSeconds,e.peakPerTick,e.pendingPeak,e.summonPeak,e.projectilePendingPeak,x.observation?.eventInstants,x.killedMobs,x.spawnedMobs,x.killedMobs/x.time,x.at90?.hp,x.at120?.hp,x.at90?.mobs,x.at120?.mobs,e.cooldownReadyWithoutTarget,e.cooldownReadyOpportunities,e.effectiveRoots,...[0,1,2].flatMap(i=>phaseKeys.map(k=>a[i]?.[k]))].map(num);
}
function score(cell){
  const settled=[];
  const bank=cell.bank==='calibration'?calibrationSeeds:holdoutSeeds;
  for(let i=0;i<cell.n;i++){
   const seed=bank[i+(cell.offset??0)],gSeed=(seed^0x505a1451)>>>0;
   const {player,details}=configPlayer(cell.loadout,gSeed,cell.stage);
   const cfg=makeDenseStage(cell.stage,cell.curve),e=makeDenseEncounter(cfg,seed);
   const f=engine.simulateBattle({player,encounter:e,seed,step,trace:false,catalog});
   assert.equal(f.planned,cfg.count+1);
   if(f.outcome==='win')assert.ok(f.time>=120&&f.time<=180&&f.remaining===0&&f.hp>0);
   settled.push({r:row(f),loadout:cell.keepGear?{gear:player.gear,details}:undefined,used:cell.keepGear?{skills:Object.keys(f.cast??{}).sort(),items:Object.keys(f.itemUsed??{}).sort(),nativeNoTarget:f.evt.nativeNoTarget,lockedTargetLost:f.evt.lockedTargetLost,invalidImpact:f.evt.invalidImpact}:undefined});
  }
  return settled;
}
function display(a,q){return a[Math.floor(Math.max(0,a.length-1)*q)]??null;}
function stat(items){
 const a=items.filter(Number.isFinite).sort((x,y)=>x-y);
 return [a.length,a[0]??null,display(a,.1),display(a,.5),display(a,.9),a.at(-1)??null];
}
function out(x){return x[0]==='win';}
function summarize(raw){
 const by=Object.fromEntries(keys.slice(1).map((x,i)=>[x,stat(raw.map(v=>v.r[i+1]))]));
 const wins=raw.filter(v=>out(v.r));
 const n=raw.length,w=wins.length,p=w/n,z=1.959963984540054,d=1+z*z/n,m=(p+z*z/2/n)/d,h=z*Math.sqrt(p*(1-p)/n+z*z/4/n**2)/d;
 return {n,wins:w,deaths:raw.filter(v=>v.r[0]==='death').length,timeouts:raw.filter(v=>v.r[0]==='timeout').length,r: num(p),interval95:[num(Math.max(0,m-h)),num(Math.min(1,m+h))],by,
 winners:{time:stat(wins.map(x=>x.r[1])),hpFraction:stat(wins.map(x=>x.r[3])),bossDeath:stat(wins.map(x=>x.r[4]))}};
}
function calibration(mode){
 const cells=[];
 const attackGrid=mode==='pilot'?[.75,.95,1.20,1.45,1.75,2.1]:[.78,1,1.22,1.45,1.72,2.1,2.6];
 const hpGrid=mode==='pilot'?[.85,1.05,1.28]:[.88,1.13,1.42];
 for(const family of Object.keys(families))for(const m of hpGrid)for(const attack of attackGrid) {
   const curve={family,mobHP:m,mobAttack:attack,bossHP:mode==='pilot'?1.04:1.07,bossAttack:1.05};
   for(const loadout of mode==='pilot'?['ivOrdinary','ivPerfect']:['ivOrdinary','ivWash','ivHigh','ivPerfect'])
     cells.push({id:family+'/'+m+'/'+attack+'/'+loadout,bank:'calibration',stage:200,curve,loadout,n:mode==='pilot'?2:6});
 }
 return cells;
}
function final(){
 const cells=[];
 for(const curve of ['A','B','C']){
   for(let stage=1;stage<=200;stage++) cells.push({id:curve+'/stage-'+stage,curve,stage,bank:'holdout',loadout:'route:hybrid',n:stageSlots});
   if(curve==='A')for(const s of catalog.skills.filter(x=>x.numeric.tiers[0].segments.some(seg=>seg.coefficientPct>0)))
     cells.push({id:curve+'/first/'+s.id,curve,stage:1,bank:'holdout',loadout:'naked:'+s.id,n:32});
   if(curve==='A')cells.push({id:curve+'/first/no',curve,stage:1,bank:'holdout',loadout:'none',n:32});
   for(const l of idGroups) cells.push({id:curve+'/end/'+l,curve,stage:200,bank:'holdout',loadout:l,n:['ivOrdinary','ivWash','ivHigh','ivPerfect'].includes(l)?holdout:20,keepGear:true});
   for(const stage of [13,23,25,26,27,28,29,30,31,32,49,74,100,150,180])
     for(const route of (stage<80?['aoe','single','survival']:['dot','summon','control']))
       cells.push({id:curve+'/cliff/'+stage+'/'+route,curve,stage,bank:'holdout',loadout:'route:'+route,n:16});
   for(const stage of [10,28,50,75,100,125,150,175,190,200])
     for(const loadout of (stage<200?['iOrdinary','iiOrdinary','iiiFull','ivOrdinary']:['iOrdinary','iiOrdinary']))
       cells.push({id:curve+'/fixed-rank/'+stage+'/'+loadout,curve,stage,bank:'holdout',loadout,n:8});
 }
 return cells;
}
function structures(settings){
 return Object.fromEntries(Object.keys(settings).map(curve=>{
  const a=Array.from({length:200},(_,i)=>makeDenseStage(i+1,curve)), v={};
  for(const c of a){
   (v[c.archetype]??=[]).push(c);
   assert.ok(c.pool.every(x=>mobs.some(y=>y.id===x&&y.unlock<=c.stage)));
   const x=makeDenseEncounter(c,holdoutSeeds[0]);
   assert.equal(x.mobs.length,c.count);
   assert.equal(x.boss.at,90);
   assert.ok(x.mobs.every(x=>x.at>=0&&x.at<120));
  }
  assert.equal(Object.keys(v).length,40);
  for(const z of Object.values(v)){
   assert.equal(z.length,5);
   for(let i=1;i<5;i++){
    assert.ok(z[i].bossHp>z[i-1].bossHp,`${curve} ${z[i].archetype} ${z[i].stage}`);
    assert.ok(z[i].bossAttack>z[i-1].bossAttack);
   }
  }
  return [curve,a];
 }));
}
async function collect(cells){
 const count=Math.min(cells.length,Math.max(1,Number(process.env.CURVE_WORKERS)||8));
 const queue=Array.from({length:count},()=>[]);
 for(let i=0;i<cells.length;i++)queue[i%count].push(cells[i]);
 const batches=await Promise.all(queue.map(jobs=>new Promise((done,bad)=>{
   const w=new Worker(new URL(import.meta.url),{workerData:{wandaoDenseJobs:jobs}});
   w.on('message',done);w.on('error',bad);w.on('exit',code=>{if(code)bad(new Error('worker '+code));});
 })));
 return Object.assign({},...batches);
}
async function main(){
 const mode=process.argv[2]??'final',out=process.argv[3]??('battle-dense-'+mode+'.json');
 let cells=mode==='final'?final():mode==='short'?
  JSON.parse(readFileSync(process.argv[4],'utf8')).flatMap((curve,j)=>(process.env.CURVE_SHORT_LOADS?.split(',')??['ivOrdinary','ivWash','ivHigh','ivPerfect']).map(loadout=>({id:j+'/'+loadout,bank:'calibration',stage:200,curve,loadout,n:Number(process.env.CURVE_SHORT_N)||12}))):
  calibration(mode);
 if(mode==='final'&&process.argv[4])cells=cells.filter(x=>x.curve===process.argv[4]);
 if(mode==='final'&&process.env.CURVE_GROUP)cells=cells.filter(x=>process.env.CURVE_GROUP==='ends'?x.id.includes('/end/'):!x.id.includes('/end/'));
 const configs=mode==='final'?structures(loadDenseSettings()):null;
 const raw=await collect(cells);
 const fingerprints=Object.fromEntries([engineFile,'battle-integrated-candidates.json',...(optional?['curve-loadouts.mjs']:[])].map(s=>[s,createHash('sha256').update(readFileSync(new URL(s,base))).digest('hex')]));
 if(mode==='final'){const first=['A','B','C'].map(k=>makeDenseEncounter(1,holdoutSeeds[0],k)); assert.deepEqual(first[0],first[1]);assert.deepEqual(first[1],first[2]);}
 const summary=cells.map(c=>({...c,...summarize(raw[c.id])}));
 const packed=gzipSync(JSON.stringify(Object.fromEntries(cells.map(c=>[c.id,raw[c.id]]))),{level:9}).toString('base64');
 writeFileSync(resolve(out),JSON.stringify({basis:BASIS,mode,engine:engineFile,step,fingerprints,...(configs?{configs,mobs,bosses}:{}),families,rawKeys:keys,
   stats:['n','min','p10','p50','p90','max'],seedBank:mode==='final'?holdoutSeeds:calibrationSeeds,summary,n:summary.reduce((s,x)=>s+x.n,0),packed})+'\n');
 console.log(JSON.stringify({mode,cells:cells.length,n:summary.reduce((s,x)=>s+x.n,0),out}));
}
if(!isMainThread&&workerData?.wandaoDenseJobs)parentPort.postMessage(Object.fromEntries(workerData.wandaoDenseJobs.map(c=>[c.id,score(c)])));
else if(isMainThread)await main();
