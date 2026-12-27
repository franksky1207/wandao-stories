import fs from 'node:fs';
import {simulateBattle} from '../../model.mjs';
import {makeInput} from '../../study3-bf/runner.mjs';
import {candidate} from './generate.mjs';
const builds=JSON.parse(fs.readFileSync(new URL('../career/ownership-builds.json',import.meta.url)));
const plan={1:[0,26],5:[13,26],25:[26,52],50:[26,52],75:[26,104],100:[52,104],125:[104,156],150:[156,260],175:[260,390],198:[260,390],200:[390,520]};
const group=process.argv[2]??'early',step=Number(process.argv[3]??.025),name=process.argv[4]??'Bplus',config=candidate(name);
let n=group==='early'?[1,5,25,50]:group==='middle'?[75,100,125,150]:[175,198,200];
let out=process.argv[5]??('/tmp/horde-b/representative-'+name+'-'+group+'-'+step+'.jsonl');
if(process.env.HORDE_STAGE)n=[Number(process.env.HORDE_STAGE)];
for(const stage of n){for(const week of process.env.HORDE_WEEKS?process.env.HORDE_WEEKS.split(',').map(Number):plan[stage]){
 const build='balanced-2026122701-'+(week===0?'first-eligible':'w'+week), p=builds[build];
 if(!p)throw Error('missing '+build);
 const input=makeInput(config,{stage,build,player:p,seed:2026122701,step,observation:'debug'},builds);
 let start=performance.now(),cpu=process.cpuUsage();const z=simulateBattle(input), elapsed=performance.now()-start, cu=process.cpuUsage(cpu);
 const planned=new Set(input.encounter.waves.flatMap(w=>w.actors.map(a=>a.id))), bossId=input.encounter.waves.flatMap(w=>w.actors).find(a=>a.enemyId.includes('boss'))?.id;
 let killsBy5s={},spawnsBy5s={},countsBySource={},rootHits={},rootKills={},roots=new Set(),pRoots=0,pHits=0,pDamage=0,received=0,healed=0,minHp=z.playerMaxHp,bossAlive=false,bossSpawn=null,bossDeath=null,killDuringBoss=0;
 let actorCount=0,aliveIntegral=0,lastT=0;
 for(const e of z.trace){
  const d=e.t-lastT;aliveIntegral+=d*actorCount;lastT=e.t;
  if(e.type==='spawn'&&planned.has(e.actorId)){actorCount++;spawnsBy5s[Math.floor(e.t/5)]=(spawnsBy5s[Math.floor(e.t/5)]??0)+1;if(e.actorId===bossId){bossAlive=true;bossSpawn=e.t;}}
  if(e.type==='root'&&e.ownerId==='player'){pRoots++;roots.add(e.rootId)}
  if(e.type==='hit'){
   if(e.ownerId==='player'&&planned.has(e.targetId)){pHits++;pDamage+=e.actual??0;let k=e.source??e.skillId??e.itemId??'unknown';let r=countsBySource[k]??(countsBySource[k]={hits:0,kills:0,damage:0});r.hits++;r.damage+=e.actual??0;if(e.killed)r.kills++;if(e.rootId)rootHits[e.rootId]=(rootHits[e.rootId]??0)+1;}
   if(e.targetId==='player'){received+=e.actual??0;minHp=Math.min(minHp,e.hpBefore-e.actual)}
  }
  if(e.type==='heal'&&e.targetId==='player')healed+=e.actual??0;
  if(e.type==='death'&&planned.has(e.targetId)){actorCount--;killsBy5s[Math.floor(e.t/5)]=(killsBy5s[Math.floor(e.t/5)]??0)+1;if(e.targetId===bossId){bossAlive=false;bossDeath=e.t;}else if(bossAlive)killDuringBoss++;if(e.rootId&&e.ownerId==='player')rootKills[e.rootId]=(rootKills[e.rootId]??0)+1;}
 }
 aliveIntegral+=(z.time-lastT)*actorCount;
 if(Object.values(killsBy5s).reduce((a,b)=>a+b,0)!==z.counts.killed)throw Error('planned kill trace count mismatch');
 const r={name,stage,week,build,step,seed:input.seed,sourceHash:input.sourceHash,modelHash:input.modelHash,inputHash:input.inputHash,digest:z.authorityDigest,outcome:z.outcome,reason:z.reason,time:z.time,hp:z.playerHp,maxHp:z.playerMaxHp,minHp,counts:z.counts,peak:z.stats.peakAlive,averageAlive:aliveIntegral/z.time,emptySeconds:z.stats.emptySeconds,kps:z.counts.killed/z.time,roots:pRoots,hits:pHits,hitsPerRoot:pRoots?pHits/pRoots:0,killPerRoot:pRoots?z.counts.killed/pRoots:0,peakRootHits:Math.max(0,...Object.values(rootHits)),peakRootKills:Math.max(0,...Object.values(rootKills)),pDamage,received,healed,killDuringBoss,bossSpawn,bossDeath,countsBySource,killsBy5s,spawnsBy5s,wallMs:elapsed,cpuMs:(cu.user+cu.system)/1000};
 fs.appendFileSync(out,JSON.stringify(r)+'\n');console.log(JSON.stringify(Object.fromEntries(Object.entries(r).filter(([k])=>!['countsBySource','killsBy5s','spawnsBy5s','sourceHash','modelHash','inputHash','digest'].includes(k)))));
}}
