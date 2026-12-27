// Only nine documented sensitivity inputs, each .0125/.00625 on actual formal runtime.
// Compare historical pinned evidence but never label it a new run or cache.
import fs from 'node:fs';import path from 'node:path';import zlib from 'node:zlib';import crypto from 'node:crypto';import {pathToFileURL,fileURLToPath} from 'node:url';import {performance} from 'node:perf_hooks';import assert from 'node:assert/strict';
const root=path.resolve(process.argv[2]??fileURLToPath(new URL('../../',import.meta.url))),out=process.argv[3]??path.join(root,'research/art/battle-8-evidence/precision-results.json'),imp=p=>import(pathToFileURL(p).href),r=path.join(root,'research/balance-model/off-campus-v2'),eng=path.join(root,'src/battle/engine'),ed=path.join(r,'study3-bf/endgame');
const C=await imp(path.join(eng,'catalog.mjs')),M=await imp(path.join(eng,'model.mjs')),F=await imp(path.join(eng,'formal-stages.mjs')),H=await imp(path.join(r,'catalog.mjs'));
const read=p=>JSON.parse(p.endsWith('.gz')?zlib.gunzipSync(fs.readFileSync(p)):fs.readFileSync(p,'utf8')),jsonl=s=>s.trim().split('\n').map(JSON.parse),sha=v=>crypto.createHash('sha256').update(H.stableJSON(v)).digest('hex');
const builds=read(path.join(r,'study3-bf/builds-v3.json')),mixed=read(path.join(ed,'final-c/mixed-coverage.json.gz')),balanced=jsonl(read(path.join(ed,'final-c/balanced-evidence.json.gz'))['results.jsonl']),end=read(path.join(ed,'evidence.json.gz')),repair=read(path.join(ed,'final-c/13a-regression-evidence.json.gz')),repaired=jsonl(repair['13a-regression-results.jsonl']);
const endRows=Object.entries(end.runs).filter(([k])=>k.includes('endgame-C-ultimate-p1')).flatMap(([,v])=>v.rows),cases=[];
const stages=[105,170,175,180],flips=[['Q-reasonable-1',2026122721],['Q-reasonable-2',2026122722],['Q-high-0',2026122720],['Q-theory',2026122720],['G-casual-2026122701-520',2026122720]];
for(let stage of stages){let z=mixed.effectiveCoverage.rows.find(x=>x[0]===stage)[1].find(x=>x.where==='balanced selected first-clear');const select=balanced.find(x=>x.inputHash===z.oldInputHash);assert.ok(select);cases.push({name:'flag-'+stage+'-balanced',stage,seed:z.seed,player:select.player,prior:balanced.filter(x=>x.stage===stage&&x.seed===z.seed&&H.stableJSON(x.player)===H.stableJSON(select.player))});}
for(let [build,seed] of flips){assert.ok(builds[build]);cases.push({name:'terminal-'+build,stage:200,seed,player:builds[build],prior:endRows.filter(x=>x.stage===200&&x.build===build&&x.seed===seed)});}
function summarize(x,wallMs,cpuMs){let low=x.playerMaxHp,received=0,healed=0,playerRoots=0,intervals=[];for(let t of x.trace??[]){if(t.type==='hit'&&t.targetId==='player'){received+=t.actual;low=Math.min(low,t.hpBefore-t.actual);}if(t.type==='heal'&&t.targetId==='player')healed+=t.actual;if(t.type==='root'&&t.ownerId==='player'&&t.family==='P')playerRoots++;if(t.type==='death'&&t.targetId==='player')low=0;if(t.type==='control'&&t.targetId==='player'&&t.accepted&&['freeze','stun'].includes(t.kind))intervals.push([t.t,Math.min(x.time,t.t+(t.duration??0))]);}
 let end=-Infinity,hardSeconds=0;for(let [a,b] of intervals.sort((a,b)=>a[0]-b[0]))if(b>a){hardSeconds+=Math.max(0,b-Math.max(a,end));end=Math.max(end,b);}
 return {outcome:x.outcome,reason:x.reason,time:x.time,hp:x.playerHp,maxHp:x.playerMaxHp,minHp:low,received,healed,playerRoots,hardSeconds,counts:x.counts,stats:Object.fromEntries(Object.entries(x.stats).filter(([,v])=>typeof v==='number')),playerStats:x.stats.byActor?.player??{},authorityDigest:x.authorityDigest,fingerprints:x.fingerprints,wallMs,cpuMs};
}
const differs=(a,b,abs,rel)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)>Math.max(abs,rel*Math.max(Math.abs(a),Math.abs(b)))+1e-9;
function flags(a,b){const z=[];if(a.outcome!==b.outcome)z.push('outcome');if(a.reason!==b.reason)z.push('reason');for(let k of ['planned','spawned','killed'])if(a.counts[k]!==b.counts[k])z.push(k);if(differs(a.time,b.time,.05,.02))z.push('elapsed');for(let k of ['hp','minHp'])if(differs(a[k],b[k],.02*Math.max(a.maxHp,b.maxHp),0))z.push(k);for(let k of ['received','healed'])if(differs(a[k],b[k],.01*Math.max(a.maxHp,b.maxHp),.03))z.push(k);for(let k of ['roots','skillRoots','appliedHits'])if(differs(a.stats[k],b.stats[k],1,.02))z.push(k);for(let k of ['damage','healed'])if(differs(a.playerStats[k],b.playerStats[k],.01*Math.max(a.maxHp,b.maxHp),.03))z.push('player'+k);if(differs(a.hardSeconds,b.hardSeconds,.05,.02))z.push('hardSeconds');return z;}
const evidence={schema:'batch8-precision-flags-v1',scope:'nine exact documented historically unresolved inputs, 18 actual runtime calls; not general convergence nor formal C balance rerun',sourceHash:C.sourceFingerprint,modelHash:C.modelFingerprint(),runs:[],failures:[]};
for(const c of cases){
 let row={name:c.name,stage:c.stage,seed:c.seed,player:c.player,pairs:[]};
 try{for(const step of [.0125,.00625]){
  let prior=c.prior.find(x=>x.step===step);assert.ok(prior,'missing historical paired input '+c.name+' '+step);
  const encounter=F.buildFormalEncounter(c.stage),params={...H.defaultParams,...F.formalParams,step},paramsHash=H.paramsFingerprint(params);
  // Verify full historical input under its own archived model/source hash.
  const oldInputHash=sha({version:H.modelVersion,sourceFingerprint:prior.sourceHash,modelHash:prior.modelHash,player:c.player,encounter,params,seed:c.seed,mode:'formal',rngVersion:H.RNG_VERSION});
  assert.equal(paramsHash,prior.paramsHash,'same params '+c.name);assert.equal(oldInputHash,prior.inputHash,'same full historical input '+c.name);
  const patched=repaired.find(x=>x.stage===c.stage&&x.seed===c.seed&&x.step===step&&String(x.purpose??'').includes(prior.inputHash));const compared=patched??prior;
  const t=performance.now(),cpu=process.cpuUsage(),now=M.simulateBattle({player:c.player,encounter,params,seed:c.seed,mode:'debug'});
  const cpuNow=process.cpuUsage(cpu),record=summarize(now,performance.now()-t,(cpuNow.user+cpuNow.system)/1000);
  row.pairs.push({step,params,paramsHash,oldInputHash,history:{modelHash:compared.modelHash,sourceHash:compared.sourceHash,inputHash:compared.inputHash,authorityDigest:compared.authorityDigest,outcome:compared.outcome,reason:compared.reason,time:compared.time,hp:compared.hp,minHp:compared.minHp,counts:compared.counts},current:record,historyAuthorityEqual:record.authorityDigest===compared.authorityDigest});
 }
 row.flags=flags(row.pairs[0].current,row.pairs[1].current);row.resolved=row.flags.length===0;row.conclusion=row.resolved?'tested pair no material discrepancy; not universal convergence':'retain explicit precision-sensitive flag; no majority vote';
 }catch(error){evidence.failures.push({name:c.name,error:error.stack??String(error)});}
 evidence.runs.push(row);fs.writeFileSync(out,JSON.stringify(evidence,null,2));console.log(row.name,row.pairs.map(x=>[x.step,x.current.outcome,x.historyAuthorityEqual,x.current.wallMs]),row.flags??'error',evidence.failures.at(-1)?.name===row.name?evidence.failures.at(-1).error:'');
}
if(evidence.failures.length)process.exitCode=1;
