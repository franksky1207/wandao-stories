// Targeted diagnostics; same authoritative model, debug only, no gameplay or authority changes.
import fs from 'node:fs';import {performance} from 'node:perf_hooks';
import {simulateBattle} from '../../../model.mjs';import {loadConfig,makeInput} from '../../runner.mjs';
const version='endgame-C-ultimate-p1',config=loadConfig('endgame/candidates.json#'+version),builds=JSON.parse(fs.readFileSync('builds-v3.json'));
const cases=[{build:'Q-high-0',seed:2026122720},{build:'Q-reasonable-1',seed:2026122721}];
const previous=[...fs.readFileSync('endgame/pilot-endgame-C-ultimate-p1.jsonl','utf8').trim().split('\n'),...fs.readFileSync('endgame/holdout-endgame-C-ultimate-p1.jsonl','utf8').trim().split('\n'),...fs.readFileSync('endgame/fine-endgame-C-ultimate-p1.jsonl','utf8').trim().split('\n')].map(JSON.parse);
// Add one actually deferred career checkpoint, not a fresh seed or reassigned build.
const dr=fs.readFileSync('endgame/final-c/balanced.decisions.jsonl','utf8').trim().split('\n').map(JSON.parse).find(x=>x.defer&&x.stage===134);
if(dr){
 const rr=fs.readFileSync('endgame/final-c/balanced.results.jsonl','utf8').trim().split('\n').map(JSON.parse).filter(x=>dr.comparisonInputHashes.includes(x.inputHash));
 if(rr.length!==3)throw Error('missing career precision triplet');
 previous.push(...rr);cases.push({build:'career-balanced-hold-s134-w'+dr.week,seed:dr.attemptSeed,stage:134,player:rr[0].player});
}
const out=[];
for(let c of cases)for(let step of [.0125,.00625]){
 let job={...c,stage:c.stage??200,step,purpose:'precision diagnostic same authority',observation:'debug'},i=makeInput(config,job,builds);
 const start=performance.now(),cpu=process.cpuUsage();let r=simulateBattle({player:i.player,encounter:i.encounter,params:i.params,seed:i.seed,observation:'debug'});let elapsed=performance.now()-start,use=process.cpuUsage(cpu);
 let old=previous.find(x=>x.inputHash===i.inputHash);if(!old||old.authorityDigest!==r.authorityDigest||r.fingerprints.input!==i.inputHash)throw Error('authority reproduction failed '+JSON.stringify(c)+' '+step);
 const boss=i.encounter.waves.flatMap(w=>w.actors).find(a=>a.id==='s200-39')?.id??null,tr=r.trace;
 const project=x=>({t:x.t,type:x.type,owner:x.ownerId,skill:x.skillId??x.itemId??x.source??null,root:x.rootId,target:x.targetId,family:x.family,actual:x.actual,raw:x.raw,hpBefore:x.hpBefore,killed:x.killed,kind:x.kind,accepted:x.accepted,reason:x.reason,duration:x.duration,point:x.point,sourcePoint:x.sourcePoint});
 let hp=r.playerMaxHp, bossHP=boss?900000:null,bossSpawn=tr.find(x=>x.type==='spawn'&&x.actorId===boss),lowest=hp,atSpawn=null,bins={},sources={},bossHits=0;
 let roots={},controls=[],guardReasons={},dependencyTimeouts=[],spawnLog=[],deathLog=[],bossRoots=[],bossDamageTaken=0,playerHealingAfter=0,playerDamageAfter=0,previousT=-1,chronological=true, illegals=[],seenDeath=new Set,seenHit=new Set();
 for(let x of tr){
  if(x.t<previousT)chronological=false;previousT=x.t;
  if(x.type==='spawn'&&String(x.actorId).startsWith('s'+job.stage+'-'))spawnLog.push({t:x.t,id:x.actorId,point:x.point});if(x.type==='spawn'&&x.actorId===boss)atSpawn=hp; if(x.type==='skillSegment'){guardReasons[x.reason]=(guardReasons[x.reason]??0)+1;if(x.reason==='dependency-timeout')dependencyTimeouts.push({t:x.t,skillId:x.skillId,root:x.rootId,index:x.index});}
  if(x.type==='hit'){
    let key=x.hitId+'|'+x.targetId;if(seenHit.has(key))illegals.push('duplicate-hit '+key);seenHit.add(key);
    if(seenDeath.has(x.targetId))illegals.push('hit-after-death '+x.targetId);
    if(x.targetId==='player'){hp=x.hpBefore-x.actual;lowest=Math.min(lowest,hp);if(x.t>=(bossSpawn?.t??Infinity)){playerDamageAfter+=x.actual;let k=(x.ownerId??'')+'|'+(x.skillId??x.itemId??x.source??'unknown');let s=sources[k]??={count:0,actual:0};s.count++;s.actual+=x.actual;}}
    if(x.targetId===boss){bossHP=x.hpBefore-x.actual;bossDamageTaken+=x.actual;bossHits++;}
  }else if(x.type==='heal'){
    if(seenDeath.has(x.targetId))illegals.push('heal-after-death '+x.targetId);
    if(x.targetId==='player'){hp+=x.actual;if(x.t>=(bossSpawn?.t??Infinity))playerHealingAfter+=x.actual;}
    if(x.targetId===boss)bossHP+=x.actual;
  }else if(x.type==='death'){if(seenDeath.has(x.targetId))illegals.push('duplicate-death '+x.targetId);seenDeath.add(x.targetId);if(String(x.targetId).startsWith('s'+job.stage+'-')||x.targetId==='player')deathLog.push({t:x.t,target:x.targetId,owner:x.ownerId,root:x.rootId});}
  else if(x.type==='control'&&x.targetId==='player'&&x.accepted&&['freeze','stun'].includes(x.kind)){controls.push(project(x));}
  else if(x.type==='root'){let k=x.ownerId+'|'+x.skillId;roots[k]=(roots[k]??0)+1;if(x.ownerId===boss)bossRoots.push(project(x));}
  let k=Math.floor(x.t/5)*5;bins[k]={playerHp:hp,bossHP};
 }
 let end=r.time,lethal=tr.find(x=>x.type==='hit'&&x.targetId==='player'&&x.killed),last=tr.filter(x=>x.t>=end-1.0&&((x.targetId==='player'&&['hit','heal','control','death'].includes(x.type))||(x.targetId===boss&&['hit','death'].includes(x.type)))).map(project);
 out.push({build:c.build,stage:job.stage,seed:c.seed,step,inputHash:i.inputHash,authorityDigest:r.authorityDigest,verifiedOldDigest:true,outcome:r.outcome,reason:r.reason,time:end,maxHp:r.playerMaxHp,endHp:r.playerHp,minHp:lowest,bossSpawn:bossSpawn?.t,atSpawn,bossHP,playerDamageAfter,playerHealingAfter,bossDamageTaken,bossHits,sources,bossRoots,controls,roots,bins,spawnLog,deathLog,guardReasons,dependencyTimeouts,lethal:lethal?project(lethal):null,lastSecond:last,chronological,illegalDiagnostics:illegals,cpuMs:(use.user+use.system)/1000,wallMs:elapsed});
 console.log(c.build,step,r.outcome,end,bossSpawn?.t,bossHP,lowest,lethal?.skillId,'diagnostics',illegals.length,elapsed.toFixed(1))
}
fs.writeFileSync('endgame/final-c/precision-trace.json',JSON.stringify(out,null,2)+'\n');
