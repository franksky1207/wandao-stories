/** M11 offline witnesses; never imported by runtime or deployment entry. */
import {fileURLToPath} from 'node:url';
import {
 STEP,LANE_FIXTURES,BRICK_FIXTURES,BREAKER,createLaneState,laneChoose,laneStep,createBrickState,brickTarget,brickServe,brickStep
} from '../../src/interaction/challenge/batch1-realtime.mjs';
const clone=x=>JSON.parse(JSON.stringify(x)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const LANE_WITNESSES={'C08-1':[1,0,1,2,2,2],'C08-2':[1,2,2,0,1,0,2]};
export function laneWitness(id,choices=LANE_WITNESSES[id]){
 const c=LANE_FIXTURES[id],s=createLaneState(c),commands=[];
 for(let i=0;i<choices.length&&!s.outcome;i++){
  // Deliberately use a common 0.5 second reaction time; leave a nonzero travel interval.
  while(s.tick<i*c.period+60&&!s.outcome)laneStep(s);
  const target=choices[i]; if(!laneChoose(s,target))throw Error('illegal witness at beat '+i);
  commands.push({tick:s.tick,target});
  while(s.tick<(i+1)*c.period&&!s.outcome)laneStep(s);
 }
 return {version:id,commands,outcome:s.outcome,tick:s.tick,counts:s.collected,resolved:s.resolved};
}
const remaining=s=>s.bricks.filter(b=>b.alive).length;
// Preview until the next downward crossing of the paddle's contact plane.
// This is offline validation only. Each actual runtime candidate is re-executed from its true state.
function predict(s){
 const a=clone(s);
 for(let i=0;i<12000&&!a.outcome&&!a.waiting;i++){
  const b=a.ball,v=b.vy;if(v>1e-8&&b.y<=BREAKER.paddleY-BREAKER.r&&b.y+v*STEP>=BREAKER.paddleY-BREAKER.r){
   const t=(BREAKER.paddleY-BREAKER.r-b.y)/v;
   let x=b.x+b.vx*t;
   if(x<BREAKER.r)x=2*BREAKER.r-x;
   if(x>BREAKER.width-BREAKER.r)x=2*(BREAKER.width-BREAKER.r)-x;
   return {state:a,x,tick:a.tick+1};
  }
  brickStep(a);
 }
 return {state:a,x:null,tick:a.tick};
}
const clampP=x=>clamp(x,BREAKER.paddleWidth/2,BREAKER.width-BREAKER.paddleWidth/2);
function outgoing(s,center){
 const a=clone(s);a.paddle=center;a.target=center;brickStep(a);
 const bounces=a.events.some(e=>e.tick===a.tick&&e.type==='paddle');
 if(!bounces&&!a.outcome)return {state:a,score:-10000,hit:0,bounces:false};
 const result=predict(a),hit=remaining(s)-remaining(result.state);
 const after=result.state.events.filter(e=>e.tick>s.tick&&e.type==='brick');
 const top=after.filter(e=>e.normal[1]<-.5).length;
 // Prefer robust multiple removals, then departure through the top of the board.
 const targetGap=result.x===null?0:Math.min(...result.state.bricks.filter(b=>b.alive).map(b=>Math.abs(result.x-(b.x+b.w/2))),BREAKER.width);
 const score=hit*10000+(result.state.outcome==='success'?100000:0)+top*20-targetGap*.02;
 return {state:result.state,score,hit,bounces,top,nextX:result.x};
}
function candidateCenters(x){
 const centers=[];for(let offset=-.9;offset<=.901;offset+=.1){const c=clampP(x-offset*BREAKER.paddleWidth/2);if(!centers.some(q=>Math.abs(c-q)<.1))centers.push(c);}
 return centers;
}
function select(s){
 const p=predict(s);
 if(p.x===null)return {center:s.target,pred:p,hit:0,options:0,top:0};
 if(p.tick-s.tick<1)throw Error('bad prediction time');
 let best=null,options=0;
 for(const c of candidateCenters(p.x)){
  const v=outgoing(p.state,c);
  if(v.hit>0)options++;
  if(!v.bounces)continue;
  // Discourage reusing center deflections when there is no brick; use a stable but nonzero tie noise for exploration.
  const score=v.score+Math.sin((s.tick+c*13)*.012)*.3;
  if(!best||score>best.score)best={...v,center:c,score};
 }
 return {...best,center:best?.center??clampP(p.x),pred:p,options};
}
function selectServe(s){
 let best=null;
 // Explicitly use player-visible positions before serve. No hidden launch-angle or brick edits.
 for(let x=BREAKER.paddleWidth/2;x<=BREAKER.width-BREAKER.paddleWidth/2;x+=13){
  const a=clone(s);a.paddle=x;a.target=x;a.ball.x=x;brickServe(a);
  const p=predict(a),hit=remaining(s)-remaining(p.state),back=p.state.events.filter(e=>e.tick>=s.tick&&e.type==='brick'&&e.normal[1]<-.5).length;
  const score=hit*1000+back*100+(p.state.outcome==='success'?100000:0);
  if(!best||score>best.score)best={x,score};
 }
 return best;
}
export function brickWitness(id){
 const config=BRICK_FIXTURES[id],s=createBrickState(config),commands=[],choices=[],allEvents=[];
 let lastContactCount=0;
 const step=()=>{
  brickStep(s);
  if(s.contactCount!==lastContactCount){
   // Capture all same-tick events (including simultaneous bricks).
   allEvents.push(...s.events.filter(e=>e.tick===s.tick));lastContactCount=s.contactCount;
  }
 };
 let guard=0;
 while(!s.outcome&&guard++<160){
  if(s.waiting){
   const q=selectServe(s);brickTarget(s,q.x);
   // Waiting origin follows controlled movement; wait 0.5 sec for bounded paddle travel.
   commands.push({tick:s.tick,type:'target',x:q.x});
   const until=s.tick+60;while(s.tick<until)step();
   commands.push({tick:s.tick,type:'serve'});brickServe(s);
  }
  const choice=select(s);
  brickTarget(s,choice.center);commands.push({tick:s.tick,type:'target',x:choice.center});
  const current=s.tick,until=choice.pred.tick;
  choices.push({tick:current,contactTick:until,target:choice.center,projectedX:choice.pred.x,hittableCenters:choice.options,expectedHit:choice.hit});
  // Run until actual paddle contact or miss/success; leave enough time to set the next target.
  while(!s.outcome&&!s.waiting&&s.tick<=until+3){
   step();if(s.events.some(e=>e.tick===s.tick&&e.type==='paddle'))break;
  }
  if(s.tick===current&&!s.outcome)break;
 }
 return {version:id,outcome:s.outcome,ticks:s.tick,ballsLeft:s.ballsLeft,remaining:remaining(s),commands,choices,events:allEvents,
  backfaceHits:allEvents.filter(e=>e.type==='brick'&&e.normal[1]<-.5).length};
}
export function replayBrick(witness){
 const s=createBrickState(BRICK_FIXTURES[witness.version]);let i=0;
 while(s.tick<=witness.ticks&&!s.outcome){
  while(i<witness.commands.length&&witness.commands[i].tick===s.tick){
   const c=witness.commands[i++];
   if(c.type==='target')brickTarget(s,c.x);else if(c.type==='serve')brickServe(s);
  }
  brickStep(s);
 }
 return s;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const result={lanes:Object.keys(LANE_FIXTURES).map(id=>laneWitness(id)),bricks:Object.keys(BRICK_FIXTURES).map(id=>brickWitness(id))};
 console.log(JSON.stringify(result,null,2));
 if(result.lanes.some(x=>x.outcome!=='success')||result.bricks.some(x=>x.outcome!=='success'))process.exitCode=1;
}
// Browser QA drives only public input gestures. These offline observers choose candidate centers,
// never injected into the page or reachable by player runtime.
export {select as selectBrickWitnessTarget,selectServe as selectBrickWitnessServe};
