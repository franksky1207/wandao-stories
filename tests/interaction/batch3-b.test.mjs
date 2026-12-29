import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fixture,fixtureKeys,games,makePrototype,findMatches,dropAndFill,legalSwaps,resolveSwap,initialMatch,reduceMatch,fullLines,initialLines,reduceLines,checkLinePlacement,rotatePiece,initialCover,reduceCover,checkCoverPlacement,coverGoals,getCoverage} from '../../src/interaction/challenge/batch3-b.mjs';
import {witnessFor,replay,solveCover} from '../../tools/interaction/batch3-b-witness.mjs';
const truth=JSON.parse(readFileSync(new URL('../../src/interaction/catalogue.json',import.meta.url),'utf8'));
test('all six exact named versions have two eligible themes and H1–H5 guidance',()=>{
 assert.equal(fixtureKeys.length,12);assert.deepEqual(games.map(x=>x.id),['C03','C24','C26']);
 for(const g of games){const r=truth.playgrounds.find(x=>x.id===g.id);assert.equal(r.name,g.name);assert.equal(g.versions.length,r.versions.length);for(const v of g.versions){const rv=r.versions.find(x=>x.id===v.id);assert.equal(v.name,rv.name);assert.equal(v.themes.length,2);for(const t of v.themes){assert(rv.applicableAcademies.includes(t.academyId));assert(['goal','controls','success','failure','rules','demo','hint'].every(k=>t.playerGuide[k]));}}}
});
for(const key of fixtureKeys)test(key+' correct initial + original true action witness + deterministic retry',()=>{
 const p=makePrototype(key),initial=p.initial(),before=JSON.stringify(initial),result=replay(key);
 assert.equal(result.status,'complete');assert.equal(result.result.success,true);assert.deepEqual(p.initial(),initial);assert.equal(JSON.stringify(initial),before);assert.strictEqual(p.reduce(result,{type:'place',i:0}),result);
 if(key.startsWith('C03')){const f=fixture(key);assert.equal(findMatches(f.initial,f.rows,f.cols).indices.length,0);}
 if(key.startsWith('C24')){const f=fixture(key);assert.equal(fullLines(initial.board,f.rows,f.cols).cells.length,key==='C24-2:39'?4:0);}
 if(key.startsWith('C26'))assert(solveCover(key).placements);
});
test('C03 cross union counts shared cell once and no duplicate line member',()=>{
 const f={...fixture('C03-1:07'),rows:5,cols:5,initial:'DBACEECADAAABABDEACBBCADE'.split(''),queues:[[],[],[],[],[]]},s=resolveSwap(f,f.initial,f.queues,7,12);
 assert.equal(s.rounds[0].by.A,6);assert.equal(s.rounds[0].indices.length,6);assert.deepEqual(s.rounds[0].lines.map(l=>l.cells.length).sort(),[3,4]);assert.equal(s.achieved,true);
});
test('C03 invalid/nonadjacent/empty swaps do not consume move or change board',()=>{
 const f=fixture('C03-1:07'),s=initialMatch(f);let n=reduceMatch(f,s,{type:'cell',i:0});n=reduceMatch(f,n,{type:'cell',i:1});assert.deepEqual(n.board,s.board);assert.equal(n.moves,0);assert.equal(n.type,'error');let a=reduceMatch(f,s,{type:'cell',i:0});a=reduceMatch(f,a,{type:'cell',i:24});assert.deepEqual(a.board,s.board);assert.equal(a.moves,0);assert.match(a.feedback,/不相鄰/);
});
test('C03 actual finite chain: second phase has its own symbol, queues depleted and gravity stable',()=>{
 for(const key of ['C03-2:07','C03-2:21']){const f=fixture(key),r=replay(key);assert.equal(r.lastRounds.length,2);assert(r.lastRounds[0].by[f.chain[0].symbol]>=3);assert(r.lastRounds[1].by[f.chain[1].symbol]>=3);assert(r.queues.flat().length<f.queues.flat().length);assert(r.moves>=2);}
 const d=dropAndFill(['A',null,null,'B',null,'C'],[['D'],[]],3,2);assert.deepEqual(d.board,[null,null,'D','B','A','C']);assert.deepEqual(d.queues,[[],[]]);
});
test('C03 terminal wrong legal match uses available move but does not falsely win',()=>{
 const f={...fixture('C03-2:21'),maxMoves:1},s=initialMatch(f);const wrong=legalSwaps(f,s.board).find(([i,j])=>!resolveSwap(f,s.board,s.queues,i,j).achieved);assert(wrong);
 const n=reduceMatch(f,reduceMatch(f,s,{type:'cell',i:wrong[0]}),{type:'cell',i:wrong[1]});assert.equal(n.status,'complete');assert.equal(n.result.success,false);assert.match(n.feedback,/交換額已用完/);assert.equal(n.moves,1);
});
test('C24 simultaneous full row and column union; variant1 may stop with unused pieces',()=>{
 const b=[1,1,1,null,null,1,null,null,1];const n=fullLines(b,3,3);assert.deepEqual(n.horizontal,[0]);assert.deepEqual(n.vertical,[2]);assert.equal(n.cells.length,5);
 const r=replay('C24-1:04');assert.equal(r.result.success,true);assert.equal(r.totalRows+r.totalCols,4);assert.equal(r.group,1);assert.equal(r.used.length,2);
});
test('C24 original 39C30 retains exact board and corrected witness F41',()=>{
 const key='C24-2:39',f=fixture(key),actions=witnessFor(key);assert.deepEqual(f.initial,[0,1,2,4,5,6,10,14]);assert.equal(actions.at(-1).i,12);const r=replay(key);assert.equal(r.moves,6);assert.equal(r.roundHistory[0].rows,2);assert.equal(r.roundHistory[0].cols,1);assert.equal(r.roundHistory[1].cols,1);assert.equal(r.result.success,true);
 assert.deepEqual(r.board.map(v=>v!==null?1:0),[0,1,1,0,0,1,1,0,0,0,0,0,0,0,0,0]);
});
test('C24 invalid overlapping/outside piece not used, no clearing before valid placement',()=>{
 const f=fixture('C24-1:04'),s=initialLines(f);assert(!checkLinePlacement(f,s,0,0).ok);assert(!checkLinePlacement(f,s,0,4).ok);
 const n=reduceLines(f,s,{type:'place',i:4});assert.equal(n.moves,0);assert.deepEqual(n.board,s.board);assert.deepEqual(n.used,[]);assert.equal(n.type,'error');
});
test('C24 specific second cross, actual wrong full group must fail',()=>{
 const k='C24-2:04',f=fixture(k),s=replay(k);assert(s.roundHistory.every(r=>r.pair));let initial=initialLines(f);
 const a=witnessFor(k).slice(0,4);initial=a.reduce((x,m)=>reduceLines(f,x,m),initial);
 let wrong=reduceLines(f,initial,{type:'select',p:2});for(let i=0;i<wrong.board.length;i++){if(i===14||wrong.board[i]!==null)continue;const n=reduceLines(f,wrong,{type:'place',i});if(n.status==='complete'&&n.result.success===false){wrong=n;break;}}
 assert.equal(wrong.result.success,false);assert.match(wrong.feedback,/指定清線條件/);
});
test('C26 rotation is rigid, no mirror; after four 90 turns exact normalized shape',()=>{
 const p=fixture('C26-1:05').pieces[0];assert.deepEqual(rotatePiece(p,0),rotatePiece(p,4));assert.notDeepEqual(rotatePiece(p,0),rotatePiece(p,1));assert.equal(rotatePiece(p,1).shape.length,p.shape.length);
});
test('C26 strict high bridge feet, bridge body over actual high but never occupies it',()=>{
 const f=fixture('C26-1:33'),s=initialCover(f);assert(!checkCoverPlacement(f,s,0,0,0).ok);const good=checkCoverPlacement(f,s,0,0,4);assert(good.ok);assert.deepEqual(good.cells,[4,6]);assert.deepEqual(good.air,[5]);
 const final=replay('C26-1:33');assert.equal(getCoverage(f,final).boards[0][5],null);assert.equal(getCoverage(f,final).bridges[0][0].cell,5);assert(coverGoals(f,final).complete);
});
test('C26 multizone allows local wrong allocation then take back, not auto solving',()=>{
 const f=fixture('C26-2:05'),s=initialCover(f);let n=reduceCover(f,s,{type:'select',p:2});n=reduceCover(f,n,{type:'place',zone:0,i:0});assert(n.placements[2]);assert.equal(n.status,'active');assert.deepEqual(coverGoals(f,n).counts,[{filled:4,need:6},{filled:0,need:8}]);n=reduceCover(f,n,{type:'select',p:2});n=reduceCover(f,n,{type:'rotate'});assert.equal(n.type,'error');n=reduceCover(f,n,{type:'take'});assert.equal(n.placements[2],null);assert.equal(coverGoals(f,n).counts[0].filled,0);
});

