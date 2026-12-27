import fs from 'node:fs';
import assert from 'node:assert/strict';
import {simulateBattle} from '../../src/battle/engine/model.mjs';
import {modelFingerprint,sourceFingerprint} from '../../src/battle/engine/catalog.mjs';
import {buildFormalEncounter} from '../../src/battle/engine/formal-stages.mjs';
const previous=JSON.parse(fs.readFileSync(new URL('../../research/art/battle-8-evidence/precision-results.json',import.meta.url),'utf8'));
const output=process.argv[2]??'precision-followup-results.json';
const evidence={scope:'nine flagged identical inputs only; exact step-pair replay plus causal trace diagnostic, not new seeds or numerical balance research',modelFingerprint:modelFingerprint(),sourceFingerprint,date:new Date().toISOString(),rows:[]};
const eventKey=e=>[e.type,e.actorId,e.ownerId,e.targetId,e.skillId,e.kind,e.segment,e.segmentIndex,e.copy,e.rootId,e.source].map(x=>x??'').join('|');
function summarize(z){
 const traces=z.trace??[],dead=traces.filter(x=>x.type==='death'),hpHits=traces.filter(x=>x.type==='hit'&&x.targetId==='player'),flows=traces.filter(x=>x.skillId==='13A');
 return {step:z.step,time:z.time,outcome:z.outcome,reason:z.reason,hp:z.playerHp,maxHp:z.playerMaxHp,counts:z.counts,authorityDigest:z.authorityDigest,inputHash:z.fingerprints.input,wallMs:z.timing.wallMs,dependencyTimeout:traces.filter(x=>JSON.stringify(x).includes('dependency-timeout')).slice(0,10),numTrace:traces.length,firstDeath:dead.slice(0,2),lastHits:hpHits.slice(-4),flowEvents:flows.reduce((s,x)=>(s[x.type]=(s[x.type]??0)+1,s),{}),trace:traces};
}
function deathComparison(a,b){const A=a.trace.filter(x=>x.type==='death'),B=b.trace.filter(x=>x.type==='death');for(let i=0;i<Math.min(A.length,B.length);i++){if(eventKey(A[i])!==eventKey(B[i]) || Math.abs(A[i].t-B[i].t)>0.01250001)return {index:i,a:A[i],b:B[i]};}return null;}
function semanticComparison(a,b){const keys=['root','hit','heal','death','spawn','control'];const A=a.trace.filter(x=>keys.includes(x.type)&&x.source!=='regen'),B=b.trace.filter(x=>keys.includes(x.type)&&x.source!=='regen');for(let i=0;i<Math.min(A.length,B.length);i++)if(eventKey(A[i])!==eventKey(B[i]))return {index:i,a:A[i],b:B[i]};return null;}
function firstDeathTiming(a,b){const A=a.trace.filter(x=>x.type==='death'),B=b.trace.filter(x=>x.type==='death');for(let i=0;i<Math.min(A.length,B.length);i++)if(A[i].t!==B[i].t ||eventKey(A[i])!==eventKey(B[i]))return {index:i,a:A[i],b:B[i]};return null;}
for(const old of previous.runs){
 const sides=[];
 for(const p of old.pairs){const z=simulateBattle({player:old.player,encounter:buildFormalEncounter(old.stage),params:p.params,seed:old.seed,mode:'debug'});const q=summarize(z);q.step=p.step;q.previousDigest=p.current.authorityDigest;q.exactDigest=q.previousDigest===q.authorityDigest;
 assert.ok(q.exactDigest,'same authority digest: '+old.name+' step '+p.step);sides.push(q);}
 const [a,b]=sides,firstSemantic=semanticComparison(a,b),firstDeath=deathComparison(a,b),firstDeathDifference=firstDeathTiming(a,b);
 for(const x of sides)delete x.trace;
 const row={name:old.name,stage:old.stage,seed:old.seed,historicalEscalationFlags:old.flags,firstSemantic,firstDeathDifference,firstDeathOverOneCoarseStep:firstDeath,digestsEqualToBatch8:sides.every(x=>x.exactDigest),sides};evidence.rows.push(row);fs.writeFileSync(output,JSON.stringify(evidence,null,2));console.log(old.name,sides.map(x=>[x.step,x.outcome,x.time,Math.round(x.wallMs),x.dependencyTimeout.length]),firstDeathDifference?.a?.t,firstDeathDifference?.b?.t);
}
