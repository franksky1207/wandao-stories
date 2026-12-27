import test from 'node:test';import assert from 'node:assert/strict';import {BattlePresentation,normalizeEvent,MODULES,QUALITY,DAMAGE_MODES} from './renderer.mjs';
function mock(){let calls=[];const gradient={addColorStop(){}};let c=new Proxy({}, {get(t,k){if(k in t)return t[k];if(k==='createLinearGradient')return ()=>gradient;return (...a)=>{calls.push([k,...a]);};},set(t,k,v){if(k==='strokeStyle'||k==='lineWidth')calls.push(['set',k,v]);t[k]=v;return true;}});return {calls,canvas:{width:640,height:640,getBoundingClientRect(){return {width:640,height:640}},getContext(){return c;}}};}
const scene={actors:[{id:'p',team:'player',kind:'player',sizeClass:'player',x:.5,y:.85,hp:100,maxHp:100},{id:'e',team:'enemy',kind:'enemy',sizeClass:'medium',x:.4,y:.3,hp:100,maxHp:100}]};
const line={kind:'line',start:{x:.5,y:.85},end:{x:.4,y:.3},width:.01};
const area={kind:'area',center:{x:.4,y:.3},radius:.08};
const square={kind:'path',points:[{x:.2,y:.2},{x:.5,y:.2},{x:.5,y:.5},{x:.2,y:.5},{x:.2,y:.2}],filled:true};
function mk(){const {canvas,calls}=mock();return {r:new BattlePresentation(canvas,{autoStart:false}),calls};}
test('schema accepts exact geometry; rejects unspecified segment and bad radius',()=>{assert.deepEqual(normalizeEvent({t:0,type:'segment',geometry:line}).geometry,line);assert.equal(normalizeEvent({t:0,type:'segment',geometry:square}).geometry.filled,true);assert.throws(()=>normalizeEvent({type:'segment'}));assert.throws(()=>normalizeEvent({type:'segment',geometry:{kind:'area',center:{x:0,y:0},radius:-1}}));});
test('all sixteen modules render independently under all qualities and no state mutation',async()=>{const {r,calls}=mk();await r.setScene(scene);const events=Object.keys(MODULES).map((module,i)=>({t:0,type:'segment',module,effectId:module,actorId:'p',targetId:'e',team:'player',point:{x:.25+i*.03,y:.55},sourcePoint:{x:.5,y:.85},geometry:i%3===0?line:i%3===1?area:square,duration:1}));const hash=JSON.stringify(events);r.play(events,{duration:2});for(let k of Object.keys(QUALITY)){r.setQuality(k);r.render();assert.equal(r.getStats().activeEffects,16);assert.equal(r.getStats().eventsRendered,16);assert.ok(r.getStats().activeDecorations<=QUALITY[k].budget);}assert.equal(JSON.stringify(events),hash);assert.equal(r.actors.get('e').hp,100);assert.ok(calls.length>100);});
test('all four modes, merged uses event timestamps and no unreported health calculation',async()=>{let {r}=mk();await r.setScene(scene);let events=[{t:0,type:'hit',actorId:'p',targetId:'e',amount:2},{t:.10,type:'hit',actorId:'p',targetId:'e',amount:3},{t:.30,type:'hit',actorId:'p',targetId:'e',amount:7,critical:true}];r.play(events,{duration:1});r.update(.31);assert.equal(r.numbers.length,2);assert.equal(r.numbers[0].amount,5);assert.equal(r.actors.get('e').hp,100);for(let [m,n] of [['full',3],['minimal',1],['off',0]]){r.setDamageMode(m);r.play(events,{duration:1});r.update(.31);assert.equal(r.numbers.length,n);}assert.equal(DAMAGE_MODES.length,4);});
test('filled square is exact, frame is open except explicit closed outline',async()=>{let {r,calls}=mk();await r.setScene(scene);r.play([{type:'segment',t:0,module:'V06',geometry:square,duration:1}],{duration:1});r.render();let moves=calls.filter(x=>x[0]==='moveTo');assert.ok(moves.some(x=>x[1]===128&&x[2]===128));assert.equal(r.effects[0].geometry.radius,undefined);assert.equal(r.effects[0].geometry.filled,true);r.play([{type:'segment',t:0,module:'V05',geometry:{...square,filled:false},duration:1}]);assert.equal(r.effects[0].geometry.filled,false);});
test('speed/pause loop, end instance only, authoritative actor spawn/death',async()=>{let {r}=mk();await r.setScene(scene);r.setSpeed(4);r.play([{t:.1,type:'spawn',actorId:'s',actor:{id:'s',team:'player',kind:'summon',x:.2,y:.2},effectId:'s'},{t:.2,type:'segment',rootId:'a',geometry:area,persistent:true,duration:1},{t:.2,type:'segment',rootId:'b',geometry:area,persistent:true,duration:1},{t:.3,type:'end',rootId:'a'},{t:.5,type:'death',targetId:'s',major:true}],{duration:1});r.update(.08);assert.ok(r.actors.has('s'));assert.equal(r.effects.filter(x=>x.persistent).length,1);assert.equal(r.effects.find(x=>x.persistent).rootId,'b');r.update(.06);assert.ok(r.actors.get('s')._deadAt!=null);r.update(.2);assert.equal(r.getStats().completed,true);});
test('high density never discards geometry; decorative budget and shake controls',async()=>{let {r}=mk();await r.setScene(scene);const events=Array.from({length:240},(_,i)=>({t:0,type:'segment',module:'V01',effectId:'x'+i,point:{x:.4,y:.4},geometry:line,duration:.7}));r.play(events,{duration:1});r.setQuality('minimal');r.render();assert.equal(r.effects.length,240);assert.equal(r.getStats().eventsRendered,240);assert.ok(r.activeDecorations<=44);r.setShakeEnabled(false);r.push({t:0,type:'bossEnter',actorId:'e',major:true});assert.equal(r._shakeAt,undefined);});
test('move updates authority target rather than caster and rejects non-accepted movement',async()=>{const {r}=mk();await r.setScene(scene);r.push({type:'move',t:0,actorId:'p',targetId:'e',point:{x:.3,y:.2},accepted:true});assert.equal(r.actors.get('p').x,.5);assert.equal(r.actors.get('e').x,.3);r.push({type:'move',t:0,actorId:'p',targetId:'e',point:{x:.8,y:.8},accepted:false});assert.equal(r.actors.get('e').x,.3);});
test('stop preserves both clocks, start resumes and asset cache LRU bounded/destroy freed',async()=>{const {canvas}=mock();const img={width:10,height:20};const r=new BattlePresentation(canvas,{autoStart:false,cacheLimit:4,assetResolver:async()=>img});for(let i=0;i<12;i++)await r.setScene({background:'bg'+i,actors:[{...scene.actors[0],image:'p'+i}]});assert.equal(r.images.size,4);r.play([{t:.1,type:'cast',actorId:'p',duration:1}],{duration:2});r.update(.2);const t=r.time,rt=r.realTime;r.stop();r.update(.5);assert.equal(r.time,t);assert.equal(r.realTime,rt);assert.equal(r.getStats().paused,true);r.start();r.update(.3);assert.ok(r.time>t);r.destroy();assert.equal(r.images.size,0);assert.equal(r.actors.size,0);});
test('boss enter with source and target marks only named boss, cosmetic vocabulary remains distinct',async()=>{let {r}=mk();await r.setScene({actors:[...scene.actors,{id:'b',kind:'boss',team:'enemy',x:.5,y:.4,name:'王'}]});r.push({t:0,type:'bossEnter',actorId:'p',targetId:'b',team:'player',point:{x:.5,y:.4}});assert.equal(r.actors.get('b')._enterAt,0);assert.equal(r.actors.get('p')._enterAt,undefined);assert.equal(r.effects.at(-1).team,'enemy');const {resolveMotif,MOTIF_VOCABULARY}=await import('./motifs.mjs');let styles=['尺規光刃','風雷電弧','靈舟流線','異口門面','孢子附著','流動夢幕','木帛偶影','畫框刷痕','急救清光','熱湯蒸氣','回勢結帶','紅砂裁決','青銅砲片','刻紋重砝碼','方域格壁','異界碎晶'];assert.equal(new Set(styles.map(x=>resolveMotif({style:x}))).size,16);assert.ok(Object.keys(MOTIF_VOCABULARY).length>=22);});
test('authoritative hpAfter updates hit and healing health; amount-only event cannot mutate health',async()=>{const {r}=mk();await r.setScene(scene);r.push({type:'hit',actorId:'p',targetId:'e',amount:12,hpAfter:88});assert.equal(r.actors.get('e').hp,88);r.push({type:'heal',actorId:'e',targetId:'e',amount:4,hpAfter:92});assert.equal(r.actors.get('e').hp,92);r.push({type:'hit',actorId:'p',targetId:'e',amount:92,hpAfter:0});assert.equal(r.actors.get('e').hp,0);r.push({type:'heal',actorId:'e',targetId:'e',amount:10});assert.equal(r.actors.get('e').hp,0);});

