import test from 'node:test';import assert from 'node:assert/strict';
import {actorMotionPose,syncVisualMotion} from './actor-motion.mjs';
test('idle, casts, hits, death and movement pose differ without altering authority position',()=>{
 let p={id:'p',kind:'player',x:.5,y:.85};let e={id:'e',kind:'enemy',x:.3,y:.2};
 const original=JSON.stringify(p);const a=actorMotionPose(p,0,0),b=actorMotionPose(p,.4,.4);
 assert.notDeepEqual(a,b);assert.equal(JSON.stringify(p),original);
 p._castAt=1;let c=actorMotionPose(p,1.06,1);assert(c.sy<.97);assert.equal(p.x,.5);p._lastHit=2;assert(actorMotionPose(p,2.04,2).brightness>1);
 p._deadAt=3;assert(actorMotionPose(p,3.3,3.3).sy<.9);
 syncVisualMotion(e,.35,.21,4);assert.equal(e.x,.35);assert.equal(e.y,.21);assert(actorMotionPose(e,4.01).moving);
 assert(!actorMotionPose(e,4.2).moving);
 e.state={rootUntil:10};assert(actorMotionPose(e,4.01).rooted);assert(!actorMotionPose(e,4.01).moving);
 syncVisualMotion(e,.4,.24,5,{moveType:'control'});assert.equal(e._displacedAt,5);assert.equal(e.x,.4);
 const prior=JSON.stringify(e);actorMotionPose(e,5.1);assert.equal(JSON.stringify(e),prior);
});
