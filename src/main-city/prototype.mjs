import {createFormalVisualController,relevantLayer} from './visual-world.mjs';
// Isolated city prototype; no player progression or authoritative save integration.
import {MAPS} from './maps.mjs';
import {ACADEMY_MAPS} from '../academies/maps.mjs';
const WORKSHOP_MAPS=[...MAPS,...ACADEMY_MAPS];
import {CHARACTERS} from './characters.mjs';
import {Movement} from './movement.mjs';
import {goToExactPoint} from '../academies/points.mjs';
import {CityEnvironment,CityAudio,CITY_BGM_CHOICES} from './environment.mjs';
import {SpriteBank} from './sprite-bank.mjs';
import {createCityUI} from './ui.mjs';
import {presentationPreferences,createPresentationPreferences} from '../audio/preferences.mjs';
import {TASK_MARKERS} from '../exploration/task-guidance.mjs';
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
 constructor(assetURL,limit=24,onReady=null){this.assetURL=assetURL;this.limit=limit;this.onReady=onReady;this.items=new Map();this.token=0;this.errors=[];this.disposed=false;}
 get(path){if(!path||this.disposed)return null;let rec=this.items.get(path);if(rec){rec.last=performance.now();return rec.loaded?rec.image:null}
  const image=new Image();const token=this.token;rec={image,last:performance.now(),loaded:false,failed:false};this.items.set(path,rec);
  image.onload=()=>{if(!this.disposed&&token===this.token&&this.items.get(path)===rec){rec.loaded=true;image.onload=image.onerror=null;this.onReady?.();}};
  image.onerror=()=>{if(!this.disposed&&token===this.token&&this.items.get(path)===rec){rec.failed=true;this.errors.push(path);image.onload=image.onerror=null;}};
  image.src=this.assetURL(path);return null;
 }
 trim(pinned=new Set()){const cold=[...this.items].filter(([k])=>!pinned.has(k)).sort((a,b)=>a[1].last-b[1].last);while(this.items.size>this.limit&&cold.length){const [k,r]=cold.shift();r.image.onload=r.image.onerror=null;r.image.src='';this.items.delete(k)}}
 clear(){this.token++;for(const r of this.items.values()){r.image.onload=r.image.onerror=null;r.image.src=''}this.items.clear();this.errors=[];}
 dispose(){this.disposed=true;this.clear()}
 stats(){let loaded=0,bytes=0,pending=0;for(const r of this.items.values()){if(r.loaded){loaded++;bytes+=r.image.naturalWidth*r.image.naturalHeight*4}else if(!r.failed)pending++}return {total:this.items.size,loaded,pending,decodedBytes:bytes,errors:[...this.errors]}}
}
export function createCityWorkshop({container,repoBase,assetBase,releaseInfo,inspection=null,exploration=null,visualPrototype=null,isolatedPresentation=false}){
 const workshopMaps=inspection?ACADEMY_MAPS:WORKSHOP_MAPS;
 const current=inspection||exploration||isolatedPresentation?null:read(STORAGE),legacy=inspection||exploration||isolatedPresentation?null:read(LEGACY),saved=current||legacy||{};
 let config=normalizeConfig(current?.config||{gender:exploration?.gender??legacy?.config?.gender}), map=(workshopMaps.find(m=>m.id===(exploration?.location?.mapId??inspection?.mapId??current?.mapId))||workshopMaps[0]);
 let inspectionPoints=[],showInspectionPoints=true,selectedInspectionId=null;
 let externalSuspended=!!exploration?.suspended,externalMusic=false,worldNpcs=[],taskSiteMarkers=[],npcApproach=null,pointApproach=null,pausedIntent=null,lastExplPose=null,explMoving=false;
 const positions={...(current?.positions||{})};if(current?.mapId&&current.position)positions[current.mapId]=current.position;
 // A replaced map may retain its ID but not coordinate meaning; reset only
 // stale academy positions, keeping the main city and other settings intact.
 const mapRevisions={...(current?.mapRevisions||{})};
 for(const m of workshopMaps)if(m.revision&&mapRevisions[m.id]!==m.revision){delete positions[m.id];mapRevisions[m.id]=m.revision;}
 config.mapId=map.id;
 if(visualPrototype)config={...config,time:'day',weather:'clear',autoDay:false,autoWeather:false,density:'fixed'};
 const doorAllowed=id=>map.doors.some(d=>d.id===id);
 const assetURL=path=>new URL(path.replace(/^\//,''),/^(assets\/main-city\/|assets\/academies\/)/.test(path)?repoBase:assetBase).href;
 const formalVisual=createFormalVisualController(),visual=visualPrototype??formalVisual;
 const prefsStore=visualPrototype?createPresentationPreferences():presentationPreferences();
 let prefs=prefsStore.get(),feature=null,disposed=false,hidden=document.hidden,raf=0,last=0,saveAt=0,uiAt=0,entryCount=0,returnCount=0,gesture=null,animationTime=0,travel=0,travelSeconds=0,returnPos=null,viewport={width:1,height:1,dpr:1},camera={x:0,y:0,scale:1,width:1,height:1},frames=[],ready=false;
 let spriteReady=false,pendingGender=null,spriteToken=0,spriteDraws=0,spriteFallbacks=0;
 const movement=new Movement(map,{radius:8,onEnter:door=>enterFeature(door,'route')});
 const previousPosition=exploration?.location??positions[map.id]??{};
 const initiallyRestored=movement.restore(previousPosition);
 if(exploration&&!initiallyRestored)throw new Error('探索存檔座標無法在正式地圖安全還原');
 const env=new CityEnvironment({assetBase,repoBase}),audio=visualPrototype?{setSelection(){},setPrefs(){},prepare(){},needsUnlock(){return false},setMoving(){},setWeather(){},update(){},pause(){},resume(){},setCityVisible(){},setExternalMusicActive(){},getStatus(){return {mode:'visual-only',needsUnlock:false,muted:true,metrics:{trackStarts:0}}},dispose(){}}:new CityAudio({assetBase,repoBase});
 for(const k of ['density','time','weather','autoDay','autoWeather'])env.set(k,config[k]);
 audio.setSelection(config.bgmMode);audio.setPrefs(prefs);void audio.prepare();
 const redrawSuspended=()=>{if(externalSuspended&&!hidden&&!feature&&!disposed)render(true);};
 const tiles=new ImageCache(assetURL,10,redrawSuspended),sprites=new SpriteBank(assetURL),npcImages=new ImageCache(assetURL,6,redrawSuspended);
 function save(force=false){if(inspection||isolatedPresentation)return;const now=performance.now();if(!force&&now-saveAt<1000)return;saveAt=now;if(exploration){
  if(externalSuspended||disposed)return;const pose={mapId:map.id,...movement.snapshot()};const key=JSON.stringify(pose);if(key!==lastExplPose){lastExplPose=key;exploration.onPose?.(pose)}return;
 }positions[map.id]=movement.snapshot();try{localStorage.setItem(STORAGE,JSON.stringify({mapId:map.id,position:positions[map.id],positions,mapRevisions,config:{...config,time:env.config.time,weather:env.config.weather,immersive:false}}))}catch{}}
 async function switchGender(v){
  if(!CHARACTERS[v]||disposed)return;
  const token=++spriteToken;pendingGender=v;updateUI();
  const ok=await sprites.activate(v);
  if(disposed||token!==spriteToken)return;
  pendingGender=null;
  if(ok){config={...config,gender:v};spriteReady=true;save(true);render();updateUI();startLoop();
  }
  else{render();updateUI()}
 }
 function switchMap(id){
  if(exploration){if(externalSuspended||disposed)return false;save(true);exploration.onTravel?.(id);return true;}
  const next=workshopMaps.find(m=>m.id===id);if(!next||next===map||disposed)return false;
  if(feature)leaveFeature();pressedEnd();movement.cancel();positions[map.id]=movement.snapshot();
  map=next;inspectionPoints=[];selectedInspectionId=null;config={...config,mapId:map.id};movement.setMap(map,positions[map.id]);tiles.clear();ready=false;inspection?.onMap?.(map.id);
  travel=0;travelSeconds=0;centerCamera(true);save(true);render();updateUI();startLoop();return true;
 }
 function applyLocation(location){
  if(!exploration||disposed)return false;
  const next=workshopMaps.find(m=>m.id===location?.mapId);if(!next)return false;
  const changed=next!==map;const probe=changed?new Movement(next,{radius:8}):movement;
  if(!probe.isLegal(location.x,location.y))return false;
  pressedEnd();movement.cancel();npcApproach=null;pointApproach=null;pausedIntent=null;
  if(changed){map=next;config={...config,mapId:map.id};movement.setMap(map,location);tiles.clear();npcImages.clear();worldNpcs=[];taskSiteMarkers=[];syncTaskMap();ready=false;}
  else movement.restore(location);
  lastExplPose=JSON.stringify({mapId:map.id,...movement.snapshot()});
  travel=0;travelSeconds=0;centerCamera(true);render();updateUI();startLoop();return true;
 }
 function cancelNavigation(){pausedIntent=null;pressedEnd();movement.cancel();npcApproach=null;pointApproach=null;}
 function setSuspended(value,{music=false,preserveIntent=false}={}){
  if(!exploration||disposed)return;
  value=!!value;music=!!music&&value;
  if(value&&!externalSuspended){
   save(true);const end=movement.path.at(-1);
   pausedIntent=preserveIntent&&end?{mapId:map.id,npc:npcApproach?.id??null,door:movement.intent??null,point:{x:end.x,y:end.y},...(pointApproach?{taskPoint:pointApproach}: {})}:null;
   pressedEnd();movement.cancel();npcApproach=null;pointApproach=null;
  }else if(value&&!preserveIntent)pausedIntent=null;
  if(value===externalSuspended&&music===externalMusic)return;
  externalSuspended=value;externalMusic=music;audio.setExternalMusicActive(music);audio.setCityVisible(!value);
  if(value){stopLoop();env.pause();}
  else if(!hidden){env.resume();centerCamera(true);render();updateUI();startLoop();
   const intent=pausedIntent;pausedIntent=null;
   if(intent?.mapId===map.id){if(intent.npc)goNpc(intent.npc);else if(intent.door)goDoor(intent.door);else if(intent.taskPoint)goWorldPoint(intent.taskPoint);else goToExactPoint(movement,{...intent.point,mapId:map.id});}
  }
 }
 function goNpc(id){
  if(!exploration||externalSuspended||hidden||disposed||!spriteReady)return false;
  const n=worldNpcs.find(row=>row.id===id);if(!n)return false;
  pressedEnd();movement.cancel();npcApproach=null;pointApproach=null;
  const near=(p)=>Math.hypot(p.x-n.x,p.y-n.y)<=42&&movement._clear(p,n);
  if(near(movement.pos)&&Math.hypot(movement.pos.x-n.x,movement.pos.y-n.y)>=20){save(true);exploration.onNpc?.(n,{mapId:map.id,...movement.snapshot()});return true;}
  const candidates=[[32,0],[-32,0],[0,32],[0,-32],[24,24],[-24,24],[24,-24],[-24,-24],[26,0],[-26,0],[0,26],[0,-26]].map(([dx,dy])=>({x:n.x+dx,y:n.y+dy})).filter(p=>movement.isLegal(p.x,p.y)&&near(p)).sort((a,b)=>Math.hypot(a.x-movement.pos.x,a.y-movement.pos.y)-Math.hypot(b.x-movement.pos.x,b.y-movement.pos.y));
  for(const dest of candidates){if(movement.goTo(dest.x,dest.y)){
   const end=movement.path.at(-1)??movement.pos;
   if(Math.hypot(end.x-dest.x,end.y-dest.y)<1e-6){npcApproach={id,dest};startLoop();return true;}
   movement.cancel();
  }}
  return false;
 }
 function set(k,v){if(disposed||visualPrototype&&k!=='gender')return;
  if(k==='mapId'){switchMap(v);return;}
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
 function enterFeature(door,mode){if(!door||feature||disposed||externalSuspended||!spriteReady)return;if(exploration){pressedEnd();movement.cancel();npcApproach=null;pointApproach=null;save(true);exploration.onDoor?.(door,{mapId:map.id,...movement.snapshot()},mode);return;}if(!doorAllowed(door.id)){movement.cancel();ui.showHallClosed();updateUI();return;}returnPos={x:door.x,y:door.y,direction:movement.direction};pressedEnd();movement.cancel();feature={...door,mode};entryCount++;save(true);stopLoop();env.pause();audio.setCityVisible(false);ui.showFeature(feature);updateUI();}
 function leaveFeature(){if(!feature)return;let dest=returnPos||{x:feature.x,y:feature.y,direction:movement.direction};movement.cancel();movement.restore(dest);feature=null;returnPos=null;returnCount++;ui.hideFeature();centerCamera(true);if(!hidden){env.resume();audio.resume()}audio.setCityVisible(true);save(true);updateUI();startLoop();}
 function goDoor(id){if(feature||externalSuspended||hidden||!spriteReady)return false;npcApproach=null;pointApproach=null;if(!doorAllowed(id)){ui.showHallClosed();return false;}const door=map.doors.find(d=>d.id===id);if(!door)return false;return movement.goDoor(id)}
 function goWorldPoint(point){if(disposed||externalSuspended||hidden||!spriteReady||point?.mapId!==map.id)return false;pressedEnd();movement.cancel();npcApproach=null;pointApproach=null;const ok=goToExactPoint(movement,point);if(ok){pointApproach={...point};startLoop();}return ok;}
 function syncTaskMap(){if(!exploration?.sharedControls||!ui)return;const npcRows=worldNpcs.filter(n=>TASK_MARKERS[n.marker]).map(n=>({id:n.id,mapId:n.mapId,x:n.x,y:n.y,label:n.name,marker:n.marker,npcId:n.id}));ui.setTaskMarkers([...npcRows,...taskSiteMarkers]);}
 function reset(){if(exploration)return;if(feature)leaveFeature();pressedEnd();movement.cancel();movement.restore({x:map.start.x,y:map.start.y,direction:map.startDirection??'down'});travel=0;travelSeconds=0;centerCamera(true);save(true);updateUI();}
 const ui=createCityUI(container,{exploration:Boolean(exploration),sharedControls:Boolean(exploration?.sharedControls),externalFrame:isolatedPresentation,onChange:set,onDoor:goDoor,onMap:id=>{if(externalSuspended||!spriteReady||!doorAllowed(id))return false;exploration?.onManualNavigate?.();npcApproach=null;pointApproach=null;ui.setMapOpen?.(false);const d=map.doors.find(d=>d.id===id);return d?(exploration?.onNamedNavigate?.({mapId:map.id,doorId:d.id,label:d.label})??(map.kind==='academy'||exploration?.sharedControls?movement.goDoor(id):movement.goTo(d.x,d.y))):false},onTaskMapMarker:r=>{exploration?.onManualNavigate?.();return exploration?.onNamedNavigate?.({mapId:map.id,npcId:r.npcId,point:r.point,doorId:r.doorId,label:r.label??r.point?.name??worldNpcs.find(n=>n.id===r.npcId)?.name??map.doors.find(d=>d.id===r.doorId)?.label})??(r.npcId?goNpc(r.npcId):r.point?goWorldPoint(r.point):goDoor(r.doorId))},onEnterNear:()=>{const door=movement.nearDoor();return door&&doorAllowed(door.id)?movement.enterNear():false},onReturn:leaveFeature,onMapSwitch:switchMap,onReset:reset,onImmersive:v=>set('immersive',v),bgmChoices:CITY_BGM_CHOICES,assetURL});
 const canvas=ui.canvas,ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)throw new Error('此裝置無法建立Canvas 2D');
 canvas.classList.add('city-canvas');canvas.style.touchAction='none';canvas.tabIndex=0;
 function resize(){const w=Math.max(1,Math.round(canvas.clientWidth)),h=Math.max(1,Math.round(canvas.clientHeight)),dpr=Math.min(2,window.devicePixelRatio||1);
  if(w===viewport.width&&h===viewport.height&&dpr===viewport.dpr)return;
  viewport={width:w,height:h,dpr};canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);centerCamera(true);render(externalSuspended);
 }
 function centerCamera(snap=false,dt=0){const scale=WORLD_SCALE,w=viewport.width/scale,h=viewport.height/scale;const tx=map.width<w?(map.width-w)/2:clamp(movement.pos.x-w/2,0,map.width-w),ty=map.height<h?(map.height-h)/2:clamp(movement.pos.y-h/2,0,map.height-h);let blend=snap?1:1-Math.exp(-dt/0.075);camera={x:camera.x+(tx-camera.x)*blend,y:camera.y+(ty-camera.y)*blend,scale,width:w,height:h};if(Math.abs(camera.x-tx)>27)camera.x=tx+Math.sign(camera.x-tx)*27;if(Math.abs(camera.y-ty)>27)camera.y=ty+Math.sign(camera.y-ty)*27}
 function drawMap(){const pinned=new Set(),w=camera.width,h=camera.height;let visible=0,loaded=0;
  const rects=map.tiles?.length?map.tiles:[{path:map.background,x:0,y:0,w:map.width,h:map.height}];
  // Visible tiles only, plus a narrow prefetch margin, not the whole decompressed map.
  const intersect=(r,b=0)=>r.x+r.w>=camera.x-b&&r.x<=camera.x+w+b&&r.y+r.h>=camera.y-b&&r.y<=camera.y+h+b;
  for(const r of rects){if(!intersect(r))continue;visible++;pinned.add(r.path);const image=tiles.get(r.path);if(image){loaded++;const k=camera.scale,d=viewport.dpr,px=v=>Math.round(v*d)/d;const x=px((r.x-camera.x)*k),y=px((r.y-camera.y)*k),right=px((r.x+r.w-camera.x)*k),bottom=px((r.y+r.h-camera.y)*k);ctx.drawImage(image,x,y,right-x,bottom-y)}}
  let next=0;for(const r of rects){if(next>=2||pinned.has(r.path)||!intersect(r,100))continue;pinned.add(r.path);tiles.get(r.path);next++;}
  ready=visible>0&&visible===loaded;tiles.trim(pinned);
 }
 function worldScreen(x,y){return {x:(x-camera.x)*camera.scale,y:(y-camera.y)*camera.scale}}
 function markerScreen(door,near=movement.nearDoor()){const p=worldScreen(door.x,door.y),hero=worldScreen(movement.pos.x,movement.pos.y);const overlap=Math.abs(p.x-hero.x)<36&&Math.abs((p.y-23)-(hero.y-config.size/2))<config.size/2+20;return {x:p.x,y:p.y-((near?.id===door.id||overlap)?config.size+27:23)}}
 function render(allowSuspended=false){if(!ctx||disposed||feature||(externalSuspended&&!allowSuspended)||hidden||viewport.width<=1)return;
  const {width:w,height:h,dpr}=viewport;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#172b32';ctx.fillRect(0,0,w,h);
  drawMap();
  env.draw(ctx,{width:w,height:h},{...camera,worldToScreen:worldScreen},map);
  const visualStart=performance.now();
  const visualEffects=visual.drawAmbient?.({ctx,map,camera,viewport,worldToScreen:worldScreen,elapsed:animationTime,configuration:{...env.config,comparison:!!visualPrototype}})??0;
  const ch=CHARACTERS[config.gender]||CHARACTERS.male;const dir=ch.frames[movement.direction]||ch.frames.down;const list=movement.moving?dir.walk:dir.idle;
  const idx=Math.floor(animationTime*(movement.moving?9*movement.speed/112:2))%list.length;
  const path=list[idx]||list[0],img=spriteReady?sprites.get(path):null;const {x,y}=worldScreen(movement.pos.x,movement.pos.y);const size=config.size/(ch.visibleHeight||110);
  const drawnNpcs=[];
  function drawNpc(n){const p=worldScreen(n.x,n.y);if(p.x<-80||p.x>w+80||p.y<-90||p.y>h+90)return;
   const c=CHARACTERS[n.gender==='female'?'female':'male'];const idle=c.frames[n.direction]??c.frames.down;const pic=npcImages.get(idle.idle[0]);const sc=config.size/(c.visibleHeight||110);
   if(pic){ctx.save();ctx.fillStyle='rgba(12,18,28,.32)';ctx.beginPath();ctx.ellipse(p.x,p.y-1,10,4,0,0,Math.PI*2);ctx.fill();ctx.drawImage(pic,p.x-c.footX*sc,p.y-c.footY*sc,c.width*sc,c.height*sc);ctx.restore()}
   drawnNpcs.push({n,p});
  }
  // No placeholder dot: initial UI waits for complete decode; during any
  // transient miss, use the last valid sprite, never a geometric stand-in.
  function drawHero(){
   if(img){ctx.save();ctx.fillStyle='rgba(12,18,28,.32)';ctx.beginPath();ctx.ellipse(x,y-1,10,4,0,0,Math.PI*2);ctx.fill();
    ctx.drawImage(img,x-ch.footX*size,y-ch.footY*size,ch.width*size,ch.height*size);ctx.restore();spriteDraws++}
   else if(spriteReady)spriteFallbacks++;
  }
  // Ground-plane depth. Repaint only the actor's actual sprite rectangle
  // intersected with the traced foreground; later actors remain in front.
  const actors=[{id:'player',x:movement.pos.x,y:movement.pos.y,draw:drawHero,ch,sc:size},...(exploration?worldNpcs.map(n=>{const c=CHARACTERS[n.gender==='female'?'female':'male'];return {id:n.id,x:n.x,y:n.y,draw:()=>drawNpc(n),ch:c,sc:config.size/(c.visibleHeight||110)}}):[])];
  let masks=0;const potential=new Set(),layers=visual.layers?.(map.id)??[];
  for(const actor of actors.sort((a,b)=>a.y-b.y)){
   actor.draw();const p=worldScreen(actor.x,actor.y),c=actor.ch,sc=actor.sc;
   for(const layer of layers){
    if(!relevantLayer(layer,actor,camera))continue;
    const [lx,ly,rx,ry]=layer.bounds;
    ctx.save();ctx.beginPath();ctx.rect(p.x-c.footX*sc-1,p.y-c.footY*sc-1,c.width*sc+2,c.height*sc+5);ctx.clip();
    ctx.beginPath();layer.polygon.forEach(([wx,wy],i)=>{const z=worldScreen(wx,wy);if(i)ctx.lineTo(z.x,z.y);else ctx.moveTo(z.x,z.y)});ctx.closePath();ctx.clip();
    const rects=map.tiles?.length?map.tiles:[{path:map.background,x:0,y:0,w:map.width,h:map.height}],k=camera.scale,d=viewport.dpr,px=v=>Math.round(v*d)/d;
    for(const r of rects){if(r.x+r.w<Math.max(lx,camera.x)||r.x>Math.min(rx,camera.x+camera.width)||r.y+r.h<Math.max(ly,camera.y)||r.y>Math.min(ry,camera.y+camera.height))continue;const image=tiles.get(r.path);if(!image)continue;
     const sx=px((r.x-camera.x)*k),sy=px((r.y-camera.y)*k),right=px((r.x+r.w-camera.x)*k),bottom=px((r.y+r.h-camera.y)*k);ctx.drawImage(image,sx,sy,right-sx,bottom-sy)}
    env.draw(ctx,{width:w,height:h},{...camera,worldToScreen:worldScreen},map);ctx.restore();masks++;potential.add(actor.id);
   }
  }
  visual.reportFrame?.({ms:performance.now()-visualStart,masks,effects:visualEffects,potential:[...potential]});
  if(exploration){
   for(const {n,p} of drawnNpcs){
    if(visualPrototype?.hideNpcLabels)continue;
    ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 12px system-ui';
    const label=n.name||n.id,tw=ctx.measureText(label).width+12,py=p.y-config.size-12;
    ctx.fillStyle='rgba(18,32,39,.92)';ctx.beginPath();ctx.roundRect(p.x-tw/2,py-11,tw,22,6);ctx.fill();
    ctx.fillStyle='#fff4c7';ctx.fillText(label,p.x,py);
    const marker=TASK_MARKERS[n.marker]??(n.hasTasks?TASK_MARKERS.available:null);if(marker){ctx.strokeStyle='#13232c';ctx.lineWidth=4;ctx.font='bold 20px system-ui';ctx.strokeText(marker.glyph,p.x,py-20);ctx.fillStyle=marker.color;ctx.fillText(marker.glyph,p.x,py-20)}
    ctx.restore();
   }
   npcImages.trim();
  }
  if(exploration?.sharedControls){for(const r of taskSiteMarkers){const m=TASK_MARKERS[r.marker];if(!m)continue;const p=r.doorId?markerScreen(map.doors.find(d=>d.id===r.doorId)??r):worldScreen(r.x,r.y);const dy=p.y-(r.doorId?24:14);if(p.x<-24||dy<-30||p.x>w+24||dy>h+30)continue;ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 19px system-ui';ctx.strokeStyle='#13232c';ctx.lineWidth=4;ctx.strokeText(m.glyph,p.x,dy);ctx.fillStyle=m.color;ctx.fillText(m.glyph,p.x,dy);ctx.restore()}}
  // World marker layer stays outside night/rain tint and is independently clickable.
  const near=movement.nearDoor();for(const door of map.doors){const {x:dx,y:dy}=markerScreen(door,near);
   if(dx<-32||dy<-56||dx>w+32||dy>h+56)continue;
   ctx.save();ctx.translate(dx,dy);ctx.shadowColor='#19231a';ctx.shadowBlur=5;ctx.fillStyle=!doorAllowed(door.id)?'#3d4348':near?.id===door.id?'#fff0af':'#25323a';ctx.strokeStyle='#e8d5a1';ctx.lineWidth=1.5;ctx.beginPath();ctx.roundRect(-16,-16,32,32,9);ctx.fill();ctx.stroke();ctx.shadowBlur=0;ctx.font='17px system-ui';ctx.fillStyle=near?.id===door.id?'#332c17':'#ffe6a3';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(!doorAllowed(door.id)?'🔒':door.icon||'✦',0,0);
   if(near?.id===door.id){ctx.font='bold 13px system-ui';const tw=ctx.measureText(door.label).width+16;ctx.fillStyle='rgba(22,31,38,.94)';ctx.beginPath();ctx.roundRect(-tw/2,-43,tw,21,6);ctx.fill();ctx.fillStyle='#fff3c8';ctx.fillText(door.label,0,-32);}
   ctx.restore();
  }
  if(inspection&&showInspectionPoints){
   for(const p of inspectionPoints){
    const {x:px,y:py}=worldScreen(p.x,p.y);
    if(px<-28||py<-28||px>w+28||py>h+28)continue;
    const npc=p.uses.includes('npc'),selected=p.id===selectedInspectionId;
    ctx.save();ctx.strokeStyle=selected?'#ffffff':'#111920';ctx.lineWidth=selected?3:1.8;
    ctx.fillStyle=npc?'#77e6bc':'#ffd386';ctx.shadowColor='#15232b';ctx.shadowBlur=3;
    ctx.beginPath();if(npc)ctx.arc(px,py,7,0,Math.PI*2);else{ctx.moveTo(px,py-8);ctx.lineTo(px+8,py);ctx.lineTo(px,py+8);ctx.lineTo(px-8,py);ctx.closePath()}
    ctx.fill();ctx.stroke();ctx.shadowBlur=0;
    if(selected){ctx.font='bold 13px system-ui';const tw=ctx.measureText(p.name).width+16;
      ctx.fillStyle='rgba(19,31,38,.95)';ctx.fillRect(px-tw/2,py-35,tw,22);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(p.name,px,py-24);}
    ctx.restore();
   }
  }
  if(!ready||!spriteReady){ctx.fillStyle='rgba(16,27,31,.82)';ctx.fillRect(12,12,146,30);ctx.fillStyle='#f4e7bf';ctx.font='13px system-ui';ctx.fillText((tiles.errors.length||sprites.errors.length)?'素材載入失敗，請重載':(!spriteReady?'載入角色完整影格…':'載入場景圖層…'),22,32)}
 }
 function stats(){const n=frames.length,sort=frames.slice().sort((a,b)=>a-b);return {position:{...movement.pos},direction:movement.direction,moving:movement.moving,path:movement.path.map(p=>({...p})),near:movement.nearDoor(),feature:feature&&{...feature},config:{...config,...env.config},mapId:map.id,resources:{tiles:tiles.stats(),sprites:sprites.stats(),...(exploration?{npcs:npcImages.stats()}: {})},frames:{samples:n,p50:n?sort[Math.floor(n*.5)]:0,p95:n?sort[Math.min(n-1,Math.floor(n*.95))]:0,long:n?frames.filter(v=>v>50).length/n:0,travel,distance:travel,elapsed:travelSeconds,fps:n?1000/(frames.reduce((a,b)=>a+b,0)/n):0,tiles:tiles.stats().loaded},visual:formalVisual.stats(),audio:audio.getStatus?.(),paused:!!feature||externalSuspended||hidden,viewport:{...viewport},camera:{...camera},doors:map.doors.map(d=>({...d})),entryCount,returnCount,appearance:ui.getAppearanceStats?.(),ready:ready&&spriteReady,spriteReady,pendingGender,spriteDraws,spriteFallbacks,speed:movement.speed,...(exploration?{worldNpcs:worldNpcs.map(n=>({id:n.id,x:n.x,y:n.y,direction:n.direction,marker:n.marker??null})),taskMarkers:taskSiteMarkers.map(m=>({id:m.id,marker:m.marker,x:m.x,y:m.y})),externalSuspended,externalMusic}: {})}}
 function updateUI(){ui.update({maps:workshopMaps,map,position:{...movement.pos},direction:movement.direction,near:movement.nearDoor(),metrics:stats().frames,prefs,audio:audio.getStatus(),config:{...config,...env.config,pendingGender},feature});}
 function tick(ts){raf=0;if(disposed||hidden||feature||externalSuspended)return;let delta=last?ts-last:16.667;last=ts;const dt=delta>250?0:delta/1000;if(delta>0&&delta<1000){frames.push(delta);if(frames.length>600)frames.shift()}
  const p={...movement.pos};for(let remain=dt;remain>1e-6&&!feature&&!externalSuspended;){const slice=Math.min(.05,remain);movement.tick(slice);remain-=slice;}const step=Math.hypot(movement.pos.x-p.x,movement.pos.y-p.y);travel+=step;if(step>.001)travelSeconds+=dt;if(feature||externalSuspended)return;
  if(npcApproach&&!movement.path.length&&!movement.moving){const a=npcApproach;npcApproach=null;
   const n=worldNpcs.find(row=>row.id===a.id);
   if(n&&Math.hypot(movement.pos.x-a.dest.x,movement.pos.y-a.dest.y)<1e-6&&Math.hypot(movement.pos.x-n.x,movement.pos.y-n.y)<=42&&movement._clear(movement.pos,n)){
    save(true);exploration.onNpc?.(n,{mapId:map.id,...movement.snapshot()});if(externalSuspended)return;
   }
  }
  if(pointApproach&&!movement.path.length&&!movement.moving){const a=pointApproach;pointApproach=null;if(a.mapId===map.id&&Math.hypot(movement.pos.x-a.x,movement.pos.y-a.y)<1e-6){save(true);exploration.onWorldPoint?.(a,{mapId:map.id,...movement.snapshot()});if(externalSuspended)return;}}
  animationTime+=dt;env.update(dt,movement.moving);audio.setMoving(movement.moving);audio.setWeather?.(env.config.weather);audio.update?.(dt);centerCamera(false,dt);render();
  if(ts-uiAt>160){uiAt=ts;updateUI()}if(movement.moving)save();else if(exploration&&explMoving)save(true);explMoving=movement.moving;
  raf=requestAnimationFrame(tick);
 }
 function startLoop(){if(!disposed&&!hidden&&!feature&&!externalSuspended&&!raf){last=0;raf=requestAnimationFrame(tick)}}
 function stopLoop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
 function localPoint(e){const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top}}
 function pressedEnd(){if(gesture){try{if(canvas.hasPointerCapture(gesture.id))canvas.releasePointerCapture(gesture.id)}catch{}gesture=null}movement.stopManual();}
 function down(e){if(feature||externalSuspended||hidden||disposed||!spriteReady||gesture||e.button>0)return;exploration?.onManualNavigate?.();npcApproach=null;pointApproach=null;e.preventDefault();const p=localPoint(e);gesture={id:e.pointerId,start:p,drag:false};movement.cancel();try{canvas.setPointerCapture(e.pointerId)}catch{}}
 function move(e){if(!gesture||e.pointerId!==gesture.id)return;e.preventDefault();const p=localPoint(e),dx=p.x-gesture.start.x,dy=p.y-gesture.start.y,dist=Math.hypot(dx,dy);if(dist>=10)gesture.drag=true;if(gesture.drag){if(dist<6)movement.setManual(0,0);else movement.setManual(dx,dy);}}
 function up(e){if(!gesture||gesture.id!==e.pointerId)return;e.preventDefault();const was=gesture.drag,p=localPoint(e);pressedEnd();if(!was){const x=p.x/camera.scale+camera.x,y=p.y/camera.scale+camera.y;const point=inspection&&showInspectionPoints?inspectionPoints.map(q=>({q,d:Math.hypot(q.x-x,q.y-y)})).filter(q=>q.d*camera.scale<=18).sort((a,b)=>a.d-b.d)[0]?.q:null;if(point){inspection.onPoint?.(point.id);return;}
 const npc=exploration?worldNpcs.map(n=>({n,p:worldScreen(n.x,n.y)})).find(({p:q})=>Math.abs(p.x-q.x)<=24&&p.y>=q.y-config.size-28&&p.y<=q.y+14)?.n:null;
 if(npc){if(!exploration?.onNamedNavigate?.({mapId:map.id,npcId:npc.id,label:npc.name}))goNpc(npc.id);return;}const site=taskSiteMarkers.find(r=>{if(!r.point)return false;const q=worldScreen(r.x,r.y);return Math.hypot(p.x-q.x,p.y-(q.y-14))<22});if(site){if(!exploration?.onNamedNavigate?.({mapId:map.id,point:site.point,label:site.label??site.point.name}))goWorldPoint(site.point);return;}const n=movement.nearDoor();const door=map.doors.find(d=>{const m=markerScreen(d,n),foot=worldScreen(d.x,d.y);return Math.hypot(p.x-m.x,p.y-m.y)<=24||Math.hypot(p.x-foot.x,p.y-foot.y)<=22});if(door){if(!exploration?.onNamedNavigate?.({mapId:map.id,doorId:door.id,label:door.label}))goDoor(door.id);}else movement.goTo(x,y);}save(true);updateUI();}
 function cancel(e){if(gesture&&e.pointerId===gesture.id){pressedEnd();movement.cancel();save(true)}}
 function visibility(){hidden=document.hidden;if(hidden){pressedEnd();movement.cancel();npcApproach=null;pointApproach=null;save(true);stopLoop();env.pause();audio.pause()}else {audio.resume();if(!feature&&!externalSuspended){env.resume();centerCamera(true);startLoop()}else if(!feature&&externalSuspended){centerCamera(true);render(true);}}}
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
 resize();centerCamera(true);updateUI();if(externalSuspended){env.pause();audio.setCityVisible(false)}startLoop();void switchGender(config.gender);
 return {getStats:stats,applyAudio(value){prefs={...value};audio.setPrefs(prefs);updateUI()},...(visualPrototype?{goVisualPoint(point){if(disposed||!movement.isLegal(point.x,point.y))return false;const ok=movement.goTo(point.x,point.y),end=movement.path.at(-1)??movement.pos;if(!ok||Math.hypot(end.x-point.x,end.y-point.y)>1e-6){movement.cancel();return false;}return true;},redrawVisual:render}:{}),...(exploration?{applyLocation,setSuspended,cancelNavigation,getPausedNavigation:()=>pausedIntent?{...pausedIntent}:null,setAudioPrefs(value){prefs={...value};audio.setPrefs(prefs);updateUI()},mountMapPanel:ui.mountMapPanel,setMapPanelOpen:ui.setMapOpen,setSavedGender(gender){if(!CHARACTERS[gender]||disposed||pendingGender===gender||(!pendingGender&&config.gender===gender))return false;void switchGender(gender);return true},goDoor,goNpc,goWorldPoint,setWorldNpcs(npcs){worldNpcs=(npcs||[]).filter(n=>n.mapId===map.id);syncTaskMap();render()},setTaskMarkers(markers){taskSiteMarkers=(markers||[]).filter(m=>m.mapId===map.id&&TASK_MARKERS[m.marker]);syncTaskMap();render()},getPose:()=>({mapId:map.id,...movement.snapshot()})}:{}),...(inspection?{
  switchMap,
  setInspectionPoints(points,{show=true,selected=null}={}){
   inspectionPoints=points.filter(p=>p.mapId===map.id);showInspectionPoints=Boolean(show);selectedInspectionId=selected;render();
  },
  goInspectionPoint(id){
   if(disposed||feature||hidden||!spriteReady)return false;
   const point=inspectionPoints.find(p=>p.id===id);
   return goToExactPoint(movement,point);
  }
 }:{}),dispose(){if(disposed)return;if(exploration)save(true);disposed=true;save(true);stopLoop();pressedEnd();movement.cancel();env.dispose();const audioDone=audio.dispose();tiles.dispose();sprites.dispose();npcImages.dispose();resizeObserver.disconnect();for(const type of audioGestures)container.removeEventListener(type,unlockOnInteraction,true);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',savePage);canvas.removeEventListener('pointerdown',down);canvas.removeEventListener('pointermove',move);canvas.removeEventListener('pointerup',up);canvas.removeEventListener('pointercancel',cancel);canvas.removeEventListener('lostpointercapture',cancel);container.closest('#city-view')?.classList.remove('city-immersive-view');ui.dispose();return audioDone;}}
}