// 4B: this cosmetic halo tracks exactly the same geometry in every quality mode.
test('thin-line and frame contrast underlay preserves exact geometry',async()=>{let {r,calls}=mk();await r.setScene(scene);let g={...line,width:0};r.play([{t:0,type:'segment',module:'V01',effectId:'13A-IV',geometry:g,duration:1}]);let original=JSON.stringify(r.effects[0].geometry);for(let q of Object.keys(QUALITY)){r.setQuality(q);calls.length=0;r.render();assert.ok(calls.some(v=>v[0]==='set'&&v[1]==='strokeStyle'&&v[2]==='rgba(12,18,28,.92)'));assert.equal(JSON.stringify(r.effects[0].geometry),original);}let outline={...square,filled:false};r.play([{t:0,type:'segment',module:'V05',effectId:'33A-IV',geometry:outline,duration:1}]);r.render();assert.equal(r.effects[0].geometry.filled,false);assert.deepEqual(r.effects[0].geometry.points,outline.points);});
test('all explicit motif vocabulary marks have distinct deterministic draw signatures (not palette-only)',async()=>{const {drawMotif,MOTIF_VOCABULARY,resolveMotif}=await import('./motifs.mjs');let signatures=new Set();for(let id of Object.keys(MOTIF_VOCABULARY)){const {canvas,calls}=mock();let c=canvas.getContext();c.globalAlpha=1;assert.equal(resolveMotif({motifKind:id,style:'數學'}),id);drawMotif(c,id,{x:20,y:20},16,{phase:.25,detail:1});let sig=JSON.stringify(calls.filter(x=>['moveTo','lineTo','arc','ellipse','quadraticCurveTo','bezierCurveTo','fillRect','strokeRect'].includes(x[0])));assert.ok(sig.length>4,id+' missing silhouette');assert.ok(!signatures.has(sig),id+' repeats another path');signatures.add(sig);}assert.equal(signatures.size,45);});
test('representative fixtures still render with all quality modes and input unchanged',async()=>{const {profiles,buildFixture}=await import('./fixtures.mjs');let {r}=mk();r.setProfiles(profiles);for(let id of ['13A-IV','33A-IV','40A-IV','35A-IV','01A-IV','07A-IV']){const fixture=buildFixture(id);const proof=JSON.stringify(fixture.events);await r.setScene(fixture.scene);for(const q of Object.keys(QUALITY)){r.setQuality(q);r.play(fixture.events,{duration:fixture.duration});for(let i=0;i<12;i++)r.update(fixture.duration/12);r.render();assert.ok(r.getStats().eventsRendered>0,id);}assert.equal(JSON.stringify(fixture.events),proof);}});

