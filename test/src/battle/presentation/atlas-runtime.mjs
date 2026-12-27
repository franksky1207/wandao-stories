// Runtime-derived texture pages / exact standalone source fallback only.
// No combat state, authority events, target synthesis, or visual geometry substitution.
const MIB=1024*1024;
const sizeOf=im=>[im.naturalWidth??im.width,im.naturalHeight??im.height];
const close=im=>{try{im?.close?.()}catch{}};
async function browserImage(src,signal,fetchBlob){
 if(!src)return null;
 if(typeof src!=='string')return src;
 const blob=await fetchBlob(src,signal);
 if(signal?.aborted)throw Error('atlas request aborted');
 if(typeof createImageBitmap==='function')return createImageBitmap(blob,{premultiplyAlpha:'premultiply'});
 if(typeof Image==='undefined')throw Error('image decoder unavailable');
 const url=URL.createObjectURL(blob);
 try{return await new Promise((resolve,reject)=>{
  const img=new Image();img.decoding='async';const cancel=()=>{img.src='';reject(Error('atlas request aborted'));};
  img.onload=()=>{signal?.removeEventListener('abort',cancel);resolve(img)};
  img.onerror=()=>{signal?.removeEventListener('abort',cancel);reject(Error('atlas image decode failed'))};
  signal?.addEventListener('abort',cancel,{once:true});img.src=url;
 })}finally{URL.revokeObjectURL(url)}
}
const pageKey=i=>'p:'+i,frameKey=path=>'f:'+path;
const isPage=key=>key.startsWith('p:');
export class EffectAtlasCache {
 constructor({resolve=x=>x,loadImage=browserImage,fetcher=globalThis.fetch?.bind(globalThis),onEvict=()=>{},maxDecodedBytes=64*MIB,maxPages=16,maxFrames=384,maxInflight=3,maxQueue=32,maxBlobBytes=32*MIB,adaptive=true}={}){
  this.resolve=resolve;this.loadImage=loadImage;this.fetcher=fetcher;this.onEvict=onEvict;
  this.maxDecodedBytes=Math.max(1,maxDecodedBytes);this.maxPages=Math.max(1,maxPages);this.maxFrames=Math.max(1,maxFrames);this.maxInflight=Math.max(1,maxInflight);this.maxQueue=Math.max(1,maxQueue);this.maxBlobBytes=Math.max(0,maxBlobBytes);this.adaptive=adaptive;
  this.resident=new Map();this.inflight=new Map();this.queued=new Map();this.usage={bytes:0,pages:0,frames:0};this.failedResources=new Set();this.pinned=new Set();this.manifest=null;this.generation=0;
  this.blobs=new Map();this.blobBytes=0;this.pageEvictions=new Map();this.hybrid=false;this.hybridReason=null;this.sequence=0;
  this.stats={requests:0,loads:0,pageLoads:0,frameLoads:0,evictions:0,pageEvictions:0,frameEvictions:0,failures:0,pressure:0,hits:0,misses:0,decodedSourceBytes:0,pageSourceBytes:0,frameSourceBytes:0,fetchCalls:0,fetchedBlobBytes:0,blobHits:0,blobEvictions:0,peakBlobBytes:0,peakDecodedBytes:0,peakPages:0,peakFrames:0,hybridTransitions:0};
 }
 setManifest(atlas){
  if(this.manifest===atlas)return this;
  this.clear();this.manifest=atlas?.schemaVersion===1&&Array.isArray(atlas.pages)&&atlas.frames?atlas:null;return this;
 }
 // Caller may provide the whole legal build's potential page union before limited
 // preloads. This is not a request to fetch those pages.
 setDemandHint({pages=0,decodedBytes=0}={}){
  if(this.adaptive&&(pages>this.maxPages*2||decodedBytes>this.maxDecodedBytes*2))this._enableHybrid('working-set-hint');
  return this;
 }
 _enableHybrid(reason){if(!this.hybrid){this.hybrid=true;this.hybridReason=reason;this.stats.hybridTransitions++;for(const [k,item] of this.queued){if(item.priority<=0&&item.kind==='page'&&!item.rec?.groups?.includes('fx-global-common')){this.queued.delete(k);item.resolve(false);}}}}
 hasFrame(path){return Object.hasOwn(this.manifest?.frames??{},path);}
 _frame(path){return this.manifest?.frames?.[typeof path==='string'?path:path?.path];}
 _path(path){return typeof path==='string'?path:path?.path;}
 failed(path){
  const f=this._frame(path),p=this._path(path);
  return !!f&&this.failedResources.has(frameKey(p))&&this.failedResources.has(pageKey(f.page));
 }
 beginFrame(){this.pinned.clear();this._pump();return this;}
 get(path){
  const f=this._frame(path);if(!f){this.stats.misses++;return null;}
  let k=pageKey(f.page),e=this.resident.get(k),standalone=false;
  if(!e){k=frameKey(this._path(path));e=this.resident.get(k);standalone=true;}
  if(!e){this.stats.misses++;return null;}
  this.stats.hits++;this.pinned.add(k);e.last=++this.sequence;
  return {image:e.image,sx:standalone?0:f.x,sy:standalone?0:f.y,sw:f.width,sh:f.height,atlasPage:!standalone};
 }
 _resource(path){
  const f=this._frame(path),p=this._path(path);if(!f)return null;
  const pk=pageKey(f.page),fk=frameKey(p),page=this.manifest.pages[f.page];
  // Existing loaded/inflight full page always wins. After a working-set mismatch,
  // fetch only exact needed original frames, except ordinary shared global cues
  // on compact pages (boss/settlement are separate groups).
  const common=page?.groups?.includes('fx-global-common')===true;
  const preferFrame=this.failedResources.has(pk)||(this.adaptive&&(this.hybrid||((this.pageEvictions.get(pk)??0)>=2))&&!common&&!this.resident.has(pk)&&!this.inflight.has(pk));
  const picked=preferFrame&&!this.failedResources.has(fk)?fk:!this.failedResources.has(pk)?pk:!this.failedResources.has(fk)?fk:null;
  if(!picked)return null;
  if(isPage(picked))return {key:pk,kind:'page',rec:page};
  return {key:fk,kind:'frame',rec:{path:p,width:f.width,height:f.height}};
 }
 request(path,{priority=0}={}){
  const f=this._frame(path);if(!f)return Promise.resolve(false);
  for(const key of [pageKey(f.page),frameKey(this._path(path))]){
   const resident=this.resident.get(key);if(resident){resident.last=++this.sequence;return Promise.resolve(true);}
  }
  const resource=this._resource(path);if(!resource)return Promise.resolve(false);
  const {key,rec,kind}=resource;this.stats.requests++;
  if(this.inflight.has(key))return this.inflight.get(key).promise;
  if(this.queued.has(key)){const item=this.queued.get(key);item.priority=Math.max(priority,item.priority);item.last=++this.sequence;return item.promise;}
  const limit=this.hybrid?this.maxQueue*2:this.maxQueue;
  if(this.queued.size>=limit){
    let victim=null;for(const x of this.queued.values())if(!victim||x.priority<victim.priority||x.priority===victim.priority&&x.last<victim.last)victim=x;
    if(victim.priority>priority){this.stats.pressure++;return Promise.resolve(false);}
    this.queued.delete(victim.key);victim.resolve(false);this.stats.pressure++;
  }
  let resolve;const promise=new Promise(r=>{resolve=r});
  this.queued.set(key,{key,kind,rec,promise,resolve,priority,last:++this.sequence,generation:this.generation});
  this._pump();return promise;
 }
 async _fetchBlob(src,signal,generation){
  if(this.blobs.has(src)){const v=this.blobs.get(src);this.blobs.delete(src);this.blobs.set(src,v);this.stats.blobHits++;return v;}
  if(!this.fetcher)throw Error('atlas fetch unavailable');
  this.stats.fetchCalls++;
  const response=await this.fetcher(src,{signal,mode:'cors'});if(!response.ok)throw Error('atlas source HTTP '+response.status);
  const blob=await response.blob();this.stats.fetchedBlobBytes+=blob.size;
  if(generation===this.generation&&!signal?.aborted&&blob.size<=this.maxBlobBytes&&this.maxBlobBytes>0){
   while(this.blobBytes+blob.size>this.maxBlobBytes&&this.blobs.size){const [key,v]=this.blobs.entries().next().value;this.blobs.delete(key);this.blobBytes-=v.size;this.stats.blobEvictions++;}
   if(!this.blobs.has(src)){this.blobs.set(src,blob);this.blobBytes+=blob.size;this.stats.peakBlobBytes=Math.max(this.stats.peakBlobBytes,this.blobBytes);}
  }return blob;
 }
 // A reservation moves from in-flight to resident without changing the
 // decoded budget. Canceled decodes retain their reservation until they finish.
 _changeUsage(key,bytes,sign){const u=this.usage;u.bytes+=sign*bytes;u[isPage(key)?'pages':'frames']+=sign;}
 _usage(){return {...this.usage};}
 _recordPeak(){const u=this._usage();this.stats.peakDecodedBytes=Math.max(this.stats.peakDecodedBytes,u.bytes);this.stats.peakPages=Math.max(this.stats.peakPages,u.pages);this.stats.peakFrames=Math.max(this.stats.peakFrames,u.frames);}
 _remove(key){
  const e=this.resident.get(key);if(!e)return;
  this.resident.delete(key);this._changeUsage(key,e.bytes,-1);try{this.onEvict(e.image);}finally{close(e.image);}
  this.stats.evictions++;
  if(isPage(key)){this.stats.pageEvictions++;this.pageEvictions.set(key,(this.pageEvictions.get(key)??0)+1);
   if(!this._clearing&&this.adaptive&&this.stats.pageEvictions>=this.maxPages*2&&this.pageEvictions.get(key)>=2)this._enableHybrid('repeated-page-eviction');
  }else this.stats.frameEvictions++;
 }
 _makeRoom(item){
  const bytes=item.bytes;if(bytes>this.maxDecodedBytes)return false;
  let u=this._usage();
  const excess=()=>u.bytes+bytes>this.maxDecodedBytes||(item.kind==='page'?u.pages>=this.maxPages:u.frames>=this.maxFrames);
  while(excess()){
   // Speculative preloads never evict any decoded resources. Ready true art wins.
   if(item.priority<=0)return false;
   const countLimited=item.kind==='page'?u.pages>=this.maxPages:u.frames>=this.maxFrames;
   let oldest=null;for(const [k,v] of this.resident)if(!this.pinned.has(k)&&(!countLimited||(item.kind==='page')===isPage(k))&&(!oldest||v.last<oldest.last)){oldest={key:k,last:v.last};}
   if(!oldest)return false;this._remove(oldest.key);u=this._usage();
  }return true;
 }
 _pump(){
  if(this._pumping)return;this._pumping=true;
  try{while(this.inflight.size<(this.hybrid?this.maxInflight*2:this.maxInflight)&&this.queued.size){
   let item=null;for(const x of this.queued.values())if(!item||x.priority>item.priority||x.priority===item.priority&&x.last>item.last)item=x;
   const {key,rec,kind}=item,bytes=rec?.width*rec?.height*4;
   if(item.generation!==this.generation||!Number.isSafeInteger(bytes)||bytes<=0||bytes>this.maxDecodedBytes){
    this.queued.delete(key);item.resolve(false);if(rec){this.failedResources.add(key);this.stats.failures++;}continue;
   }
   item.bytes=bytes;
   if(!this._makeRoom(item)){
    if(item.priority<=0){this.queued.delete(key);item.resolve(false);this.stats.pressure++;continue;}
    break; // pinned in current frame: retry on beginFrame
   }
   this.queued.delete(key);item.controller=new AbortController();this.inflight.set(key,item);this._changeUsage(key,item.bytes,1);this._recordPeak();
   void (async()=>{
    let image=null,sourceBytes=rec.bytes??0;
    try{
     const src=await this.resolve(rec.path);
     const blobLoader=async(src,signal)=>{const b=await this._fetchBlob(src,signal,item.generation);sourceBytes=b.size;return b;};
     image=await this.loadImage(src,item.controller.signal,blobLoader);
     if(!image)throw Error('empty atlas source');
     if(item.generation!==this.generation||item.controller.signal.aborted){close(image);image=null;item.resolve(false);return;}
     const [w,h]=sizeOf(image);if(w!==rec.width||h!==rec.height)throw Error('atlas decode dimensions mismatch');
     this.inflight.delete(key);this.resident.set(key,{image,bytes,last:++this.sequence});this.stats.loads++;this.stats.decodedSourceBytes+=sourceBytes;
     if(kind==='page'){this.stats.pageLoads++;this.stats.pageSourceBytes+=sourceBytes;}
     else{this.stats.frameLoads++;this.stats.frameSourceBytes+=sourceBytes;}
     this._recordPeak();item.resolve(true);
    }catch(e){
     close(image);if(item.generation===this.generation&&!item.controller.signal.aborted){this.failedResources.add(key);this.stats.failures++;}
     item.resolve(false);
    }finally{
     if(this.inflight.get(key)===item){this.inflight.delete(key);this._changeUsage(key,item.bytes,-1);}this._pump();
    }
   })();
  }}finally{this._pumping=false}
 }
 clear(){
  this.generation++;this._clearing=true;
  for(const k of [...this.resident.keys()])this._remove(k);this._clearing=false;
  for(const item of this.queued.values())item.resolve(false);this.queued.clear();
  for(const item of this.inflight.values()){item.controller.abort();item.resolve(false);}
  // Keep canceled flight reservations until actual decode/cancel completion.
  this.failedResources.clear();this.pinned.clear();this.blobs.clear();this.blobBytes=0;this.pageEvictions.clear();this.hybrid=false;this.hybridReason=null;return this;
 }
 getStats(){
  const usage=this._usage(),resident=[...this.resident.entries()];
  return {...this.stats,bytesFetched:this.stats.decodedSourceBytes, // historical field; decode input bytes, NOT network bytes
   residentPages:resident.filter(([k])=>isPage(k)).length,residentFrames:resident.filter(([k])=>!isPage(k)).length,
   inflightPages:[...this.inflight.keys()].filter(isPage).length,inflightFrames:[...this.inflight.keys()].filter(k=>!isPage(k)).length,
   queuedPages:[...this.queued.keys()].filter(isPage).length,queuedFrames:[...this.queued.keys()].filter(k=>!isPage(k)).length,
   failedPages:[...this.failedResources].filter(isPage).length,failedFrames:[...this.failedResources].filter(k=>!isPage(k)).length,
   decodedBytes:resident.reduce((n,[,x])=>n+x.bytes,0),reservedDecodedBytes:usage.bytes,maxDecodedBytes:this.maxDecodedBytes,maxPages:this.maxPages,maxFrames:this.maxFrames,
   compressedBlobBytes:this.blobBytes,compressedBlobCount:this.blobs.size,maxBlobBytes:this.maxBlobBytes,hybrid:this.hybrid,hybridReason:this.hybridReason};
 }
}
