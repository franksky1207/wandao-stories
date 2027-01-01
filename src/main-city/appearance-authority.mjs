// The existing formal 40-residence / 120-theme identifiers are derived from
// the published index numbering contract. Names, images and panorama metadata
// remain exclusively in the existing asset indices. No fixture ownership.
import {assertWorldLocation} from '../exploration/world.mjs';
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const kinds=['residence','outfit'];
const keys={residence:'residences',outfit:'outfits'};
const active={residence:'residenceId',outfit:'outfitId'};
const validSex=sex=>sex==='male'||sex==='female';
export const SEX_CHANGE_COST=40000;
export const residenceTier=n=>n===0?0:n<=12?1:n<=22?2:n<=30?3:n<=35?4:n<=38?5:6;
const school='(0[1-9]|[1-3][0-9]|40)';
const residenceIdRe=new RegExp('^residence-(00|'+school+')$');
const outfitIdRe=new RegExp('^outfit-'+school+'-0([123])$');
export function appearanceItemSpec(kind,id){
 check(typeof id==='string','外觀識別碼錯誤');
 if(kind==='residence'){
  const m=residenceIdRe.exec(id);check(m,'查無住宅');
  const n=Number(m[1]),tier=residenceTier(n);
  return {kind,id,tier,free:tier===0,price:tier===0?0:20000*2**(tier-1),requires:[]};
 }
 check(kind==='outfit','未知外觀分類');
 if(id==='initial')return {kind,id,tier:0,free:true,price:0,requires:[]};
 const m=outfitIdRe.exec(id);check(m,'查無造型');
 const advanced=m[2]==='3';
 return {kind,id,tier:advanced?2:1,free:false,price:advanced?6000:2000,requires:advanced?['outfit-'+m[1]+'-01','outfit-'+m[1]+'-02']:[]};
}
export const appearanceIds=()=>Object.freeze({residences:Array.from({length:41},(_,i)=>'residence-'+String(i).padStart(2,'0')),outfits:['initial',...Array.from({length:40},(_,i)=>[1,2,3].map(t=>'outfit-'+String(i+1).padStart(2,'0')+'-0'+t)).flat()]});
export const currentAppearanceGender=s=>s.settings?.exploreGender??'male';
export function validateAppearanceState(state){
 const a=state.appearance;
 check(a&&Object.keys(a).length===4,'外觀資料格式錯誤');
 check(!Object.hasOwn(state.settings??{},'exploreGender')||validSex(state.settings.exploreGender),'角色性別資料錯誤');
 for(const kind of kinds){
  const owned=a[keys[kind]];
  check(Array.isArray(owned)&&owned.every(x=>typeof x==='string')&&new Set(owned).size===owned.length,'外觀所有權資料錯誤');
  const mustHave=kind==='residence'?'residence-00':'initial';
  check(owned.includes(mustHave)&&owned.includes(a[active[kind]]),'未持有初始或當前外觀');
  for(const id of owned){
   const spec=appearanceItemSpec(kind,id);
   check(spec.requires.every(x=>owned.includes(x)),'高階造型須持有同院兩款普通造型');
  }
 }
 return state;
}
function mayAct(s,door){
 if(s.location?.mapId!=='radial'||s.location.sceneId!=='city-hall-'+door||s.activity||s.time?.sleepNotice||s.gear?.pending)return false;
 try{assertWorldLocation(s.location);return true;}catch{return false;}
}
export function quoteAppearance(s,kind,id){
 validateAppearanceState(s);
 const spec=appearanceItemSpec(kind,id),owned=s.appearance[keys[kind]].includes(id),using=s.appearance[active[kind]]===id;
 const missing=spec.requires.filter(x=>!s.appearance[keys[kind]].includes(x));
 const discount=!spec.free&&s.items.includes('31D')?0.25:0;
 const cost=spec.price*(1-discount);
 const inShop=mayAct(s,'shop'),inResidence=mayAct(s,'residence');
 return {...spec,owned,using,missing,cost,discount,balance:s.resources.gold,canBuy:inShop&&!spec.free&&!owned&&missing.length===0&&s.resources.gold>=cost,canUse:inResidence&&owned&&!using};
}
function guard(s,door){validateAppearanceState(s);check(mayAct(s,door),door==='shop'?'請先到外觀商店並完成目前活動或待選交易。':'請先返回私人住宅並完成目前活動或待選交易。');}
export function purchaseAppearance(s,kind,id){
 guard(s,'shop');
 const q=quoteAppearance(s,kind,id);
 check(!q.free,'初始外觀永久免費持有');
 check(!q.owned,'已持有此商品');
 check(q.missing.length===0,'須先購入同院兩款普通造型');
 check(s.resources.gold>=q.cost,'金錢不足');
 s.resources.gold-=q.cost;
 s.appearance[keys[kind]].push(id);
 return {action:'purchase',kind,id,cost:q.cost,using:false};
}
export function useAppearance(s,kind,id){
 guard(s,'residence');
 const q=quoteAppearance(s,kind,id);
 check(q.owned,'尚未持有此商品');
 check(!q.using,'已在使用此商品');
 s.appearance[active[kind]]=id;
 return {action:'use',kind,id,cost:0,using:true};
}
export function quoteGenderChange(s,gender){
 validateAppearanceState(s);check(validSex(gender),'不合法的性別');
 const from=currentAppearanceGender(s),balance=s.resources.gold;
 return {action:'gender',kind:'gender',gender,from,cost:SEX_CHANGE_COST,balance,canChange:mayAct(s,'shop')&&gender!==from&&balance>=SEX_CHANGE_COST};
}
export function changeAppearanceGender(s,gender){
 guard(s,'shop');
 const q=quoteGenderChange(s,gender);
 check(q.from!==gender,'已使用此性別');
 check(q.balance>=q.cost,'金錢不足');
 s.resources.gold-=q.cost;s.settings.exploreGender=gender;
 return {action:'gender',kind:'gender',gender,from:q.from,cost:q.cost};
}
// Player-service transactions re-quote against the owning durable draft; input
// contains only an intended operation, never price, ownership or discount.
export function executeAppearance(service,{action,kind,id,gender},{operationId=crypto.randomUUID()}={}){
 if(action==='purchase')return service.command('appearance-purchase',{kind,id},s=>purchaseAppearance(s,kind,id),{operationId});
 if(action==='use')return service.command('appearance-use',{kind,id},s=>useAppearance(s,kind,id),{operationId});
 if(action==='gender')return service.command('appearance-gender',{gender},s=>changeAppearanceGender(s,gender),{operationId});
 throw Error('未知外觀操作');
}
// Existing fixed residence scene ID/door/return coordinates do not change;
// only the formal owned appearance determines the visual asset path.
export function resolveOwnedResidenceScene(descriptor,state){
 if(descriptor?.doorId!=='residence')return descriptor;
 validateAppearanceState(state);
 const id=state.appearance.residenceId;
 const path='assets/residences/'+id.slice(-2);
 return {...descriptor,scenePath:path+'.webp',panoramaPath:path+'-pano.webp'};
}
export const appearanceSceneDescriptor=resolveOwnedResidenceScene;
// Existing art path numbering contract; preview and active rendering resolve
// the identical gender/theme pair, not another ownership item or battle stat.
export function appearancePortraitPath(state){
 validateAppearanceState(state);
 const gender=currentAppearanceGender(state),id=state.appearance.outfitId;
 return id==='initial'?'assets/outfits/00/'+gender+'-front.webp':'assets/outfits/'+id.slice(7,9)+'/'+id.slice(10,12)+'/'+gender+'-front.webp';
}