test('four new C03 boards require multiple real decisions; at least two winning first branches and at least one losing branch',()=>{
 for(const key of ['C03-1:07','C03-1:21','C03-2:07','C03-2:21']){
  const f=fixture(key),first=legalSwaps(f,f.initial),paths=[];
  function DFS(b,q,path){for(const [i,j]of legalSwaps(f,b)){const r=resolveSwap(f,b,q,i,j),p=[...path,[i,j]];if(r.achieved)paths.push(p);else if(p.length<f.maxMoves)DFS(r.board,r.queues,p);}}
  DFS(f.initial,f.queues,[]);assert(paths.length>0);assert(Math.min(...paths.map(p=>p.length))>=2);
  const branches=new Set(paths.map(p=>p[0].join(',')));assert(branches.size>=2&&branches.size<first.length);
 }
});

test('C24 expanded pair has two substantially different legal witnesses, with new shape and line quota',()=>{
 const alternatives={'C24-1:04':[[0,3],[1,23],[2,13],[2,3],[0,20]],'C24-1:05':[[1,27],[0,0],[2,2],[0,18],[1,3],[2,4],[2,30]]};
 for(const [key,moves] of Object.entries(alternatives)){
 const f=fixture(key),r=replay(key,moves.flatMap(([p,i])=>[{type:'select',p},{type:'place',i}]));
 assert.equal(r.result.success,true);assert(r.totalRows+r.totalCols>=f.quota);
 }
});
