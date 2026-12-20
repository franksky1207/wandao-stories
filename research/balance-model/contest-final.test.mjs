import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { OFFICIAL_CYCLE, modelBands, createState, sealedRound, settleOutcome } from './contest-final.mjs';
import { axes, decide, drawPerformance, mix, rng } from './contest.mjs';

const expectedBands=Q=>[[1.026*Q+2.7,1.074*Q+6.3],[1.094*Q+6.5,1.166*Q+12.5],[1.18*Q+13.2,1.30*Q+22.8]];
const mean=vals=>vals.reduce((a,b)=>a+b,0)/vals.length;
const close=(a,b)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<=32*Number.EPSILON*Math.max(1,Math.abs(b)),String(a)+' != '+String(b));
const rank=(state,event)=>state.trophies[event.id];
const choose=(week)=>OFFICIAL_CYCLE[(week-1)%13];
function fixture(P,{attend=true,mult=()=>1,tie}={}){
  const calls=[],noise=[];
  const result=sealedRound({stats:[P,P,P,P],Q:12,attend,
    makeNpc:({level})=>{calls.push(level);const raw=[17,23,33][level];return {raw,vals:[raw,raw,raw,raw]};},
    performance:args=>{noise.push([args.level,args.side]);return mult(args);},tie});
  return {calls,noise,result};
}
const planPath=fileURLToPath(new URL('../../遊戲玩法構想.md',import.meta.url));
const planRows=()=>readFileSync(planPath,'utf8').split(/\r?\n/).filter(line=>/^\|\s+\d+\s+\|[^|]+\|\s*(?:推理|感知|操控|構造|轉化|生命|精神|時序|協調|策略)、.+\|\s*(?:武器|防具|飾品|洗煉)\s+\|$/.test(line)).map(line=>line.split('|').slice(1,-1).map(v=>v.trim()));

test('1. four axes independently pass Q; zero NPC or random draws at the gate',()=>{
  for(let i=0;i<4;i++){
    const stats=[90,90,90,90];stats[i]=12-1e-8;
    const result=sealedRound({stats,Q:12,makeNpc:()=>assert.fail('NPC generated before qualification'),performance:()=>assert.fail('performance drawn before qualification'),tie:()=>assert.fail('tie drawn before qualification')});
    assert.equal(result.place,1);
  }
  const exact=fixture(12);
  assert.equal(exact.result.place,2);
  assert.deepEqual(exact.calls,[0]);
});

test('2. actual NPC constructor only runs at reached rounds and stops at first loss',()=>{
  const cases=[[0,false,0,[]],[9,true,1,[]],[15,true,2,[0]],[20,true,3,[0,1]],[29,true,4,[0,1,2]],[34,true,5,[0,1,2]]];
  for(const [P,attend,place,calls] of cases){
    const x=fixture(P,{attend});
    assert.equal(x.result.place,place);
    assert.deepEqual(x.calls,calls);
    assert.equal(x.noise.length,2*calls.length);
    for(let j=0;j<calls.length;j++){
      assert.equal(x.noise[j*2][0],j);
      assert.equal(x.noise[j*2+1][0],j);
      assert.notEqual(x.noise[j*2][1],x.noise[j*2+1][1]);
    }
  }
});

test('3. official raw bands distinct down to Q=12 and at very high feasible Q',()=>{
  for(const Q of [12,20,103.7,1e4,1e6]){
    const a=modelBands(Q), b=expectedBands(Q);
    a.flat().forEach((v,i)=>close(v,b.flat()[i]));
    for(let i=0;i<3;i++){
      assert.ok(a[i][0]>=Q&&a[i][1]>a[i][0]);
      if(i)assert.ok(a[i][0]>a[i-1][1]);
    }
  }
});

