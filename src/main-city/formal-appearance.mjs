// Formal hall adapters. Own presentation and local preview/filter state only;
// the existing player service commits all actual ownership and gold changes.
import {getWorldMap} from '../exploration/world.mjs';
const academyName=id=>getWorldMap('academy-'+id).label.replace(/^\d{2}\s+/,'');
import {loadAppearanceCatalogue,filterAppearanceRows,createDisplayImageCache} from './appearance.mjs';
import {appearancePortraitPath,currentAppearanceGender,quoteAppearance,quoteGenderChange,executeAppearance,resolveOwnedResidenceScene,appearanceSceneDescriptor} from './appearance-authority.mjs';
export {resolveOwnedResidenceScene,appearanceSceneDescriptor};
const styleHref=new URL('./formal-appearance.css',import.meta.url).href;
function style(){
 if(!document.querySelector('link[data-formal-appearance-style]')){
  const l=document.createElement('link');l.rel='stylesheet';l.href=styleHref;l.dataset.formalAppearanceStyle='';document.head.append(l);
 }
}
const el=(tag,text,css)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(css)e.className=css;return e};
const btn=(text,fn)=>{const e=el('button',text);e.type='button';e.addEventListener('click',fn);return e};
const fmt=n=>new Intl.NumberFormat('zh-TW').format(n);
const sexes={male:'男性',female:'女性'};
const titles={residence:'住宅',outfit:'造型'};
const option=(s,v,label)=>{const o=el('option',label);o.value=v;s.append(o)};
const labeled=(label,input)=>{const e=el('label',label);e.append(input);return e};
const field=(text,value)=>{const d=el('div',null,'formal-appearance-field');d.append(el('span',text),el('strong',value));return d};
const readyWriter=(service,v)=>!document.hidden&&!(service.isWritable?.()===false)&&!v?.state?.activity&&!v?.state?.time?.sleepNotice&&!v?.state?.gear?.pending;
// Render the current owned character as an independent layer on top of the
// existing residence panorama. It is not part of the sphere texture.
export function mountResidencePortrait({host,state,assetBase=new URL('../../',import.meta.url)}){
 style();const image=el('img',null,'formal-residence-portrait');image.draggable=false;image.decoding='async';image.alt='目前使用造型';host.append(image);
 let path='',disposed=false;
 const refresh=next=>{
  if(disposed||!next)return;
  const target=appearancePortraitPath(next);
  if(path!==target){path=target;image.src=new URL(path,assetBase).href;}
 };
 refresh(state);
 return {refresh,dispose(){disposed=true;image.removeAttribute('src');image.remove()}};
}
export function mountFormalAppearance({container,service,mode,doorId,kind,repoBase,assetBase,onChange=()=>{},onError=()=>{}}={}){
 if(!container||!service)throw Error('缺少正式外觀介面');
 mode=mode??(doorId==='residence'?'private':'shop');
 if(!['shop','private'].includes(mode))throw Error('不合法的外觀館舍');
 if(!['residence','outfit','gender'].includes(kind))kind='residence';
 if(mode==='private'&&kind==='gender')kind='outfit';
 assetBase=assetBase??repoBase??new URL('../../',import.meta.url);
 style();
 const root=el('section',null,'formal-appearance');root.dataset.formalAppearance=mode;container.replaceChildren(root);
 let disposed=false,busy=false,catalogue=null,previewSex=null,selectedId=null,lastSex=null,lastOwnedSignature='',imagePath='',imageVersion=0,loadVersion=0;
 const states={residence:{},outfit:{},gender:{}};
 const head=el('header',null,'formal-appearance-header'),wallet=el('strong','讀取金錢…'),heading=el('h3','');
 wallet.dataset.appearanceGold='';head.append(heading,wallet);root.append(head);
 const tabs=el('nav',null,'formal-appearance-tabs');tabs.setAttribute('aria-label','外觀分類');const tabButtons={};
 for(const k of (mode==='shop'?['residence','outfit','gender']:['residence','outfit'])){const b=btn(titles[k]??'性別變更',()=>setKind(k));b.dataset.appearanceTab=k;tabButtons[k]=b;tabs.append(b)}
 root.append(tabs);
 const notice=el('p','載入外觀目錄…','formal-appearance-status');notice.setAttribute('role','status');root.append(notice);
 const filter=el('div',null,'formal-appearance-filters'),academy=el('select'),tier=el('select'),ownership=el('select'),jump=el('select');
 academy.setAttribute('aria-label','造型學院');tier.setAttribute('aria-label','外觀階級');ownership.setAttribute('aria-label','外觀持有狀態');jump.setAttribute('aria-label','選擇商品');
 const academyLabel=labeled('學院',academy);filter.append(academyLabel,labeled('階級',tier));if(mode==='shop')filter.append(labeled('持有狀態',ownership));filter.append(labeled('商品',jump));root.append(filter);
 const body=el('div',null,'formal-appearance-body'),art=el('div',null,'formal-appearance-art'),img=el('img');img.alt='';img.draggable=false;img.decoding='async';const imageNote=el('p','載入圖片…','formal-appearance-image-note');
 art.append(img,imageNote);
 const detail=el('section',null,'formal-appearance-details'),nav=el('div',null,'formal-appearance-nav');
 const prev=btn('上一件',()=>move(-1)),next=btn('下一件',()=>move(1)),count=el('span','0／0');prev.dataset.appearancePrev='';next.dataset.appearanceNext='';nav.append(prev,count,next);
 const itemTitle=el('h4'),description=el('p',null,'formal-appearance-desc'),facts=el('div',null,'formal-appearance-facts'),action=btn('',()=>void useOrBuy());action.dataset.appearanceAction='';const reason=el('p',null,'formal-appearance-reason');
 detail.append(itemTitle,description,facts,action,reason,nav);body.append(art,detail);root.append(body);
 const genderBox=el('section',null,'formal-appearance-gender'),genderHead=el('h4','造型預覽及性別變更'),genderChoices=el('div',null,'formal-appearance-gender-choices'),genderBtns={};
 for(const sex of ['male','female']){const b=btn('預覽'+sexes[sex],()=>{if(!busy){previewSex=sex;applyFilters({force:true});refresh()}});b.dataset.previewGender=sex;genderBtns[sex]=b;genderChoices.append(b)}
 const genderImage=el('img',null,'formal-gender-preview');genderImage.alt='目前造型的性別預覽';genderImage.draggable=false;genderImage.decoding='async';
 const genderText=el('p'),genderConfirm=btn('',()=>void transact({action:'gender',gender:previewSex}));genderConfirm.dataset.appearanceGenderChange='';genderBox.append(genderHead,genderChoices,genderImage,genderText,genderConfirm);root.append(genderBox);
 const cache=createDisplayImageCache({assetURL:p=>new URL(p,assetBase).href,limit:6});
 let items=[];
 function setStatus(message,error=false){if(disposed)return;notice.textContent=message??'';notice.dataset.error=String(Boolean(error));notice.hidden=!message}
 function getSnapshot(){return service.getSnapshot?.()??null;}
 function getState(){return getSnapshot()?.state??null;}
 function relevantRows(){
  const state=getState();if(!catalogue||!state)return [];
  const sex=previewSex??currentAppearanceGender(state);
  const owned=kind==='residence'?state.appearance.residences:state.appearance.outfits;
  return (catalogue[kind]??[]).filter(x=>(kind==='residence'||x.gender===sex)&&(mode==='shop'?!x.free:owned.includes(x.id))&&(kind!=='outfit'||academy.value==='all'||x.id.slice(7,9)===academy.value));
 }
 function setupFilter(){
  filter.hidden=!catalogue;
  const old=states[kind]??{};
  academyLabel.hidden=kind!=='outfit';academy.replaceChildren();option(academy,'all','所有學院');
  if(kind==='outfit'){for(let i=1;i<=40;i++){const id=String(i).padStart(2,'0');option(academy,id,id+' '+academyName(id));}}
  academy.value=[...academy.options].some(o=>o.value===old.academy)?old.academy:'all';tier.replaceChildren();option(tier,'all','全部階級');
  if(mode==='private')option(tier,'0',kind==='residence'?'免費初始住宅':'初始造型');
  if(kind==='residence')for(let n=1;n<=6;n++)option(tier,String(n),'第'+n+'階');
  else{option(tier,'1','普通');option(tier,'2','高階');}
  tier.value=[...tier.options].some(o=>o.value===old.tier)?old.tier:'all';ownership.replaceChildren();
  option(ownership,'all','全部');option(ownership,'missing','尚未購入');option(ownership,'owned','已持有');ownership.value=old.owned??'all';
  selectedId=old.id??(mode==='private'?getState()?.appearance[kind+'Id']:null);
 }
 function saveFilters(){states[kind]={academy:academy.value,tier:tier.value,owned:ownership.value,id:selectedId};}
 function applyFilters({force=false}={}){
  if(disposed||!catalogue||!getState()||kind==='gender')return;
  const st=getState();const owned=kind==='residence'?st.appearance.residences:st.appearance.outfits;
  items=filterAppearanceRows(relevantRows(),{tier:tier.value,owned:mode==='shop'?ownership.value:'all',isOwned:id=>owned.includes(id)});
  if(!items.some(x=>x.id===selectedId))selectedId=items[0]?.id??null;
  jump.replaceChildren();if(!items.length){option(jump,'','沒有符合條件的商品');jump.disabled=true;}
  else{for(const x of items)option(jump,x.id,x.name);jump.value=selectedId;jump.disabled=busy;}
  saveFilters();draw();
 }
 function setKind(k){
  if(disposed||busy)return;
  if(kind!==k){saveFilters();kind=k;previewSex=getState()?currentAppearanceGender(getState()):null;setupFilter();lastOwnedSignature='';}
  refresh();
 }
 function move(step){
  if(disposed||busy||!items.length)return;
  const i=items.findIndex(x=>x.id===selectedId),n=i+step;
  if(n<0||n>=items.length)return;
  selectedId=items[n].id;jump.value=selectedId;saveFilters();draw();
 }
 function drawImage(item){
  if(!item){
   imageVersion++;imagePath='';img.removeAttribute('src');img.hidden=true;imageNote.hidden=false;imageNote.textContent='沒有符合條件的商品。';return;
  }
  if(item.path===imagePath)return;
  imagePath=item.path;const token=++imageVersion;img.hidden=true;imageNote.hidden=false;imageNote.textContent='載入圖片…';
  cache.load(item.path).then(image=>{
   if(disposed||token!==imageVersion||imagePath!==item.path)return;
   img.src=image.src;img.alt=item.name;img.hidden=false;imageNote.hidden=true;
  }).catch(e=>{if(!disposed&&token===imageVersion){imagePath='';imageNote.textContent='圖片暫時無法載入，可繼續查看商品資訊。';}});
 }
 function draw(){
  if(disposed||!catalogue)return;
  const snap=getSnapshot(),st=snap?.state;if(!st)return;
  const i=items.findIndex(x=>x.id===selectedId),item=items[i];
  jump.disabled=busy||!items.length;prev.disabled=busy||i<=0;next.disabled=busy||i<0||i===items.length-1;count.textContent=(i<0?0:i+1)+'／'+items.length;
  if(!item){drawImage(null);itemTitle.textContent='';description.textContent='';facts.replaceChildren();action.hidden=true;reason.textContent='沒有符合條件的項目。';return}
  drawImage(item);itemTitle.textContent=item.name;description.textContent=item.description.replace(/^(\d{2})院・/,(_,id)=>academyName(id)+'・');
  const q=quoteAppearance(st,kind,item.id);
  facts.replaceChildren(field('持有狀態',q.using?'目前使用':q.owned?'已持有':'尚未持有'));
  action.hidden=false;const writable=readyWriter(service,snap);
  if(mode==='shop'){
   if(q.discount){facts.append(field('原價',fmt(q.price)+' 金錢'),field('餘值秤砣減耗','-25%'));}
   facts.append(field(q.owned?'現行售價':'實付',fmt(q.cost)+' 金錢'));
   if(q.missing.length){const names=q.missing.map(id=>catalogue.outfit.find(x=>x.id===id)?.name??id);reason.textContent='先購入：'+names.join('、');}
   else if(q.owned)reason.textContent='已永久持有，可回私人住宅免費更換。';
   else if(q.balance<q.cost)reason.textContent='金錢不足，尚缺 '+fmt(q.cost-q.balance)+'。';
   else reason.textContent='購買後永久持有，不會自動更換。';
   action.textContent=q.owned?'已持有':'確認購買 · '+fmt(q.cost);
   action.disabled=busy||!writable||!q.canBuy;
  }else{
   reason.textContent='已持有的外觀可免費更換。';
   action.textContent=q.using?'目前使用':'使用此'+titles[kind];action.disabled=busy||!writable||!q.canUse;
  }
 }
 function refresh(){
  if(disposed)return;const snap=getSnapshot(),s=snap?.state;
  if(!s){wallet.textContent='讀取金錢…';return}
  wallet.textContent='金錢 '+fmt(s.resources.gold);
  root.dataset.appearanceKind=kind;heading.textContent=kind==='gender'?'性別變更':(mode==='shop'?'購買':'更換')+titles[kind];
  for(const [k,b] of Object.entries(tabButtons)){b.setAttribute('aria-pressed',String(k===kind));b.disabled=busy;}
  const sex=currentAppearanceGender(s);
  if(previewSex===null||lastSex&&sex!==lastSex){previewSex=sex;lastOwnedSignature='';}
  lastSex=sex;
  filter.hidden=!catalogue||kind==='gender';body.hidden=!catalogue||kind==='gender';genderBox.hidden=mode!=='shop'||!['outfit','gender'].includes(kind);
  if(!genderBox.hidden){
   for(const [k,b] of Object.entries(genderBtns)){b.setAttribute('aria-pressed',String(k===previewSex));b.disabled=busy;}
   genderImage.hidden=kind!=='gender';
   if(kind==='gender'){const previewPath=new URL(appearancePortraitPath({...s,settings:{...s.settings,exploreGender:previewSex}}),assetBase).href;if(genderImage.src!==previewPath)genderImage.src=previewPath;}
   else genderImage.removeAttribute('src');
   const q=quoteGenderChange(s,previewSex);
   genderText.textContent='目前：'+sexes[sex]+'。切換性別每次固定 '+fmt(q.cost)+' 金錢，不受外觀減耗影響；所有收藏、能力及裝備維持不變。'+(previewSex!==sex&&s.resources.gold<q.cost?' 尚缺 '+fmt(q.cost-s.resources.gold)+'。':'');
   genderConfirm.textContent=previewSex===sex?'目前性別：'+sexes[sex]:'確認變更為'+sexes[previewSex]+' · '+fmt(q.cost);
   genderConfirm.disabled=busy||!readyWriter(service,snap)||!q.canChange;
  }
  for(const e of [academy,tier,ownership])e.disabled=busy;
  const signature=JSON.stringify([kind,previewSex,s.appearance.residences,s.appearance.outfits]);
  if(kind==='gender')return;
  if(signature!==lastOwnedSignature){lastOwnedSignature=signature;applyFilters({force:true})}else draw();
 }
 async function transact(input){
  if(disposed||busy||!getState())return;
  busy=true;setStatus('處理中…');refresh();
  try{
   const receipt=await executeAppearance(service,input);
   if(disposed)return;
   const result=receipt?.result?.result;
   if(result?.status==='blocked-by-sleep')throw Error('請先完成休眠確認。');
   if(!result||!['purchase','use','gender'].includes(result.action))throw Error('未能確認外觀操作結果，請重新查看。');
   const state=getState();
   setStatus(result.action==='purchase'?'購買完成，可回私人住宅免費更換。':result.action==='use'?'已更換'+titles[result.kind]+'。':'性別已變更。');
   // Purchases and gender changes publish ownership only after the durable
   // receipt is known. The parent may update its owned residence surface.
   try{onChange({kind:result.kind,action:result.action,state,result});}catch(e){onError(e);}
  }catch(e){if(!disposed)setStatus(e?.message??'外觀操作失敗。',true);onError(e);}
  finally{busy=false;refresh();}
 }
 function useOrBuy(){if(!selectedId)return;return transact({action:mode==='shop'?'purchase':'use',kind,id:selectedId});}
 async function load(){
  const token=++loadVersion;filter.hidden=true;body.hidden=true;genderBox.hidden=kind!=='gender';setStatus('載入外觀目錄…');refresh();
  try{
   const data=await loadAppearanceCatalogue({assetURL:p=>new URL(p,assetBase).href});
   if(disposed||token!==loadVersion)return;
   catalogue=data;filter.hidden=false;body.hidden=false;setStatus('');
   previewSex=currentAppearanceGender(getState());setupFilter();lastOwnedSignature='';refresh();
  }catch(e){if(!disposed&&token===loadVersion){setStatus('外觀目錄暫時無法載入。',true);const retry=btn('重新載入',()=>void load());notice.append(' ',retry);onError(e);}}
 }
 academy.addEventListener('change',()=>applyFilters());tier.addEventListener('change',()=>applyFilters());ownership.addEventListener('change',()=>applyFilters());
 jump.addEventListener('change',()=>{selectedId=jump.value;saveFilters();draw()});
 const visibility=()=>refresh();document.addEventListener('visibilitychange',visibility);
 void load();
 return {refresh,dispose(){if(disposed)return;disposed=true;loadVersion++;imageVersion++;cache.dispose();document.removeEventListener('visibilitychange',visibility);img.removeAttribute('src');genderImage.removeAttribute('src');root.remove()}};
}
export const mountAppearanceHall=mountFormalAppearance;
