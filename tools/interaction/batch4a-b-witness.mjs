/** Offline M11. Legal setup histories from standard initial game; independent reference rule/optimality and legal UI actions.
 * This file is never a runtime dependency.
 */
import {fixtureKeys,fixture,makePrototype} from '../../src/interaction/challenge/batch4a-b.mjs';
const history={
 'C09-1:01':[19,34,41,33,45,11,26,21,29,18,3,12,14,20,42,10,17,30,24,44,4,46,54,16,8,5,25,49,43,1,57,51,59,2,47,23,31,38,15,32,7,39,22,55,9,52,63,40,13,60,61,53,50],
 'C09-1:20':[37,29,22,42,20,30,18,19,34,45,31,9,46,21,26,55,12,11,53,25,49,33,43,60,2,44,41,38,0,23,39,47,54,4,13,40,48,61,50,58,51,57,10,1,56,52,17,6,62,5,14,8,32],
 'C09-2:01':[19,18,37,45,26,29,46,34,41,38,30,42,53,12,11,4,5,20,33,54,43,51,60,49,2,17,50,25,10,52,32,9,56,48,62,3,61,47,58,31,13,59,0,44,57,55,21,24,23,15,8,63,39,40],
 'C09-2:25':[26,34,44,20,42,41,19,18,25,37,29,53,62,16,38,52,13,54,45,49,51,31,11,6,43,46,61,30,24,32,48,60,56,33,63,12,14,50,23,4,59,55,22,57,40,21,3,10,5,58,8,7],
 'C15-1:17':[6,6,4,5,4,5,2,5,6,4,5,3,3,2,1,6,1,3,3,5,5,6,1,0,0,0,2,1,0,6],
 'C15-1:20':[3,6,0,1,6,4,3,5,0,5,4,5,4,3,0,2,2,3,6,2,6,1,5,0,3,1,0,6,1,4],
 'C15-2:17':[0,1,3,0,5,0,0,2,3,6,5,2,0,1,4,4,0,6,3,4,4,4,5,5,2,3,1,2,5,4,6,1,2,6],
 'C15-2:26':[0,0,2,1,6,4,5,6,3,1,2,6,0,1,4,3,6,2,6,6,4,3,1,4,3,5,0,0,3,3,1,5,0,2],
 'C15-3:17':[5,6,5,0,2,1,1,2,1,3,1,6,0,3,6,2,3,5,6,3,6,2,5,4,5,1,2,2,4,6,4,1],
 'C15-3:22':[1,5,4,0,2,5,4,0,4,4,1,5,0,3,5,0,1,1,5,4,5,4,2,6,6,3,1,3,0,6,3,3,0]
};
const range=n=>Array.from({length:n},(_,i)=>i);
const swapSide=(side)=>({B:'W',W:'B',X:'O',O:'X'}[side]);
function referenceO(board,index,side){
 if(board[index]!=='.')return null;
 const originR=Math.floor(index/8),originC=index%8,captured=[];
 for(const dr of [-1,0,1])for(const dc of [-1,0,1])if(dr||dc){
  const line=[];for(let d=1;d<8;d++){const r=originR+dr*d,c=originC+dc*d;if(r<0||c<0||r>=8||c>=8)break;line.push(r*8+c);}
  const end=line.findIndex(i=>board[i]!==swapSide(side));if(end>0&&board[line[end]]===side)captured.push(...line.slice(0,end));
 }
 if(!captured.length)return null;
 const next=[...board];next[index]=side;captured.forEach(i=>next[i]=side);return {board:next,flips:captured};
}
const oMoves=(b,p)=>range(64).flatMap(i=>{const next=referenceO(b,i,p);return next?[{action:i,...next}]:[];});
const checkers=[];
for(let i=0;i<42;i++){const r=Math.floor(i/7),c=i%7;for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){
 const positions=range(4).map(k=>[r+k*dr,c+k*dc]);if(positions.every(([a,b])=>a>=0&&a<6&&b>=0&&b<7))checkers.push({dir:[dr,dc],cells:positions.map(([a,b])=>a*7+b)});
}}
export const referenceConnectWins=(b,p)=>checkers.filter(c=>c.cells.every(i=>b[i]===p));
function referenceC(b,c,p){const spots=range(6).map(i=>i*7+c).filter(i=>b[i]==='.');if(!spots.length)return null;const i=spots.at(-1),next=[...b];next[i]=p;return {board:next,i,wins:referenceConnectWins(next,p)};}
const cMoves=(b,p)=>range(7).flatMap(c=>{const next=referenceC(b,c,p);return next?[{action:c,...next}]:[];});
const counts=(b,p)=>b.reduce((sum,x)=>sum+(x===p?1:0),0);
function scoreMemo(o,board,side,player,memo){
 const key=board.join('')+side;if(memo.has(key))return memo.get(key);const moves=o?oMoves(board,side):cMoves(board,side);let score;
 if(!moves.length)score=o?(oMoves(board,swapSide(side)).length?scoreMemo(true,board,swapSide(side),player,memo):counts(board,player)-counts(board,swapSide(player))):0;
 else{
  const values=moves.map(m=>!o&&m.wins.length?(side===player?1:-1):scoreMemo(o,m.board,swapSide(side),player,memo));
  score=(side===player?Math.max:Math.min)(...values);
 }
 memo.set(key,score);return score;
}
export function referenceScores(key,board,side,player=fixture(key).player){
 const o=key.startsWith('C09'),memo=new Map(),moves=o?oMoves(board,side):cMoves(board,side);
 return moves.map(m=>({action:m.action,flips:m.flips?.length,opponentMoves:o?oMoves(m.board,swapSide(side)).length:undefined,
  score:!o&&m.wins.length?(side===player?1:-1):scoreMemo(o,m.board,swapSide(side),player,memo)}));
}
export function setupFor(key){
 const f=fixture(key),o=key.startsWith('C09');let b=Array(o?64:42).fill('.'),p=o?'B':'X';
 if(o){b[27]='W';b[28]='B';b[35]='B';b[36]='W';}
 for(const [k,a] of history[key].entries()){
  if(o&&a==='pass'){if(oMoves(b,p).length||!oMoves(b,swapSide(p)).length)throw Error('illegal pass '+key+' '+k);}
  else{const n=o?referenceO(b,a,p):referenceC(b,a,p);if(!n)throw Error('illegal history '+key+' '+k+' '+a);b=n.board;if(!o&&n.wins.length)throw Error('premature history win '+key+' '+k);}
  p=swapSide(p);
 }
 if(b.join('')!==f.start.join('')||p!==f.player)throw Error('setup mismatch '+key+' '+b.join('')+' expected '+f.start.join('')+' '+p+':'+f.player);
 return {key,history:[...history[key]],nextSide:p,board:b};
}
export function witnessFor(key){
 const proto=makePrototype(key),f=fixture(key),o=key.startsWith('C09'),player=f.player;let state=proto.initial(),actions=[],opponentChecks=[];
 for(let n=0;n<64&&state.status==='active';n++){
  const scores=referenceScores(key,state.board,player,player);
  let a;
  if(!scores.length&&o)a={type:'pass'};
  else{if(!scores.length)throw Error('no legal witness '+key);const best=Math.max(...scores.map(s=>s.score)),winningNow=!o?cMoves(state.board,player).find(m=>m.wins.length):null;const chosen=winningNow?.action??scores.find(s=>s.score===best).action;a=o?{type:'place',i:chosen}:{type:'drop',col:chosen};}
  const before=state.board;state=proto.reduce(state,a);actions.push(a);
  let b=before;
  for(const e of state.events){
   if(e.side!==player){
    const scores=referenceScores(key,b,e.side,player);
    if(e.type==='pass'){if(scores.length)throw Error('opponent illegal pass');opponentChecks.push({pass:true});}
    else{const i=o?e.i:e.col,minimum=Math.min(...scores.map(s=>s.score));if(scores.find(s=>s.action===i)?.score!==minimum)throw Error('non-optimal opponent '+key);const tied=scores.filter(s=>s.score===minimum).map(s=>s.action);if(i!==tied[0])throw Error('tie policy '+key);opponentChecks.push({chosen:i,tiedOptimal:tied,value:minimum});}
   }
   if(e.type!=='pass'){const applied=o?referenceO(b,e.i,e.side):referenceC(b,e.col,e.side);if(!applied)throw Error('bad authority event '+key);b=applied.board;}
  }
  if(b.join('')!==state.board.join(''))throw Error('independent replay mismatch '+key);
 }
 if(state.result?.success!==true)throw Error('no win '+key+' '+JSON.stringify(state));
 return {key,actions,opponentChecks,moves:state.moves,final:state};
}
if(process.argv[1]?.endsWith('batch4a-b-witness.mjs'))console.log(JSON.stringify(fixtureKeys.map(key=>{const setup=setupFor(key);return {...witnessFor(key),setup,firstActionScores:referenceScores(key,setup.board,setup.nextSide)};}),null,2));
