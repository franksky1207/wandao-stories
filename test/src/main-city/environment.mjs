// Prototype-only cosmetic state. No gameplay data or authoritative clocks read/written.
import {createAudioEngine} from '../audio/audio-engine.mjs';
import {sharedAudioManager,createSharedAudioManager} from '../audio/shared-audio-manager.mjs';
import {normalizePresentationPreferences,presentationPreferences} from '../audio/preferences.mjs';
const TIMES=['dawn','day','dusk','night'], WEATHER=['clear','cloud','rain'];
const DENSITY=['fixed','medium','rich'];
// The three existing contest-light recordings are provisional city audition tracks,
// not newly created/ adopted formal city BGM. Their declared playback spans are
// whole tracks from the existing music index.
export const CITY_BGM_CHOICES=Object.freeze([
 Object.freeze(['auto','自動輪播']),
 Object.freeze(['bgm-contest-light-01','Sunny City']),
 Object.freeze(['bgm-contest-light-02','Bright Eyes']),
 Object.freeze(['bgm-contest-light-03','Loop Town'])
]);
const CITY_PLAYLIST=CITY_BGM_CHOICES.slice(1).map(([id])=>id);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const overlays={
 dawn:[255,194,128,.16],day:[255,244,216,0],dusk:[229,130,117,.25],night:[25,35,78,.47]
};
const weatherTones={clear:[255,255,255,0],cloud:[93,114,136,.19],rain:[63,96,130,.20]};
const rng=(seed)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function blend(a,b,t){return a.map((x,i)=>x+(b[i]-x)*t)}
function rgba(a){return 'rgba('+a.slice(0,3).map(Math.round).join(',')+','+a[3]+')'}
export class CityEnvironment {
 constructor({random=Math.random}={}){
  this.config={density:'rich',time:'day',weather:'clear',autoDay:true,autoWeather:true};
  this.elapsed=0;this.cycle=60;this.weatherClock=0;this.paused=false;this.disposed=false;this.random=random;
  this.targetTone=overlays.day.slice();this.tone=this.targetTone.slice();this.weatherTone=weatherTones.clear.slice();
  const r=rng(31113);this.particles=Array.from({length:96},()=>({x:r(),y:r(),phase:r()*6.28,speed:.4+r(),size:.5+r()*1.3}));
 }
 set(key,value){
  if(this.disposed)return false;
  if(key==='time'&&!TIMES.includes(value))return false;
  if(key==='weather'){value=({overcast:'cloud',cloudy:'cloud',sunny:'clear',softRain:'rain'})[value]??value;if(!WEATHER.includes(value))return false;this.weatherClock=0}
  if(key==='density'){value=({low:'fixed',high:'rich',moderate:'medium',static:'fixed',none:'fixed'})[value]??value;if(!DENSITY.includes(value))return false}
  if(key==='autoDay'||key==='autoWeather')value=Boolean(value);
  if(!Object.hasOwn(this.config,key))return false;
  this.config[key]=value;
  if(key==='time'){this.cycle=60*TIMES.indexOf(value);this.targetTone=overlays[value]}
  return true;
 }
 update(dt){
  if(this.paused||this.disposed)return;
  dt=clamp(Number(dt)||0,0,.25);this.elapsed+=dt;
  if(this.config.autoDay){
   this.cycle=(this.cycle+dt)%240;const i=Math.floor(this.cycle/60);this.config.time=TIMES[i];
   const frac=(this.cycle%60)/60;this.targetTone=blend(overlays[TIMES[i]],overlays[TIMES[(i+1)%4]],clamp((frac-.75)*4,0,1));
  }else this.targetTone=overlays[this.config.time];
  if(this.config.autoWeather){
   this.weatherClock+=dt;
   if(this.weatherClock>=32){this.weatherClock=0;const alternatives=WEATHER.filter(w=>w!==this.config.weather);this.config.weather=alternatives[Math.floor(clamp(this.random(),0,.999999)*alternatives.length)]}
  }
  const u=1-Math.exp(-dt*3);this.tone=blend(this.tone,this.targetTone,u);this.weatherTone=blend(this.weatherTone,weatherTones[this.config.weather],u);
 }
 draw(ctx,{width,height},camera={},map={}){
  if(this.disposed||width<=0||height<=0)return;
  ctx.save();
  // Full-viewport color wash, not an enormous world-space overlay texture.
  ctx.fillStyle=rgba(this.tone);ctx.fillRect(0,0,width,height);
  // Dawn/dusk/night radial atmosphere. Source map remains a single crisp original.
  if(ctx.createLinearGradient){
   const g=ctx.createLinearGradient(0,0,0,height);
   const night=this.config.time==='night';
   g.addColorStop(0,night?'rgba(8,18,52,.16)':this.config.time==='dusk'?'rgba(245,163,95,.12)':'rgba(255,220,146,.04)');
   g.addColorStop(.7,'rgba(0,0,0,0)');g.addColorStop(1,night?'rgba(16,22,48,.13)':'rgba(49,62,79,.04)');
   ctx.fillStyle=g;ctx.fillRect(0,0,width,height);
  }
  ctx.fillStyle=rgba(this.weatherTone);ctx.fillRect(0,0,width,height);
  // World-space animations attach to landmarks traced on the formal art,
  // not to arbitrary screen points. Water highlights stay clipped to basins.
  const projected=typeof camera.worldToScreen==='function'?camera.worldToScreen:null;
  const scale=camera.scale||1,landmarks=map.environment||{},activeLandmarks=this.config.density!=='fixed';
  const visible=(p,r=0)=>p&&p.x>=-r&&p.y>=-r&&p.x<=width+r&&p.y<=height+r;
  if(projected&&activeLandmarks&&ctx.ellipse&&ctx.clip){
   for(const [i,a] of (landmarks.water||[]).entries()){
    const p=projected(a.x,a.y),rx=a.rx*scale,ry=a.ry*scale;if(!visible(p,Math.max(rx,ry)))continue;
    ctx.save();ctx.beginPath();ctx.ellipse(p.x,p.y,rx,ry,0,0,Math.PI*2);ctx.clip();
    for(let j=0;j<3;j++){const f=(this.elapsed*.42+j/3+i*.13)%1;ctx.strokeStyle='rgba(193,239,250,'+(.27*(1-f))+')';ctx.lineWidth=Math.max(.55,scale*.7);ctx.beginPath();
     ctx.ellipse(p.x,p.y,Math.max(.1,rx*f),Math.max(.1,ry*f),0,0,Math.PI*2);ctx.stroke()}
    ctx.restore();
   }
   for(const [i,a] of (landmarks.foliage||[]).entries()){
    const p=projected(a.x,a.y);if(!visible(p,24))continue;const rx=a.rx*scale,ry=a.ry*scale;
    ctx.save();ctx.beginPath();ctx.ellipse(p.x,p.y,rx,ry,0,0,Math.PI*2);ctx.clip();
    for(let j=0;j<4;j++){const phase=this.elapsed*.9+i+j*.9,x=p.x+Math.sin(phase)*rx*.72,y=p.y+Math.cos(phase*.8)*ry*.65;ctx.fillStyle='rgba(239,244,193,'+(.10+.045*Math.sin(phase*2))+')';ctx.beginPath();ctx.ellipse(x,y,2.5*scale,1.2*scale,Math.sin(phase)*.7,0,Math.PI*2);ctx.fill()}
    ctx.restore();
   }
   // Moving, subtle flag glints wholly inside the painted fabric (no fake
   // opaque wave or shifting the architecture).
   for(const [i,a] of (landmarks.flags||[]).entries()){
    const p=projected(a.x,a.y);if(!visible(p,24))continue;
    ctx.save();ctx.beginPath();ctx.rect(p.x-a.w*scale/2,p.y-a.h*scale/2,a.w*scale,a.h*scale);ctx.clip();
    ctx.fillStyle='rgba(255,244,203,.14)';ctx.fillRect(p.x+(Math.sin(this.elapsed*2+i)*a.w*.35-a.w*.1)*scale,p.y-a.h*scale/2,a.w*.16*scale,a.h*scale);ctx.restore();
   }
  }
  if(projected&&(this.config.time==='night'||this.config.time==='dusk')&&ctx.createRadialGradient){
   // Use only authored window/lamp positions for formal map. Older map
   // descriptors used doors as the approximate lamp locations.
   const lamps=landmarks.lamps??(map.doors||[]).map(d=>({x:d.x,y:d.y-12,r:28}));
   for(const a of lamps){
    const p=projected(a.x,a.y),r=(a.r||20)*scale;if(!visible(p,r))continue;
    const flicker=.95+.05*Math.sin(this.elapsed*2.3+a.x);
    const g=ctx.createRadialGradient(p.x,p.y,1,p.x,p.y,r);g.addColorStop(0,'rgba(255,223,149,'+(.58*flicker)+')');g.addColorStop(.36,'rgba(255,201,102,.23)');g.addColorStop(1,'rgba(255,210,108,0)');ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r,r*2,r*2);
   }
  }
  // "fixed" keeps the selected time/weather as static color treatment.
  // medium/rich add a bounded amount of screen-space atmosphere; no particles consume input.
  const active=this.config.density!=='fixed',rich=this.config.density==='rich',t=this.elapsed;
  if(active&&this.config.weather==='rain'){
   ctx.lineWidth=.85;ctx.strokeStyle='rgba(208,230,250,.29)';ctx.beginPath();
   const n=rich?96:46;
   for(const p of this.particles.slice(0,n)){
    const x=((p.x*width-t*(40+p.speed*16))%(width+30)+width+30)%(width+30);
    const y=(p.y*(height+32)+t*(190+p.speed*90))%(height+32)-20;
    const len=11+p.speed*10;ctx.moveTo(x,y);ctx.lineTo(x-5,y+len);
   }ctx.stroke();
  }else if(active&&this.config.weather==='cloud'&&ctx.createRadialGradient){
   const n=rich?4:2;for(let i=0;i<n;i++){
    const p=this.particles[i],r=Math.max(width,height)*(.22+p.size*.12),x=(p.x*(width+r*2)+t*4*p.speed)%(width+r*2)-r,y=p.y*height*.75;
    const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(214,227,238,.09)');g.addColorStop(1,'rgba(214,227,238,0)');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
   }
  }
  if(active&&this.config.weather!=='rain'){
   const night=this.config.time==='night'||this.config.time==='dusk',n=rich?35:15;
   for(const p of this.particles.slice(0,n)){
    const x=(p.x*width+t*(night?3:7)*p.speed)%width,y=(p.y*height+Math.sin(t*.7+p.phase)*9+height)%height;
    const fade=.16+(Math.sin(t*1.3+p.phase)+1)*.1;
    ctx.fillStyle=night?'rgba(255,217,125,'+fade+')':'rgba(255,238,175,'+(fade*.6)+')';ctx.beginPath();ctx.arc(x,y,p.size,0,Math.PI*2);ctx.fill();
   }
  }
  ctx.restore();
 }
 pause(){this.paused=true} resume(){if(!this.disposed)this.paused=false} dispose(){this.paused=true;this.disposed=true;this.particles=[]}
}

