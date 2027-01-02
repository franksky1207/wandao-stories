import fs from 'node:fs';
import {place,register,inspectWitness,moveFormation,clipForcedFriendly,overlapPairs} from './summon-deploy.mjs';
const root=process.env.WANDAO_ROOT||'/tmp/wandao-skill';
const env=JSON.parse(fs.readFileSync(root+'/research/u3/d/evidence/summon-deploy.json')).env;
const report={scope:'synthetic upper packing with original alpha envelope, no actual fight outcome; 17 upper and independent 18 stress separately; every trial moves both mobile families, releases every third body, respawns, verifies real/empty witness at each boundary',rows:[]};
const seedR=seed=>{let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}};
for(const capacity of [17,18])for(let i=0;i<100;i++){
 const R=seedR(i+97),rows=[{id:'player',team:'player',kind:'player',alive:true,x:.5,y:.85,r:.032,skills:[]},{id:'target',team:'enemy',kind:'enemy',alive:true,x:.5,y:.2,r:.015}],ctx={now:0,params:{summonMoveSpeed:.18},living:()=>rows.filter(a=>a.alive),actor:id=>rows.find(a=>a.id===id),hostiles:()=>[rows[1]],metrics:{}};
 const counts={'10A':4,'14B':capacity===17?1:2,'18A':4,'20A':4,'35A':4},q=Object.entries(counts).flatMap(([id,n])=>Array.from({length:n},()=>id));
 for(let j=q.length-1;j>0;j--){const k=Math.floor(R()*(j+1));[q[j],q[k]]=[q[k],q[j]];}
 let seq=0,failures=0,overlap=0,overflow=0,displacement=0;
 function verify(){const r=inspectWitness(ctx,env);overlap+=r.pairs.length;overflow+=r.overflow.length;}
 function spawn(skillId){const a={id:'s'+seq++,skillId,team:'player',kind:skillId==='35A'?'decoy':'summon',ownerId:'player',r:.015,alive:true,mobile:['10A','14B'].includes(skillId),range:.7,state:{researchMoveWindows:[{at:99,kind:'summon'}]}};
  const original=i%4===0?{x:.5,y:.7}:i%4===1?{x:.15+.1*R(),y:.26+.2*R()}:i%4===2?{x:.5+.4*(R()-.5),y:.28+.2*R()}:{x:.07+.86*R(),y:.15+.65*R()};
  const p=place(ctx,a,original,'forward-pulse-dynamic-hybrid',env);Object.assign(a,p);a.id='s'+(seq-1);rows.push(a);register(ctx,a,p.slot);verify();return a;
 }
 for(const id of q)spawn(id);
 for(let n=0;n<6;n++){rows[1].x=.2+.6*R();rows[1].y=.18+.4*R();ctx.now+=.15;moveFormation(ctx,.15,env,'forward-pulse-dynamic-hybrid');verify();}
 for(const a of rows.filter(a=>a.kind==='decoy'&&a.alive)){const p=clipForcedFriendly(ctx,a,.12*(R()-.5),.18,env,'forward-pulse-dynamic-hybrid');a.x+=p.x;a.y+=p.y;displacement+=Math.hypot(p.x,p.y);verify();}
 const dead=rows.slice(2).filter((a,j)=>j%3===0);for(const a of dead){a.alive=false;verify();}
 for(const a of dead)spawn(a.skillId);
 const m=ctx.metrics.researchFormation;failures=m.spawnFailures;
 report.rows.push({capacity,i,failures,overlap,overflow,spawns:m.spawns,released:m.released,moved:m.moved,blocked:m.blocked,detours:m.detours,virtualMoves:m.virtualMoves,reserveBlocks:m.reserveBlocks,reserveOverflow:m.reserveOverflow,forceActual:m.forcesActual,forceRequested:m.forcesRequested,lateralForce:m.lateralForce,clipped:m.clippedForces,maxShift:m.maxSpawnShift,checks:m.witnessChecks,displacement,transientForces:m.transientForces,transientPairs:m.transientPairs});
 if(i%20===0)console.log(capacity,i,failures,overlap,overflow);
}
report.summary=Object.fromEntries([17,18].map(n=>{const a=report.rows.filter(r=>r.capacity===n);return[n,{trials:a.length,clean:a.filter(r=>!r.failures&&!r.overlap&&!r.overflow&&!r.reserveOverflow).length,...Object.fromEntries(['failures','overlap','overflow','spawns','released','moved','blocked','detours','virtualMoves','reserveBlocks','reserveOverflow','forceActual','forceRequested','lateralForce','clipped','checks','transientForces','transientPairs'].map(k=>[k,a.reduce((x,y)=>x+(y[k]??0),0)])),maxShift:Math.max(...a.map(r=>r.maxShift))}]}));
console.log(report.summary);fs.writeFileSync(new URL('../evidence/dynamic-stress-hybrid.json',import.meta.url),JSON.stringify(report,null,2));
