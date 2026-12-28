import test from 'node:test';
import assert from 'node:assert/strict';
import {RACE_START,RACE_FINISH,RACE_MODES,racePlanForMode,chooseRacePlan,raceFrameAt} from './race.mjs';
import {createContestState,createContestEdition} from './authority.mjs';
const eps=1e-9;
test('six race families start aligned, move continuously, cross in authority order and settle without a jump',()=>{
 for(const mode of RACE_MODES){
  const p=racePlanForMode(mode,'fixture'),w=p.winner,l=1-w;
  assert.equal(w,mode.endsWith('win')?0:1);
  assert(p.lanes[w].finish+0.045<p.lanes[l].finish);
  let prev=raceFrameAt(p,0),peak=0;
  assert.deepEqual(prev.map(x=>x.frontX),[RACE_START,RACE_START]);
  assert.deepEqual(prev.map(x=>x.speed),[0,0]);
  for(let i=1;i<=4000;i++){
   const t=i/4000,cur=raceFrameAt(p,t);
   for(let k=0;k<2;k++){
    const dx=cur[k].frontX-prev[k].frontX;
    assert(dx>=-eps&&dx<.0004,mode+' forward/speed '+t);
    const dv=Math.abs(cur[k].speed-prev[k].speed);peak=Math.max(peak,dv);
   }
   prev=cur;
  }
  for(let k=0;k<2;k++){
   const t=p.lanes[k].finish,at=raceFrameAt(p,t)[k],before=raceFrameAt(p,t-1e-8)[k],after=raceFrameAt(p,t+1e-8)[k];
   assert(Math.abs(at.frontX-RACE_FINISH)<eps);
   assert(before.frontX<RACE_FINISH&&after.frontX>RACE_FINISH);
   assert(Math.abs(before.speed-after.speed)<1e-6,mode+' finish speed continuity');
   assert(!before.crossed&&at.crossed&&after.crossed);
  }
  assert(peak<.01,mode+' gradual speed changes');
  assert(prev[w].frontX>prev[l].frontX&&prev[l].frontX>RACE_FINISH);
  assert(prev[w].frontX<.9&&Math.abs(prev[w].speed)<eps&&Math.abs(prev[l].speed)<eps);
  const early=raceFrameAt(p,.4).map(x=>x.frontX),late=raceFrameAt(p,.8).map(x=>x.frontX);
  if(mode.includes('comeback')||mode.includes('reversed')){assert(early[w]<early[l]);assert(late[w]>late[l]);}
  else if(mode.startsWith('close')){
   const lead=t=>{const q=raceFrameAt(p,t);return q[w].frontX-q[l].frontX};
   assert(lead(.15)>0&&lead(.35)<0&&lead(.65)>0,mode+' genuine back-and-forth leads');
  }else {assert(early[w]>early[l]);assert(late[w]>late[l]);}
 }
});
test('independent cosmetic keys choose each of six modes, but never change winner or replay plan',()=>{
 const seen=new Set();
 for(const won of [true,false])for(let i=0;i<300;i++){
  const args={won,cosmeticKey:'test-'+i,playerStats:[20,20,20,20],opponentStats:[20,20,20,20]};
  const a=chooseRacePlan(args),b=chooseRacePlan(args);
  seen.add(a.mode);assert.equal(a.winner,won?0:1);assert.deepEqual(a,b);
  assert.deepEqual(raceFrameAt(a,.785),raceFrameAt(b,.785));
 }
 assert.deepEqual([...seen].sort(),[...RACE_MODES].sort());
});
test('token checked read-only authority result agrees with reveal, has no score fields or advancement',()=>{
 for(const stats of [[12,12,12,12],[90,90,90,90]])for(const cosmeticSeed of [1,9,15]){
  const state=createContestState(),reference=createContestState(),args={week:12,stats,seed:123};
  const ed=createContestEdition({state,...args,cosmeticSeed}),ref=createContestEdition({state:reference,...args,cosmeticSeed});
  assert.equal(ed.presentationResult('fake'),null);ed.enter();ref.enter();
  for(let k=0;k<3&&ed.snapshot().phase!=='finished';k++){
   const {token}=ed.beginRound(),rt=ref.beginRound().token;
   const s=structuredClone(state),view=ed.snapshot();
   assert.equal(ed.presentationResult(token+'!'),null);
   const won=ed.presentationResult(token);assert.equal(typeof won,'boolean');
   assert.equal(ed.presentationResult(token),won);assert.deepEqual(state,s);assert.deepEqual(ed.snapshot(),view);
   assert(!Object.hasOwn(view,'won')&&!Object.hasOwn(view,'presentationResult'));
   const plan=chooseRacePlan({won,cosmeticKey:cosmeticSeed+'-'+k,playerStats:view.stats,opponentStats:view.opponent.stats});
   const v=ed.reveal(token),rv=ref.reveal(rt);
   assert.equal(v.lastRound.won,won);assert.equal(plan.winner,won?0:1);
   assert.equal(ed.presentationResult(token),null);assert.deepEqual(state,reference);assert.deepEqual(v,rv);
   assert.deepEqual(ed.reveal(token),v);
   if(v.phase==='round-revealed'){ed.nextRound();ref.nextRound();}
  }
 }
});
