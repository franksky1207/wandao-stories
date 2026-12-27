// Runtime-derived texture pages only. No combat state, mechanics or event synthesis.
// Pages are fetched by formal path through the caller's pinned asset resolver.
const MIB=1024*1024;
const sizeOf=im=>[im.naturalWidth??im.width,im.naturalHeight??im.height];
const close=im=>{try{im?.close?.()}catch{}};
async function browserImage(src,signal){
 if(!src)return null;
 if(typeof src!=='string')return src;
 // A CORS-clean decode is required by WebGL. Fetch is cancelable on scene exit.
 const response=await fetch(src,{signal,mode:'cors'});
 if(!response.ok)throw Error('atlas page HTTP '+response.status);
 const blob=await response.blob();
 if(signal?.aborted)throw new Error('atlas request aborted');
 if(typeof createImageBitmap==='function'){
  // WebGL pixelStore premultiplication is ignored for ImageBitmap. Make it explicit.
  return createImageBitmap(blob,{premultiplyAlpha:'premultiply'});
 }
 if(typeof Image==='undefined')throw Error('image decoder unavailable');
 const url=URL.createObjectURL(blob);
 try{return await new Promise((resolve,reject)=>{
  const img=new Image();img.decoding='async';
  const cancel=()=>{img.src='';reject(Error('atlas request aborted'));};
  img.onload=()=>{signal?.removeEventListener('abort',cancel);resolve(img)};
  img.onerror=()=>{signal?.removeEventListener('abort',cancel);reject(Error('atlas image decode failed'))};
  signal?.addEventListener('abort',cancel,{once:true});img.src=url;
 })}finally{URL.revokeObjectURL(url)}
}
export class EffectAtlasCache {
 constructor({resolve=x=>x,loadImage=browserImage,onEvict=()=>{},maxDecodedBytes=64*MIB,maxPages=16,maxInflight=3,maxQueue=32}={}){
  this.resolve=resolve;this.loadImage=loadImage;this.onEvict=onEvict;
  this.maxDecodedBytes=Math.max(1,maxDecodedBytes);this.maxPages=Math.max(1,maxPages);this.maxInflight=Math.max(1,maxInflight);this.maxQueue=Math.max(1,maxQueue);
  this.resident=new Map();this.inflight=new Map();this.queued=new Map();this.failedPages=new Set();this.pinned=new Set();this.manifest=null;this.generation=0;
  this.sequence=0;this.stats={requests:0,loads:0,evictions:0,failures:0,pressure:0,hits:0,misses:0,bytesFetched:0,peakDecodedBytes:0,peakPages:0};
 }
 setManifest(atlas){
  if(this.manifest===atlas)return this;
  this.clear();this.manifest=atlas?.schemaVersion===1&&Array.isArray(atlas.pages)&&atlas.frames?atlas:null;return this;
 }
 hasFrame(path){return Object.hasOwn(this.manifest?.frames??{},path);}
 failed(path){const f=this.manifest?.frames?.[path];return !!f&&this.failedPages.has(f.page);}
 beginFrame(){this.pinned.clear();this._pump();return this;}
 _frame(path){return this.manifest?.frames?.[typeof path==='string'?path:path?.path];}
 get(path){
  const f=this._frame(path),e=f&&this.resident.get(f.page);
  if(!e){this.stats.misses++;return null;}
  this.stats.hits++;this.pinned.add(f.page);e.last=++this.sequence;
  return {image:e.image,sx:f.x,sy:f.y,sw:f.width,sh:f.height,atlasPage:true};
 }
 request(path,{priority=0}={}){
  const f=this._frame(path);if(!f)return Promise.resolve(false);
  const page=f.page;
  if(this.resident.has(page)){const item=this.resident.get(page);item.last=++this.sequence;return Promise.resolve(true);}
  if(this.failedPages.has(page))return Promise.resolve(false);
  this.stats.requests++;
  if(this.inflight.has(page))return this.inflight.get(page).promise;
  if(this.queued.has(page)){const item=this.queued.get(page);item.priority=Math.max(priority,item.priority);item.last=++this.sequence;return item.promise;}
  // Preloads are opportunistic; a later hot request may displace oldest low-priority preloads.
  if(this.queued.size>=this.maxQueue){
    const victim=[...this.queued.values()].sort((a,b)=>a.priority-b.priority||a.last-b.last)[0];
    if(victim.priority>priority){this.stats.pressure++;return Promise.resolve(false);}
    this.queued.delete(victim.page);victim.resolve(false);this.stats.pressure++;
  }
  let resolve;const promise=new Promise(r=>{resolve=r});
  this.queued.set(page,{page,promise,resolve,priority,last:++this.sequence,generation:this.generation});
  this._pump();return promise;
 }
 _usage(){let bytes=0;for(const x of this.resident.values())bytes+=x.bytes;for(const x of this.inflight.values())bytes+=x.bytes;return {bytes,pages:this.resident.size+this.inflight.size};}
 _recordPeak(){const u=this._usage();this.stats.peakDecodedBytes=Math.max(this.stats.peakDecodedBytes,u.bytes);this.stats.peakPages=Math.max(this.stats.peakPages,u.pages);}
 _remove(page){
  const e=this.resident.get(page);if(!e)return;
  this.resident.delete(page);try{this.onEvict(e.image);}finally{close(e.image);}
  this.stats.evictions++;
 }
 _makeRoom(bytes){
  if(bytes>this.maxDecodedBytes)return false;
  let u=this._usage();
  while(u.pages>=this.maxPages||u.bytes+bytes>this.maxDecodedBytes){
   const old=[...this.resident.entries()].filter(([k])=>!this.pinned.has(k)).sort((a,b)=>a[1].last-b[1].last)[0];
   if(!old)return false;this._remove(old[0]);u=this._usage();
  }return true;
 }
 _pump(){
  if(this._pumping)return;this._pumping=true;
  try{while(this.inflight.size<this.maxInflight&&this.queued.size){
   const item=[...this.queued.values()].sort((a,b)=>b.priority-a.priority||b.last-a.last)[0],page=item.page,rec=this.manifest?.pages?.[page],bytes=rec?.width*rec?.height*4;
   if(item.generation!==this.generation||!Number.isSafeInteger(bytes)||bytes<=0||bytes>this.maxDecodedBytes){
    this.queued.delete(page);item.resolve(false);if(rec){this.failedPages.add(page);this.stats.failures++;}continue;
   }
   if(!this._makeRoom(bytes))break; // pinned by current frame, retry on beginFrame
   this.queued.delete(page);item.bytes=bytes;item.controller=new AbortController();this.inflight.set(page,item);this._recordPeak();
   void (async()=>{
    let image=null;
    try{
     const src=await this.resolve(rec.path);
     image=await this.loadImage(src,item.controller.signal);
     if(!image)throw Error('empty atlas page');
     if(item.generation!==this.generation||item.controller.signal.aborted){close(image);image=null;item.resolve(false);return;}
     const [w,h]=sizeOf(image);if(w!==rec.width||h!==rec.height)throw Error('atlas decode dimensions mismatch');
     this.inflight.delete(page);this.resident.set(page,{image,bytes,last:++this.sequence});this.stats.loads++;this.stats.bytesFetched+=rec.bytes??0;this._recordPeak();item.resolve(true);
    }catch(e){
     close(image);if(item.generation===this.generation&&!item.controller.signal.aborted){this.failedPages.add(page);this.stats.failures++;}
     item.resolve(false);
    }finally{
     if(this.inflight.get(page)===item)this.inflight.delete(page);this._pump();
    }
   })();
  }}finally{this._pumping=false}
 }
 clear(){
  this.generation++;
  for(const k of [...this.resident.keys()])this._remove(k);
  for(const item of this.queued.values())item.resolve(false);this.queued.clear();
  for(const item of this.inflight.values()){item.controller.abort();item.resolve(false);}
  // Records remain until actual async cancellation completes; do not start a second
  // generation of allocations in parallel. A new request can be retried after the
  // old flight drains. In-flight reservation is kept in reported memory bound.
  this.failedPages.clear();this.pinned.clear();return this;
 }
 getStats(){
  const usage=this._usage();
  return {...this.stats,residentPages:this.resident.size,inflightPages:this.inflight.size,queuedPages:this.queued.size,failedPages:this.failedPages.size,decodedBytes:[...this.resident.values()].reduce((n,x)=>n+x.bytes,0),reservedDecodedBytes:usage.bytes,maxDecodedBytes:this.maxDecodedBytes,maxPages:this.maxPages};
 }
}
