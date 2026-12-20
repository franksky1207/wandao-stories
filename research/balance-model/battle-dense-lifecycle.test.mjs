import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {capture,replay,matchedFightSeed,goals} from './battle-dense-lifecycle.mjs';
import {POLICIES} from './lifecycle-final.mjs';

test('三曲線只讀取同一合法養成軌跡；截止觀察不會補寫勝場',()=>{
 const t={id:'balanced/1',seed:1,policy:'balanced',ownershipHash:'a',marks:{},builds:[1,2].map((x,i)=>({
   player:{gear:{damage:x/10},ranks:{'01A':x},items:[],spec:'直擊'},ranks:{'20N':x,'21N':0,'23N':0,'27N':0},combatNo:i,skillRanks:[0,0,0,0].map((_,j)=>j===i?1:0),gear:[null,null,null],equipLedger:[null,null,null],crafted:0,washes:0
 })),slots:[1,2,9,10,20,22].map(w=>({week:w,chapter:10,speed:2,moments:[w*5],build:w===22?1:0}))};
 const makeEncounter=(stage,seed,curve)=>({stage,seed,curve});
 const api={makeEncounter,simulateBattle({encounter,player}){
  if(encounter.stage!==1||player.ranks['01A']<2)return {outcome:'death',time:91,remaining:2,healthRatio:0};
  return {outcome:'win',time:135,remaining:0,healthRatio:.025};
 }};
 for(const c of ['A','B','C']){
  const r=replay(t,{curve:c,engine:api,weekMax:25});
  assert.deepEqual(r.firstWins,[22]);assert.deepEqual(r.attempts.map(x=>x.week),[1,9,22]);
  assert.deepEqual(r.attempts.map(x=>x.seed),[1,2,3].map(j=>matchedFightSeed(1,1,j)));
  assert.equal(r.episodes[0].nextRelevantBuildWeek,22);assert.equal(r.episodes[0].waitWeeks,13);
  assert.equal(r.final.completed,false);assert.equal(r.final.lastOpen,2);assert.equal(r.final.completionWeek,null);
 }
});
test('固定研究軌跡有相同種子同狀態，非出戰策略不預留出戰時段，且觀察者不發戰鬥資源',()=>{
 const s={policy:POLICIES[0],seed:75221,weekMax:80};
 const a=capture(s),b=capture(s);assert.deepEqual(a,b);
 assert.ok(a.slots.length>0&&a.builds.length>0);
 const {inventory:i,ledger:l}=a.final;
 assert.ok(Math.abs(i.cash-(i.cashProduced+l.cash-i.cashSpent))<1e-5);
 for(const material in i.materials)assert.ok(Math.abs(i.prod[material]+l.materials[material]+i.refund[material]-i.spent[material]-i.materials[material])<1e-5);
 assert.equal(capture({...s,policy:POLICIES.find(p=>p.id==='story')}).slots.length,0);
});
const artifact=new URL('./battle-dense-lifecycle-results.json',import.meta.url);
test('從成品逐筆重算三案配對、角色權限、資源與首次通關，用檔案摘要防止混用參數', {skip:!existsSync(artifact)},()=>{
 const r=JSON.parse(readFileSync(artifact,'utf8')),json=JSON.parse(gunzipSync(Buffer.from(r.raw.lives,'base64')));
 assert.equal(json.ownershipTracks.length,r.cohorts.ownerTracks);
 assert.equal(json.matched.length,r.cohorts.pairedCurveLives);
 assert.equal(json.coupled.length,r.cohorts.actualCoupledLives);
 assert.equal(r.cohorts.nActualAttempts,json.matched.reduce((a,b)=>a+b.attempts.length,0));
 assert.equal(r.cohorts.nCoupledAttempts,json.coupled.reduce((a,b)=>a+b.raw.length,0));
 for(const [file,digest] of Object.entries(r.provenance.files)){
  // The archived artifact predates optional C-only health telemetry.
  // Use the actual published model source bytes, not the model worktree's
  // current bytes or a stamped historical hash. Formal docs are pinned to r.basis.
  const archivedModelCommit='b2e7299c2f1625a9d246302e14c2097a50cb9bc7';
  const sourceRef=file.startsWith('../../') ? r.basis+':'+file.slice(6)
   : file==='battle-precision-model.mjs' ? archivedModelCommit+':research/balance-model/'+file : null;
  const bytes=sourceRef ? execFileSync('git',['show',sourceRef],{
   cwd:fileURLToPath(new URL('../../',import.meta.url))
  }):readFileSync(new URL(file,import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),digest,file);
 }
 for(const t of json.ownershipTracks){
  const {inventory:i,ledger:l}=t.final;
  assert.ok(Math.abs(i.cash-(i.cashProduced-i.cashSpent+l.cash))<1e-5);
  for(const name in i.materials)assert.ok(Math.abs(i.prod[name]+l.materials[name]+i.refund[name]-i.spent[name]-i.materials[name])<1e-5);
  const a=json.matched.filter(q=>q.id===t.id);
  assert.equal(a.length,t.slots.length>0?3:0);if(!a.length)continue;
  const aSeed=new Map();
  for(const z of a){
   assert.equal(z.ownershipHash,t.ownershipHash);
   let level=1,attempt=0,weeks=[];
   for(const f of z.attempts){
    assert.equal(f.stage,level);assert.equal(f.attempt,++attempt);
    const key=[f.stage,f.attempt].join(':');
    if(aSeed.has(key))assert.equal(aSeed.get(key),f.seed);else aSeed.set(key,f.seed);
    if(f.outcome==='win'){assert.equal(f.remaining,0);assert.ok(f.time>=120&&f.time<=180);weeks.push(f.week);level++;attempt=0;}
   }
   assert.deepEqual(weeks,z.firstWins);assert.equal(level-1,z.final.maxStage);
   assert.deepEqual(goals.filter(k=>k<=z.final.maxStage),z.milestones.map(m=>m.stage));
   for(const m of z.milestones){
    const x=z.attempts.find(s=>s.stage===m.stage&&s.outcome==='win'), b=t.builds[x.build];
    assert.equal(m.missingSkillIV,80-b.skillRanks[3]);
    assert.equal(m.activeItems,b.player.items.length);
    assert.deepEqual(m.gear.map(x=>x?.tier??0),b.gear.map(x=>x?.tier??0));
   }
  }
 }
});