test('preview-only conditional cue uses own anchor, not caster animation or health/state',async()=>{let {r}=mk();await r.setScene(scene);let p={x:.22,y:.38};r.push({t:0,type:'cast',effectId:'13A-IV',actorId:'p',targetId:'e',point:p,sourcePoint:{x:.5,y:.85},cueOnly:true,previewOnly:true,decorative:true,geometryHint:'cone',major:true,duration:.5});assert.deepEqual(r.effects.at(-1).point,p);assert.equal(r.actors.get('p')._castAt,undefined);assert.equal(r.actors.get('e').hp,100);assert.equal(r.effects.at(-1).geometry,null);assert.equal(r._shakeAt,undefined);r.render();assert.equal(r.getStats().activeDecorations,0);});
test('partial prototype frame or branch never suppresses required geometry; real rejection and conditional preview remain separate',async()=>{
 const {r}=mk(),frame=p=>({path:p,width:32,height:32,anchor:{x:.5,y:.5},visibleBounds:{width:1,height:1}}),img={width:32,height:32};
 r.setVisualManifest({assets:[{id:'a',frames:[frame('a0'),frame('a1')]},{id:'b',frames:[frame('b0')]}],mappings:[{effectId:'01A-I',phase:'segment',segmentIndex:0,assetIds:['a','b'],geometryCovered:true},{effectId:'01A-I',phase:'control',assetIds:['a']}]});
 const e={type:'segment',effectId:'01A-I',segmentIndex:0,begin:0,until:1,geometry:line};
 r.spriteFrames.set('a0',img);
 assert.equal(r._spriteReady(e),false);assert.equal(r._spriteCoversGeometry(e),false);
 r.spriteFrames.set('b0',img);
 assert.equal(r._spriteReady(e),true);assert.equal(r._spriteCoversGeometry(e),true);
 r.time=.7;assert.equal(r._spriteReady(e),false);assert.equal(r._spriteCoversGeometry(e),false);
 assert.deepEqual(r._spriteIds({...e,cueOnly:true}),[]);
 assert.deepEqual(r._spriteIds({...e,type:'control',accepted:false}),[]);
 r.setVisualMode('legacy');assert.equal(r._spriteReady(e),false);
 r.destroy();
});
test('prototype compact rank I projectile is not scaled to catalogue maximum/player height',async()=>{
 const {prototypeDisplayEdge}=await import('./renderer.mjs'),a={id:'fx-01-A-body',mode:'program-motion',display_px:[25,150]},e={type:'segment',profile:{tier:'I'},geometry:{kind:'line',width:.01}};
 assert(prototypeDisplayEdge(a,e,720)<60);assert(prototypeDisplayEdge(a,{...e,profile:{tier:'IV'}},720)>prototypeDisplayEdge(a,e,720));
 const hero={id:'fx-18-B-hero',mode:'program-motion',display_px:[72,150]};
 assert(prototypeDisplayEdge(hero,e,720)>90);
});
test('authoritative summon image persists to real summonEnd; conditional preview uses separate mapping only',async()=>{
 const {r}=mk();r._image=async()=>({width:32,height:32});await r.setScene(scene);
 const frame={path:'totem.webp',width:32,height:32,anchor:{x:.5,y:1},visibleBounds:{width:1,height:1}};
 r.setVisualManifest({assets:[{id:'fx-18-A-totem',persistentActor:true,frames:[frame]},{id:'box',frames:[frame]}],mappings:[{effectId:'18A-IV',phase:'spawn',assetIds:['fx-18-A-totem']},{effectId:'15D',phase:'preview',assetIds:['box']}]});
 const raw={type:'spawn',t:0,effectId:'18A-IV',actorId:'s',actor:{id:'s',kind:'summon',team:'player',skillId:'18A',tier:4,x:.4,y:.4}};
 r.push(raw);await Promise.resolve();
 assert.equal(raw.actor.image,undefined);assert.equal(r.actors.get('s').image,'totem.webp');assert.equal(r.actors.get('s')._prototypeActorAsset,'fx-18-A-totem');
 r.update(1);assert.equal(r.actors.get('s')._deadAt,null);
 r.push({type:'summonEnd',t:r.time,actorId:'s'});assert.equal(r.actors.get('s')._deadAt,r.time);
 assert.deepEqual(r._spriteIds({effectId:'15D',type:'cast',cueOnly:true,previewOnly:true}),['box']);
 assert.deepEqual(r._spriteIds({effectId:'15D',type:'cast',cueOnly:true}),[]);
 assert.deepEqual(r._spriteIds({effectId:'15D',type:'hit'}),[]);
});
test('strictly contiguous committed projectile segments share one trail without losing events or hits',async()=>{
 const {r}=mk();await r.setScene(scene);const s=(a,b,t,extra={})=>({type:'segment',t,effectId:'01A-IV',actorId:'p',rootId:'r1',segmentIndex:2,copy:0,variant:1,geometryRawKind:'sweep-projectile',geometry:{kind:'line',start:{x:a,y:.1},end:{x:b,y:.1},width:.01},...extra});
 let first=s(.2,.3,0);let second=s(.3,.4,.05);const proof=JSON.stringify([first,second]);
 r.push(first);r.time=.05;r.push(second);
 assert.equal(r.eventsRendered,2);assert.equal(r.effects.length,1);assert.deepEqual(r.effects[0].geometry.points.map(p=>p.x),[.2,.3,.4]);assert.equal(JSON.stringify([first,second]),proof);
 r.push(s(.5,.6,.05));assert.equal(r.effects.length,2);r.push(s(.4,.5,.05,{copy:1}));assert.equal(r.effects.length,3);
 r.push({type:'hit',t:.05,actorId:'p',targetId:'e',effectId:'01A-IV',amount:12});assert.equal(r.effects.length,4);assert.equal(r.eventsRendered,5);assert.equal(r.numbers[0].amount,12);
 r.time=.46;r._refreshFlightPath(r.effects[0]);assert.deepEqual(r.effects[0].geometry,{kind:'line',start:{x:.3,y:.1},end:{x:.4,y:.1},width:.01}); // only the original first step expired
});

