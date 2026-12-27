import test from 'node:test';
import assert from 'node:assert/strict';
import {OFFICIAL_CONTESTS,PARAMS,MATERIALS,createContestState,createContestEdition,modelBands} from './authority.mjs';
import {OFFICIAL_CYCLE,PARAMS as RESEARCH_PARAMS,MATERIALS as RESEARCH_MATERIALS,createState as oldState,sealedRound,settleOutcome,modelBands as oldBands} from '../../research/balance-model/contest-final.mjs';

const finish=(ed,attend=true,inspect=()=>{})=>{
 let v=attend?ed.enter():ed.decline(),rounds=[];
 for(let k=0;k<3&&v.phase!=='finished';k++){
  assert.equal(v.totalOpponents,k+1);inspect(v);rounds.push(v.opponent);
  const started=ed.beginRound(),second=ed.beginRound();assert.equal(started.token,second.token);
  assert.equal(started.phase,'round-active');assert(!Object.hasOwn(started,'result'));assert(!Object.hasOwn(started,'win'));
  assert(!JSON.stringify(started).includes('Multiplier'));
  assert.deepEqual(ed.reveal('wrong-token'),ed.snapshot());
  v=ed.reveal(started.token);assert.deepEqual(ed.reveal(started.token),v,'duplicate reveal changes authority');
  if(v.phase==='round-revealed')v=ed.nextRound();
 }
 return {v,rounds};
};
test('formal cycle/materials/constants match sealed research exactly',()=>{
 for(const [i,ev] of OFFICIAL_CONTESTS.entries()){
  const ref=OFFICIAL_CYCLE[i];for(const k of ['id','index','name','axes','material'])assert.deepEqual(ev[k],ref[k]);
 }
 assert.deepEqual(PARAMS,RESEARCH_PARAMS);assert.deepEqual(MATERIALS,RESEARCH_MATERIALS);
 for(const q of [12,20,123.45,100000])assert.deepEqual(modelBands(q),oldBands(q));
});
test('13 contests × six targeted outcomes: exact research authority, 78 isolated editions',()=>{
 const phases=new Set();
 for(const ev of OFFICIAL_CONTESTS){
  const builds=[
   {attend:false,Q:12,stats:[0,0,0,0],seed:12},
   {attend:true,Q:12,stats:[11,50,50,50],seed:34},
   {attend:true,Q:12,stats:[12,12,12,12],seed:56},
   {attend:true,Q:12,stats:[20,20,20,20],seed:78},
   {attend:true,Q:12,stats:[28,27,28,27],seed:90},
   {attend:true,Q:12,stats:[52,48,54,50],seed:541},
  ];
  for(const b of builds){
   const week=ev.index+1,ss=oldState(),actual=createContestState();actual.Q[ev.id]=ss.Q[ev.id]=b.Q;
   const npcRefs=[];
   const ref=sealedRound({...b,week,eventId:ev.id,observeNpc:npc=>npcRefs.push(npc)});
   const oldReceipt=settleOutcome({state:ss,week,event:OFFICIAL_CYCLE[ev.index],result:ref});
   const a=createContestEdition({state:actual,week,stats:b.stats,seed:b.seed,cosmeticSeed:45});
   const {v,rounds}=finish(a,b.attend,r=>assert.equal(r.opponent.stats.length,4));
   phases.add(v.place);
   assert.equal(v.place,ref.place);assert.equal(v.totalOpponents,ref.npcs);assert.deepEqual(v.receipt,oldReceipt);assert.deepEqual(ss,actual);
   assert.deepEqual(rounds.map(x=>x.stats),npcRefs.map(x=>x.vals));
   assert.throws(()=>createContestEdition({state:actual,week,stats:b.stats}),/本屆已結算/);
  }
 }
 assert(phases.size>=5,'representative samples must span most result grades');
});
test('cosmetic seed only alters cosmetic seed, not authority opponent stats or outcome/settlement',()=>{
 for(const event of OFFICIAL_CONTESTS){
  const opts={week:event.index+1,stats:[60,60,60,60],seed:654};
  const ss1=createContestState(),ss2=createContestState();
  const a=finish(createContestEdition({...opts,state:ss1,cosmeticSeed:12})),b=finish(createContestEdition({...opts,state:ss2,cosmeticSeed:72}));
  assert.deepEqual(ss1,ss2);assert.equal(a.v.place,b.v.place);assert.deepEqual(a.rounds.map(r=>r.stats),b.rounds.map(r=>r.stats));
  assert.notEqual(a.rounds[0].cosmeticSeed,b.rounds[0].cosmeticSeed);
 }
});
test('opponent is generated only on enter success or a previous revealed win; abort cannot award',()=>{
 const s=createContestState(),ed=createContestEdition({state:s,week:1,stats:[80,80,80,80],seed:9});
 assert.equal(ed.snapshot().totalOpponents,0);assert.equal(ed.enter().totalOpponents,1);assert.equal(ed.enter().totalOpponents,1);
 const v=ed.beginRound();assert.equal(ed.nextRound().totalOpponents,1);assert.equal(ed.reveal(v.token).totalOpponents,1);
 assert.equal(ed.nextRound().totalOpponents,2);assert.equal(ed.nextRound().totalOpponents,2);
 assert.throws(()=>createContestEdition({state:s,week:1,stats:[80,80,80,80]}),/已有進行中/);
 ed.abort();assert.equal(s.cash,0);assert.deepEqual(s.Q,Array(13).fill(12));
 assert.equal(ed.reveal(v.token).phase,'aborted');
});

test('two full 13-week cycles verify chronological threshold growth and receipts without long simulations',()=>{
 const a=createContestState(),b=oldState();
 for(let week=1;week<=26;week++){
  const ev=OFFICIAL_CONTESTS[(week-1)%13],Q=a.Q[ev.id],stats=Array.from({length:4},(_,i)=>Math.ceil(Q)+i+25),seed=323+week;
  const attend=week%4!==0;
  const old=sealedRound({week,eventId:ev.id,seed,Q,stats,attend});
  const {v}=finish(createContestEdition({state:a,week,stats,seed,cosmeticSeed:10}),attend);
  assert.equal(v.place,old.place);assert.deepEqual(v.receipt,settleOutcome({state:b,week,event:OFFICIAL_CYCLE[ev.index],result:old}));
  assert.deepEqual(a,b);
 }
});
