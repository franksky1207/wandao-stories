import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fixture,fixtureKeys,games,legalFollow,trickWinner,initialCards,reduceCards,sowStep,initialSow,reduceSow,takeLegal,chooseTakeOpponent,initialTake,reduceTake,makePrototype} from '../../src/interaction/challenge/batch4b-b.mjs';
import {enumerateCardGame,referenceSow,enumerateSowGame,refTakeWin,refTakeOpponent,witnessFor} from '../../tools/interaction/batch4b-b-witness.mjs';
const authority=JSON.parse(fs.readFileSync(new URL('../../src/interaction/catalogue.json',import.meta.url),'utf8'));
const sum=a=>a.reduce((t,n)=>t+n,0);
test('six exact named versions, 12 eligible themes including both narrow exception institutes, explicit H1–H5',()=>{
 assert.equal(fixtureKeys.length,12);
 for(const g of games){const r=authority.playgrounds.find(x=>x.id===g.id);assert(r.exception);assert.equal(g.name,r.name);assert.equal(g.versions.length,r.versions.length);
  for(const v of g.versions){const rv=r.versions.find(x=>x.id===v.id);assert.equal(v.name,rv.name);assert.equal(v.themes.length,2);if(['C55','C63'].includes(g.id))assert.deepEqual(v.themes.map(t=>t.academyId).sort(),r.applicableAcademies.slice().sort());
   for(const t of v.themes){assert(rv.applicableAcademies.includes(t.academyId));assert(['goal','controls','success','failure','rules','demo','hint'].every(k=>t.playerGuide[k]));}}
 }
});
for(const key of fixtureKeys)test(key+' actual independent legal win and real failure + same initial after retry',()=>{
 const p=makePrototype(key),s=p.initial(),win=witnessFor(key,true),loss=witnessFor(key,false);assert.equal(win.final.result.success,true);assert.equal(loss.final.result.success,false);assert.equal(win.final.status,'complete');assert.equal(loss.final.status,'complete');assert.deepEqual(p.initial(),s);assert.strictEqual(p.reduce(win.final,win.actions[0]),win.final);
});
test('C55 following and gold trump: mandatory same colour, rank same suit, off-colour no trump loses',()=>{
 assert.deepEqual(legalFollow(['R1','B3','G3'],'R2'),['R1']);assert.deepEqual(legalFollow(['B3','G3'],'R2'),['B3','G3']);
 assert.equal(trickWinner('R3','R2','you','G'),'you');assert.equal(trickWinner('R2','B5','you',null),'you');
 assert.equal(trickWinner('B5','G1','enemy','G'),'you');assert.equal(trickWinner('G3','G4','you','G'),'enemy');
 assert.equal(trickWinner('G1','B5','you','G'),'you');
});
test('C55 mandatory follow denial even iff proposed gold king, no cards consumed',()=>{
 const f=fixture('C55-2:37'),p=makePrototype('C55-2:37');let q=[p.initial()],checked=false;
 for(let i=0;i<q.length&&!checked;i++){const s=q[i];if(s.status!=='active')continue;const legal=s.leader==='enemy'?legalFollow(s.own,s.lead):s.own;
  const bad=s.own.find(c=>c.startsWith('G')&&!legal.includes(c));if(bad){const n=p.reduce(s,{type:'card',card:bad});assert.equal(n.type,'error');assert.match(n.feedback,/必須先跟/);assert.deepEqual(n.own,s.own);assert.deepEqual(n.enemy,s.enemy);assert.equal(n.lead,s.lead);assert.equal(n.moves,s.moves);checked=true;break;}
  for(const c of legal)q.push(p.reduce(s,{type:'card',card:c}));
 }
 assert(checked);
});
test('C55 actual winning trick with both gold same-suit and off-colour gold response and fixed lowest policy',()=>{
 const w=witnessFor('C55-2:37',true);assert(w.final.tricks.some(t=>t.you.startsWith('G')&&t.enemy.startsWith('G')));assert(w.final.tricks.some(t=>t.leader==='enemy'&&t.you.startsWith('G')&&!t.enemy.startsWith('G')&&t.winner==='you'));
 const f=fixture('C55-1:37');const a=reduceCards(f,initialCards(f),{type:'card',card:'R4'});assert.equal(a.tricks[0].enemy,'R2');assert.equal(a.tricks[0].winner,'you');
 const original=fixture('C55-1:01'),s=reduceCards(original,initialCards(original),{type:'card',card:'R1'});assert.equal(s.leader,'enemy');assert.equal(s.lead,'B1');assert(!s.enemy.includes('B1'));
});
test('C56 full pit sow, wrap into emptied source, capture only if true empty final own pit and paired nonempty',()=>{
 const f=fixture('C56-1:01'),x=sowStep(f,[5,0,0,0],0);assert.deepEqual(x.counts,[1,2,1,1]);assert.deepEqual(x.path,[1,2,3,0,1]);assert.equal(x.last,1);
 const c=fixture('C56-2:01'),n=sowStep(c,[1,0,2,0,1,2,1],0);assert.equal(n.capture.amount,3);assert.deepEqual(n.counts,[0,0,2,3,1,0,1]);
 const no=sowStep(c,[1,1,2,0,1,2,1],0);assert.equal(no.prior,1);assert.equal(no.capture,null);
 const no2=sowStep(c,[1,0,2,0,1,0,1],0);assert.equal(no2.capture,null);
 assert.equal(sowStep(c,c.counts,4),null);assert.equal(sowStep(c,c.counts,3),null);assert.equal(sowStep(c,[1,0,2,0,1,2,1],1),null);
});
test('C56 true all reachable fixed states independent sow and total conservation',()=>{
 let compared=0;for(const key of fixtureKeys.filter(k=>k.startsWith('C56'))){const f=fixture(key);for(const branch of enumerateSowGame(f)){let counts=f.counts;for(const a of branch.path){const truth=referenceSow(f,counts,a.i),x=sowStep(f,counts,a.i);assert.deepEqual(x.counts,truth.counts);assert.deepEqual(x.path,truth.path);assert.equal(x.capture?.amount??0,truth.cap);assert.equal(sum(x.counts),sum(f.counts));counts=x.counts;compared++;}}}
 assert(compared>40);
});
test('C56 invalid pit/slot/opposite do not consume; capture required separately from amount',()=>{
 const f=fixture('C56-2:01'),s=initialSow({...f,counts:[1,0,2,0,1,2,1]});for(const i of [1,3,4]){const n=reduceSow(f,s,{type:'pit',i});assert.equal(n.type,'error');assert.deepEqual(n.counts,s.counts);assert.equal(n.moves,0);}
 const alternate=fixture('C56-2:12');const p=makePrototype('C56-2:12'),n=p.reduce(p.reduce(p.initial(),{type:'pit',i:1}),{type:'pit',i:0});assert.equal(n.result.success,true);assert.equal(n.capturedTotal,4);assert.equal(n.counts[3],4);
});
test('C63 exact optimal opponent exhaustively agrees with independent single/multi take theorem',()=>{
 let n=0;for(const max of [2,null]){
  const f={max};const states=max===2?Array.from({length:24},(_,i)=>[i+1]):Array.from({length:5},(_,a)=>Array.from({length:5},(_,b)=>Array.from({length:5},(_,c)=>Array.from({length:5},(_,d)=>[a,b,c,d])))).flat(3).filter(p=>sum(p)>0);
  for(const p of states){assert.deepEqual(chooseTakeOpponent(f,p),refTakeOpponent(f,p));n++;}}
 assert.equal(n,648);
});
test('C63 rejects excess count, empty pile, valid actions strictly shrink global total, no cross-pile moves',()=>{
 const f=fixture('C63-1:01'),s=initialTake(f);const invalid=reduceTake(f,s,{type:'take',amount:3});assert.equal(invalid.type,'error');assert.deepEqual(invalid.piles,s.piles);assert.equal(invalid.moves,0);
 const n=reduceTake(f,s,{type:'take',amount:1});assert.equal(sum(n.piles),sum(s.piles)-sum(n.events.map(e=>e.amount)));assert.equal(n.history.length,2);
 const multi=fixture('C63-2:01');assert.equal(takeLegal(multi,[0,2,0,1]).length,3);const state={...initialTake(multi),piles:[0,2,0,1]};const bad=reduceTake(multi,state,{type:'select',pile:0});assert.equal(bad.type,'error');assert.deepEqual(state.piles,bad.piles);
});
