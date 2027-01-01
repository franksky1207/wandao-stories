// New C model: daily shared Q, result locked by player-state before playback.
// Legacy contest workshop retains its historical independent interface.
import {OFFICIAL_CONTESTS,MATERIALS,ROUND_LABELS} from './authority.mjs';
import {invariant} from '../player-state/model.mjs';
const triangular=(rng,half)=>half*(rng()+rng()-1);
export function contestEligibility(s,contestId){
 const key=String(contestId),contest=OFFICIAL_CONTESTS.find(x=>String(x.id)===key);invariant(contest,'unknown contest');
 const stats=contest.axes.map(x=>s.abilities[x]),threshold=s.contest.q[key],M=Math.min(...stats),P=stats.reduce((a,b)=>a+b,0)/4;
 return {contestId:key,stats,threshold,M,P,qualified:M>=threshold,used:s.contest.used.includes(key),missing:contest.axes.map((axis,i)=>({axis,current:stats[i],required:threshold})).filter(x=>x.current<x.required)};
}
export function lockContestResult(s,contestId,rng=Math.random){
 const contest=OFFICIAL_CONTESTS.find(x=>String(x.id)===String(contestId)),{stats,threshold,M,P,qualified}=contestEligibility(s,contestId),rounds=[];
 invariant(qualified,'contest ability requirements not met');
 invariant(!contestEligibility(s,contestId).used,'contest already used');
 let place=2,calibratedQ=threshold;
 if(qualified){
  calibratedQ=Math.max(threshold,Math.min(M,Math.max(P/1.03,P-30))-5);
  const d=Math.min(.03*threshold,30),w=Math.min(.005*threshold,10);
  for(let j=1;j<=3;j++){
   const opponentRaw=threshold+j*d+triangular(rng,w),playerRaw=P;
   const playerScore=P+triangular(rng,Math.min(.05*P,160));
   const opponentScore=opponentRaw+triangular(rng,Math.min(.05*opponentRaw,160));
   const won=playerScore>opponentScore||(playerScore===opponentScore&&(P>opponentRaw||(P===opponentRaw&&rng()<.5)));
   rounds.push({round:j,label:ROUND_LABELS[j-1],name:'第'+j+'輪對手',opponentRaw,playerRaw,playerScore,opponentScore,won});
   if(!won)break;place++;
  }
 }
 const grade=[0,0,1,2,4,8][place],rewards={gold:grade*3200};
 for(const material of MATERIALS[contest.material])rewards[material]=grade*(contest.material==='洗煉'?100:400);
 return {qualified,place,calibratedQ,rewards,rounds,stats,threshold,M,P};
}
