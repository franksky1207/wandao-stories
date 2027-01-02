// Read-only appearance catalogues and in-memory test display selection.
import {appearanceItemSpec} from './appearance-authority.mjs';
// This module never grants ownership, executes transactions, or accesses a save.
export function buildAppearanceCatalogue(residenceIndex,outfitIndex){
 const themes=new Map(outfitIndex.themes.map(t=>[t.id,t]));
 const residence=residenceIndex.residences.map(v=>{
  const {tier,free,price}=appearanceItemSpec('residence',v.id);
  if(!free&&tier!==v.tier)throw Error('住宅階級索引不一致');
  return {id:v.id,name:v.name,path:v.path,panorama:v.panorama??null,tier,order:String(v.number).padStart(2,'0'),free,price,description:free?'學園免費提供的初始私人宿舍・永久可用':'第'+v.tier+'階住宅・無購買前置'};
 });
 const outfit=outfitIndex.outfits.filter(v=>v.view==='front').map(v=>{
  const t=themes.get(v.themeId),{tier,free,price}=appearanceItemSpec('outfit',v.themeId??'initial');
  if(!free&&(!t||tier!==(t.tier==='advanced'?2:1)))throw Error('造型階級索引不一致');
  return {id:v.themeId??'initial',name:t?.name??'初始造型',gender:v.gender,path:v.path,order:v.academyNumber+'-'+v.theme,tier,free,price,description:t?(t.academyNumber+'院・'+(t.tier==='advanced'?'高階造型，須買齊該院兩款一般造型':'一般造型，同院兩款同價')):'免費初始造型'};
 });
 // All IDs and paths form a single canonical catalogue, never materialized
 // or decoded for every possible pairing.
 if(new Set(residence.map(x=>x.id)).size!==residence.length||new Set(outfit.map(x=>x.gender+'|'+x.id)).size!==outfit.length)throw Error('外觀目錄含重複識別碼');
 return {residence,outfit};
}
export async function loadAppearanceCatalogue({assetURL,fetcher=fetch}){
 const get=async path=>{const r=await fetcher(assetURL(path));if(!r.ok)throw Error('目錄載入失敗 '+r.status);return r.json()};
 const [r,o]=await Promise.all([get('assets/residences/residence-index.json'),get('assets/outfits/outfit-index.json')]);
 return buildAppearanceCatalogue(r,o);
}
export function filterAppearanceRows(rows,{query='',tier='all',owned='all',isOwned=()=>false}={}){
 const q=query.trim().toLocaleLowerCase();
 return rows.filter(v=>(tier==='all'||String(v.tier)===tier)&&(owned==='all'||(owned==='owned'?isOwned(v.id):!isOwned(v.id)))&&(!q||(v.name+' '+v.description).toLocaleLowerCase().includes(q)));
}
export function createAppearanceStore({assetURL,fetcher=fetch}={}){
 let data=null,pending=null,disposed=false;
 const active={residence:'residence-00',outfit:'initial'};
 // Ownership is a completely separate, non-changing shop demonstration.
 const fixtureOwnership={residence:new Set(['residence-00','residence-01','residence-21']),outfit:new Set(['initial','outfit-01-01','outfit-01-02'])};
 async function load(){
  if(data)return data;if(pending)return pending;
  pending=loadAppearanceCatalogue({assetURL,fetcher}).then(c=>{
   if(!disposed)data=c;return c;
  }).catch(e=>{pending=null;throw e});
  return pending;
 }
 const rows=(kind,gender='male',mode='private')=>(data?.[kind]??[]).filter(v=>(kind==='residence'||v.gender===gender)&&(mode!=='shop'||!v.free));
 const current=(kind,gender='male')=>rows(kind,gender).find(x=>x.id===active[kind])??null;
 const owned=(kind,id)=>fixtureOwnership[kind]?.has(id)??false;
 function choose(kind,id,gender='male'){if(!['residence','outfit'].includes(kind)||!rows(kind,gender).some(x=>x.id===id))return false;active[kind]=id;return true}
 const stats=()=>({loaded:!!data,residences:data?.residence.length??0,paidResidences:data?.residence.filter(x=>!x.free).length??0,outfits:{male:rows('outfit','male').length,female:rows('outfit','female').length},active:{...active}});
 return {load,rows,current,owned,choose,stats,dispose(){disposed=true;data=null;pending=null}};
}
// Bound only our own decoded-image references. Visible DOM and the browser's
// native transport cache may also retain current resources. Never preload a
// complete catalogue. Failed requests are evicted so a retry can recover.
export function createDisplayImageCache({assetURL,imageFactory=()=>new Image(),limit=6}={}){
 const entries=new Map(),pending=new Set();let errors=0,disposed=false;
 function trim(){while(entries.size>limit)entries.delete(entries.keys().next().value)}
 function load(path){
  if(!path||disposed)return Promise.reject(Error('圖片已離開展示'));
  if(entries.has(path)){const old=entries.get(path);entries.delete(path);entries.set(path,old);return old.promise}
  const image=imageFactory(),row={image,ready:false,promise:null,cancel:null};
  row.promise=new Promise((resolve,reject)=>{
   let ended=false;
   const finish=(error,aborted=false)=>{if(ended)return;ended=true;pending.delete(row);image.onload=image.onerror=null;if(error){if(!aborted)errors++;if(entries.get(path)===row)entries.delete(path);reject(error)}else{row.ready=true;resolve(image)}};
   row.cancel=()=>{finish(new DOMException('已離開圖片展示','AbortError'),true);if(image.removeAttribute)image.removeAttribute('src')};
   pending.add(row);
   image.onload=async()=>{try{if(typeof image.decode==='function')await image.decode();finish(null)}catch(e){finish(e)}};
   image.onerror=()=>finish(Error('圖片載入失敗：'+path));
   if(path.endsWith("-pano.webp"))image.crossOrigin="anonymous";
  image.src=assetURL(path);
  });
  entries.set(path,row);trim();return row.promise;
 }
 const stats=()=>({entries:entries.size,pending:[...entries.values()].filter(x=>!x.ready).length,decodedBytes:[...entries.values()].reduce((s,x)=>s+(x.ready?x.image.naturalWidth*x.image.naturalHeight*4:0),0),errors});
 return {load,stats,dispose(){disposed=true;for(const row of [...pending])row.cancel();entries.clear()}};
}
