// Isolated city prototype; no player progression or authoritative save integration.
import {MAPS} from './maps.mjs';
import {CITY_TILE_QUALITY} from './tile-quality.mjs';
import {ACADEMY_MAPS} from '../academies/maps.mjs';
const WORKSHOP_MAPS=[...MAPS,...ACADEMY_MAPS];
import {CHARACTERS} from './characters.mjs';
import {Movement} from './movement.mjs';
import {CityEnvironment,CityAudio,CITY_BGM_CHOICES} from './environment.mjs';
import {SpriteBank} from './sprite-bank.mjs';
import {createCityUI} from './ui.mjs';
import {presentationPreferences} from '../audio/preferences.mjs';
import {canEnterCityHall,cityStoryStatus,consumeCityReturn} from '../story/city-bridge.mjs';
const WORLD_SCALE=.78; // Fixed for both maps and all devices; not a zoom control.
const STORAGE='wandao.development-center.city.stage4.v1';
const LEGACY='wandao.development-center.city.stage3.v1';
const initial={mapId:'radial',gender:'male',size:80,density:'rich',time:'day',weather:'clear',autoDay:true,autoWeather:true,bgmMode:'auto',audio:'ambient',shortcut:'route',mapMode:'route',returnMode:'door',immersive:false};
const read=key=>{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function normalizeConfig(x={}){
 const out={...initial};
 const choices={gender:['male','female'],time:['dawn','day','dusk','night'],weather:['clear','cloud','rain'],bgmMode:CITY_BGM_CHOICES.map(c=>c[0])};
 for(const [k,arr] of Object.entries(choices))if(arr.includes(x[k]))out[k]=x[k];
 for(const k of ['autoDay','autoWeather'])if(typeof x[k]==='boolean')out[k]=x[k];
 return out;
}
class ImageCache {
 constructor(assetURL,limit=24,decode=false){this.assetURL=assetURL;this.decode=decode;this.limit=limit;this.items=new Map();this.token=0;this.errors=[];this.disposed=false;}
 get(path){if(!path||this.disposed)return null;let rec=this.items.get(path);if(rec){rec.last=performance.now();return rec.loaded?rec.image:null}
  const image=new Image();const token=this.token;rec={image,last:performance.now(),loaded:false,failed:false};this.items.set(path,rec);
  image.onload=async()=>{if(this.decode&&typeof image.decode==='function'){try{await image.decode()}catch{if(!this.disposed&&token===this.token&&this.items.get(path)===rec){rec.failed=true;this.errors.push(path)}return}}if(!this.disposed&&token===this.token&&this.items.get(path)===rec){rec.loaded=true;image.onload=image.onerror=null;}};
  image.onerror=()=>{if(!this.disposed&&token===this.token&&this.items.get(path)===rec){rec.failed=true;this.errors.push(path);image.onload=image.onerror=null;}};
  image.src=this.assetURL(path);return null;
 }
 trim(pinned=new Set()){const cold=[...this.items].filter(([k])=>!pinned.has(k)).sort((a,b)=>a[1].last-b[1].last);while(this.items.size>this.limit&&cold.length){const [k,r]=cold.shift();r.image.onload=r.image.onerror=null;r.image.src='';this.items.delete(k)}}
 clear(){this.token++;for(const r of this.items.values()){r.image.onload=r.image.onerror=null;r.image.src=''}this.items.clear();this.errors=[];}
 dispose(){this.disposed=true;this.clear()}
 stats(){let loaded=0,bytes=0,pending=0;for(const r of this.items.values()){if(r.loaded){loaded++;bytes+=r.image.naturalWidth*r.image.naturalHeight*4}else if(!r.failed)pending++}return {total:this.items.size,loaded,pending,decodedBytes:bytes,errors:[...this.errors]}}
}
export function createCityWorkshop({container,repoBase,assetBase,releaseInfo}){
 const current=read(STORAGE),legacy=read(LEGACY),saved=current||legacy||{};
 const returning=consumeCityReturn();
 let config=normalizeConfig(current?.config||{gender:legacy?.config?.gender}), map=returning?MAPS[0]:(WORKSHOP_MAPS.find(m=>m.id===current?.mapId)||MAPS[0]);
 const positions={...(current?.positions||{})};if(current?.mapId&&current.position)positions[current.mapId]=current.position;
 // A replaced map may retain its ID but not coordinate meaning; reset only
 // stale academy positions, keeping the main city and other settings intact.
 const mapRevisions={...(current?.mapRevisions||{})};
 for(const m of WORKSHOP_MAPS)if(m.revision&&mapRevisions[m.id]!==m.revision){delete positions[m.id];mapRevisions[m.id]=m.revision;}
 config.mapId=map.id;
 const doorAllowed=id=>map.kind==='academy'?map.doors.some(d=>d.id===id):canEnterCityHall(id);
 const assetURL=path=>new URL(path.replace(/^\//,''),/^(assets\/main-city\/|assets\/academies\/)/.test(path)?repoBase:assetBase).href;
 const prefsStore=presentationPreferences();
 let prefs=prefsStore.get(),feature=null,disposed=false,hidden=document.hidden,raf=0,last=0,saveAt=0,uiAt=0,entryCount=0,returnCount=0,gesture=null,animationTime=0,travel=0,travelSeconds=0,returnPos=null,viewport={width:1,height:1,dpr:1},camera={x:0,y:0,scale:1,width:1,height:1},frames=[],ready=false;
 let spriteReady=false,pendingGender=null,spriteToken=0,spriteDraws=0,spriteFallbacks=0;
 const movement=new Movement(map,{radius:8,onEnter:door=>enterFeature(door,'route')});
 const returnDoor=map.doors.find(d=>d.id===returning?.hall);
 let openReturningLibrary=returnDoor?.id==='library';
 const previousPosition=positions[map.id]||{};
 movement.restore(returnDoor?{x:returnDoor.x,y:returnDoor.y,direction:previousPosition.direction||'down'}:previousPosition);
 const env=new CityEnvironment({assetBase,repoBase}),audio=new CityAudio({assetBase,repoBase});
 for(const k of ['density','time','weather','autoDay','autoWeather'])env.set(k,config[k]);
 audio.setSelection(config.bgmMode);audio.setPrefs(prefs);void audio.prepare();
 let tiles=new ImageCache(assetURL,10),quality='lossless',pendingQuality=null,qualityError='',qualitySwitchMs=null;
 const sprites=new SpriteBank(assetURL);
 const clearPendingQuality=()=>{pendingQuality?.cache.dispose();pendingQuality=null};
 function chooseQuality(id){if(map.id!=='radial'||feature||!CITY_TILE_QUALITY[id])return;clearPendingQuality();qualityError='';if(id!==quality)pendingQuality={id,cache:new ImageCache(assetURL,10,true),started:performance.now()};updateUI();render();}
 const qualityStatus=()=>({active:quality,pending:pendingQuality?.id??null,error:qualityError,switchMs:qualitySwitchMs,bytes:CITY_TILE_QUALITY[quality].bytes,reduction:1-CITY_TILE_QUALITY[quality].bytes/CITY_TILE_QUALITY.lossless.bytes});
 function save(force=false){const now=performance.now();if(!force&&now-saveAt<1000)return;saveAt=now;positions[map.id]=movement.snapshot();try{localStorage.setItem(STORAGE,JSON.stringify({mapId:map.id,position:positions[map.id],positions,mapRevisions,config:{...config,time:env.config.time,weather:env.config.weather,immersive:false}}))}catch{}}
 async function switchGender(v){
  if(!CHARACTERS[v]||disposed)return;
  const token=++spriteToken;pendingGender=v;updateUI();
  const ok=await sprites.activate(v);
  if(disposed||token!==spriteToken)return;
  pendingGender=null;
  if(ok){config={...config,gender:v};spriteReady=true;save(true);render();updateUI();startLoop();
   if(openReturningLibrary){openReturningLibrary=false;enterFeature(returnDoor,'story-return');ui.openReviewPage?.();}
  }
  else{render();updateUI()}
 }
 function switchMap(id){
  const next=WORKSHOP_MAPS.find(m=>m.id===id);if(!next||next===map||disposed)return false;
  if(feature)leaveFeature();pressedEnd();movement.cancel();positions[map.id]=movement.snapshot();
  map=next;config={...config,mapId:map.id};movement.setMap(map,positions[map.id]);clearPendingQuality();quality='lossless';qualityError='';qualitySwitchMs=null;tiles.dispose();tiles=new ImageCache(assetURL,10);ready=false;
  travel=0;travelSeconds=0;centerCamera(true);save(true);render();updateUI();startLoop();return true;
 }
 function set(k,v){if(disposed)return;
  if(k==='mapId'){switchMap(v);return;}
  if(k==='tileQuality'){chooseQuality(v);return;}
  if(['music','sfx','muted'].includes(k)){prefs=prefsStore.set({[k]:k==='muted'?!!v:Number(v)});audio.setPrefs(prefs);updateUI();return}
  if(k==='gender'){if(v!==config.gender||pendingGender)void switchGender(v);return}
  if(!['time','weather','autoDay','autoWeather','bgmMode','immersive'].includes(k))return;
  if(['autoDay','autoWeather','immersive'].includes(k))v=!!v;
  if(k==='bgmMode'){if(!CITY_BGM_CHOICES.some(c=>c[0]===v))return;audio.setSelection(v)}
  if(['time','weather','autoDay','autoWeather'].includes(k)&&!env.set(k,v))return;
  config={...config,[k]:v};
  if(k==='immersive')container.closest('#city-view')?.classList.toggle('city-immersive-view',v);
  save(true);render();updateUI();
 }
 function enterFeature(door,mode){if(!door||feature||disposed||!spriteReady)return;if(!doorAllowed(door.id)){movement.cancel();ui.showHallClosed();updateUI();return;}returnPos={x:door.x,y:door.y,direction:movement.direction};pressedEnd();movement.cancel();feature={...door,mode};entryCount++;save(true);stopLoop();env.pause();audio.setCityVisible(false);ui.showFeature(feature);updateUI();}
 function leaveFeature(){if(!feature)return;let dest=returnPos||{x:feature.x,y:feature.y,direction:movement.direction};movement.cancel();movement.restore(dest);feature=null;returnPos=null;returnCount++;ui.hideFeature();centerCamera(true);if(!hidden){env.resume();audio.resume()}audio.setCityVisible(true);save(true);updateUI();startLoop();}
 function goDoor(id){if(feature||hidden||!spriteReady)return false;if(!doorAllowed(id)){ui.showHallClosed();return false;}const door=map.doors.find(d=>d.id===id);if(!door)return false;return movement.goDoor(id)}
 function reset(){if(feature)leaveFeature();pressedEnd();movement.cancel();movement.restore({x:map.start.x,y:map.start.y,direction:'down'});travel=0;travelSeconds=0;centerCamera(true);save(true);updateUI();}
 const ui=createCityUI(container,{onChange:set,onDoor:goDoor,onMap:id=>{if(!spriteReady||!doorAllowed(id))return false;ui.setMapOpen?.(false);const d=map.doors.find(d=>d.id===id);return d?(map.kind==='academy'?movement.goDoor(id):movement.goTo(d.x,d.y)):false},onEnterNear:()=>{const door=movement.nearDoor();return door&&doorAllowed(door.id)?movement.enterNear():false},onReturn:leaveFeature,onMapSwitch:switchMap,onReset:reset,onImmersive:v=>set('immersive',v),bgmChoices:CITY_BGM_CHOICES,assetURL});
 const canvas=ui.canvas,ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)throw new Error('此裝置無法建立Canvas 2D');
 canvas.classList.add('city-canvas');canvas.style.touchAction='none';canvas.tabIndex=0;
 function resize(){const w=Math.max(1,Math.round(canvas.clientWidth)),h=Math.max(1,Math.round(canvas.clientHeight)),dpr=Math.min(2,window.devicePixelRatio||1);
  if(w===viewport.width&&h===viewport.height&&dpr===viewport.dpr)return;
  viewport={width:w,height:h,dpr};canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);centerCamera(true);render();
 }
 function centerCamera(snap=false,dt=0){const scale=WORLD_SCALE,w=viewport.width/scale,h=viewport.height/scale;const tx=map.width<w?(map.width-w)/2:clamp(movement.pos.x-w/2,0,map.width-w),ty=map.height<h?(map.height-h)/2:clamp(movement.pos.y-h/2,0,map.height-h);let blend=snap?1:1-Math.exp(-dt/0.075);camera={x:camera.x+(tx-camera.x)*blend,y:camera.y+(ty-camera.y)*blend,scale,width:w,height:h};if(Math.abs(camera.x-tx)>27)camera.x=tx+Math.sign(camera.x-tx)*27;if(Math.abs(camera.y-ty)>27)camera.y=ty+Math.sign(camera.y-ty)*27}
 function drawMap(){const pinned=new Set(),w=camera.width,h=camera.height;let visible=0,loaded=0;
  let rects=map.id==='radial'?CITY_TILE_QUALITY[quality].tiles:(map.tiles?.length?map.tiles:[{path:map.background,x:0,y:0,w:map.width,h:map.height}]);
  // Visible tiles only, plus a narrow prefetch margin, not the whole decompressed map.
  const intersect=(r,b=0)=>r.x+r.w>=camera.x-b&&r.x<=camera.x+w+b&&r.y+r.h>=camera.y-b&&r.y<=camera.y+h+b;
  // Decode only the candidate viewport and its ordinary nearby prefetch.
  // Commit the entire visible set in one render; never mix quality grades.
  if(pendingQuality&&map.id==='radial'){const p=pendingQuality,rs=CITY_TILE_QUALITY[p.id].tiles,active=rs.filter(r=>intersect(r)),near=rs.filter(r=>!intersect(r)&&intersect(r,100)).slice(0,2);
   const loaded=[...active,...near].map(r=>p.cache.get(r.path));
   if(p.cache.errors.length){qualityError='切片載入失敗，保留目前畫質';clearPendingQuality();}
   else if(active.length&&loaded.every(Boolean)){const old=tiles;tiles=p.cache;quality=p.id;qualitySwitchMs=performance.now()-p.started;pendingQuality=null;rects=rs;old.dispose();}
  }
  for(const r of rects){if(!intersect(r))continue;visible++;pinned.add(r.path);const image=tiles.get(r.path);if(image){loaded++;const k=camera.scale,d=viewport.dpr,px=v=>Math.round(v*d)/d;const x=px((r.x-camera.x)*k),y=px((r.y-camera.y)*k),right=px((r.x+r.w-camera.x)*k),bottom=px((r.y+r.h-camera.y)*k);ctx.drawImage(image,x,y,right-x,bottom-y)}}
  let next=0;for(const r of rects){if(next>=2||pinned.has(r.path)||!intersect(r,100))continue;pinned.add(r.path);tiles.get(r.path);next++;}
  ready=visible>0&&visible===loaded;tiles.trim(pinned);
 }
 function worldScreen(x,y){return {x:(x-camera.x)*camera.scale,y:(y-camera.y)*camera.scale}}
 function markerScreen(door,near=movement.nearDoor()){const p=worldScreen(door.x,door.y),hero=worldScreen(movement.pos.x,movement.pos.y);const overlap=Math.abs(p.x-hero.x)<36&&Math.abs((p.y-23)-(hero.y-config.size/2))<config.size/2+20;return {x:p.x,y:p.y-((near?.id===door.id||overlap)?config.size+27:23)}}
 function render(){if(!ctx||disposed||feature||hidden||viewport.width<=1)return;
  const {width:w,height:h,dpr}=viewport;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#172b32';ctx.fillRect(0,0,w,h);
  drawMap();
  env.draw(ctx,{width:w,height:h},{...camera,worldToScreen:worldScreen},map);
  const ch=CHARACTERS[config.gender]||CHARACTERS.male;const dir=ch.frames[movement.direction]||ch.frames.down;const list=movement.moving?dir.walk:dir.idle;
  const idx=Math.floor(animationTime*(movement.moving?9*movement.speed/112:2))%list.length;
  const path=list[idx]||list[0],img=spriteReady?sprites.get(path):null;const {x,y}=worldScreen(movement.pos.x,movement.pos.y);const size=config.size/(ch.visibleHeight||110);
  // No placeholder dot: initial UI waits for complete decode; during any
  // transient miss, use the last valid sprite, never a geometric stand-in.
  if(img){ctx.save();ctx.fillStyle='rgba(12,18,28,.32)';ctx.beginPath();ctx.ellipse(x,y-1,10,4,0,0,Math.PI*2);ctx.fill();
   ctx.drawImage(img,x-ch.footX*size,y-ch.footY*size,ch.width*size,ch.height*size);ctx.restore();spriteDraws++}
  else if(spriteReady)spriteFallbacks++;
  // World marker layer stays outside night/rain tint and is independently clickable.
  const near=movement.nearDoor();for(const door of map.doors){const {x:dx,y:dy}=markerScreen(door,near);
   if(dx<-32||dy<-56||dx>w+32||dy>h+56)continue;
   ctx.save();ctx.translate(dx,dy);ctx.shadowColor='#19231a';ctx.shadowBlur=5;ctx.fillStyle=!doorAllowed(door.id)?'#3d4348':near?.id===door.id?'#fff0af':'#25323a';ctx.strokeStyle='#e8d5a1';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(-16,-16,32,32,9);ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.font='17px system-ui';ctx.fillStyle=near?.id===door.id?'#332c17':'#ffe6a3';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(!doorAllowed(door.id)?'🔒':door.icon||'✦',0,0);
   if(near?.id===door.id){ctx.font='bold 13px system-ui';const tw=ctx.measureText(door.label).width+16;ctx.fillStyle='rgba(22,31,38,.94)';ctx.beginPath();ctx.roundRect(-tw/2,-43,tw,21,6);ctx.fill();ctx.fillStyle='#fff3c8';ctx.fillText(door.label,0,-32);}
   ctx.restore();
  }
  if(!ready||!spriteReady){ctx.fillStyle='rgba(16,27,31,.82)';ctx.fillRect(12,12,146,30);ctx.fillStyle='#f4e7bf';ctx.font='13px system-ui';ctx.fillText((tiles.errors.length||sprites.errors.length)?'素材載入失敗，請重載':(!spriteReady?'載入角色完整影格…':'載入場景圖層…'),22,32)}
 }
 function stats(){const n=frames.length,sort=frames.slice().sort((a,b)=>a-b);return {position:{...movement.pos},direction:movement.direction,moving:movement.moving,path:movement.path.map(p=>({...p})),near:movement.nearDoor(),feature:feature&&{...feature},storyBridge:cityStoryStatus(),config:{...config,...env.config},mapId:map.id,resources:{tiles:tiles.stats(),sprites:sprites.stats()},frames:{samples:n,p50:n?sort[Math.floor(n*.5)]:0,p95:n?sort[Math.min(n-1,Math.floor(n*.95))]:0,long:n?frames.filter(v=>v>50).length/n:0,travel,distance:travel,elapsed:travelSeconds,fps:n?1000/(frames.reduce((a,b)=>a+b,0)/n):0,tiles:tiles.stats().loaded},audio:audio.getStatus?.(),paused:!!feature||hidden,viewport:{...viewport},camera:{...camera},doors:map.doors.map(d=>({...d})),entryCount,returnCount,appearance:ui.getAppearanceStats?.(),ready:ready&&spriteReady,spriteReady,pendingGender,spriteDraws,spriteFallbacks,speed:movement.speed,tileQuality:map.id==='radial'?qualityStatus():null}}
 function updateUI(){ui.update({maps:WORKSHOP_MAPS,map,position:{...movement.pos},direction:movement.direction,near:movement.nearDoor(),metrics:stats().frames,prefs,audio:audio.getStatus(),config:{...config,...env.config,pendingGender},tileQuality:map.id==='radial'?qualityStatus():null,feature});}
 function tick(ts){raf=0;if(disposed||hidden||feature)return;let delta=last?ts-last:16.667;last=ts;const dt=delta>250?0:delta/1000;if(delta>0&&delta<1000){frames.push(delta);if(frames.length>600)frames.shift()}
  const p={...movement.pos};for(let remain=dt;remain>1e-6&&!feature;){const slice=Math.min(.05,remain);movement.tick(slice);remain-=slice;}const step=Math.hypot(movement.pos.x-p.x,movement.pos.y-p.y);travel+=step;if(step>.001)travelSeconds+=dt;if(feature)return;
  animationTime+=dt;env.update(dt,movement.moving);audio.setMoving(movement.moving);audio.setWeather?.(env.config.weather);audio.update?.(dt);centerCamera(false,dt);render();
  if(ts-uiAt>160){uiAt=ts;updateUI()}if(movement.moving)save();
  raf=requestAnimationFrame(tick);
 }
 function startLoop(){if(!disposed&&!hidden&&!feature&&!raf){last=0;raf=requestAnimationFrame(tick)}}
 function stopLoop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
 function localPoint(e){const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
 function pressedEnd(){if(gesture){try{if(canvas.hasPointerCapture(gesture.id))canvas.releasePointerCapture(gesture.id)}catch{}gesture=null}movement.stopManual();}
 function down(e){if(feature||hidden||disposed||!spriteReady||gesture||e.button>0)return;e.preventDefault();const p=localPoint(e);gesture={id:e.pointerId,start:p,drag:false};movement.cancel();try{canvas.setPointerCapture(e.pointerId)}catch{}}
 function move(e){if(!gesture||e.pointerId!==gesture.id)return;e.preventDefault();const p=localPoint(e),dx=p.x-gesture.start.x,dy=p.y-gesture.start.y,dist=Math.hypot(dx,dy);if(dist>=10)gesture.drag=true;if(gesture.drag){if(dist<6)movement.setManual(0,0);else movement.setManual(dx,dy);}}
 function up(e){if(!gesture||gesture.id!==e.pointerId)return;e.preventDefault();const was=gesture.drag,p=localPoint(e);pressedEnd();if(!was){const x=p.x/camera.scale+camera.x,y=p.y/camera.scale+camera.y;const n=movement.nearDoor();const door=map.doors.find(d=>{const m=markerScreen(d,n),foot=worldScreen(d.x,d.y);return Math.hypot(p.x-m.x,p.y-m.y)<=24||Math.hypot(p.x-foot.x,p.y-foot.y)<=22});if(door)goDoor(door.id);else movement.goTo(x,y);}save(true);updateUI();}
 function cancel(e){if(gesture&&e.pointerId===gesture.id){pressedEnd();movement.cancel();save(true)}}
 function visibility(){hidden=document.hidden;if(hidden){pressedEnd();movement.cancel();save(true);stopLoop();env.pause();audio.pause()}else {audio.resume();if(!feature){env.resume();centerCamera(true);startLoop()}}}
 // Touch pointerdown is NOT a user-activation event on iOS. Capture the
 // trusted release/click even when the canvas suppresses the following click.
 // Mouse pointerdown and keyboard activation are still supported.
 const audioGestures=['pointerdown','pointerup','touchend','click','keydown'];
 const unlockOnInteraction=e=>{
  if(!e.isTrusted||hidden||disposed||!audio.needsUnlock())return;
  // Keep the fallback button stable through the full click; otherwise a
  // successful release could remove the target before its synthesized click.
  if(e.target?.closest?.('.city-audio-unlock')&&e.type!=='click')return;
  if(e.type==='pointerdown'&&e.pointerType!=='mouse')return;
  if(e.type==='pointerup'&&e.pointerType==='mouse')return;
  if(e.type==='keydown'&&(e.repeat||e.key==='Escape'||e.key==='Tab'))return;
  void audio.unlock().then(()=>{if(!disposed)updateUI()});
 };
 for(const type of audioGestures)container.addEventListener(type,unlockOnInteraction,true);
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',cancel);canvas.addEventListener('lostpointercapture',cancel);
 document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',savePage);function savePage(){save(true)}
 const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(canvas);
 resize();centerCamera(true);updateUI();startLoop();void switchGender(config.gender);
 return {getStats:stats,dispose(){if(disposed)return;disposed=true;save(true);stopLoop();pressedEnd();movement.cancel();env.dispose();audio.dispose();clearPendingQuality();tiles.dispose();sprites.dispose();resizeObserver.disconnect();for(const type of audioGestures)container.removeEventListener(type,unlockOnInteraction,true);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',savePage);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',cancel);canvas.removeEventListener('lostpointercapture',cancel);container.closest('#city-view')?.classList.remove('city-immersive-view');ui.dispose();}}
}
