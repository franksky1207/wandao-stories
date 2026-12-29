// Read-only appearance catalogues and in-memory test display selection.
// This module never grants ownership, executes transactions, or accesses a save.
const lexical=(a,b)=>a.localeCompare(b,'zh-Hant');
export function buildAppearanceCatalogue(residenceIndex,outfitIndex){
 const themes=new Map(outfitIndex.themes.map(t=>[t.id,t]));
 const residence=residenceIndex.residences.map(v=>{
  const free=v.id==='residence-00';
  return {id:v.id,name:v.name,path:v.path,panorama:v.panorama??null,tier:free?0:v.tier,order:String(v.number).padStart(2,'0'),free,price:free?0:20000*2**(v.tier-1),description:free?'學園免費提供的初始私人宿舍・永久可用':'第'+v.tier+'階住宅・無購買前置'};
 }).sort((a,b)=>a.order.localeCompare(b.order));
 const outfit=outfitIndex.outfits.filter(v=>v.view==='front').map(v=>{
  const t=themes.get(v.themeId),free=v.free===true||!t;
  return {id:v.themeId??'initial',name:t?.name??'初始造型',gender:v.gender,path:v.path,order:v.academyNumber+'-'+v.theme,tier:t?.tier==='advanced'?2:t?1:0,free,price:free?0:t.tier==='advanced'?6000:2000,description:t?(t.academyNumber+'院・'+(t.tier==='advanced'?'高階造型，須買齊該院兩款一般造型':'一般造型，同院兩款同價')):'免費初始造型'};
 });
 // All IDs and paths form a single canonical catalogue, never materialized
 // or decoded for every possible pairing.
 if(new Set(residence.map(x=>x.id)).size!==residence.length||new Set(outfit.map(x=>x.gender+'|'+x.id)).size!==outfit.length)throw Error('外觀目錄含重複識別碼');
 return {residence,outfit};
}
export function filterAppearanceRows(rows,{query='',sort='index',tier='all',owned='all',isOwned=()=>false}={}){
 const q=query.trim().toLocaleLowerCase();
 let result=rows.filter(v=>(tier==='all'||String(v.tier)===tier)&&(owned==='all'||(owned==='owned'?isOwned(v.id):!isOwned(v.id)))&&(!q||(v.name+' '+v.description).toLocaleLowerCase().includes(q)));
 if(sort==='name')result.sort((a,b)=>lexical(a.name,b.name));else if(sort==='tier')result.sort((a,b)=>a.tier-b.tier||a.order.localeCompare(b.order));
 return result;
}
export function createAppearanceStore({assetURL,fetcher=fetch}={}){
 let data=null,pending=null,disposed=false;
 const active={residence:'residence-00',outfit:'initial'};
 // Ownership is a completely separate, non-changing shop demonstration.
 const fixtureOwnership={residence:new Set(['residence-00','residence-01','residence-21']),outfit:new Set(['initial','outfit-01-01','outfit-01-02'])};
 async function load(){
  if(data)return data;if(pending)return pending;
  const get=async path=>{const r=await fetcher(assetURL(path));if(!r.ok)throw Error('目錄載入失敗 '+r.status);return r.json()};
  pending=Promise.all([get('assets/residences/residence-index.json'),get('assets/outfits/outfit-index.json')]).then(([r,o])=>{
   const c=buildAppearanceCatalogue(r,o);if(!disposed)data=c;return c;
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
 const entries=new Map();let errors=0,disposed=false;
 function trim(){while(entries.size>limit)entries.delete(entries.keys().next().value)}
 function load(path){
  if(!path||disposed)return Promise.reject(Error('圖片已離開展示'));
  if(entries.has(path)){const old=entries.get(path);entries.delete(path);entries.set(path,old);return old.promise}
  const image=imageFactory(),row={image,ready:false,promise:null};
  row.promise=new Promise((resolve,reject)=>{
   image.onload=async()=>{try{if(typeof image.decode==='function')await image.decode();row.ready=true;resolve(image)}catch(e){errors++;if(entries.get(path)===row)entries.delete(path);reject(e)}};
   image.onerror=()=>{errors++;if(entries.get(path)===row)entries.delete(path);reject(Error('圖片載入失敗：'+path))};
   if(path.endsWith("-pano.webp"))image.crossOrigin="anonymous";
  image.src=assetURL(path);
  });
  entries.set(path,row);trim();return row.promise;
 }
 const stats=()=>({entries:entries.size,pending:[...entries.values()].filter(x=>!x.ready).length,decodedBytes:[...entries.values()].reduce((s,x)=>s+(x.ready?x.image.naturalWidth*x.image.naturalHeight*4:0),0),errors});
 return {load,stats,dispose(){disposed=true;entries.clear()}};
}
