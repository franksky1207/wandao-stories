// Read-only evidence verification. No calls to runJobs/evaluate/simulateBattle.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {loadConfig,makeInput,buildEncounter} from '../../runner.mjs';
// Pure precision comparator copied exactly from current 3f-driver; avoid importing heavy life dependencies.
const frac=(a,b)=>Math.max(Math.abs(a),Math.abs(b));
const differs=(a,b,floor,rel)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)>Math.max(floor,rel*frac(a,b));
function compare(a,b){
 const f=[];
 if(a.outcome!==b.outcome)f.push('outcome');
 if(a.reason!==b.reason)f.push('reason');
 for(const k of ['planned','spawned','killed'])if(a.counts[k]!==b.counts[k])f.push(k);
 if(differs(a.time,b.time,.05,.02))f.push('elapsed');
 if(differs(a.hp,b.hp,.02*Math.max(a.maxHp,b.maxHp),0))f.push('remainingHp');
 if(differs(a.minHp,b.minHp,.02*Math.max(a.maxHp,b.maxHp),0))f.push('minimumHp');
 for(const k of ['received','healed'])if(differs(a[k],b[k],.01*Math.max(a.maxHp,b.maxHp),.03))f.push(k);
 for(const k of ['roots','skillRoots','appliedHits'])if(differs(a.stats?.[k],b.stats?.[k],1,.02))f.push(k);
 for(const k of ['damage','healed'])if(differs(a.playerStats?.[k],b.playerStats?.[k],.01*Math.max(a.maxHp,b.maxHp),.03))f.push('player'+k);
 if(differs(a.hardSeconds,b.hardSeconds,.05,.02))f.push('playerHardControlSeconds');
 return f;
}
function pairingReasons(r){
 const a=[];const k=r.counts.killed/r.counts.planned;
 if(r.outcome==='win'&&(r.hp/r.maxHp<=.20||(r.minHp!==null&&r.minHp/r.maxHp<=.20)||r.time>=165))a.push('near-win-hp-or-time');
 if(r.outcome!=='win'&&k>=.65)a.push('near-loss-kill-progress');
 if(r.stage%5===0)a.push('named-boss');
 if((r.stats?.peakAlive??0)>=32||(r.stats?.peakSummons??0)>=12)a.push('dense-or-summon-pressure');
 if((r.hardSeconds??0)>=3||((r.stats?.controlAccepted??0)>20&&r.outcome==='loss'))a.push('control-sensitive');
 return a;
}
import {catalog,enemy,bossAtStage,stableJSON,sourceFingerprint,modelFingerprint,modelVersion,RNG_VERSION,paramsFingerprint,normalizeBuild} from '../../../catalog.mjs';
process.chdir(fileURLToPath(new URL('../../',import.meta.url)));
const cRoot='endgame/final-c/', v='endgame-C-ultimate-p1', oldModel='384e528053dde5261d2f8f9a16e111056af811508a1f49e7a4f456468ee9b9a8';
const C=loadConfig('endgame/candidates.json#'+v),base=loadConfig('candidate-versions.json#v3c-195-alternative');
const J=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const sha=o=>createHash('sha256').update(stableJSON(o)).digest('hex');
const fileSha=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const currentModel=modelFingerprint(),Csha=sha(C);
const builds={...J('builds-v3.json'),...J('endgame/career-builds.json')};
function rows(p){if(!fs.existsSync(p))return [];let t=fs.readFileSync(p,'utf8');return t.split('\n').filter(Boolean).flatMap((s,i,a)=>{try{return [JSON.parse(s)];}catch(e){if(i===a.length-1&&!t.endsWith('\n'))return [];throw e;}});}
const hex=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
const clean=e=>({...e,waves:e.waves.map(w=>({...w,actors:w.actors.map(({hp,attack,...a})=>a)}))});
const A=C.formula.anchors;assert.equal(A[0],1);assert.equal(A.at(-1),200);assert.equal(A.length,new Set(A).size);assert.ok(A.every((n,i)=>i===0||n>A[i-1]));for(let g of ['regular','boss'])for(let k of ['hp','attack']){let x=C.formula[g][k];assert.equal(x.length,A.length);assert.ok(x.every((n,i)=>n>0&&(i===0||n>=x[i-1])));}
function piece2(n,vs){if(n===A[0])return vs[0];let j=A.findIndex(x=>x>=n);assert.ok(j>0);return vs[j-1]*Math.exp(Math.log(vs[j]/vs[j-1])*(n-A[j-1])/(A[j]-A[j-1]));}
assert.equal(C.rows.length,200);assert.equal(new Set(C.rows.map(r=>r.stage)).size,200);assert.equal(stableJSON(C.params),stableJSON(base.params));assert.equal(stableJSON(C.formula.classFactors),stableJSON(base.formula.classFactors));assert.equal(stableJSON(C.stageOverrides),stableJSON(base.stageOverrides));
assert.deepEqual(C.stageOverrides,{'195':{enemies:{'battle-boss-38':{attack:.85}}},'200':{enemies:{'battle-boss-40':{hp:1.2,attack:1.15}}}});
assert.ok(!C.rowOverrides||Object.keys(C.rowOverrides).length===0);const curve=J('endgame/curve-check.json');assert.equal(curve.modelHash,currentModel);assert.equal(curve.sourceHash,sourceFingerprint);
const encs=new Map(),struct=[],first=new Map(),bossUsed=new Set();
for(let n=1;n<=200;n++){
 const e=buildEncounter(C,n),b=buildEncounter(base,n),row=curve.candidates[v].rows[n-1];assert.equal(stableJSON(clean(e)),stableJSON(clean(b)));if(n<=35)assert.equal(stableJSON(e),stableJSON(b));encs.set(n,e);
 assert.equal(e.timeout,n%5?120:180);assert.equal(e.kind,n%5?'regular':'boss');
 let acts=e.waves.flatMap(w=>w.actors),bs=acts.filter(a=>enemy(a.enemyId).kind==='boss'),rs=acts.filter(a=>enemy(a.enemyId).kind==='enemy');
 assert.equal(bs.length,n%5?0:1);if(bs.length){assert.equal(bs[0].enemyId,bossAtStage(n).id);assert.ok(!bossUsed.has(bs[0].enemyId));bossUsed.add(bs[0].enemyId);}assert.ok(rs.length>0);assert.equal(acts.length,new Set(acts.map(x=>x.id)).size);
 for(let [wi,w] of e.waves.entries()){
  assert.ok(w.at>=0&&w.at<=e.timeout);if(wi)assert.ok(w.at>=e.waves[wi-1].at);if(w.trigger){assert.equal(w.trigger.kind,'afterClear');assert.ok(Number.isInteger(w.trigger.waveIndex)&&w.trigger.waveIndex>=0&&w.trigger.waveIndex<wi);}
  assert.ok(w.actors.length);
  for(let a of w.actors){const x=enemy(a.enemyId);assert.ok(x.first_stage<=n);assert.ok(a.x>=0&&a.x<=1&&a.y>=0&&a.y<C.params.playerY || a.x>=0&&a.x<=1&&a.y>=0&&a.y<.85);if(!first.has(x.id))first.set(x.id,n);
    const group=x.kind==='boss'?'boss':'regular',cl=group==='boss'?{hp:1,attack:1}:C.formula.classFactors[x.sizeClass],ov=C.stageOverrides?.[n]?.enemies?.[x.id]??{};
    const hp=piece2(n,C.formula[group].hp)*cl.hp*(ov.hp??1),attack=piece2(n,C.formula[group].attack)*cl.attack*(ov.attack??1);
    assert.ok(Math.abs(a.hp-hp)<=.5000001,`HP duplicate multiplier at ${n}/${a.id}`);assert.ok(Math.abs(a.attack-attack)<=.000050001,`ATK duplicate multiplier at ${n}/${a.id}`);
  }
 }
 for(let group of ['regular','boss'])for(let stat of ['hp','attack'])assert.ok(Math.abs(row[group+'_'+stat]-piece2(n,C.formula[group][stat]))<1e-6);
 assert.equal(row.actorCount,acts.length);assert.equal(row.totalHP,acts.reduce((z,x)=>z+x.hp,0));assert.equal(row.bossActualHP,bs[0]?.hp??null);assert.equal(row.bossActualATK,bs[0]?.attack??null);
 struct.push({stage:n,kind:e.kind,actors:acts.length,waves:e.waves.length,encounterHash:sha(e),baseExact:stableJSON(e)===stableJSON(b),boss:bs[0]?.enemyId??null,bossHp:bs[0]?.hp??null,bossAttack:bs[0]?.attack??null});
}
assert.equal(bossUsed.size,40);assert.equal(first.size,80);for(let en of catalog.enemies)assert.equal(first.get(en.id),en.first_stage);
assert.equal(struct.filter(r=>r.baseExact).length,35);assert.equal(struct.filter(r=>r.kind==='boss').length,40);
const oldRows=rows('3d-early-results.jsonl'), oldFirst=rows('3d-first-results.jsonl'),newFirst=rows('3d-first-repair-results.jsonl');
const impacted=(player,enc)=>Object.keys(normalizeBuild(player).ranks).some(id=>['15A','16A'].includes(id))||enc.waves.some(w=>w.actors.some(a=>enemy(a.enemyId).skills.some(s=>['15A','16A'].includes(s.id))));
function checked(r,{legacy=false}={}){
 assert.ok(r&&hex(r.authorityDigest)&&hex(r.inputHash)&&r.sourceHash===sourceFingerprint);assert.ok(legacy?r.modelHash===oldModel:r.modelHash===currentModel);
 const input=makeInput(C,{...r,variant:r.variant??{},player:r.player??builds[r.build]},builds);
 const expected=legacy?sha({version:modelVersion,sourceFingerprint,modelHash:r.modelHash,player:input.player,encounter:input.encounter,params:input.params,seed:input.seed,mode:'formal',rngVersion:RNG_VERSION}):input.inputHash;
 assert.equal(r.inputHash,expected,`input mismatch ${r.stage}/${r.build}/${r.step}/${r.purpose}`);assert.equal(r.paramsHash,paramsFingerprint(input.params));assert.equal(r.counts.planned,input.encounter.waves.reduce((z,w)=>z+w.actors.length,0));
 assert.ok(r.counts.killed<=r.counts.spawned&&r.counts.spawned<=r.counts.planned);
 if(r.outcome==='win'){assert.equal(r.reason,'all-planned-dead');assert.equal(r.counts.killed,r.counts.planned);assert.equal(r.counts.spawned,r.counts.planned);assert.ok(r.hp>0&&r.time<=input.encounter.timeout+1e-10);}
 if(legacy&&r.outcome==='win')assert.ok(!impacted(input.player,input.encounter),`legacy dependency at ${r.stage}/${r.build}`);
 return input;
}
const legacy35=[];for(let n=1;n<=35;n++){let r=oldRows.find(x=>x.stage===n);assert.ok(r&&r.outcome==='win');checked(r,{legacy:true});legacy35.push({stage:n,build:r.build,seed:r.seed,step:r.step,inputHash:r.inputHash,authorityDigest:r.authorityDigest,modelHash:r.modelHash,kind:'historical-3D-unchanged-encounter-and-unaffected-path-not-current-cache'});}
const firstCoverage=[];for(let id of catalog.damageSkillIds){const k='I-'+id,repair=['15A','16A'].includes(id);const x=(repair?newFirst:oldFirst).filter(r=>r.build===k&&r.seed===2026122712&&[.025,.0125].includes(r.step));assert.equal(x.length,2);for(let r of x){assert.equal(r.outcome,'win');let i=checked(r,{legacy:!repair});let player=normalizeBuild(i.player);assert.equal(player.skills.length,1);assert.equal(player.skills[0].id,id);assert.equal(player.skills[0].tier,1);assert.equal(player.equipment.length,0);assert.equal(player.maxHp,1150);}
 const spots=newFirst.filter(r=>r.build===k);for(let r of spots){checked(r);assert.equal(r.outcome,'win');if(!repair&&r.seed===2026122712)assert.equal(r.authorityDigest,x.find(z=>z.step===r.step).authorityDigest);}
 firstCoverage.push({id,legacy:!repair,sourceResults:repair?'3d-first-repair-results.jsonl':'3d-first-results.jsonl',primary:x.map(r=>({step:r.step,seed:r.seed,inputHash:r.inputHash,authorityDigest:r.authorityDigest})),currentHoldoutOrSpot:spots.map(r=>({seed:r.seed,step:r.step,inputHash:r.inputHash,authorityDigest:r.authorityDigest}))});
}
assert.equal(firstCoverage.length,62);assert.equal(firstCoverage.filter(r=>!r.legacy).length,2);
const current=new Map(),rejected=[],unresolved=[],found=new Map(),effective=new Map();const add=(r,where,quality,strict=true)=>{if(r.outcome!=='win')return;const e={stage:r.stage,where,quality,build:r.build,seed:r.seed,step:r.step,inputHash:r.inputHash,authorityDigest:r.authorityDigest,time:r.time,minHp:r.minHp,healed:r.healed,received:r.received};const z=effective.get(r.stage)??[];z.push(e);effective.set(r.stage,z);if(strict){const q=found.get(r.stage)??[];q.push(e);found.set(r.stage,q);}};
// Candidate C representative and holdout evidence: exact input recomputation; any conflicting fine or unresolved metric comparison excluded from strict win witnesses.
const cp=J('endgame/precision-pairs.json').filter(x=>x.version===v);
for(let f of fs.readdirSync('endgame').filter(s=>new RegExp('^(pilot|holdout|curve|growth|curve-growth|fine)-'+v+'\\.jsonl$').test(s)))for(let r of rows('endgame/'+f)){checked(r);current.set(r.inputHash,{r,where:'endgame/'+f});}
for(let p of cp){const a=current.get(p.coarse),b=current.get(p.main);assert.ok(a&&b);const flags=compare(a.r,b.r);assert.deepEqual(flags,p.flags);const fine=[...current.values()].find(x=>x.r.step===.00625&&x.r.stage===p.stage&&x.r.build===p.build&&x.r.seed===p.seed);
 if(flags.length){assert.ok(fine,'missing flagged .00625 candidate reference');const reference=compare(b.r,fine.r);if(reference.length){const advancing=reference.some(k=>['outcome','reason','planned','spawned','killed'].includes(k));unresolved.push({stage:p.stage,where:'candidate C pair',build:p.build,seed:p.seed,flags:reference,progressionUnresolved:advancing,hashes:[a.r.inputHash,b.r.inputHash,fine.r.inputHash]});if(!advancing&&b.r.outcome==='win'&&fine.r.outcome==='win')add(fine.r,fine.where,'progression-agreement-metric-sensitive',false);continue;}if(b.r.outcome==='win'&&fine.r.outcome==='win')add(fine.r,fine.where,'strict-reference-agreement');}
 else if(a.r.outcome==='win'&&b.r.outcome==='win')add(b.r,b.where,'strict-pair-agreement');
}
const careers={};
for(let policy of ['balanced','casual']){
 const mf=cRoot+policy+'.meta.json';if(!fs.existsSync(mf))continue;let meta=J(mf);assert.equal(meta.configHash,Csha);assert.equal(meta.modelHash,currentModel);assert.equal(meta.sourceHash,sourceFingerprint);assert.equal(meta.configSource,'endgame/candidates.json#'+v);assert.equal(meta.growthHash,fileSha('growth.mjs'));assert.equal(meta.driverHash,fileSha('3f-driver.mjs'));assert.equal(meta.runnerHash,fileSha('runner.mjs'));
 const data=rows(cRoot+policy+'.results.jsonl'),decs=rows(cRoot+policy+'.decisions.jsonl'),map=new Map();
 for(let r of data){assert.equal(r.configHash,Csha);assert.ok(r.player&&r.career);checked(r);assert.equal(r.career.policy,policy);assert.equal(r.career.seed,meta.seed);assert.equal(r.career.stage,r.stage);assert.ok(!map.has(r.inputHash));map.set(r.inputHash,r);}
 let strict=0,progress=0,holds=0,metricOnly=0;const seenStages=new Set();
 for(let d of decs){assert.equal(d.policy,policy);assert.equal(d.careerSeed,meta.seed);let rr=d.comparisonInputHashes.map(h=>map.get(h));assert.ok(rr.every(Boolean),`missing associated input for ${policy}/${d.stage}/${d.week}`);const main=rr[0];assert.equal(main.step,.0125);assert.deepEqual(pairingReasons(main),d.reasons);assert.equal(rr.length===1,d.reasons.length===0);assert.equal(rr.length===3,d.coarseFlags.length>0);for(let r of rr){assert.equal(r.stage,d.stage);assert.equal(r.seed,d.attemptSeed);assert.equal(r.career.week,d.week);assert.equal(r.career.ordinal,d.ordinal);assert.equal(stableJSON(r.player),stableJSON(main.player));}
  if(rr.length>=2){assert.equal(rr[1].step,.025);assert.deepEqual(compare(rr[1],main),d.coarseFlags);}if(rr.length===3){assert.equal(rr[2].step,.00625);assert.deepEqual(compare(main,rr[2]),d.referenceFlags);}
  if(d.defer){assert.equal(d.selectedInputHash,null);assert.ok(d.referenceFlags.some(k=>['outcome','reason','planned','spawned','killed'].includes(k)));holds++;unresolved.push({stage:d.stage,where:policy+' deferred',week:d.week,flags:d.referenceFlags,hashes:d.comparisonInputHashes});continue;}
  const chosen=map.get(d.selectedInputHash);assert.ok(chosen&&d.comparisonInputHashes.includes(chosen.inputHash));assert.equal(chosen.authorityDigest,d.authorityDigest);assert.equal(chosen.outcome,d.outcome);assert.equal(chosen.step,d.step);assert.equal(chosen.time,d.selectedTime);
  if(d.outcome!=='win')continue;assert.equal(d.stage,progress+1);progress++;seenStages.add(d.stage);
  // A remaining metric discrepancy is not a fresh strict witness even if both fine steps agree on full clearance. Preserve original selected progression separately.
  if(d.referenceFlags.length){metricOnly++;assert.ok(!d.referenceFlags.some(k=>['outcome','reason','planned','spawned','killed'].includes(k)));assert.ok(rr.length===3&&rr[0].outcome==='win'&&rr[2].outcome==='win');unresolved.push({stage:d.stage,where:policy+' progression accepted / unresolved metrics',week:d.week,flags:d.referenceFlags,progressionUnresolved:false,hashes:d.comparisonInputHashes});add(chosen,cRoot+policy+'.results.jsonl','progression-agreement-metric-sensitive',false);continue;}
  assert.ok(chosen.step!==.025);strict++;add(chosen,cRoot+policy+'.results.jsonl',rr.length===1?'strict-current-main-no-flag':rr.length===2?'strict-current-pair':'strict-current-reference-agreement');
 }
 careers[policy]={evidenceRows:data.length,decisions:decs.length,progress,strictSelectedWins:strict,holds,metricSensitiveSelectedWins:metricOnly};
}
const qualifying=Array.from({length:200},(_,i)=>({stage:i+1,proofs:found.get(i+1)??[],legacyProof:legacy35.find(x=>x.stage===i+1)??null}));const missing=qualifying.filter(x=>!x.proofs.length).map(x=>x.stage);const progressionRows=Array.from({length:200},(_,i)=>({stage:i+1,proofs:effective.get(i+1)??[]}));const progressionMissing=progressionRows.filter(x=>!x.proofs.length).map(x=>x.stage);
const result={scope:'exact input read-only verification; no new battle; effective progression excludes unresolved clearance; strict metric convergence separately excludes any remaining reference flag; legacy proof separate',candidate:v,configHash:Csha,modelHash:currentModel,sourceHash:sourceFingerprint,structure:{stages:200,regular:160,bosses:40,oneEachBoss:40,firstStageAll80:true,allRostersUnchanged:true,fullEncounterIdenticalFirst35:true,independentFormulaAllActors:true,overrides:C.stageOverrides,rows:struct},legacy35,firstCoverage,careers,effectiveCurrentCoverage:{count:200-progressionMissing.length,missing:progressionMissing,rows:progressionRows},strictCurrentCoverage:{count:200-missing.length,missing,rows:qualifying},unresolved};
const file=cRoot+'coverage.json';fs.writeFileSync(file,JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({structure:200,legacy35:legacy35.length,first62:firstCoverage.length,careers,effectiveCount:200-progressionMissing.length,progressionMissing,strictCount:200-missing.length,missing,unresolved:unresolved.length,output:file},null,2));
