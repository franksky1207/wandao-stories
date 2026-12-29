import test from 'node:test';
import assert from 'node:assert/strict';
import * as g from '../../src/interaction/challenge/batch5b-b.mjs';
import {STEP,createFixedClock} from '../../src/interaction/challenge/batch1-realtime.mjs';
import {witnessFor,analyticStone} from '../../tools/interaction/batch5b-b-witness.mjs';
const close=(a,b,eps=1e-6)=>assert(Math.abs(a-b)<eps,a+' != '+b);
for(const k of g.fixtureKeys)test(k+' 真勝與真敗',()=>{let w=witnessFor(k),l=witnessFor(k,false);assert.equal(w.state.outcome,'success');assert.equal(l.state.outcome,'failure');assert(w.state.tick>0);assert(l.state.tick>0);});
for(const k of g.fixtureKeys.filter(k=>k.startsWith('C45')))test(k+' 所有初速與獨立解析停點一致（未撞禁區）',()=>{const f=g.fixture(k);for(const p of f.choices){const s=g.initialStone(f);g.choosePower(f,s,p);g.launchStone(f,s);while(s.phase==='running')g.stoneStep(f,s);if(!s.feedback.includes('禁區')){const xs=analyticStone(f,p);xs.forEach((x,i)=>close(x,s.x[i]));assert(s.v.every(v=>v===0));}for(const c of s.contacts){close(c.before[0],c.after[1]);close(c.before[1],c.after[0]);close(c.x[1]-c.x[0],2*f.r);}if(s.outcome==='success')assert(s.x.every((x,i)=>x>=f.targets[i][0]&&x<=f.targets[i][1]));}});
test('C45發射後拒絕改速和二次發射',()=>{const f=g.fixture('C45-2:05'),s=g.initialStone(f);g.choosePower(f,s,2.7);g.launchStone(f,s);g.stoneStep(f,s);const before=s.v[0];assert(!g.choosePower(f,s,3.1));assert(!g.launchStone(f,s));assert.equal(s.v[0],before);});
test('C45雙石碰觸不可穿過；A靜止，B續滑',()=>{const f=g.fixture('C45-2:05'),s=g.initialStone(f);g.choosePower(f,s,2.7);g.launchStone(f,s);while(s.phase==='running'){g.stoneStep(f,s);assert(s.x[1]-s.x[0]>=2*f.r-1e-7);}assert.equal(s.contacts.length,1);close(s.contacts[0].before[1],0);close(s.contacts[0].after[0],0);assert(s.contacts[0].after[1]>0);});
for(const k of ['C48-1:20','C48-1:37'])test(k+' 入口停表保留速度，真越界及正確門序',()=>{const f=g.fixture(k),s=g.initialCurve(f);g.curveCommand(f,s,'speed',f.choices[1]);g.curveCommand(f,s,'go');while(s.phase==='straight')g.curveStep(f,s);const before=structuredClone(s);for(let i=0;i<120;i++)g.curveStep(f,s);assert.deepEqual(s,before);g.curveCommand(f,s,'steer',f.sign);g.curveCommand(f,s,'go');while(s.phase==='curve'){g.curveStep(f,s);assert(Math.abs(s.last.yaw)*s.v<=f.grip+0.01);}assert.deepEqual(s.gates,['入口','中門','終門']);assert.equal(s.outcome,'success');const l=witnessFor(k,false).state;assert.equal(l.outcome,'failure');assert.match(l.feedback,/抓地力不足/);assert(l.gates.length<3);});
for(const k of ['C48-2:06','C48-2:07'])test(k+' 真有限加速度、回正速度及位置，段間不可自行滑移',()=>{const f=g.fixture(k),s=g.initialDrift(f),v=-Math.sign(f.drift),dt=Math.abs(f.drift)/f.force;g.driftCommand(f,s,'force',v);g.driftCommand(f,s,'duration',dt);g.driftCommand(f,s,'go');const old=structuredClone(s);assert(!g.driftCommand(f,s,'force',0));assert.equal(s.force,old.force);while(s.phase==='running')g.driftStep(f,s);close(s.w,0);close(s.y,f.start+f.drift*dt+v*f.force*dt*dt/2);const hold=structuredClone(s);for(let j=0;j<120;j++)g.driftStep(f,s);assert.deepEqual(s,hold);g.driftCommand(f,s,'force',0);g.driftCommand(f,s,'duration',1.5);g.driftCommand(f,s,'go');while(s.phase==='running')g.driftStep(f,s);assert.equal(s.outcome,'success');});
test('固定步時30/60/144Hz C45碰撞結果一致，暫停無跳時',()=>{const f=g.fixture('C45-2:05');let results=[];for(const rate of [30,60,144]){const s=g.initialStone(f);g.choosePower(f,s,2.7);g.launchStone(f,s);const c=createFixedClock(()=>g.stoneStep(f,s));c.start(0);for(let i=1;i<=rate*5;i++)c.advance(i*1000/rate);results.push(s);const tick=s.tick;c.pause();c.advance(99999);assert.equal(tick,s.tick);}assert.deepEqual(results[0],results[1]);assert.deepEqual(results[0],results[2]);});
test('C48-2 原源過度向上校正，位置合法但速度非零仍失敗',()=>{const f=g.fixture('C48-2:06'),s=g.initialDrift(f);g.driftCommand(f,s,'force',-1);g.driftCommand(f,s,'duration',1.5);g.driftCommand(f,s,'go');while(s.phase==='running')g.driftStep(f,s);g.driftCommand(f,s,'force',-1);g.driftCommand(f,s,'duration',.5);g.driftCommand(f,s,'go');while(s.phase==='running')g.driftStep(f,s);close(s.y,0);close(s.w,-1);assert.equal(s.outcome,'failure');assert.match(s.feedback,/仍有側滑速度/);});
test('C48-1 更慢合法速度也可過彎，非唯一答案',()=>{for(const k of ['C48-1:20','C48-1:37']){const f=g.fixture(k),s=g.initialCurve(f);g.curveCommand(f,s,'speed',f.choices[0]);g.curveCommand(f,s,'go');while(s.phase==='straight')g.curveStep(f,s);g.curveCommand(f,s,'steer',f.sign);g.curveCommand(f,s,'go');while(s.phase==='curve')g.curveStep(f,s);assert.equal(s.outcome,'success');}});
test('C45-1:20 三材六速真停點、過線速度及結果獨立解析；同停點不同安全',()=>{
 const f=g.fixture('C45-1:20'),results=[];
 for(const p of f.surfaces)for(const v of f.choices){
  const s=g.initialStone(f);assert(g.chooseSurface(f,s,p.id));assert(g.choosePower(f,s,v));assert(g.launchStone(f,s));assert(!g.chooseSurface(f,s,'late'));
  while(s.phase==='running')g.stoneStep(f,s);
  const x=analyticStone(f,v,p.id)[0],line=f.safety.x;
  const roughLength=Math.max(0,Math.min(line,p.to)-p.from);
  const speed=Math.sqrt(Math.max(0,v*v-2*(f.a*(line-roughLength)+p.a*roughLength)));
  const ok=x>=f.targets[0][0]&&x<=f.targets[0][1]&&x>=line&&speed<=f.safety.maxV;
  if(!s.feedback.includes('禁區'))close(x,s.x[0]);if(x>=line)close(speed,s.safetyCross.v);
  assert.equal(s.outcome==='success',ok);results.push({p:p.id,v,stop:s.x[0],cross:s.safetyCross?.v,ok});
 }
 assert.deepEqual(results.filter(r=>r.ok).map(r=>[r.p,r.v]),[['near',3.05],['smooth',2.7],['smooth',2.75]]);
 const n=results.find(r=>r.p==='near'&&r.v===3.05),l=results.find(r=>r.p==='late'&&r.v===3.05);close(n.stop,l.stop);assert(n.ok&&!l.ok);assert(n.cross<=f.safety.maxV&&l.cross>f.safety.maxV);
});
