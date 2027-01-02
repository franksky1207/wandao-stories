// Point-in-time counter-check: greedy order failure is not an impossibility proof.
// Use the already-saved actual body/authority snapshot; explore deterministic candidate orders.
// All positions are hypothetical visual proxies; no battle calculations are rerun/changed.
import {readFileSync,writeFileSync} from 'node:fs';import {fileURLToPath} from 'node:url';import path from 'node:path';
const out=process.env.U2_D_OUT||fileURLToPath(new URL('../evidence/',import.meta.url));const samples=JSON.parse(readFileSync(path.join(out,'summon-frames.json'),'utf8'));
const area=b=>(b.r-b.l)*(b.b-b.t);
const rect=(a,p)=>({l:p.x+a.body.env.l,r:p.x+a.body.env.r,t:p.y+a.body.env.t,b:p.y+a.body.env.b});
const coll=(a,b,g=.004)=>a.l<b.r+g&&a.r+g>b.l&&a.t<b.b+g&&a.b+g>b.t;
const valid=b=>b.l>=0&&b.r<=1&&b.t>=0&&b.b<=1;
let result=[];
for(const s of samples){
 const a=s.actors.filter(a=>a.body),player=a.find(a=>a.kind==='player'),friends=a.filter(a=>a.team==='player'&&a.kind!=='player'),enemies=a.filter(a=>a.team==='enemy').map(a=>rect(a,a));
 for(const max of [.17,.36,.5]){
  const candidates=new Map();
  for(const f of friends){let rows=[];let N=Math.round(max/.025);for(let i=-N;i<=N;i++)for(let j=-N;j<=N;j++){
   let dx=i*.025,dy=j*.025,d=Math.hypot(dx,dy);if(d>max+1e-8)continue;
   let q={x:f.x+dx,y:f.y+dy},b=rect(f,q);if(valid(b)&&!coll(b,rect(player,player))){
    let e=enemies.reduce((n,x)=>n+Number(coll(x,b,0)),0);rows.push({id:f.id,q,b,d,e,score:d+.025*e});}}
  rows.sort((a,b)=>a.score-b.score);candidates.set(f.id,rows);}
  const perms=[friends.slice(),friends.slice().sort((a,b)=>area(b.body.env)-area(a.body.env)),friends.slice().sort((a,b)=>candidates.get(a.id).length-candidates.get(b.id).length)];
  let seed=20270102;const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296};
  for(let k=0;k<80;k++){let rows=friends.slice();for(let i=rows.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[rows[i],rows[j]]=[rows[j],rows[i]];}perms.push(rows);}
  let best=null,full=0;let begin=performance.now();
  for(const order of perms){let chosen=[],miss=[];for(const f of order){let r=candidates.get(f.id).find(r=>chosen.every(x=>!coll(x.b,r.b)));if(r)chosen.push(r);else miss.push(f.id);}
   let sc={miss:miss.length,sum:chosen.reduce((s,a)=>s+a.d,0),enemyOverlap:chosen.reduce((s,a)=>s+a.e,0)};
   if(miss.length===0)full++;if(!best||sc.miss<best.score.miss||sc.miss===best.score.miss&&sc.sum+.025*sc.enemyOverlap<best.score.sum+.025*best.score.enemyOverlap)best={score:sc,chosen,miss};
  }
  result.push({case:s.caseId,time:s.t,n:friends.length,max,tries:perms.length,full,unplaced:best.miss.length,enemyBodyOverlaps:best.score.enemyOverlap,largestOffset:Math.max(0,...best.chosen.map(x=>x.d)),sumShift:best.score.sum,placements:best.chosen.map(x=>({id:x.id,...x.q,d:x.d})),unplacedIds:best.miss,elapsedMs:performance.now()-begin});
 }
}
writeFileSync(path.join(out,'placement-multiorder.json'),JSON.stringify({scope:'83 deterministic orders per bound in one actual static peak snapshot, not global optimum proof, temporal stability not checked; visual proxy only',result},null,2)+'\n');console.log(result.map(({placements,...a})=>a));
