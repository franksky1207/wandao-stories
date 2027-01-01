import test from 'node:test';
import fs from 'node:fs';
import {VISUAL_RULES} from './visual-policy.generated.mjs';
import {visualBudget,createVisualScratch} from './visual-procedural.mjs';
import assert from 'node:assert/strict';
import {collectVisualDecorations,drawVisualGround,drawVisualOverlay,VISUAL_CAPS} from './visual-procedural.mjs';
import {BattlePresentation} from './presentation/renderer.mjs';
import {buildStudioFixture} from './presentation/studio-fixture.mjs';
import {profiles} from './presentation/fixtures.mjs';
const mock=()=>{const calls=[],gradient={addColorStop(){}};const ctx=new Proxy({}, {get(t,k){if(k in t)return t[k];if(k==='createLinearGradient'||k==='createRadialGradient')return ()=>gradient;return (...a)=>{calls.push([k,...a]);}},set(t,k,v){t[k]=v;return true}});return{ctx,calls,canvas:{width:400,height:400,getBoundingClientRect(){return{width:400,height:400}},getContext(){return ctx}}}};
const area={type:'segment',begin:1,until:2,effectId:'area',geometry:{kind:'area',center:{x:.5,y:.6},radius:.1}};
const contact={type:'hit',begin:1,until:1.4,point:{x:.5,y:.6},sourcePoint:{x:.5,y:.8},amount:12,rootId:'r',targetId:'e'};
const trail={type:'segment',begin:1,until:2,geometryRawKind:'sweep-projectile',flightSegments:[
 {start:{x:.4,y:.5},end:{x:.5,y:.5},at:.9,until:1.4,width:.012},
 {start:{x:.5,y:.5},end:{x:.6,y:.5},at:1,until:1.4,width:.012},
 {start:{x:.6,y:.5},end:{x:.7,y:.5},at:1.5,until:2,width:.012}
]};
test('bounded deterministic cosmetic observation: no future path, no invented hit, no radius inflation, no source mutation',()=>{
 const source=[area,contact,trail,{...contact,amount:0},{...area,begin:2}];const frozen=JSON.stringify(source),a=collectVisualDecorations(source,1.1),b=collectVisualDecorations(source,1.1);
 assert.deepEqual(a,b);assert.equal(JSON.stringify(source),frozen);assert.deepEqual(a.counts,{trails:1,contacts:1,areas:1});assert.equal(a.trails[0].points.at(-1).x,.6);assert.equal(a.areas[0].radius,.1);
 assert.deepEqual(collectVisualDecorations(source,3).counts,{trails:0,contacts:0,areas:0});assert.deepEqual(collectVisualDecorations([trail],.5).counts,{trails:0,contacts:0,areas:0});
 const bad={...trail,flightSegments:[trail.flightSegments[0],{...trail.flightSegments[1],start:{x:.2,y:.1}}]};assert.equal(collectVisualDecorations([bad],1.1).counts.trails,0);
});
test('dense cosmetic work obeys caps, and clipped circular marks use observed bounds',()=>{
 const events=[];for(let i=0;i<100;i++){events.push({...contact,targetId:'e'+i,begin:1,rootId:'r'+i});events.push({...area,effectId:'a'+i});events.push({...trail,effectId:'t'+i})}
 const plan=collectVisualDecorations(events,1.1);assert.deepEqual(plan.counts,{trails:VISUAL_CAPS.trails,contacts:VISUAL_CAPS.contacts,areas:VISUAL_CAPS.areas});
 const {ctx,calls}=mock();drawVisualGround(ctx,400,plan.areas);drawVisualOverlay(ctx,400,plan);assert.ok(calls.length>0);
 const radii=calls.filter(c=>c[0]==='arc'&&c[1]===200&&c[2]===240).map(c=>c[3]);assert.ok(radii.every(r=>r<=40));assert.equal(calls.filter(c=>c[0]==='save').length,calls.filter(c=>c[0]==='restore').length);
});
test('three existing authority-kernel observation fixtures: candidate draw toggling never changes time, HP, actors, or consumed events',async()=>{
 // These fixed observation fixtures exercise the formal renderer directly; the
 // retired V comparison viewer is not required for authority regression.
 const cases=[{id:'trail',ids:['17B-IV']},{id:'ground',ids:['07B-IV']},{id:'dense',ids:['17B-IV','20A-IV','13A-IV','07B-IV','05A-IV','24B-IV','21A-IV','12A-IV']}];
 for(const s of cases){
   const f=buildStudioFixture(s.ids,{mode:'simultaneous',seed:314159}),before=JSON.stringify(f.events),{canvas}=mock();
   const r=new BattlePresentation(canvas,{autoStart:false,proceduralVisuals:false,quality:'full',speed:1,damageMode:'off',shakeStrength:'off',spriteBackend:'canvas2d'});r.setProfiles(profiles);r.setVisualManifest(JSON.parse(fs.readFileSync(new URL('../../assets/battle/effects/index.json',import.meta.url))));await r.setScene(f.scene);r.play(f.events,{duration:f.duration});
   let total=0,max=0;for(let i=0;i<Math.ceil(f.duration*60);i++){r.update(1/60);r.render();const time=r.time,actors=JSON.stringify([...r.actors.values()].map(a=>[a.id,a.x,a.y,a.hp,a._deadAt])),n=r.eventsRendered;
    r.setProceduralVisuals(true);const counts=r.getStats().procedural.counts;total+=counts.trails+counts.contacts+counts.areas;max=Math.max(max,counts.contacts);
    assert.equal(r.time,time);assert.equal(r.eventsRendered,n);assert.equal(JSON.stringify([...r.actors.values()].map(a=>[a.id,a.x,a.y,a.hp,a._deadAt])),actors);r.setProceduralVisuals(false);
   }
   assert.equal(JSON.stringify(f.events),before);assert.equal(r.cursor,f.events.length);assert.ok(total>0,s.id+' candidate must appear');assert.ok(max<=VISUAL_CAPS.contacts);r.destroy();
 }
});

test('formal review whitelist is explicit; missing authority coordinates, unapproved branches and density cannot invent decoration',()=>{
 const approved={...contact,effectId:'17B-IV',segmentIndex:0,family:'P',authorityPointAvailable:true}, scratch=createVisualScratch();
 const rules=VISUAL_RULES;assert.ok(rules['17B-IV|0']&2);
 const c=visualBudget('full',800);const src=Array.from({length:800},(_,i)=>({...approved,targetId:String(i)}));
 const out=collectVisualDecorations(src,1.1,c,{rules,scratch});assert.equal(out,scratch);assert.equal(out.counts.contacts,2);assert.ok(out.scanned<=c.scanLimit);
 const old=out.contacts[0];collectVisualDecorations(src,1.1,c,{rules,scratch});assert.equal(out.contacts[0],old);
 assert.equal(collectVisualDecorations([{...approved,authorityPointAvailable:false},{...approved,effectId:'nope'}],1.1,c,{rules,scratch}).counts.contacts,0);
});