test('formal rejected control only reports true immunity or resistance, never dead/fixed/not-applicable',async()=>{
 const {r,calls}=mk();await r.setScene(scene);r.formalVisual=true;
 const e={type:'control',t:0,effectId:'01A-I',actorId:'p',targetId:'e',accepted:false,point:{x:.4,y:.3}};
 for(const reason of ['immune','resistance','fixed-player','dead','not-movable','not-applicable',undefined]){
  const expected=reason==='immune'?'免疫':reason==='resistance'?'抗性':null;
  assert.deepEqual(r._spriteIds({...e,reason}),expected?['fx-global-impact-armor']:[]);
  r.clear();r.push({...e,reason});calls.length=0;r.render();
  const labels=calls.filter(c=>c[0]==='fillText').map(c=>c[1]);
  assert.deepEqual(labels.filter(x=>['免疫','抗性'].includes(x)),expected?[expected]:[]);
 }
});
test('formal preloading signals total mapped page demand but requests only bounded subset',()=>{
 const {r}=mk();const assets=Array.from({length:12},(_,i)=>({id:'a'+i,frames:[{path:'p'+i}]}));
 r._manifestRef={runtimeAtlas:{pages:assets.map(()=>({width:1024,height:1024})),frames:Object.fromEntries(assets.map((a,i)=>[a.frames[0].path,{page:i}]))}};
 r.spriteAssets=new Map(assets.map(a=>[a.id,a]));r.spriteMapping=new Map(assets.map(a=>['01A-I|segment|'+a.id,[a.id]]));
 let hint,requests=[];r.atlas.setDemandHint=x=>hint=x;r._loadSprite=id=>requests.push(id);
 r.preloadVisualEffects(['01A-I']);
 assert.deepEqual(hint,{pages:12,decodedBytes:12*1024*1024*4});
 assert.equal(requests.length,6);
});

