// Independent offline finite game-board verification, not a runtime dependency.
import assert from 'node:assert/strict';
import {getFixture,listFixtures,trace,resolve} from '../../../../src/interaction/challenge/batch5a-c.mjs';
import {witnessFor} from '../../../../tools/interaction/batch5a-c-witness.mjs';
import {getSnakeFixture,createSnake,startSnake,snakeInput,snakeStep} from '../../../../src/interaction/challenge/batch5a-d.mjs';
import {snakeWitness} from '../../../../tools/interaction/batch5a-d-witness.mjs';
const rows=[],eps=1e-6;
const center=b=>[1+2*b.c+b.r%2,1+Math.sqrt(3)*b.r];
function independentHit(board,angle){
 // Unfold mirrored edges of toy bubble board into translated reflected copies.
 const a=angle*Math.PI/180,vx=Math.sin(a),vy=-Math.cos(a),limit=(1-13.8)/vy;let hit=null,t=limit;
 for(const b of board.slice().sort((a,b)=>a.r-b.r||a.c-b.c)){
  const [x,y]=center(b),z=x-1;
  for(let k=-3;k<=3;k++)for(const u of [z,-z]){
   const cx=1+k*24+u,dx=cx-7,dy=y-13.8,along=dx*vx+dy*vy,perp=dx*vy-dy*vx;
   if(Math.abs(perp)>2+eps)continue;
   const at=along-Math.sqrt(Math.max(0,4-perp*perp));
   if(at>eps&&(at<t-eps||!hit&&Math.abs(at-t)<eps)){hit=b;t=at;}
  }
 }
 const u=6+vx*t,fold=((u%24)+24)%24,x=1+(fold<=12?fold:24-fold);
 let bounces=0;const lo=Math.min(6,u),hi=Math.max(6,u);for(let k=-5;k<=5;k++)if(k*12>lo+eps&&k*12<hi-eps)bounces++;
 return {hit:hit?.id??null,x,y:13.8+vy*t,bounces};
}
function graph(board,start,filter=()=>true){
 const seen=new Set(start),q=[...start];
 while(q.length){const a=q.shift(),[x,y]=center(a);for(const b of board){const [u,v]=center(b);if(!seen.has(b)&&filter(b)&&Math.abs((u-x)**2+(v-y)**2-4)<eps){seen.add(b);q.push(b);}}}
 return seen;
}
for(const key of listFixtures()){
 const f=getFixture(key);let b=f.board,checks=0,graphChecks=0,angles=0;
 for(const [i,w] of witnessFor(key).entries()){
  for(let a=-65;a<=65;a++){
   const h=independentHit(b,a),z=trace(b,a),end=z.points.at(-1);
   assert.equal(z.contact,h.hit,key+' angle '+a);assert.ok(Math.abs(end.x-h.x)<eps&&Math.abs(end.y-h.y)<eps);assert.equal(z.bounces,h.bounces);angles++;
   if(z.snap){
    const add={...z.snap,color:f.supply[i],id:'shot-'+i},all=[...b,add],same=graph(all,[add],z=>z.color===add.color);
    const pop=same.size>=3?[...same]:[],rest=all.filter(x=>!pop.includes(x)),supported=pop.length?graph(rest,rest.filter(x=>x.r===0)):new Set(rest),drop=rest.filter(x=>!supported.has(x)),o=resolve(b,add.color,z,i);
    assert.deepEqual(o.popped.map(x=>x.id).sort(),pop.map(x=>x.id).sort());assert.deepEqual(o.dropped.map(x=>x.id).sort(),drop.map(x=>x.id).sort());assert.deepEqual(o.board.map(x=>x.id).sort(),rest.filter(x=>supported.has(x)).map(x=>x.id).sort());graphChecks++;
   }checks++;
  }
  b=resolve(b,f.supply[i],trace(b,w),i).board;
 }
 assert.equal(b.filter(x=>f.targets.includes(x.id)).length,0);rows.push({key,angles,graphChecks,checks});
}
const vec={R:[0,1],D:[1,0],L:[0,-1],U:[-1,0]},eq=(a,b)=>a[0]===b[0]&&a[1]===b[1],opp={R:'L',L:'R',U:'D',D:'U'};
for(const [key,path] of Object.entries(snakeWitness)){
 const f=getSnakeFixture(key);let steps=0,rejections=0,wins=0,losses=0;
 for(const sequence of [path,'RRRRRRRR', 'DDDDDDDD', 'UUUUUUUU']){
  const s=createSnake(f);startSnake(s);let body=structuredClone(f.body),dir='R',eaten=0,waiting=false;
  for(const d of sequence){if(s.result)break;const chosen=opp[dir]===d?dir:d,accept=snakeInput(f,s,d);
   assert.equal(accept,chosen===d);if(!accept)rejections++;
   if(accept){assert.equal(snakeInput(f,s,chosen),false);rejections++}
   const [dr,dc]=vec[chosen],h=[body[0][0]+dr,body[0][1]+dc],grows=!waiting&&eq(h,f.foods[eaten]);
   const occ=body.slice(0,grows?undefined:-1),collision=h[0]<0||h[0]>=f.rows||h[1]<0||h[1]>=f.cols||f.walls.some(x=>eq(x,h))||occ.some(x=>eq(x,h));
   for(let n=0;n<f.period;n++)snakeStep(f,s);steps++;
   if(collision){assert.equal(s.result.success,false);assert.deepEqual(s.collision,h);losses++;break;}
   body=[h,...body];if(grows){eaten++;if(eaten<f.foods.length)waiting=body.some(x=>eq(x,f.foods[eaten]));}else{body.pop();if(waiting&&!body.some(x=>eq(x,f.foods[eaten])))waiting=false}
   dir=chosen;assert.deepEqual(s.body,body);assert.equal(s.eaten,eaten);assert.equal(s.dir,dir);
   if(eaten===f.foods.length){assert.equal(s.result.success,true);wins++;break;}assert.equal(s.waiting,waiting);
  }
  if(sequence===path)assert.equal(s.result.success,true);
 }
 rows.push({key,steps,rejections,wins,losses});
}
console.log(JSON.stringify(rows,null,2));
