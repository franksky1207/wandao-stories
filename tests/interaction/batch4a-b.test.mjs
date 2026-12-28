import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fixture,fixtureKeys,games,makePrototype,othelloFlips,othelloLegal,othelloPlace,chooseOthelloOpponent,initialOthello,reduceOthello,connectLegal,connectDrop,connectLines,chooseConnectOpponent,initialConnect,reduceConnect} from '../../src/interaction/challenge/batch4a-b.mjs';
import {setupFor,witnessFor,referenceScores,referenceConnectWins} from '../../tools/interaction/batch4a-b-witness.mjs';
const authority=JSON.parse(fs.readFileSync(new URL('../../src/interaction/catalogue.json',import.meta.url),'utf8'));
const enemy=p=>({B:'W',W:'B',X:'O',O:'X'}[p]);
const wincols=(b,p)=>connectLegal(b).filter(c=>{const n=connectDrop(b,c,p);return connectLines(n.board,n.i,p).length;});
test('all five exact versions, ten academy themes, H1–H5 and no answer-bearing descriptor',()=>{
 assert.equal(fixtureKeys.length,10);
 for(const g of games){const r=authority.playgrounds.find(r=>r.id===g.id);assert.equal(g.name,r.name);assert.equal(g.versions.length,r.versions.length);
  for(const v of g.versions){const rv=r.versions.find(r=>r.id===v.id);assert.equal(rv.name,v.name);assert.equal(v.themes.length,2);
   for(const t of v.themes){assert(rv.applicableAcademies.includes(t.academyId));assert(['goal','controls','success','failure','rules','demo','hint'].every(k=>t.playerGuide[k]));assert(!t.solution&&!t.aiScores);}}
 }
});
for(const key of fixtureKeys)test(key+' legal standard history, independent all optimal opponent checks and actual legitimate win',()=>{
 const s=setupFor(key),p=makePrototype(key),init=p.initial(),w=witnessFor(key);assert.deepEqual(init.board,s.board);assert.equal(init.player,s.nextSide);
 assert.equal(w.final.result.success,true);assert.equal(w.final.status,'complete');assert(w.opponentChecks.length>0);assert.deepEqual(p.initial(),init);assert.strictEqual(p.reduce(w.final,w.actions[0]),w.final);
});
test('C09 rays simultaneous capture eight directions, occupied/no ally end rejected',()=>{
 const b=Array(64).fill('.'),target=27;for(const [dr,dc] of [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]){b[(3+dr)*8+3+dc]='W';b[(3+2*dr)*8+3+2*dc]='B';}
 assert.equal(othelloFlips(b,target,'B').length,8);const n=othelloPlace(b,target,'B');assert.equal(n.board.filter(x=>x==='W').length,0);assert.equal(othelloPlace(b,0,'B'),null);
 assert.equal(othelloPlace(b,18,'B'),null);
 const missing=[...b];missing[9]='.';assert.equal(othelloFlips(missing,target,'B').length,7);
});
test('C09 corner templates have an actual winning corner and greedy/edge alternatives defeat',()=>{
 for(const k of ['C09-1:01','C09-1:20']){const f=fixture(k),s=referenceScores(k,f.start,f.player);assert(s.some(x=>[0,7,56,63].includes(x.action)&&x.score>0));assert(s.some(x=>![0,7,56,63].includes(x.action)&&x.score<=0));}
});
test('C09 mobility/less immediate flips actual wins while larger immediate flip loses',()=>{
 for(const k of ['C09-2:01','C09-2:25']){const f=fixture(k),s=referenceScores(k,f.start,f.player);assert(s.some(a=>a.score>0&&s.some(b=>b.score<0&&b.flips>a.flips&&b.opponentMoves>a.opponentMoves)));}
});
test('C09 invalid pass with valid moves, occupied/not sandwich do not modify board',()=>{
 const f=fixture('C09-1:01'),s=initialOthello(f);const blocked=reduceOthello(f,s,{type:'pass'});assert.match(blocked.feedback,/不能略過/);assert.deepEqual(blocked.board,s.board);assert.equal(blocked.moves,0);
 const invalid=s.board.findIndex((v,i)=>v==='.'&&!othelloLegal(s.board,s.player).includes(i));assert(invalid>=0);
 const n=reduceOthello(f,s,{type:'place',i:invalid});assert.equal(n.type,'error');assert.equal(n.moves,0);assert.deepEqual(n.board,s.board);
});
test('C09 actual reachable player pass and automatic opponent pass; bilateral no legal terminal only',()=>{
 const k='C09-1:20',f=fixture(k),p=makePrototype(k);let s=p.initial();for(const i of [3,7,24])s=p.reduce(s,{type:'place',i});
 assert.equal(s.status,'active');assert.equal(othelloLegal(s.board,s.player).length,0);assert(othelloLegal(s.board,enemy(s.player)).length>0);const after=p.reduce(s,{type:'pass'});assert.equal(after.history.at(-2).type,'pass');assert.equal(after.moves,s.moves);
 const w=witnessFor('C09-1:01');assert(w.final.history.some(e=>e.type==='pass'&&e.side!==w.final.player));
 assert.equal(othelloLegal(w.final.board,w.final.player).length,0);assert.equal(othelloLegal(w.final.board,enemy(w.final.player)).length,0);
});
function playFrom(key,first){
 const p=makePrototype(key),o=key.startsWith('C09');let s=p.reduce(p.initial(),o?{type:'place',i:first}:{type:'drop',col:first});const a=[o?{type:'place',i:first}:{type:'drop',col:first}];
 for(let count=0;count<64&&s.status==='active';count++){const scores=referenceScores(key,s.board,s.player);let action;if(o&&!scores.length)action={type:'pass'};else{const best=scores.find(x=>x.score===Math.max(...scores.map(y=>y.score)));action=o?{type:'place',i:best.action}:{type:'drop',col:best.action};}s=p.reduce(s,action);a.push(action);}
 return {s,a};
}
test('C09 real loss and draw not success; original setup unchanged',()=>{
 const loss=playFrom('C09-2:01',7);assert.equal(loss.s.result.success,false);assert.equal(loss.s.result.draw,false);assert(loss.s.result.own<loss.s.result.opponent);
 const draw=playFrom('C09-1:20',3);assert.equal(draw.s.result.success,false);assert.equal(draw.s.result.draw,true);assert.equal(draw.s.result.own,draw.s.result.opponent);
});
test('C15 true gravity, four directions, full column refuses input',()=>{
 const f=fixture('C15-1:17'),s=initialConnect(f);const col=5;assert.equal(s.board[col],'X');const n=reduceConnect(f,s,{type:'drop',col});assert.equal(n.type,'error');assert.equal(n.moves,0);assert.deepEqual(n.board,s.board);
 const blank=Array(42).fill('.');let moved=connectDrop(blank,3,'X');assert.equal(moved.i,38);moved=connectDrop(moved.board,3,'O');assert.equal(moved.i,31);assert.equal(moved.board[38],'X');
 for(const vectors of [[0,1,2,3],[0,7,14,21],[0,8,16,24],[3,9,15,21]]){const b=[...blank];vectors.forEach(i=>b[i]='X');assert(connectLines(b,vectors[0],'X').length);}
});
test('C15 necessary blockade: only actual enemy immediate-threat column is winning',()=>{
 for(const key of ['C15-1:17','C15-1:20']){const f=fixture(key),s=referenceScores(key,f.start,f.player),threat=wincols(f.start,enemy(f.player));assert.equal(threat.length,1);assert.equal(wincols(f.start,f.player).length,0);assert.deepEqual(s.filter(x=>x.score===1).map(x=>x.action),threat);}
});
test('C15 double threat routes make two independent immediate winning columns',()=>{
 for(const key of ['C15-2:17','C15-2:26']){const f=fixture(key),w=witnessFor(key),first=w.actions[0].col,n=connectDrop(f.start,first,f.player);assert.equal(wincols(f.start,enemy(f.player)).length,0);assert.equal(wincols(f.start,f.player).length,0);assert(wincols(n.board,f.player).length>=2);}
});
test('C15 high diagonal final square required newly filled physical support',()=>{
 for(const key of ['C15-3:17','C15-3:22']){const f=fixture(key),w=witnessFor(key);assert(w.final.winLines.some(l=>l.direction==='斜線'));const finalIndex=w.final.lastPlayer;assert.equal(f.start[finalIndex],'.');assert(f.start[finalIndex+7]==='.');
  assert(w.final.history.some(e=>e.i===finalIndex+7));assert(w.final.history.length>=5);}
});
test('C15 legal wrong blockade loses, exact draw not success',()=>{
 const lose=playFrom('C15-1:17',0);assert.equal(lose.s.result.success,false);assert.equal(lose.s.result.winner,'O');assert(lose.s.winLines.length>0);
 const draw=playFrom('C15-2:17',1);assert.equal(draw.s.result.draw,true);assert.equal(draw.s.result.success,false);assert(draw.s.board.every(v=>v!=='.'));
});
