// The live page owns one lazy Web Audio context. Each lease owns its own gain
// output, async request membership and cleanup. No owner closes/suspends its peers.
const DEFAULT_CACHE_BYTES=64*1024*1024;
const defaultFactory=()=>new (globalThis.AudioContext||globalThis.webkitAudioContext)();
const defaultFetch=globalThis.fetch?.bind(globalThis);
const gestureTypes=['pointerdown','pointerup','touchend','click','keydown'];
const abortError=()=>Object.assign(new Error('音訊請求已取消'),{name:'AbortError'});
const bytesOf=b=>b.length*b.numberOfChannels*4;
function resolvedURL(path){
 try{return new URL(path,globalThis.document?.baseURI).href}catch{return String(path)}
}
function eligibleGesture(e){
 if(!e.isTrusted)return false;
 // iOS touch pointerdown is not user activation. The capture release path
 // survives canvas preventDefault/click suppression; the explicit city button
 // is kept stable through click, as in the user's verified Safari fix.
 if(e.target?.closest?.('.city-audio-unlock')&&e.type!=='click')return false;
 if(e.type==='pointerdown'&&e.pointerType!=='mouse')return false;
 if(e.type==='pointerup'&&e.pointerType==='mouse')return false;
 if(e.type==='keydown'&&(e.repeat||e.key==='Escape'||e.key==='Tab'))return false;
 return true;
}
export function createSharedAudioManager({contextFactory=defaultFactory,gestureTarget=globalThis.document,closeWhenIdle=false,cacheLimitBytes=DEFAULT_CACHE_BYTES}={}){
 let context=null,disposed=false,contextCreates=0,unlockAttempts=0,lastError=null,cacheBytes=0,lastState='not-created';
 const owners=new Set(),cache=new Map(),pending=new Map();
 const state=()=>context?.state??'not-created';
 const call=(fn,...args)=>{try{fn?.(...args)}catch{}};
 function publish(force=false){
  const next=state();if(!force&&lastState===next)return;
  lastState=next;
  for(const owner of [...owners]){
   if(owner.released)continue;
   call(owner.onStateChange,next);
   if(next==='running')call(owner.onRunning);
  }
 }
 function getContext(){
  if(disposed)throw Error('音訊管理器已釋放');
  if(!context){
   context=contextFactory();contextCreates++;
   context.addEventListener?.('statechange',onState);
   // Notify registered owners without re-entering acquire/initialization.
   queueMicrotask(()=>publish());
  }
  return context;
 }
 function onState(){publish()}
 // Intentionally invoke resume before any await. A prior suspended/interrupted
 // attempt may never settle, so later trusted releases MUST retry resume.
 async function unlock(){
  if(disposed)return false;
  let c;try{
   c=getContext();
   if(c.state!=='running'){unlockAttempts++;await c.resume()}
   if(disposed||context!==c)return false;
   if(c.state==='running'){lastError=null;publish();return true}
   publish();return false;
  }catch(e){if(!disposed&&context===c&&c?.state==='running'){lastError=null;publish();return true}lastError=String(e?.message??e);publish();return false}
 }
 function gesture(e){if(eligibleGesture(e)&&!gestureTarget?.hidden&&!disposed&&state()!=='running')void unlock()}
 for(const type of gestureTypes)gestureTarget?.addEventListener?.(type,gesture,true);
 function touchCache(key){
  if(!cache.has(key))return undefined;
  const item=cache.get(key);cache.delete(key);cache.set(key,item);return item.buffer;
 }
 function storeCache(key,buffer){
  const bytes=bytesOf(buffer);if(!Number.isFinite(bytes)||bytes>cacheLimitBytes)return;
  if(cache.has(key)){cacheBytes-=cache.get(key).bytes;cache.delete(key)}
  cache.set(key,{buffer,bytes});cacheBytes+=bytes;
  while(cacheBytes>cacheLimitBytes&&cache.size){const [k,v]=cache.entries().next().value;cache.delete(k);cacheBytes-=v.bytes}
 }
 function request(owner,path,{fetcher=defaultFetch,signal,kind='other'}={}){
  if(owner.released||disposed||signal?.aborted)return Promise.reject(abortError());
  const key=resolvedURL(path),hit=touchCache(key);
  if(hit){owner.used.set(key,kind);return Promise.resolve(hit)}
  let work=pending.get(key);
  if(!work){
   const controller=new AbortController();work={controller,consumers:new Set(),promise:null};
   pending.set(key,work);
   const current=work,ctx=getContext();
   // Fetch begins now, rather than after a microtask; decode is shared while
   // consumers exist. A cancelled final consumer aborts only its own work.
   work.promise=(async()=>{
    const r=await fetcher(path,{signal:controller.signal});if(!r.ok)throw Error('音源讀取 '+r.status);
    const a=await r.arrayBuffer();
    if(controller.signal.aborted)throw abortError();
    const b=await ctx.decodeAudioData(a);
    if(!disposed&&context===ctx&&!controller.signal.aborted&&current.consumers.size)storeCache(key,b);
    return b;
   })().finally(()=>{if(pending.get(key)===current)pending.delete(key)});
  }
  return new Promise((resolve,reject)=>{
   let ended=false;
   const finish=()=>{if(ended)return false;ended=true;signal?.removeEventListener?.('abort',cancel);owner.requests.delete(cancel);work.consumers.delete(cancel);return true};
   const cancel=()=>{if(!finish())return;reject(abortError());if(!work.consumers.size&&pending.get(key)===work){pending.delete(key);work.controller.abort()}};
   owner.requests.add(cancel);work.consumers.add(cancel);signal?.addEventListener?.('abort',cancel,{once:true});
   work.promise.then(buffer=>{if(!finish())return;if(owner.released||disposed||signal?.aborted){reject(abortError());return}owner.used.set(key,kind);resolve(buffer)},e=>{if(finish())reject(e)});
   if(signal?.aborted)cancel();
  });
 }
 function clearOwner(owner){for(const cancel of [...owner.requests])cancel();owner.used.clear()}
 function leaseStats(owner){
  let musicCache=0,sfxCache=0,bytes=0;
  for(const [key,kind] of owner.used){const v=cache.get(key);if(!v)continue;bytes+=v.bytes;if(kind==='music')musicCache++;else if(kind==='sfx')sfxCache++}
  return {cacheBytes:bytes,musicCache,sfxCache};
 }
 function acquire({ownerId='audio-owner',onRunning,onStateChange}={}){
  if(disposed)throw Error('音訊管理器已釋放');
  const owner={id:ownerId,onRunning,onStateChange,released:false,output:null,requests:new Set(),used:new Map()};owners.add(owner);
  if(state()==='running')queueMicrotask(()=>{if(!owner.released&&state()==='running'){call(onStateChange,'running');call(onRunning)}});
  const ensureOwner=()=>{if(owner.released||disposed)throw abortError()};
  const lease={
   getContext:()=>{ensureOwner();return getContext()},
   unlock:()=>owner.released?Promise.resolve(false):unlock(),
   output:()=>{ensureOwner();const c=getContext();if(!owner.output){owner.output=c.createGain();owner.output.gain.value=1;owner.output.connect(c.destination)}return owner.output},
   decode:(path,options)=>request(owner,path,options),
   clearCache:()=>clearOwner(owner),
   getStatus:()=>leaseStats(owner),
   release:async()=>{
    if(owner.released)return;owner.released=true;owners.delete(owner);clearOwner(owner);try{owner.output?.disconnect()}catch{}owner.output=null;
    if(closeWhenIdle&&!owners.size)await dispose();
   },
  };
  return lease;
 }
 function getStatus(){return {state:state(),contextCreates,unlockAttempts,activeOwners:owners.size,owners:[...owners].map(x=>x.id),cacheBytes,cacheEntries:cache.size,pendingDecodes:pending.size,lastError}}
 async function dispose(){
  if(disposed)return;disposed=true;
  for(const type of gestureTypes)gestureTarget?.removeEventListener?.(type,gesture,true);
  for(const owner of [...owners]){owner.released=true;clearOwner(owner);try{owner.output?.disconnect()}catch{}}
  owners.clear();for(const q of pending.values())q.controller.abort();pending.clear();cache.clear();cacheBytes=0;
  if(context){context.removeEventListener?.('statechange',onState);try{await context.close()}catch{}}
  context=null;lastState='not-created';
 }
 return {acquire,getStatus,unlock,dispose};
}
let singleton;
export function sharedAudioManager(){return singleton??(singleton=createSharedAudioManager())}