test('4. actual NPC draws satisfy all four floors and raw score equals arithmetic mean',()=>{
  // High raw P passes every NPC; inspect live generated records from all three rounds.
  for(const Q of [12,20.6,1234,1e5])for(let seed=1;seed<=128;seed++){
    const generated=[];
    const a=sealedRound({stats:[Q*4+100,Q*4+100,Q*4+100,Q*4+100],Q,seed,performance:()=>1,observeNpc:(npc,args)=>generated.push([npc,args.level])});
    assert.equal(a.place,5);
    assert.equal(a.npcs,3);
    assert.equal(generated.length,3);
    generated.forEach(([npc,level],i)=>{
      assert.equal(level,i);
      const raw=npc.raw, vals=npc.vals;
      const [lo,hi]=expectedBands(Q)[i];
      assert.equal(vals.length,4);
      assert.ok(vals.every(x=>x>=Q&&Number.isFinite(x)));
      assert.ok(raw>=lo&&raw<=hi);
      close(raw,mean(vals));
      const r=rng(mix(seed,1,0,i+20));
      const independentTarget=lo+(hi-lo)*(r()+r())/2;
      close(raw,independentTarget);
      if(npc.target!==undefined)close(raw,npc.target);
    });
  }
});

test('5. sealed round uses equal triangular supports and distinct round/side pseudorandom streams',()=>{
  const n=12_000;
  const m=Array.from({length:6},()=>[0,0,0]); let cross=0,repeat=0;
  for(let seed=1;seed<=n;seed++){
    const chosen=[];
    const a=sealedRound({stats:[110,110,110,110],Q:12,seed,
      performance:({level,side,rand})=>{
        const r=drawPerformance(rand,'triangular',.05);
        chosen.push(r);
        return r;
      }});
    assert.equal(a.place,5);
    assert.equal(chosen.length,6);
    for(let i=0;i<6;i++){const v=(chosen[i]-1)/.05;assert.ok(Math.abs(v)<=1);m[i][0]+=v;m[i][1]+=v*v;m[i][2]+=+(Math.abs(v)<.5);}
    cross+=((chosen[0]-1)/.05)*((chosen[1]-1)/.05);
    repeat+=((chosen[0]-1)/.05)*((chosen[2]-1)/.05);
  }
  for(const [sum,sq,inner] of m){assert.ok(Math.abs(sum/n)<.018);assert.ok(Math.abs(sq/n-1/6)<.009);assert.ok(Math.abs(inner/n-.75)<.019);}
  assert.ok(Math.abs(cross/n)<.009);
  assert.ok(Math.abs(repeat/n)<.009);
});

test('6. full precision and exact tie branch with actual decided matches',()=>{
  // At displayed 2 dp both seem equal, but float ordering must still determine victory.
  assert.equal(decide(17+1e-10,17,1,1,.999),true);
  assert.equal(decide(17,17+1e-10,1,1,0),false);
  // 1.03125 is dyadic; initial stronger side wins a deliberately exact final tie.
  assert.equal(decide(1.03125,1,1,1.03125,.999),true);
  assert.equal(decide(1,1.03125,1.03125,1,0),false);
  assert.equal(decide(17,17,1,1,.4999),true);
  assert.equal(decide(17,17,1,1,.5),false);
  let tieCalls=0;
  fixture(20,{tie:()=>assert.fail('tie random generator used with unequal scores')});
  const tied=fixture(17,{tie:()=>{tieCalls++;return .7;}});
  assert.equal(tied.result.place,2);
  assert.equal(tieCalls,1);
});

test('7. absence, failed screening and losses each add exactly +8 only',()=>{
  for(const [P,attend] of [[0,false],[0,true],[15,true],[20,true],[29,true]]){
    const event=choose(1),state=createState(),result=fixture(P,{attend}).result;
    const settled=settleOutcome({state,week:1,event,result});
    assert.equal(state.Q[event.id],20);
    assert.equal(settled.natural,8);
    assert.equal(settled.catchup,0);
  }
});

test('8. champion increases Q and all next-occasion bands from final NPC RAW gap at 60%',()=>{
  const event=choose(1),state=createState(),result=fixture(50,{mult:()=>1.03}).result;
  assert.equal(result.place,5);
  assert.equal(result.opponentRaw,33);
  const x=settleOutcome({state,week:1,event,result});
  close(x.catchup,.6*(50-33));
  close(state.Q[event.id],30.2);
  assert.ok(modelBands(state.Q[event.id]).flat().every((x,i)=>x>modelBands(12).flat()[i]));
});

