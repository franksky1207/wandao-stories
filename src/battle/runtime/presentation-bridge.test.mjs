import assert from 'node:assert/strict';
import {createPresentationBridge,authorityGeometry} from './presentation-bridge.mjs';
const visual=[],audioEvents=[],finish=[],pool=[],settings=[],snap=[],errors=[],terminal=[],renderTimes=[];
const renderer={actors:new Map(),time:0,realTime:0,paused:false,stop(){this.paused=true},clear(){this.actors.clear();this.time=0;this.realTime=0},setSpeed(v){this.rate=v},setScene(s){this.actors=new Map(s.actors.map(a=>[a.id,{...a}]))},update(dt){assert.equal(dt,0)},push(e){assert.equal(e.t,this.time);visual.push(e);if(e.actor)this.actors.set(e.actor.id,{...e.actor});if(e.type==='death'){const a=this.actors.get(e.targetId);if(a)a._deadAt=this.time}},render(){renderTimes.push(this.time)},getStats(){return{time:this.time}},destroy(){}};
const audio={beginBattle(c){pool.push(c)},handleEvent(e){audioEvents.push(e)},finishBattle(r){finish.push(r)},pause(){settings.push('pause')},resume(){settings.push('resume')},setSpeed(n){settings.push(n)},stop(){settings.push('stop')}};
const b=createPresentationBridge({renderer,audio,actorVisualResolver:a=>({image:a.kind+'.webp',x:777,hp:777,anchor:{x:.5,y:1}}),onSnapshot:s=>snap.push(s),onError:e=>errors.push(e),onTerminal:e=>terminal.push(e),now:()=>0});
const player={id:'player',kind:'player',team:'player',x:.5,y:.85,hp:100,maxHp:100,alive:true,skills:[{id:'01A',tier:4}]};
const enemy={id:'e1',kind:'enemy',team:'enemy',x:.45,y:.5,hp:30,maxHp:30,alive:true};const boss={id:'b1',kind:'boss',team:'enemy',x:.5,y:.25,hp:1000,maxHp:1000,alive:true};
b.beginBattle('boss',{background:'back.webp',snapshot:{time:0,actors:[player]}});
assert.equal(renderer.actors.get('player').x,.5);assert.equal(renderer.actors.get('player').hp,100);assert.equal(renderer.actors.get('player').image,'player.webp');
const events=[
 {type:'spawn',t:.1,actorId:'e1',actor:enemy},{type:'spawn',t:.1,actorId:'b1',actor:boss},
 {type:'root',t:.2,actorId:'player',team:'player',rootId:'r1',skillId:'01A',tier:4},
 {type:'segment',t:.2,rootId:'r1',actorId:'player',skillId:'01A',segment:0,geometry:{kind:'family-composite',shapes:[{kind:'line',start:{x:.5,y:.85},end:{x:.45,y:.5},width:.02},{kind:'ring',point:{x:.45,y:.5},outer:.15,inner:.09}]}},
 {type:'hit',t:.3,rootId:'r1',actorId:'player',targetId:'e1',skillId:'01A',segment:'0.1',actual:20,raw:900,coefficientPct:500,point:{x:.45,y:.5},eventId:'h1',hpAfter:10,maxHp:30},
 {type:'hit',t:.3,rootId:'r1',actorId:'player',targetId:'b1',skillId:'01A',segment:0,actual:10,point:{x:.5,y:.25},eventId:'h2'},
 {type:'hit',t:.31,rootId:'r1',actorId:'player',targetId:'b1',skillId:'01A',segment:0,actual:0,raw:300},
 {type:'control',t:.4,rootId:'r1',actorId:'player',targetId:'b1',skillId:'01A',accepted:false,reason:'immune',from:{x:.5,y:.25},to:{x:.5,y:.25}},
 {type:'control',t:.4,rootId:'r1',actorId:'player',targetId:'e1',skillId:'01A',accepted:true,reason:'accepted',from:{x:.45,y:.5},to:{x:.4,y:.6},moved:.11},
 {type:'heal',t:.5,rootId:'heal',skillId:'09A',tier:2,actorId:'player',targetId:'player',actual:12,raw:80,point:{x:.5,y:.85}},
 {type:'segment',t:.6,rootId:'r1',skillId:'01A',actorId:'player',geometry:{kind:'target',origin:{x:.5,y:.85},reach:.2}},
 {type:'death',t:.7,rootId:'r1',targetId:'e1',ownerId:'player',family:'P'},
 {type:'spawn',t:.8,actorId:'s1',ownerId:'player',rootId:'summon',skillId:'35A',tier:4,kind:'decoy',actor:{id:'s1',ownerId:'player',kind:'decoy',team:'player',x:.5,y:.6,hp:12,maxHp:12,alive:true}},
 {type:'summon-end',t:.9,actorId:'s1',ownerId:'player',rootId:'summon',skillId:'35A',tier:4,normalEnd:true}
];
const s={time:1,actors:[{...player,hp:80},{...enemy,x:.4,y:.6,hp:0,alive:false},{...boss,hp:990},{id:'s1',kind:'decoy',team:'player',hp:0,alive:false,x:.5,y:.6}]};
const before=JSON.stringify([events,s]);b.consume(events,s,{realDeltaSeconds:.5});assert.equal(JSON.stringify([events,s]),before);assert.equal(errors.length,0);
assert.equal(pool.length,1);assert.equal(pool[0],'boss');assert.equal(audioEvents.filter(x=>x.type==='bossEnter').length,1);assert.equal(visual.filter(x=>x.type==='segment').length,3);assert.equal(audioEvents.filter(x=>x.type==='segment').length,2); // both true segments, including geometry-unavailable; composite audio remains once
const hits=visual.filter(x=>x.type==='hit');assert.equal(hits.length,2);assert.equal(hits[0].amount,20);assert.equal(hits[0].effectId,'01A-IV');assert.equal(hits[0].segmentIndex,0);assert.equal(hits[1].targetId,'b1');assert.equal(visual.filter(x=>x.type==='move').length,1);
assert.equal(visual.find(x=>x.type==='heal').amount,12);assert.equal(visual.find(x=>x.type==='heal').effectId,'09A-II');assert.equal(renderer.actors.get('e1').hp,0);assert.equal(renderer.actors.get('player').hp,80);assert.equal(renderer.actors.get('b1').hp,990);
assert.equal(renderer.time,1);assert.equal(renderer.realTime,.5);
b.setSpeed(4);assert.equal(renderer.rate,1);assert.ok(settings.includes(4));b.pause();const vc=visual.length;b.consume([{type:'hit',t:1.1,actual:5}],{time:1.1,actors:[]});assert.equal(visual.length,vc);b.resume();
b.consume([{type:'terminal',t:1.2,result:{outcome:'win'}},{type:'terminal',t:1.2,result:{outcome:'win'}}],{time:1.2,actors:[player,boss]});assert.deepEqual(finish,['win']);assert.equal(terminal.length,1);assert.equal(b.getStatus().stats.terminalCount,1);assert.equal(b.getStatus().finished,true);
assert.equal(authorityGeometry({kind:'ring',point:{x:0,y:0},outer:1,inner:.5}).length,2);assert.equal(authorityGeometry({kind:'square',point:{x:.5,y:.5},half:.1,dir:{x:0,y:1}})[0].points.length,5);assert.deepEqual(authorityGeometry({kind:'target',origin:{x:0,y:0},reach:.5}),[]);
const stopCount=settings.filter(x=>x==='stop').length;b.dispose({preserveTerminalAudio:true});assert.equal(settings.filter(x=>x==='stop').length,stopCount);assert.equal(b.getStatus().active,false);b.stop();assert.equal(settings.filter(x=>x==='stop').length,stopCount+1);console.log('PASS read-only authority bridge: 2 targets, actual amounts, root tier, composite/ring/square, missing geometry, immune vs actual move, summon lifecycle, terminal once, clocks, pause/4x, data unchanged');
