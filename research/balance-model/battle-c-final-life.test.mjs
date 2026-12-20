import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {createHash} from "node:crypto";
import {createCursor,walk,C_LIFE_SEEDS,buildEncounter} from './battle-c-final-life.mjs';
import {matchedFightSeed,goals} from './battle-dense-lifecycle.mjs';
import {combatInventory} from "./lifecycle-final.mjs";

const b={combatNo:0,player:{ranks:{'01A':1},items:[],gear:{},spec:'直擊'},skillRanks:[1,0,0,0],ranks:{'20N':0,'21N':0,'23N':0,'27N':0},gear:[null,null,null],equipLedger:[null,null,null],crafted:0,washes:0};
const engine={compute(){return {outcome:'win',time:121,remaining:0,healthRatio:.0085,computed:true}}};
const make=(weeks,slots=1)=>({seed:127,policy:'balanced',builds:[b],slots:Array.from({length:weeks},(_,i)=>({week:i+1,chapter:200,speed:3,build:0,moments:Array.from({length:slots},(_,j)=>10*(i+1)+j)})),final:{week:weeks}});
test('32 組種子固定、唯一，無候選結果回寫',()=>{
 assert.equal(C_LIFE_SEEDS.length,128);assert.equal(new Set(C_LIFE_SEEDS.slice(0,32)).size,32);
 assert.equal(C_LIFE_SEEDS[0],3205618060);assert.equal(C_LIFE_SEEDS[1],728070237);
});
test('200關前置檢查點不跳過同週剩餘槽，不重新抽種子，切段與不中斷完全相同',()=>{
 const t=make(100,3),full=walk(t,createCursor(),{engine,cap:200});
 let state=walk(t,createCursor(),{engine,cap:199});
 assert.equal(state.status,'prefix200');assert.equal(state.attempts.at(-1).stage,199);
 assert.equal(state.stage,200);assert.equal(state.si,66);assert.equal(state.mi,1);
 state=JSON.parse(JSON.stringify(state));
 const resume=walk(t,state,{engine,cap:200});
 assert.deepEqual(resume,full);assert.deepEqual(resume.milestones.map(g=>g.stage),goals);
 assert.equal(resume.attempts.at(-1).seed,matchedFightSeed(127,200,1));
});
test('相同配置自願兩敗停到變化；不把未出戰、未成功或期限後算通關',()=>{
 const t=make(39,3);
 t.builds.push({...b,combatNo:1,player:{...b.player,ranks:{'01A':2}}});
 for(const s of t.slots)if(s.week>=30)s.build=1;
 const e={compute({player}){return player.ranks['01A']===1?{outcome:'death',time:91,remaining:7,healthRatio:0}:{outcome:'timeout',time:180,remaining:1,healthRatio:.05};}};
 const a=walk(t,createCursor(),{engine:e,cap:199});
 assert.equal(a.status,'horizon');assert.equal(a.stage,1);assert.equal(a.counts.win,0);
 assert.deepEqual(a.attempts.map(x=>x.week),[1,9,30,38]);
 assert.equal(a.risks[0].waitWeeksObserved,21);assert.equal(a.risks.at(-1).censored,true);
});
test('第200關局部參數若啟用只改指定生成時間之後的小怪攻擊，無其他更動',()=>{
 const cfg={stage:200,lateAttack:{from:75,ratio:1.04}},factory=(c,seed)=>({seed,boss:{attack:777},
  mobs:[{at:74.999,attack:33,hp:55},{at:75,attack:33,hp:55},{at:90,attack:65,hp:90}]});
 assert.deepEqual(buildEncounter(factory,cfg,13),{seed:13,boss:{attack:777},
  mobs:[{at:74.999,attack:33,hp:55},{at:75,attack:34,hp:55},{at:90,attack:68,hp:90}]});
 assert.deepEqual(buildEncounter(factory,{stage:200},13),factory(cfg,13));
});
const resultPath=process.env.C_FINAL_LIFE_EVIDENCE??new URL('./battle-c-final-life-results.json',import.meta.url);
test('成品分母、逐關配對種子、精確組態摘要、資源及重用計數獨立覆核', {skip:!existsSync(resultPath)},()=>{
 const f=JSON.parse(readFileSync(resultPath,'utf8')),d=JSON.parse(gunzipSync(Buffer.from(f.raw.value,'base64')));
 const s=f.summary,owners=new Map(d.byOwner.map(o=>[o.id,o]));
 assert.equal(s.controlledOwnerships,owners.size);
 assert.equal(s.nonfighters,d.byOwner.filter(k=>k.slots===0).length);
 assert.equal(s.willingFighters,owners.size-s.nonfighters);
 assert.equal(s.ownershipWeeks,d.byOwner.reduce((n,o)=>n+o.weekMax,0));
 assert.equal(s.resolvedEndpoint,d.byBattle.filter(k=>k.endpointResolved).length);
 if(f.kind==='complete'){
  assert.equal(s.expectedFightingCases,s.resolvedEndpoint);
  const v=s.endpointSeedCluster95;
  assert.equal(v.clusters,f.ownership.seedList.length);assert.equal(v.reps,4096);
  assert.ok(v.low>=0&&v.high<=1&&v.low<=s.cleared200/s.resolvedEndpoint&&v.high>=s.cleared200/s.resolvedEndpoint);
 }
 let all=0,n=0,reused=0;
 for(const l of d.byBattle){
  const {case:c,attempts,unlocks}=l,o=owners.get(c.policy+'/'+c.seed);
  assert.ok(o?.slots>0); assert.equal(c.ownerHash,o.ownerHash);
  const b=o.provenance;
  assert.ok(Array.isArray(o.rankOrder)&&o.rankOrder.length===80);
  for(const z of Object.values(b)){
   assert.match(z.rankCode,/^[0-4]{80}$/);
   const ranks=Object.fromEntries(o.rankOrder.flatMap((id,i)=>!id.endsWith('N')&&Number(z.rankCode[i])>0?[[id,+z.rankCode[i]]]:[]));
   const rebuilt={ranks,items:z.items,gear:combatInventory(z.gear),spec:z.spec};
   const expected=createHash('sha256').update(JSON.stringify(rebuilt)).digest('hex');
   assert.equal(expected,z.combatInputSha);
  }
  const stock=o.final.inventory,comp=o.final.ledger;
  assert.ok(Math.abs(stock.cash-(stock.cashProduced-stock.cashSpent+comp.cash))<1e-4);
  for(const m of Object.keys(stock.materials))assert.ok(Math.abs(stock.materials[m]-(stock.prod[m]+comp.materials[m]+stock.refund[m]-stock.spent[m]))<1e-4);
  let stage=1,attempt=1,w=0;
  for(const a of attempts){
   assert.equal(a.stage,stage);assert.equal(a.ordinal,attempt);assert.equal(a.seed,matchedFightSeed(c.seed,stage,attempt));assert.ok(a.week>=w&&a.week<=f.ownership.weekMax&&b[a.build]);
   w=a.week;all++;
   if(a.outcome==='win'){assert.ok(a.remaining===0&&a.time>=120-1e-7&&a.hp>0);stage++;attempt=1;}else attempt++;
  }
  assert.equal(c.stageReached,stage-1);assert.equal(c.stageReached,unlocks.length);
  n+=c.computed;reused+=c.reused;
 }
 for(const [q,kind] of [...(s.blockedStages??[]).map(q=>[q,'end']),...(s.observedPrefixWalls??[]).map(q=>[q,'prefix'])]){
  const hit=d.byBattle.filter(x=>(kind==='prefix'||x.endpointResolved)&&x.attempts.some(a=>a.stage===q.stage));
  assert.equal(q.attemptedCareers,hit.length);
  const v=new Map(hit.map(x=>[x.seed+'-'+x.policy,{wins:0,fails:0,late:0,pause:0,censor:0,unresolved:x.case.status==='horizon'&&x.case.stageReached===q.stage-1}]));
  for(const x of hit){
   const y=v.get(x.seed+'-'+x.policy);
   for(const a of x.attempts)if(a.stage===q.stage){
    if(a.outcome==='win')y.wins++;
    else {y.fails++;if(a.outcome==='death'&&a.time>=90)y.late++;}
   }
   for(const w of x.case.pauseSpans)if(w.stage===q.stage){
    const duration=w.endWeek-w.failedAt;
    assert.equal(w.waitWeeksObserved,duration);
    y.pause=Math.max(y.pause,duration);if(w.censored)y.censor=Math.max(y.censor,duration);
   }
  }
  const rows=[...v.values()],count=f=>rows.filter(f).length;
  assert.equal(q.wonCareers,count(y=>y.wins));
  assert.equal(q.atLeastTwoFailures,count(y=>y.fails>=2));
  assert.equal(q.lateDeaths,rows.reduce((n,y)=>n+y.late,0));
  assert.equal(q.careersWithLateDeath,count(y=>y.late));
  assert.equal(q.observedWaitAtLeast26,count(y=>y.pause>=26));
  assert.equal(q.observedWaitAtLeast52,count(y=>y.pause>=52));
  assert.equal(q.censoredWaitAtLeast26,count(y=>y.censor>=26));
  assert.equal(q.censoredWaitAtLeast52,count(y=>y.censor>=52));
  assert.equal(q.unresolvedAtHorizon,count(y=>y.unresolved));
 }
 assert.equal(s.confirmedAttempts,all);assert.equal(s.modelComputations,n);assert.equal(s.exactReuses,reused);assert.equal(all,n+reused);
 for(const [k,h] of Object.entries(f.prefix.files))assert.equal(createHash('sha256').update(readFileSync(new URL(k,import.meta.url))).digest('hex'),h,k);
});
