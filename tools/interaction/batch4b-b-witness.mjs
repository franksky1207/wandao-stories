/** Offline M11. Independent fixed-card policy, sow/capture replay and take-away optimality proofs.
 * Never imported by production UI or game modules.
 */
import {fixture,fixtureKeys,makePrototype} from '../../src/interaction/challenge/batch4b-b.mjs';
const sum=a=>a.reduce((t,n)=>t+n,0),rank=c=>Number(c.slice(1)),suit=c=>c[0],priority={R:0,B:1,G:2};
const least=hand=>[...hand].sort((a,b)=>rank(a)-rank(b)||priority[suit(a)]-priority[suit(b)])[0];
const follow=(h,lead)=>h.some(c=>suit(c)===suit(lead))?h.filter(c=>suit(c)===suit(lead)):h;
function refWinner(lead,reply,leader,trump){
 if(suit(lead)===suit(reply))return rank(lead)>rank(reply)?leader:1-leader;
 if(suit(reply)===trump)return 1-leader;
 return leader;
}
export function enumerateCardGame(f){
 const finished=[];
 function recurse(own,enemy,leader,pending,wins,path,tricks){
  if(!own.length&&!enemy.length){finished.push({wins,path,tricks,success:wins>=f.goal});return;}
  if(leader===1&&pending===null){const c=least(enemy);return recurse(own,enemy.filter(x=>x!==c),1,c,wins,path,tricks);}
  if(leader===0){for(const c of own){const d=least(follow(enemy,c)),w=refWinner(c,d,0,f.trump);
   recurse(own.filter(x=>x!==c),enemy.filter(x=>x!==d),w,null,wins+(w===0),[...path,{type:'card',card:c}],[...tricks,{leader:'you',you:c,enemy:d,winner:w===0?'you':'enemy'}]);
  }}else{for(const c of follow(own,pending)){const w=refWinner(pending,c,1,f.trump);recurse(own.filter(x=>x!==c),enemy,w,null,wins+(w===0),[...path,{type:'card',card:c}],[...tricks,{leader:'enemy',you:c,enemy:pending,winner:w===0?'you':'enemy'}]);}}
 }
 recurse(f.own,f.enemy,0,null,0,[],[]);return finished;
}
export function referenceSow(f,counts,pit){
 if(!f.allowed.includes(pit)||counts[pit]===0)return null;
 const b=counts.slice(),n=b[pit];b[pit]=0;const path=Array.from({length:n},(_,k)=>(pit+k+1)%b.length);
 const last=path.at(-1);let prior=0;
 path.forEach((i,k)=>{if(k===path.length-1)prior=b[i];b[i]+=1;});
 let cap=0,opposite=f.pairs?.[last];
 if(f.capture&&f.allowed.includes(last)&&prior===0&&b[opposite]>0){cap=b[last]+b[opposite];b[last]=0;b[opposite]=0;b[f.slot]+=cap;}
 if(sum(b)!==sum(counts))throw Error('independent total violation');
 return {counts:b,path,last,prior,taken:n,cap};
}
export function enumerateSowGame(f){
 const finished=[];
 function rec(counts,path,totalCaptured,states){
  if(counts[f.slot]>=f.goal&&(!f.capture||totalCaptured>0)){finished.push({success:true,path,states});return;}
  const legal=f.allowed.filter(i=>counts[i]>0);
  if(path.length>=f.budget||!legal.length){finished.push({success:false,path,states});return;}
  for(const i of legal){const step=referenceSow(f,counts,i);rec(step.counts,[...path,{type:'pit',i}],totalCaptured+step.cap,[...states,step]);}
 }
 rec(f.counts,[],0,[]);return finished;
}
const actions=(f,p)=>p.flatMap((n,i)=>Array.from({length:Math.min(n,f.max??n)},(_,k)=>({pile:i,amount:k+1})));
const subtract=(p,a)=>p.map((v,i)=>i===a.pile?v-a.amount:v);
// Closed-form reference theorem for these two specific formal variants. Offline ONLY.
export function refTakeWin(f,p){return f.max===2?p[0]%3!==0:p.reduce((t,x)=>t^x,0)!==0;}
export function refTakeOpponent(f,p){const all=actions(f,p);return all.find(a=>!refTakeWin(f,subtract(p,a)))??all[0]??null;}
export function witnessFor(key,success=true){
 const f=fixture(key),proto=makePrototype(key);let state=proto.initial();
 if(key.startsWith('C55')){
  const list=enumerateCardGame(f);let chosen=list.find(x=>x.success===success);
  if(key==='C55-2:01'&&success)chosen=list.find(x=>x.success&&x.tricks.some(t=>t.leader==='enemy'&&suit(t.you)===f.trump&&suit(t.enemy)!==f.trump&&t.winner==='you'));
  if(key==='C55-2:37'&&success)chosen=list.find(x=>x.success&&x.tricks.some(t=>t.leader==='enemy'&&suit(t.you)===f.trump&&suit(t.enemy)!==f.trump&&t.winner==='you')&&x.tricks.some(t=>suit(t.you)===f.trump&&suit(t.enemy)===f.trump));
  if(!chosen)throw Error('missing card witness '+key);
  state=chosen.path.reduce(proto.reduce,state);
  if(state.result.success!==success||state.tricks.some((t,i)=>JSON.stringify([t.leader,t.you,t.enemy,t.winner])!==JSON.stringify([chosen.tricks[i].leader,chosen.tricks[i].you,chosen.tricks[i].enemy,chosen.tricks[i].winner])))throw Error('reference card mismatch '+key);
  return {key,actions:chosen.path,final:state,allPathSuccess:list.filter(x=>x.success).length,allPathFailure:list.filter(x=>!x.success).length};
 }
 if(key.startsWith('C56')){
  const list=enumerateSowGame(f),chosen=list.find(x=>x.success===success);if(!chosen)throw Error('missing sow witness '+key);
  chosen.path.forEach((a,i)=>{state=proto.reduce(state,a);const ref=chosen.states[i];if(JSON.stringify(state.counts)!==JSON.stringify(ref.counts)||JSON.stringify(state.path)!==JSON.stringify(ref.path)||state.last!==ref.last||(state.capture?.amount??0)!==ref.cap)throw Error('sow mismatch '+key);});
  if(state.result.success!==success)throw Error('reference sow terminal mismatch');
  return {key,actions:chosen.path,final:state,allPathSuccess:list.filter(x=>x.success).length,allPathFailure:list.filter(x=>!x.success).length};
 }
 let path=[],opponentChecks=[],first=true;
 while(state.status==='active'){
  const all=actions(f,state.piles),winning=all.filter(a=>!refTakeWin(f,subtract(state.piles,a))),a=success?(winning[0]??all[0]):first?(all.find(a=>refTakeWin(f,subtract(state.piles,a)))??all[0]):winning[0]??all[0];first=false;
  const selected={type:'select',pile:a.pile},take={type:'take',amount:a.amount},refAfter=subtract(state.piles,a),op=refTakeOpponent(f,refAfter);
  path.push(selected,take);state=proto.reduce(proto.reduce(state,selected),take);
  if(!sum(refAfter)){if(!state.result.success)throw Error('take final mismatch');}
  else{const last=state.events.at(-1);if(last.side!=='enemy'||last.pile!==op.pile||last.amount!==op.amount||JSON.stringify(state.piles)!==JSON.stringify(subtract(refAfter,op)))throw Error('take opponent mismatch '+key);opponentChecks.push({pile:op.pile,amount:op.amount,winning:!refTakeWin(f,subtract(refAfter,op))});}
 }
 if(state.result.success!==success)throw Error('take outcome mismatch '+key);
 return {key,actions:path,final:state,opponentChecks};
}
if(process.argv[1]?.endsWith('batch4b-b-witness.mjs'))console.log(JSON.stringify(fixtureKeys.map(k=>({key:k,win:witnessFor(k,true),loss:witnessFor(k,false)})),null,2));
