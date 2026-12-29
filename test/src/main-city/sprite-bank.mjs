// Current character's four directions are decoded before activation. Retain
// both fixed characters (at most 32 x 128 x 128 RGBA, 2 MiB) until route disposal.
import {CHARACTERS} from './characters.mjs';
export class SpriteBank {
 constructor(assetURL,{imageFactory=()=>new Image()}={}){
  this.url=assetURL;this.factory=imageFactory;this.items=new Map();this.active=null;this.last=null;this.sequence=0;this.disposed=false;this.errors=[];this.fallbacks=0;
 }
 paths(gender){return [...new Set(Object.values(CHARACTERS[gender].frames).flatMap(x=>[...x.idle,...x.walk]))]}
 load(path){
  if(this.disposed)return Promise.resolve(null);
  const old=this.items.get(path);if(old)return old.promise;
  const image=this.factory(),rec={image,loaded:false,failed:false,promise:null,finish:null};
  rec.promise=new Promise(resolve=>{
   rec.finish=resolve;
   const fail=()=>{if(!this.disposed){rec.failed=true;this.errors.push(path)}resolve(null)};
   image.onload=async()=>{try{if(typeof image.decode==='function')await image.decode();if(this.disposed)return resolve(null);
     rec.loaded=true;resolve(image)}catch{fail()}finally{image.onload=image.onerror=null}};
   image.onerror=()=>{image.onload=image.onerror=null;fail()};
  });
  this.items.set(path,rec);image.src=this.url(path);return rec.promise;
 }
 async activate(gender){
  if(!CHARACTERS[gender]||this.disposed)return false;
  const token=++this.sequence;
  const images=await Promise.all(this.paths(gender).map(p=>this.load(p)));
  if(this.disposed||token!==this.sequence||images.some(x=>!x))return false;
  this.active=gender;this.last=this.items.get(CHARACTERS[gender].frames.down.idle[0]).image;return true;
 }
 get(path){const rec=this.items.get(path);if(rec?.loaded){this.last=rec.image;return rec.image}this.fallbacks++;return this.last}
 stats(){let loaded=0,bytes=0,pending=0;for(const r of this.items.values()){if(r.loaded){loaded++;bytes+=r.image.naturalWidth*r.image.naturalHeight*4}else if(!r.failed)pending++}return {total:this.items.size,loaded,pending,decodedBytes:bytes,errors:[...this.errors],active:this.active,fallbacks:this.fallbacks}}
 dispose(){this.disposed=true;this.sequence++;for(const r of this.items.values()){r.image.onload=r.image.onerror=null;r.image.src='';r.finish(null)}this.items.clear();this.last=null;this.active=null;}
}
