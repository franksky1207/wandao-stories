import fs from 'node:fs';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';import {fileURLToPath,pathToFileURL} from 'node:url';import {resolve} from 'node:path';
// Historical-model checkout is required, separate from the repaired model. This never executes either model's battle simulation.
const newRoot=fileURLToPath(new URL('../../../',import.meta.url)),oldRoot=fileURLToPath(pathToFileURL(resolve(process.env.WANDAO_PRE_REPAIR_MODEL_DIR??newRoot+'../off-campus-v2')+'/'));
const {createGrowthPath}=await import(newRoot+'study3-bf/growth.mjs');
const {makeInput,loadConfig}=await import(newRoot+'study3-bf/runner.mjs');
const oldRunner=await import(oldRoot+'study3-bf/runner.mjs');
const {stableJSON,modelFingerprint,sourceFingerprint,paramsFingerprint,normalizeBuild,enemy,skill}=await import(newRoot+'catalog.mjs');
const {compare,pairingReasons}=await import(newRoot+'study3-bf/3f-driver.mjs');
const {modelFingerprint:oldModel}=await import(oldRoot+'catalog.mjs');
const sha=x=>createHash('sha256').update(stableJSON(x)).digest('hex');
const folder=newRoot+'study3-bf/',json=f=>JSON.parse(fs.readFileSync(folder+f,'utf8')),lines=f=>fs.readFileSync(folder+f,'utf8').trim().split('\n').map(JSON.parse);
const cfg='endgame/candidates.json#endgame-C-ultimate-p1',oldC=oldRunner.loadConfig(oldRoot+'study3-bf/'+cfg),newC=loadConfig(folder+cfg);
assert.equal(stableJSON(oldC),stableJSON(newC));
let idx=json('endgame/final-c/affected-13a-index.json'),reg=lines('endgame/final-c/13a-regression-results.jsonl'),regByOld=new Map(reg.map(r=>[r.purpose.split('|')[1],r])),aff=new Set(idx.affected.map(x=>x.oldInputHash)),allPaths=fs.readdirSync(folder+'endgame').filter(x=>/^(pilot|holdout|curve|growth|curve-growth|fine)-endgame-C-ultimate-p1\.jsonl$/.test(x)).map(x=>'endgame/'+x).concat(['endgame/final-c/balanced.results.jsonl','endgame/final-c/casual.results.jsonl']);
let builds={...json('builds-v3.json'),...json('endgame/career-builds.json')};
let classification={no13AIV:0,withinOldBound:0,affected:0};let checked=new Map();
for(let path of allPaths)for(let row of lines(path)){
 let player=row.player??builds[row.build],job={stage:row.stage,player,step:row.step,seed:row.seed,observation:row.observation},oldI=oldRunner.makeInput(oldC,job,{}),newI=makeInput(newC,job,{});
 assert.equal(oldI.inputHash,row.inputHash);assert.equal(oldI.modelHash,row.modelHash);assert.equal(oldI.sourceHash,row.sourceHash);assert.equal(paramsFingerprint(newI.params),row.paramsHash);
 let n=normalizeBuild(player),sk=skill('13A',4),p=n.skills.some(s=>s.id==='13A'&&s.tier===4),e=newI.encounter.waves.some(w=>w.actors.some(a=>enemy(a.enemyId).skills.some(s=>s.id==='13A'&&s.tier===4)));
 let tPlayer=sk.range/(sk.numeric.projectileSpeed)*(1+(n.gear.reach??0))/(1+(n.gear.speed??0)),tEnemy=sk.range/sk.numeric.projectileSpeed,step=row.step,deadline=.7+300*step;
 // independent conservative bound includes .45s initial return segment, polling and discrete flight.
 let bound=t=>Math.max(.45,t+step)+t+2*step;
 let possible=(p&&bound(tPlayer)>deadline)||(e&&bound(tEnemy)>deadline);
 if(!p&&!e)classification.no13AIV++;else if(!possible)classification.withinOldBound++;else classification.affected++;
 assert.equal(possible,aff.has(row.inputHash),row.inputHash+' dependency classification differs');
 let actual=regByOld.get(row.inputHash);
 if(possible){assert.ok(actual);assert.equal(actual.inputHash,newI.inputHash);assert.equal(actual.modelHash,modelFingerprint());assert.equal(actual.sourceHash,sourceFingerprint);assert.equal(actual.paramsHash,row.paramsHash);}
 checked.set(row.inputHash,{oldI,newI,possible,actual});
}
assert.equal(classification.affected,16);assert.equal(classification.no13AIV,828);assert.equal(classification.withinOldBound,34);
const output={scope:'static dependency audit and in-memory shadow replay only; no new actual battle, no exact cache; older evidence retained with original fingerprints',oldModel:oldModel(),newModel:modelFingerprint(),source:sourceFingerprint,classification,affectedInputCount:reg.length,career:[]};
console.log('dependency independently classified',classification);
for(let policy of ['balanced','casual']){
 let prefix='endgame/final-c/'+policy,rows=lines(prefix+'.results.jsonl'),m=new Map(rows.map(x=>[x.inputHash,x])),d=lines(prefix+'.decisions.jsonl'),sum=json(prefix+'.summary.json');
 let it=createGrowthPath({policy,seed:sum.meta.seed,weeksMax:sum.meta.weeksMax,habit:sum.meta.habit,retryPolicy:sum.meta.retryPolicy,integrated:true}),z=it.next(),wins=0,calls=0,newSelected=0,holds=0,flagsChanged=[],bridged=0,changedSelections=[];
 for(let r of d){let slot=z.value;assert.ok(!z.done);assert.equal(r.slotKey,sha({policy:slot.policy,careerSeed:slot.careerSeed,stage:slot.stage,week:slot.week,ordinal:slot.ordinal,attemptSeed:slot.attemptSeed,speed:slot.speed,player:slot.player}));assert.equal(slot.stage,wins+1);
 let compareRows=r.comparisonInputHashes.map(h=>{let q=m.get(h),c=checked.get(h);assert.ok(q&&c);assert.equal(stableJSON(slot.player),stableJSON(c.newI.player));return c.actual??q;});
 let reason=pairingReasons(compareRows[0]);assert.deepEqual(reason,r.reasons);let f1=compareRows.length>=2?compare(compareRows[1],compareRows[0]):[],f2=compareRows.length>=3?compare(compareRows[0],compareRows[2]):[];
 if(stableJSON(f1)!==stableJSON(r.coarseFlags)||stableJSON(f2)!==stableJSON(r.referenceFlags))flagsChanged.push({stage:r.stage,f1,f2,old:r.referenceFlags});
 const hold=f2.some(f=>['outcome','reason','planned','spawned','killed'].includes(f))&&(compareRows[0].outcome!==compareRows[2].outcome||compareRows[0].outcome==='win'||compareRows[2].outcome==='win'||Math.max(compareRows[0].counts.killed/compareRows[0].counts.planned,compareRows[2].counts.killed/compareRows[2].counts.planned)>=.90);
 assert.equal(hold,r.defer);if(r.defer){holds++;z=it.next({defer:true,reason:r.reason});continue;}
 let old=m.get(r.selectedInputHash),ch=checked.get(r.selectedInputHash),res=ch.actual??old;
 let selected=compareRows.length===3&&f2.length?compareRows[2]:compareRows[0];assert.equal(selected.step,res.step);
 assert.equal(res.time,old.time);assert.equal(res.outcome,old.outcome);assert.equal(stableJSON(res.counts),stableJSON(old.counts));
 if(res.outcome==='win')wins++;calls++;
 if(ch.actual){newSelected++;changedSelections.push({stage:r.stage,week:r.week,oldInput:old.inputHash,newInput:res.inputHash,oldDigest:old.authorityDigest,newDigest:res.authorityDigest,oldHp:old.hp,newHp:res.hp,time:res.time,outcome:res.outcome,counts:res.counts});}else bridged++;
 // In-memory shadow bridge only: growth's fingerprint gate needs new expected hash. Old digest deliberately remains old evidence, not a new authoritative result or cache hit.
 z=it.next({input:ch.newI,result:{fingerprints:{input:ch.newI.inputHash},seed:res.seed,stateHash:res.authorityDigest,authorityDigest:res.authorityDigest,counts:res.counts,time:res.time,outcome:res.outcome,win:res.outcome==='win',playerHp:res.hp,playerMaxHp:res.maxHp},exactReuse:false});
 }
 assert.ok(z.done);assert.equal(wins,sum.summary.progress);assert.equal(calls,sum.summary.actualAttempts);assert.equal(holds,sum.summary.holds);
 let clean=x=>{let y=structuredClone(x);for(let a of y.actions){delete a.modelHash;delete a.inputHash;delete a.stateHash;delete a.exactReuse;delete a.playerHp;}return y};
 assert.equal(stableJSON(clean(z.value)),stableJSON(clean(sum.life)));
 const evidence={policy,wins,calls,holds,newSelected,bridged,flagsChanged,changedSelections,allSlotsSame:true,normalizedLifeEqual:true,normalizedOwnershipDigest:sha(clean(z.value)),finalWeek:z.value.firstClears.at(-1)};output.career.push(evidence);console.log(JSON.stringify(evidence));
}

fs.writeFileSync(new URL('./independent-repair-bridge.json',import.meta.url),JSON.stringify(output,null,2)+'\n');
