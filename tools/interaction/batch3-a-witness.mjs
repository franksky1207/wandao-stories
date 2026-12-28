/** M11 only: independent finite witnesses.
 * No solver, answer table or replay path is imported by the official player module.
 */
import {getFixture,listFixtures,initialState,reduceState,matchCard,allowedFirst,allowedSecond,neighbors,clueAt,mineStats,runs,lineStats} from '../../src/interaction/challenge/batch3-a.mjs';
const range=n=>Array.from({length:n},(_,i)=>i);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function solveMatch(f){
 const start={type:'start'},s=reduceState(f,initialState(f),start),memo=new Set();let nodes=0;
 function dfs(s){
  nodes++;
  if(s.status==='complete')return s.result?.success?[]:null;
  const sig=s.matched.slice().sort((a,b)=>a-b).join(',')+'|'+s.lastPair.slice().sort((a,b)=>a-b).join(',');
  if(memo.has(sig))return null;memo.add(sig);
  for(let i=0;i<f.cards.length;i++){
   if(!allowedFirst(f,s,i))continue;
   const a={type:'card',index:i},n=reduceState(f,s,a);
   for(let j=0;j<f.cards.length;j++){
    if(!allowedSecond(f,n,j)||!matchCard(f,i,j))continue;
    const b={type:'card',index:j},z=reduceState(f,n,b),tail=dfs(z);if(tail)return [a,b,...tail];
   }
  }
  return null;
 }
 const play=dfs(s);if(!play)throw Error('No success order '+f.key);
 return {actions:[start,...play],nodes,method:'完整公開預覽＋合法配對順序搜尋'};
}
function* combinations(xs,n,offset=0,chosen=[]){
 if(n===0){yield [...chosen];return;}
 for(let i=offset;i<=xs.length-n;i++){chosen.push(xs[i]);yield* combinations(xs,n-1,i+1,chosen);chosen.pop();}
}
function modelClue(neighbor,m){return neighbor.reduce((sum,i)=>sum+(m[i]??0),0);}
function solveMine(f){
 const stats=mineStats(f),N=f.rows*f.cols,indices=range(N),adj=indices.map(i=>neighbors(f,i));
 let s=initialState(f),models=[],remaining=indices.filter(i=>!s.revealed.includes(i));
 const known=s.revealed.map(i=>[i,clueAt(f,i)]);
 for(const ones of combinations(remaining,stats.light)){
  const oneSet=new Set(ones),free=remaining.filter(i=>!oneSet.has(i));
  for(const twos of combinations(free,stats.heavy)){
   const m={};for(const i of ones)m[i]=1;for(const i of twos)m[i]=2;
   if(known.every(([i,num])=>modelClue(adj[i],m)===num))models.push(m);
  }
 }
 const actions=[],proof=[];let rounds=0;
 while(s.status!=='complete'&&models.length){
  const candidates=indices.filter(i=>!s.revealed.includes(i)&&models.every(m=>!m[i]));
  if(!candidates.length)throw Error('No public-info forced safe cell '+f.key);
  rounds++;
  proof.push({publicModelCount:models.length,forcedSafe:[...candidates]});
  for(const i of candidates){
   const a={type:'reveal',index:i},next=reduceState(f,s,a);if(next.result?.success===false)throw Error('Forced-safe mismatch '+f.key);
   actions.push(a);s=next;
   if(s.status==='complete')break;
   models=models.filter(m=>!m[i]&&modelClue(adj[i],m)===clueAt(f,i));
  }
 }
 // All remaining positions and weights are checked against *revealed* public clues,
 // including the final move's clue; success itself only requires all safe cells.
 models=models.filter(m=>s.revealed.every(i=>!m[i]&&modelClue(adj[i],m)===clueAt(f,i)));
 if(!s.result?.success||!models.length)throw Error('No mine success '+f.key);
 return {actions,proof,rounds,finalModelCount:models.length,initialKnown:known,method:'枚舉符合已翻數字與公開雷數/權重的全部模型，只翻所有模型一致安全格'};
}
const sequences=(n,max)=>{const all=[];function fill(row){if(row.length===n){all.push([...row]);return;}for(let i=0;i<=max;i++){row.push(i);fill(row);row.pop();}}fill([]);return all;};
function solveNonogram(f){
 const rs=sequences(f.cols,f.colours.length),cs=sequences(f.rows,f.colours.length);
 let row=f.rowClues.map(c=>rs.filter(x=>c===null||eq(runs(x),c))),
     col=f.colClues.map(c=>cs.filter(x=>c===null||eq(runs(x),c)));
 const known=new Map(Object.entries(f.anchors).map(([k,v])=>[Number(k),v])),proof=[];
 while(known.size<f.rows*f.cols){
  const before=known.size,concluded=[];
  for(let i=0;i<f.rows;i++){
   row[i]=row[i].filter(a=>a.every((v,j)=>!known.has(i*f.cols+j)||known.get(i*f.cols+j)===v));
   if(!row[i].length)throw Error('Impossible row '+f.key+' '+i);
   for(let j=0;j<f.cols;j++){const ix=i*f.cols+j,v=row[i][0][j];if(!known.has(ix)&&row[i].every(a=>a[j]===v)){known.set(ix,v);concluded.push([ix,v]);}}
  }
  for(let j=0;j<f.cols;j++){
   col[j]=col[j].filter(a=>a.every((v,i)=>!known.has(i*f.cols+j)||known.get(i*f.cols+j)===v));
   if(!col[j].length)throw Error('Impossible col '+f.key+' '+j);
   for(let i=0;i<f.rows;i++){const ix=i*f.cols+j,v=col[j][0][i];if(!known.has(ix)&&col[j].every(a=>a[i]===v)){known.set(ix,v);concluded.push([ix,v]);}}
  }
  proof.push({known:known.size,concluded});
  if(known.size===before)throw Error('Ambiguous/stuck from public clues '+f.key);
 }
 const actions=[...known].filter(([i,v])=>!Object.hasOwn(f.anchors,i)&&v>0).map(([index,value])=>({type:'mark',index,value}));
 let s=initialState(f);
 for(const a of actions){s=reduceState(f,s,a);if(s.status==='complete')break;}
 const stats=lineStats(f,s);if(!s.result?.success||[...stats.rowOk,...stats.colOk].some(x=>x===false))throw Error('Nonogram failed '+f.key);
 return {actions,proof,rounds:proof.length,inferred:[...known].sort(([a],[b])=>a-b).map(([,v])=>v),method:'逐列欄列舉合法色段序列，依固定公開資訊反覆刪不符候選；全格必定'};
}
export function solve(f){if(f.gameId==='C06')return solveMatch(f);if(f.gameId==='C10')return solveMine(f);return solveNonogram(f);}
export function witnessFor(key){return solve(getFixture(key)).actions;}
if(import.meta.url===new URL(process.argv[1], 'file:').href){for(const key of listFixtures()){const f=getFixture(key),r=solve(f);console.log(JSON.stringify({key,...r}));}}
