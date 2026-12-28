// Independent finite toy game rules verification, not a player dependency.
import assert from 'node:assert/strict';
import {getFixture,listFixtures,arcResult,swingState,swingStep} from '../../../../src/interaction/challenge/batch5b-c.mjs';
import {getGuardFixture,createGuard,guardStart,guardAim,guardSwitch,guardStep} from '../../../../src/interaction/challenge/batch5b-d.mjs';
const rows=[],near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6);
function toyReference(f,o){
 const y=t=>o.y+o.vy*t-f.g*t*t/2;
 // Root bisection on downward branch for the tabletop capture plane.
 let lower=Math.max(0,o.vy/f.g),upper=lower+20;
 for(let i=0;i<65;i++){const mid=(lower+upper)/2;if(y(mid)>f.pan.y)lower=mid;else upper=mid;}
 const end=(upper+lower)/2;
 let hits=[];
 for(const [i,w] of f.walls.entries()){
  if(Math.abs(o.vx)<1e-9)continue;
  const x0=(w.x-w.w/2-o.x)/o.vx,x1=(w.x+w.w/2-o.x)/o.vx,a=Math.max(0,Math.min(x0,x1)),b=Math.min(end,Math.max(x0,x1));
  if(a>b+1e-8)continue;
  if(y(a)<=w.h+1e-8)hits.push([a,i]);else if(y(b)<=w.h+1e-8){let l=a,h=b;for(let j=0;j<65;j++){let m=(l+h)/2;if(y(m)>w.h)l=m;else h=m;}hits.push([(l+h)/2,i]);}
 }
 if(hits.length){hits.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);return {kind:'wall',t:hits[0][0],wall:hits[0][1],success:false};}
 const x=o.x+o.vx*end,down=f.g*end-o.vy,inPan=x>=f.pan.min-1e-8&&x<=f.pan.max+1e-8,success=inPan&&down>0&&down<=f.pan.maxDown+1e-8;
 return {kind:success?'caught':inPan?'fast':'miss',t:end,x,down,success};
}
for(const key of listFixtures()){
 const f=getFixture(key);let checks=0,wins=0,miss=0,wall=0,fast=0;
 function check(o){const ref=toyReference(f,o),a=arcResult(f,o);assert.equal(a.kind,ref.kind);assert.equal(a.success,ref.success);near(a.t,ref.t);if(ref.kind==='wall')assert.equal(a.wall,ref.wall);else{near(a.point.x,ref.x);near(a.down,ref.down);}checks++;if(a.success)wins++;else if(a.kind==='miss')miss++;else if(a.kind==='wall')wall++;else fast++;}
 if(f.mode==='arc')for(const vx of f.vx)for(const vy of f.vy)check({...f.start,vx,vy});
 else{let th=f.initialAngle*Math.PI/180,om=0;for(let t=0;t<480;t++){
  const w=om-f.g/f.l*Math.sin(th)/120,angle=th+w/120,got=swingStep(f,th,om);near(got.omega,w);near(got.theta,angle);th=angle;om=w;
  const s=swingState(f,th,om);near((s.x-f.pivot.x)**2+(s.y-f.pivot.y)**2,f.l*f.l);near((s.x-f.pivot.x)*s.vx+(s.y-f.pivot.y)*s.vy,0);check(s);
 }}
 rows.push({key,checks,wins,miss,wall,fast});
}
for(const key of ['C49-1:20','C49-1:07','C49-2:06','C49-2:11']){
 const f=getGuardFixture(key);let checks=0,win=0,loss=0,switchRefused=0;
 for(const strategy of ['advance','late','idle']){
  const s=createGuard(f);guardStart(s);let ref={angle:0,target:0,center:0,destination:0,arrival:0,charged:1,refill:0};
  for(let t=1;!s.result;t++){
   const next=s.next,prev=f.events[next-1];
   if(prev&&strategy!=='idle'&&s.tick===prev[0]+(strategy==='advance'?12:Math.max(0,f.events[next][0]-prev[0]-20))){
    const [_,c,a]=f.events[next];if(c!==ref.center){assert.equal(guardSwitch(f,s,c),true);ref.destination=c;ref.arrival=s.tick+60;assert.equal(guardSwitch(f,s,c),false);switchRefused++}
    guardAim(s,a);ref.target=a;
   }
   if(ref.arrival){if(t>=ref.arrival){ref.center=ref.destination;ref.arrival=0;}}
   else{let h=(ref.target-ref.angle+540)%360-180;ref.angle=(ref.angle+Math.sign(h)*Math.min(Math.abs(h),.75)+360)%360;}
   if(!ref.charged&&t>=ref.refill)ref.charged=1;
   const event=f.events[next];let outcome;
   if(event?.[0]===t){const err=Math.abs((event[2]-ref.angle+540)%360-180);outcome=!ref.arrival&&ref.center===event[1]&&err<=15+1e-8&&!!ref.charged;if(outcome){ref.charged=0;ref.refill=t+120;}}
   guardStep(f,s);near(ref.angle,s.angle);assert.equal(ref.center,s.center);assert.equal(ref.charged,s.charge);assert.equal(s.switchUntil,ref.arrival);if(outcome!==undefined)assert.equal(s.records.at(-1).blocked,outcome);checks++;
  }
  if(s.result.success)win++;else loss++;
 }
 assert.equal(win,1);assert.equal(loss,2);rows.push({key,checks,win,loss,switchRefused});
}
console.log(JSON.stringify(rows,null,2));