test('density coalesces only near-identical decorative contacts; actual HP, summed numbers and all protected geometry/casts/deaths remain',async()=>{
 const {r}=mk();await r.setScene({...scene,actors:[...scene.actors,{id:'king',kind:'boss',team:'enemy',x:.5,y:.4,hp:100,maxHp:100}]});
 r.formalVisual=true;r._loadSprite=()=>{};
 for(let i=0;i<100;i++)r.push({type:'segment',t:0,actorId:'p',rootId:'seg'+i,effectId:'01A-I',geometry:line});
 assert.equal(r.effects.length,100);
 const hit={type:'hit',effectId:'01A-I',actorId:'p',rootId:'r',segmentIndex:0,targetId:'e',point:{x:.4,y:.3},t:0,amount:2,hpAfter:98};
 r.push(hit);r.time=.05;r.push({...hit,t:.05,hpAfter:96});
 assert.equal(r.numbers[0].amount,4);assert.equal(r.actors.get('e').hp,96);assert.equal(r.effects.filter(x=>x.type==='hit').length,1);
 const variants=[{critical:true},{major:true},{rootId:'other'},{targetId:'king'},{targetId:'p'},{point:{x:.405,y:.3}},{segmentIndex:1}];
 for(const v of variants)r.push({...hit,t:.05,...v});
 assert.equal(r.effects.filter(x=>x.type==='hit').length,8);
 const heal={type:'heal',effectId:'09A-I',actorId:'p',targetId:'p',rootId:'heal1',point:{x:.5,y:.85},amount:1,hpAfter:91,t:.05};
 r.push(heal);r.time=.08;r.push({...heal,t:.08,hpAfter:92});
 assert.equal(r.actors.get('p').hp,92);assert.equal(r.numbers.find(x=>x.type==='heal').amount,2);
 r.push({type:'cast',effectId:'01A-I',actorId:'p',rootId:'r',t:.08});r.push({type:'death',targetId:'king',t:.08});r.push({type:'control',actorId:'p',targetId:'e',accepted:true,kind:'freeze',t:.08,duration:.4});
 assert.equal(r.effects.filter(x=>x.type==='segment').length,100);
 assert.deepEqual(r.getStats().denseVisualMerges,{hit:1,heal:1});assert.equal(r.effects.filter(x=>x.type==='heal').length,1);
 assert.equal(r.eventsRendered,100+2+variants.length+2+3);assert.ok(r.effects.some(x=>x.type==='death'));assert.ok(r.effects.some(x=>x.type==='cast'));assert.ok(r.effects.some(x=>x.type==='control'));assert.equal(hit.amount,2);
});

