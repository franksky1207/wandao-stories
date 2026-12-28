/** M11 finite game route/command exploration and independent segment math. Offline. */
import * as g from '../../src/interaction/challenge/batch9-b.mjs';
const active=s=>s.phase==='running';
export function proto(k){const f=g.fixture(k),initial=()=>f.kind==='route'?g.initialRoute(f):f.kind==='catch'?g.initialCatch(f):f.kind==='duo'?g.initialDuo(f):g.initialTray(f),command=(s,a,v)=>f.kind==='route'?g.routeCommand(f,s,a,v):f.kind==='catch'?g.catchCommand(f,s,a,v):f.kind==='duo'?g.duoCommand(f,s,a,v):g.trayCommand(f,s,a,v),step=s=>f.kind==='route'?g.routeStep(f,s):f.kind==='catch'?g.catchStep(f,s):f.kind==='duo'?g.duoStep(f,s):g.trayStep(f,s);return {f,initial,command,step};}
const run=(p,s)=>{let n=0;while(active(s)&&n++<4000)p.step(s);if(n>=4000)throw Error('非法過長見證');};
export const winActions={
 'C36-1:32':[['node','J'],['node','B'],['node','C'],['node','A'],['node','E'],['go']],
 'C36-1:39':[['node','J'],['node','P'],['node','A'],['node','E'],['go']],
 'C36-2:02':[['dir',-1],['go'],['dir',1],['go'],['unload'],['dir',1],['go'],['dir',1],['go'],['dir',1],['go'],['unload']],
 'C36-2:37':Array.from({length:6},()=>[['speedA',1],['speedB',1],['go']]).flat(),
 'C47-1:20':[['q',1],['go'],['q',-1],['go']],
 'C47-1:06':[['q',.9],['go'],['q',-.9],['go']],
 'C47-2:36':[['q',.8],['go'],['q',-.8],['go']],
 'C47-2:27':[['q',.7],['go'],['q',-.7],['go']]
};
export const loseActions={
 'C36-1:32':[['node','J'],['node','K'],['node','A'],['node','E'],['go']],
 'C36-1:39':[['node','J'],['node','B'],['node','A'],['node','E'],['go']],
 'C36-2:02':[['dir',0],['go'],['dir',0],['go']],
 'C36-2:37':[['speedA',2],['speedB',2],['go'],['go']],
 'C47-1:20':[['q',0],['go']],
 'C47-1:06':[['q',0],['go']],
 'C47-2:36':[['q',.4],['go']],
 'C47-2:27':[['q',.35],['go']]
};
export function witness(k,win=true,override=null){const p=proto(k),actions=override??(win?winActions:loseActions)[k],s=p.initial();for(const [a,v] of actions){if(s.outcome)break;if(!p.command(s,a,v))throw Error('非法見證 '+k+' '+a+' '+s.feedback);run(p,s);}return {key:k,actions,state:s};}
const rounded=x=>typeof x==='number'?Math.round(x*1e8)/1e8:x;
export function enumerate(k){const p=proto(k),f=p.f;let checked=0,wins=0,losses=0,examples=[];
 if(f.kind==='route'){const q=[p.initial()];for(let i=0;i<q.length;i++){const s=q[i];if(s.plan.length>1){const n=structuredClone(s);p.command(n,'go');run(p,n);checked++;if(n.outcome==='success'){wins++;examples.push(n.plan);}else losses++;}
  if(s.plan.length>=9||s.plan.at(-1)==='E')continue;for(const v of f.edges[s.plan.at(-1)]){let n=structuredClone(s);if(p.command(n,'node',v))q.push(n);}}
  return {key:k,checked,wins,losses,examples};}
 if(f.kind==='tray'){let compare=0,mismatch=0;for(const a of f.choices)for(const b of f.choices){const w=witness(k,true,[['q',a],['go'],['q',b],['go']]).state;const r=trayReference(f,a,b);checked++;if(w.outcome==='success'){wins++;examples.push({q:[a,b],goods:w.goods});}else losses++;if(w.outcome===r.outcome){compare++;if(w.outcome==='success'&&w.goods.some((o,i)=>Math.abs(o.x-r.goods[i].x)>1e-7||Math.abs(o.u-r.goods[i].u)>1e-7))mismatch++;}else mismatch++;}
  return {key:k,checked,wins,losses,compare,mismatch,examples};}
 const key=s=>f.kind==='catch'?JSON.stringify([s.tick,rounded(s.x),s.carried,s.objects,s.delivered,s.outcome]):JSON.stringify([s.tick,s.x.map(rounded),s.met,s.cargo,s.sent,s.outcome,s.contact?[rounded(s.contact.time),rounded(s.contact.x)]:null]);
 const q=[{s:p.initial(),path:[]}],seen=new Set([key(q[0].s)]);for(let i=0;i<q.length;i++){const {s,path}=q[i];if(s.outcome){checked++;if(s.outcome==='success'){wins++;if(examples.length<6)examples.push(path);}else losses++;continue;}
  const actions=f.kind==='catch'?[...[-1,0,1].map(v=>[['dir',v],['go']]),[['unload']]]:[1,2].flatMap(a=>[1,2].map(b=>[['speedA',a],['speedB',b],['go']]));
  for(const as of actions){const n=structuredClone(s);let ok=true;for(const [a,v] of as){if(!p.command(n,a,v)){ok=false;break;}run(p,n);}if(!ok)continue;const sig=key(n);if(seen.has(sig))continue;seen.add(sig);q.push({s:n,path:[...path,...as]});}
 }
 return {key:k,reachable:seen.size,checked,wins,losses,examples};
}
/** Independent exact per-segment relative integration, no runtime step calls. */
function segment(x,u,net,mat,T){const positions=[x];let remaining=T;
 while(remaining>1e-9){let a;if(Math.abs(u)<1e-9){u=0;if(Math.abs(net)<=mat.static+1e-9)break;a=net-Math.sign(net)*mat.kinetic;}else a=net-Math.sign(u)*mat.kinetic;
  const crossing= u*a<0?Math.abs(u/a):Infinity,t=Math.min(remaining,crossing);x=x+u*t+a*t*t/2;u+=a*t;positions.push(x);remaining-=t;if(!Number.isFinite(crossing)||crossing>=t+1e-9)break;if(Math.abs(u)<1e-9)u=0;
 }
 return {x,u,positions};
}
export function trayReference(f,q1,q2){const goods=f.goods.map(()=>({x:0,u:0}));for(const [i,A] of [f.acc,-f.acc].entries()){const q=i?q2:q1;for(let k=0;k<goods.length;k++){const g=f.goods[k],o=segment(goods[k].x,goods[k].u,q-A,g,f.seconds);if(o.positions.some(x=>Math.abs(x)>g.half+1e-8))return {outcome:'failure',goods};goods[k]={x:o.x,u:o.u};}}
 return {outcome:goods.every(g=>Math.abs(g.u)<1e-8)?'success':'failure',goods};}
if(process.argv[1]?.endsWith('batch9-b-witness.mjs'))console.log(JSON.stringify({search:g.fixtureKeys.map(enumerate),cases:g.fixtureKeys.flatMap(k=>[witness(k),witness(k,false)])},null,2));