// Audio owner lasts for the entire city subsystem, including all eight functional
// fixtures. The scene and weather ambience have a shorter on-screen lifetime.
// The original filtered noise bed represents weather, not a musical composition.
// General-feature transitions MUST NOT pause, resume, select or replace BGM.
export class CityAudio {
 constructor({assetBase,repoBase,fetcher=globalThis.fetch?.bind(globalThis),contextFactory,manager,engineFactory=createAudioEngine}={}){
  const fallback=new URL('../../',import.meta.url).href;
  this.assetBase=String(assetBase||repoBase||fallback);this.repoBase=String(repoBase||assetBase||fallback);
  this.fetcher=fetcher;this.engineFactory=engineFactory;
  // Browser playback shares one document-wide context; the injected factory is
  // only for deterministic tests and isolated diagnostics.
  this.manager=manager??(contextFactory?createSharedAudioManager({contextFactory,closeWhenIdle:true,gestureTarget:null}):sharedAudioManager());
  this.selection='auto';this.weather='clear';this.prefs=normalizePresentationPreferences(presentationPreferences().get());
  this.context=null;this.engine=null;this.noise=null;this.noiseBuffer=null;this.noiseGain=null;this.filter=null;
  this.paused=false;this.externalMusicActive=false;this.cityVisible=true;this.disposed=false;this.unlocked=false;this.trackWanted=null;
  this.error='';this.metrics={steps:0,noiseStarts:0,trackStarts:0,rotations:0,engineCreates:0};
  this.pending=null;this.unlockPending=null;this.unlockAttempt=0;this.unsubscribe=null;
  this.lease=this.manager.acquire({ownerId:'city-ambience',onRunning:()=>{
   if(this.disposed)return;this._context();if(this.needsUnlock())void this.unlock({recover:true});
  }});
 }
 async _load(){
  if(this.engine)return this.engine;
  if(this.pending)return this.pending;
  const url=p=>new URL(p,this.repoBase.endsWith('/')?this.repoBase:this.repoBase+'/').href;
  this.pending=(async()=>{
   const r=await this.fetcher(url('assets/music/music-index.json'));
   if(!r.ok)throw Error('主城音訊索引載入失敗');
   const musicIndex=await r.json();
   if(this.disposed)return null;
   const tracks=CITY_PLAYLIST.map(id=>musicIndex.tracks.find(t=>t.id===id));
   if(tracks.some(t=>!t))throw Error('原正式參考音源不存在');
   // Global mute controls gain, never discards the BGM timeline. This owner
   // creates no footstep or battle voices and does not need their sound index.
   this.engine=this.engineFactory({musicIndex:{tracks},soundIndex:{sounds:[]},assetBase:this.assetBase,manager:this.manager,ownerId:'city-bgm',fetcher:this.fetcher,settings:{musicVolume:this.prefs.muted?0:this.prefs.music/100*.65,sfxVolume:0,muted:false}});
   this.metrics.engineCreates++;
   this.unsubscribe=this.engine.subscribe(status=>this._trackStatus(status));
   return this.engine;
  })().catch(e=>{this.error=String(e.message||e);return null}).finally(()=>{this.pending=null});
  return this.pending;
 }
 // Prepare only metadata on mount, like the audio workshop. No context or
 // audio playback is created before an eligible user gesture.
 prepare(){return this._load()}
 _context(){return this.context??(this.context=this.lease.getContext())}
 needsUnlock(){return !this.disposed&&(!this.unlocked||this.context?.state!=='running'||!this.engine?.getStatus().unlocked)}
 async unlock({recover=false}={}){
  if(this.disposed)return false;
  if(!this.needsUnlock()&&this.engine)return true;
  if(!recover&&this.unlockPending&&this.context?.state==='running')return this.unlockPending;
  // A suspended resume can remain pending until another real gesture. Do
  // not let an earlier attempt suppress that gesture (notably iOS touchup).
  const attempt=++this.unlockAttempt;
  // onRunning can recover even when a previous resume promise never settles.
  // A completed but superseded caller follows the latest non-cyclic attempt.
  const latest=()=>this.disposed?false:(this.unlockPending&&this.unlockPending!==task?this.unlockPending:this.unlocked);
  const prepared=this.engine;
  let activation;
  try{
   // Same path as the audio workshop: create/connect the engine and invoke
   // resume synchronously inside the gesture, BEFORE the first await.
   const c=this._context();
   if(prepared)activation=prepared.unlock();
   else activation=c.state==='running'?true:this.lease.unlock();
  }catch(e){this.error=String(e.message||e);return false}
  const task=(async()=>{
   try{
    const ok=await activation;
    if(this.disposed)return false;if(attempt!==this.unlockAttempt)return latest();
    if(ok===false||this.context?.state!=='running'){this.unlocked=false;return false}
    const engine=prepared??await this._load();
    if(!engine||this.disposed)return false;if(attempt!==this.unlockAttempt)return latest();
    // Slow index fetch: never attempt a new resume outside the gesture.
    if(this.context?.state!=='running'){this.unlocked=false;return false}
    const unlocked=prepared?true:await engine.unlock();
    if(this.disposed)return false;if(attempt!==this.unlockAttempt)return latest();
    this.unlocked=unlocked;if(this.unlocked)this.error='';
    this._syncMusic();this._syncNoise();return this.unlocked&&!this.disposed;
   }catch(e){if(attempt===this.unlockAttempt){this.unlocked=false;this.error=String(e.message||e)}return false}
  })();
  this.unlockPending=task;
  try{return await task}finally{if(this.unlockPending===task)this.unlockPending=null}
 }
 setPrefs(prefs={}){
  this.prefs=normalizePresentationPreferences({...this.prefs,...prefs});
  // Keep the audio clock advancing when volumes are zero or globally muted.
  this.engine?.setMusicVolume(this.prefs.muted?0:this.prefs.music/100*.65);
  this.engine?.setSfxVolume(0);
  this._syncNoise();return {...this.prefs};
 }
 setSelection(id){
  if(this.disposed||!(id==='auto'||CITY_PLAYLIST.includes(id)))return false;
  if(id===this.selection)return true;
  this.selection=id;
  const next=id==='auto'?(this.trackWanted??CITY_PLAYLIST[0]):id;
  // Changing the audition mode starts the selected track (or the current
  // candidate in automatic mode). Entering or leaving a door never calls this.
  this.trackWanted=null;
  if(!this.paused&&!this.externalMusicActive&&this.engine&&this.unlocked)this._play(next);
  else this._nextTrack=next;
  return true;
 }
 setWeather(weather){
  weather=({overcast:'cloud',cloudy:'cloud',sunny:'clear'})[weather]??weather;
  if(WEATHER.includes(weather)&&weather!==this.weather){this.weather=weather;this._syncNoise()}
 }
 setCityVisible(visible){
  if(this.disposed)return;
  this.cityVisible=Boolean(visible);
  this._syncNoise();
 }
 // Reserved for a future authoritative story/contest/battle music coordinator.
 // No current fixture invokes this. Visibility and external ownership are
 // separate suspension reasons, so clearing one cannot unsuspend the other.
 setExternalMusicActive(active){
  active=Boolean(active);if(this.disposed||active===this.externalMusicActive)return;
  this.externalMusicActive=active;
  if(active)this.engine?.pause();else this._syncMusic();
 }
 // Existing scene loop may still call these; footsteps are permanently absent.
 setMoving(){} update(){}
 _play(id){
  this.trackWanted=id;this._nextTrack=null;this.metrics.trackStarts++;
  void this.engine.playTrack(id,{loop:this.selection!=='auto'});
 }
 _trackStatus(status){
  // The formal engine emits from AudioBufferSourceNode.onended. This works
  // while the city scene loop is paused in any feature; no frame tick/timer.
  if(!this.unlocked||this.disposed||this.paused||this.externalMusicActive||this.selection!=='auto'||!this.trackWanted||status.trackId!==this.trackWanted||!status.paused||!(status.duration>0)||status.position<status.duration-.25)return;
  const next=CITY_PLAYLIST[(CITY_PLAYLIST.indexOf(this.trackWanted)+1)%CITY_PLAYLIST.length];
  this.metrics.rotations++;this._play(next);
 }
 _syncMusic(){
  if(!this.engine||!this.unlocked||this.disposed||this.paused||this.externalMusicActive)return;
  if(!this.trackWanted){this._play(this._nextTrack??(this.selection==='auto'?CITY_PLAYLIST[0]:this.selection));return}
  if(this.engine.getStatus().paused)void this.engine.resume();
 }
 _stopNoise(){
  if(this.noise){try{this.noise.stop();this.noise.disconnect()}catch{}this.noise=null}
  try{this.filter?.disconnect();this.noiseGain?.disconnect()}catch{}
  this.filter=null;this.noiseGain=null;
 }
 _syncNoise(){
  if(!this.context||!this.unlocked||this.disposed||this.paused||!this.cityVisible||this.prefs.muted||this.prefs.sfx<=0){this._stopNoise();return}
  try{
   const c=this.context;
   if(!this.noiseBuffer){
    const n=Math.ceil(c.sampleRate*3),buffer=c.createBuffer(1,n,c.sampleRate),data=buffer.getChannelData(0),r=rng(792213);
    let last=0;for(let i=0;i<n;i++){last=(last*.94+(r()*2-1)*.06);data[i]=last*.75}
    const tail=Math.min(512,Math.floor(n/4));for(let i=0;i<tail;i++){const j=n-tail+i,k=i/tail;data[j]=data[j]*(1-k)+data[0]*k}
    this.noiseBuffer=buffer;
   }
   if(!this.noise){
    const src=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();src.buffer=this.noiseBuffer;src.loop=true;f.type='lowpass';src.connect(f);f.connect(g);g.connect(this.lease.output());g.gain.value=0;src.start();
    this.noise=src;this.filter=f;this.noiseGain=g;this.metrics.noiseStarts++;
   }
   this.filter.frequency.setTargetAtTime(this.weather==='rain'?1900:this.weather==='cloud'?540:350,c.currentTime,.25);
   this.noiseGain.gain.setTargetAtTime((this.weather==='rain'?.24:.14)*this.prefs.sfx/100,c.currentTime,.25);
  }catch(e){this.error=String(e.message||e);this._stopNoise()}
 }
 getStatus(){return {selection:this.selection,cityVisible:this.cityVisible,externalMusicActive:this.externalMusicActive,muted:this.prefs.muted,mode:'ambient',paused:this.paused,disposed:this.disposed,unlocked:this.unlocked&&this.context?.state==='running',contextState:this.context?.state??this.manager.getStatus().state,needsUnlock:this.needsUnlock(),error:this.error||this.engine?.getStatus().lastError||'',ambient:!!this.noise,track:this.engine?.getStatus()??null,metrics:{...this.metrics}}}
 // Only document invisibility pauses the BGM. A feature overlay uses
 // setCityVisible(false), while the single city engine keeps its audio clock.
 pause(){if(this.paused||this.disposed)return;this.paused=true;this.engine?.pause();this._stopNoise()}
 resume(){if(this.disposed||!this.paused)return;this.paused=false;this._syncMusic();this._syncNoise()}
 async dispose(){
  if(this.disposed)return;this.disposed=true;this.paused=true;this._stopNoise();this.noiseBuffer=null;
  this.unsubscribe?.();this.unsubscribe=null;
  if(this.engine){await this.engine.dispose();this.engine=null}
  // Release only the city's ambient owner. Other workshops and document
  // gesture activation keep the shared context alive.
  await this.lease.release();
  this.context=null;this.unlocked=false;this.trackWanted=null;
 }
}