test('out-of-order standalone number event retains reverse-scan equivalence and clear resets index',async()=>{
 const {r}=mk();await r.setScene(scene);r.time=1;
 for(const [t,amount] of [[.5,3],[.2,2],[.6,5]])r.push({type:'hit',targetId:'e',amount,t,point:{x:.4,y:.3}});
 assert.equal(r.numbers[0].amount,8);assert.equal(r.numbers[1].amount,2);
 r.clear();r.push({type:'hit',amount:1,targetId:'e',t:0,point:{x:.4,y:.3}});assert.equal(r.numbers.length,1);assert.equal(r.numbers[0].amount,1);
});

test('03D stationary slow reapplication follows authored one small continuous mark per actual root/target without dropping any authority event',async()=>{
 const {r}=mk();await r.setScene(scene);r.formalVisual=true;r._loadSprite=()=>{};
 const raw={type:'control',kind:'slow',accepted:true,effectId:'03D',actorId:'p',targetId:'e',segmentIndex:0,rootId:'periodic:03D:p:2',duration:.5};
 for(let i=0;i<41;i++){let t=i*.0125,point={x:.4+i*.0001,y:.3};r.time=t;r.update(0);r.push({...raw,t,point,from:point,to:point,moved:0});}
 assert.equal(r.eventsRendered,41);assert.equal(r.statusVisualRefreshes,40);assert.equal(r.effects.length,1);assert.ok(r.effects[0].statusMarker);assert.equal(r.effects[0].until,1);assert.deepEqual(r.effects[0].point,{x:.404,y:.3});
 let t=.5,point={x:.4,y:.3};r.push({...raw,t,point,from:point,to:point,rootId:'another'});r.push({...raw,t,point,from:point,to:{x:.5,y:.3},moved:.1});r.push({...raw,t,point,from:point,to:point,accepted:false,reason:'immune'});r.push({...raw,t,point,from:point,to:point,kind:'freeze'});
 assert.equal(r.effects.length,5);assert.equal(r.eventsRendered,45);assert.equal(r.effects.filter(x=>x.statusMarker).length,2);
 r.push({type:'death',targetId:'e',t:.5});r.update(0);assert.equal(r.effects.some(x=>x.statusMarker),false);
});
test('world shake uses fixed clip before translated Canvas/WebGL composite, pause and clear remove offset, source fields unchanged',async()=>{
 const {r,calls}=mk();await r.setScene(scene);r.setShakeStrength('strong');
 const e={type:'bossEnter',t:0,actorId:'e',targetId:'e',actor:{id:'e',kind:'boss',team:'enemy',x:.4,y:.3},point:{x:.4,y:.3}};
 const source=JSON.stringify(e);r.push(e);calls.length=0;r.render();
 // World-fixed square clipping precedes the translation, hence the HUD DOM
 // and canvas/letterbox bounds never move; spriteBatch uses same host matrix.
 const clip=calls.findIndex(c=>c[0]==='clip'),translations=calls.map((c,i)=>[c,i]).filter(([c])=>c[0]==='translate');
 assert(clip>=0&&translations[0][1]<clip);assert(translations[1][1]>clip);assert(translations[1][0].slice(1).some(x=>x!==0));
 assert.equal(JSON.stringify(e),source);assert.equal(r.actors.get('e').x,.4);
 r.stop();assert.equal(r.getStats().shake.activeLevel,0);r.setShakeStrength('off');r.setShakeStrength('light');assert.equal(r.getStats().shake.activeLevel,0);
 r.clear();assert.equal(r.getStats().shake.count,0);
});