test('9. upset champion against stronger raw NPC has zero catchup',()=>{
  const event=choose(1),state=createState();
  const result=fixture(32,{mult:({side})=>side==='player'?1.04:.96}).result;
  assert.equal(result.place,5);
  assert.equal(result.opponentRaw,33);
  const x=settleOutcome({state,week:1,event,result});
  assert.equal(x.catchup,0);
  assert.equal(state.Q[event.id],20);
});

test('10. 13 states independently update, no shared trophies/rewards overwritten',()=>{
  const state=createState(),event=choose(3),other=choose(4);
  const before=structuredClone(state);
  settleOutcome({state,week:3,event,result:fixture(50).result});
  for(const e of OFFICIAL_CYCLE)if(e.id!==event.id){
    assert.equal(state.Q[e.id],before.Q[e.id]);
    assert.deepEqual(rank(state,e),rank(before,e));
  }
  assert.equal(state.Q[other.id],12);
  assert.equal(rank(state,other).last,null);
});

test('11. formal document cycle, 78 pairs, and wraparound intervals',()=>{
  const rows=planRows();
  assert.equal(rows.length,13);assert.equal(OFFICIAL_CYCLE.length,13);
  assert.equal(new Set(OFFICIAL_CYCLE.map(e=>e.id)).size,13);
  const key={武器:'weapon',防具:'armor',飾品:'accessory',洗煉:'reroll'};
  for(const [i,[slot,name,axis,group]] of rows.entries()){
    const e=choose(i+1);assert.equal(e,choose(i+14));
    assert.equal(+slot,i+1);
    assert.equal(e.name,name);
    assert.deepEqual(e.axes,axis.split('、'));
    assert.deepEqual(e.indices,e.axes.map(a=>axes.indexOf(a)));
    assert.ok([group,key[group]].includes(e.material));
  }
  const hist={0:0,1:0,2:0};
  for(let i=0;i<13;i++)for(let j=i+1;j<13;j++){
    const ov=OFFICIAL_CYCLE[i].axes.filter(x=>OFFICIAL_CYCLE[j].axes.includes(x)).length;
    assert.ok(ov<=2);
    hist[ov]++;
  }
  assert.deepEqual(hist,{0:7,1:32,2:39});
  const counts=axes.map(a=>OFFICIAL_CYCLE.reduce((s,e)=>s+Number(e.axes.includes(a)),0));
  assert.deepEqual(counts,[5,6,6,5,5,5,5,5,5,5]);
  const gaps=group=>{
    const idx=rows.flatMap((row,i)=>row[3]===group?[i+1]:[]);
    return idx.map((slot,i)=>(idx[i+1]??idx[0]+13)-slot);
  };
  assert.deepEqual(gaps('武器'),[4,5,4]);assert.deepEqual(gaps('防具'),[5,4,4]);
  assert.deepEqual(gaps('飾品'),[4,4,5]);assert.deepEqual(gaps('洗煉'),[3,3,3,4]);
});

test('12. final-rank-only payouts, unique receipts, replay has no debit or credit',()=>{
  const event=choose(1),state=createState();
  const groups={武器:['岩芯鋼','韌藤絲','隕晶砂'],防具:['幻獸鱗','護苔絮','耐蝕鹽'],飾品:['偏光片','定彩粉','承紋坯'],洗煉:['定相砂','映靈露']};
  assert.deepEqual(Object.keys(state.materials).sort(),Object.values(groups).flat().sort());
  const receiptIds=new Set();
  for(const [i,P] of [15,20,29,34].entries()){
    const week=1+13*i,result=fixture(P).result;
    const settled=settleOutcome({state,week,event,result});
    assert.equal(settled.applied,true);
    assert.equal(settled.reward.cash,3200*(i+1));
    assert.equal(settled.reward.perMaterial,80*(i+1));
    assert.equal(settled.reward.material,event.material);
    assert.ok(settled.reward.awardId&&!receiptIds.has(settled.reward.awardId));
    receiptIds.add(settled.reward.awardId);
    assert.deepEqual([...settled.reward.materialNames].sort(),groups[event.material].slice().sort());
    const gradeSum=(i+1)*(i+2)/2;
    assert.equal(state.cash,3200*gradeSum);
    for(const [m,value] of Object.entries(state.materials))assert.equal(value,groups[event.material].includes(m)?80*gradeSum:0);
    const saved=structuredClone(state);
    assert.equal(settleOutcome({state,week,event,result}).applied,false);
    assert.deepEqual(state,saved);
  }
  for(const w of [41,42,44]){
    const evt=choose(w), before=structuredClone(state.materials), result=fixture(34).result;
    const allocation=settleOutcome({state,week:w,event:evt,result});
    assert.ok(allocation.reward.awardId&&!receiptIds.has(allocation.reward.awardId));
    receiptIds.add(allocation.reward.awardId);
    assert.deepEqual([...allocation.reward.materialNames].sort(),groups[evt.material].slice().sort());
    for(const [m,value] of Object.entries(state.materials))assert.equal(value,before[m]+(groups[evt.material].includes(m)?320:0));
  }
  const saved=structuredClone(state);
  assert.equal(settleOutcome({state,week:1,event,result:fixture(34).result}).applied,false);
  assert.deepEqual(state,saved);
  assert.throws(()=>settleOutcome({state,week:46,event,result:fixture(34).result}),RangeError);
  assert.deepEqual(state,saved);
});

test('13. trophies increment exactly one of four fields using final placement',()=>{
  const state=createState(),event=choose(1);
  for(const [i,P] of [15,20,29,34].entries()){
    const week=1+13*i,result=fixture(P).result;
    settleOutcome({state,week,event,result});
    assert.deepEqual(rank(state,event).counts,[0,1,2,3].map(x=>Number(x<=i)));
    assert.deepEqual(rank(state,event).last,{place:i+2,week});
  }
});

test('14. a later lower result replaces recent trophy but leaves crown count',()=>{
  const state=createState(),event=choose(1);
  settleOutcome({state,week:1,event,result:fixture(35).result});
  settleOutcome({state,week:14,event,result:fixture(15).result});
  assert.deepEqual(rank(state,event).counts,[1,0,0,1]);
  assert.deepEqual(rank(state,event).last,{place:2,week:14});
});

test('15. absence and failed qualification do not overwrite a previous trophy or pay',()=>{
  const state=createState(),event=choose(1);
  assert.equal(rank(state,event).last,null);
  settleOutcome({state,week:1,event,result:fixture(35).result});
  for(const [week,attend] of [[14,false],[27,true]]){
    const x=settleOutcome({state,week,event,result:fixture(0,{attend}).result});
    assert.ok(!x.reward||(!x.reward.cash&&!x.reward.perMaterial));
    assert.deepEqual(rank(state,event).counts,[0,0,0,1]);
    assert.deepEqual(rank(state,event).last,{place:5,week:1});
  }
});

test('16. 10,000-week counterfactual stress: finite, monotone and natural update increments are representable',()=>{
  const state=createState();
  for(let week=1;week<=10000;week++){
    const event=choose(week),Q=state.Q[event.id];
    const own=36*week;
    const result=sealedRound({stats:[own,own,own,own],Q,week,eventId:event.id,seed:2289});
    const applied=settleOutcome({state,week,event,result});
    assert.equal(applied.applied,true);
    assert.ok(Number.isFinite(state.Q[event.id])&&state.Q[event.id]>=Q+8&&state.Q[event.id]<=Math.max(Q,own)+8);
    assert.ok(Number.isFinite(applied.catchup)&&applied.catchup>=0);
    assert.ok(Number.isInteger(applied.natural)&&applied.natural===8);
    assert.ok(rank(state,event).counts.every(x=>Number.isSafeInteger(x)&&x>=0));
    assert.ok(modelBands(state.Q[event.id]).flat().every(x=>Number.isFinite(x)&&x>=0));
  }
  assert.ok(state.Q.every(Q=>Q>6100&&Q<370000));
});
