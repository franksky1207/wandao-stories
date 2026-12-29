const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
const button=(text,fn)=>{const n=el('button','city-btn',text);n.type='button';n.addEventListener('click',fn);return n};
const GROUPS={
 activity:{title:'活動總廳',symbol:'✦',desc:'每週正式活動仍須由玩家確認；踏入總廳不會開週。',items:[
 ['開始下一週','週末自由活動','先選活動，再正式確認。'],
 ['故事週','120條故事・40關','合法路線與關卡資格才可進場。'],
 ['研習週','十項研習數值','一週選一套六日研習方案。'],
 ['問答關','故事內 1,200 關','每題10秒、答對6題通過。'],
 ['挑戰關','故事內 2,400 關','需達成客觀必要目標。'],
 ['劇情關','故事內 1,200 關','依劇情完成邊界續接。']]},
 workshop:{title:'工坊',symbol:'⚒',desc:'查看既有工坊與裝備資訊，不進行正式耗料或交易。',items:[
 ['製作裝備','示意：武器／防具／飾品','依合法技能階級及所需材料。'],
 ['洗煉','示意：詞綴與鎖定','保留既有交易及待選責任。'],
 ['裝備管理','穿戴、鎖定、分解','已裝備或鎖定的物品不可分解。'],
 ['材料清冊','11種材料','顯示持有及產量；不在主城採集。']]},
 battle:{title:'校外對戰門',symbol:'⚔',desc:'示意玩家尚未習得具傷害能力的主動技能。',items:[
 ['校外挑戰','第1／200關｜尚未開放','須習得至少一個具傷害能力主動技能。失敗免費重試。']]},
 contest:{title:'競賽館',symbol:'♜',desc:'當屆競賽、既有參賽資格及獎盃。',items:[
 ['本週競賽','示意：第1週・尚未參加','須達正式海選門檻，每屆一次。'],
 ['榮譽獎盃','最近獎盃／累計','只投影既有正式比賽結果。']]},
 shop:{title:'外觀商店',symbol:'♧',desc:'購買造型與住宅的入口。展示正式素材與既有研究定價，購買依正式金錢及解鎖條件；本階段不交易。',items:[
 ['造型商品','全部120款造型','男女對應正式立繪；一般及高階造型的購入條件沿用既有規格。'],
 ['住宅商品','全部40棟住宅','住宅無購買前置；購買不等於換裝或切換住宅。']]},
 library:{title:'資料館',symbol:'▤',desc:'閱讀及查詢，不由資料館啟動故事或研習。',items:[
 ['個人能力','技能、道具及門檻','依正式取得狀態顯示。'],
 ['研習總覽','十項研習資訊','讀取既有養成，不影響週次。'],
 ['學院一覽','40院資料','合法可見資訊，不揭露劇透。'],
 ['故事一覽','120條故事','僅查閱既有解鎖與進度。'],
 ['紀事錄','已解鎖篇章','未知內容不以提示暴露。']]},
 arcade:{title:'遊藝館',symbol:'◇',desc:'收藏開放時機仍待正式裁決；只示意入口。',items:[
 ['挑戰收藏','已通關的具體挑戰','自由進入、離開、重玩，不重得故事資源。']]},
 residence:{title:'私人住宅',symbol:'⌂',desc:'目前住宅場景與完整玩家立繪。僅觀看、試換示意持有的外觀；不提供購買，也沒有室內走動。',items:[
 ['目前住宅','居所與角色','主城Q版與住宅完整立繪分開。'],
 ['我的造型','已持有造型','試換已持有的造型，不影響主城Q版。'],
 ['我的住宅','已持有住宅','試換已持有的住宅，不改主城景觀。']]}
};
export function createCityUI(container,cb={}){
 container.replaceChildren();
 const shell=el('section','city-ui'), stage=el('div','city-stage'), canvas=el('canvas','city-canvas');
 canvas.tabIndex=0;canvas.setAttribute('aria-label','主城可行走畫面，輕點尋路、按住滑動移動');
 let state={},mapOpen=false,currentFeature=null,selectedGroupItem=0,disposed=false;
 const ch=(key,value)=>cb.onChange?.(key,value);
 const hud=el('div','city-hud'), title=el('div','city-heading'), eyebrow=el('span','city-kicker','萬道學園 ・ 主城原型'), name=el('strong','city-map-name','主城'), badge=el('span','city-indicator','隔離測試');
 title.append(eyebrow,name);hud.append(title,badge);
 const actions=el('div','city-actions');
 const mapBtn=button('地圖',()=>setMapOpen(true));mapBtn.title='開啟完整地圖';
 const statBtn=button('養成',()=>{stats.hidden=!stats.hidden;statBtn.setAttribute('aria-expanded',String(!stats.hidden))});
 const menuBtn=button('功能',()=>{quick.hidden=!quick.hidden;menuBtn.setAttribute('aria-expanded',String(!quick.hidden))});
 const immerse=button('沉浸試玩',()=>{const v=!shell.classList.contains('city-immersive'); if(cb.onImmersive)cb.onImmersive(v);else ch('immersive',v)});
 const nearBtn=button('進入',()=>cb.onEnterNear?.());nearBtn.className='city-near city-btn';nearBtn.hidden=true;
 actions.append(mapBtn,statBtn,menuBtn,immerse);
 const stats=el('aside','city-flyout city-stats');stats.hidden=true;
 stats.append(el('strong','','角色資訊｜測試資料'),el('p','','目前：自由活動 ・ 第1週'),el('p','','十項研習／材料／金錢摘要由既有結果投影，主城走動不改變任何數值。'));
 const statDetail=el('p','city-note','選擇欄位查看隔離資料。');for(const [s,txt] of [['金錢','測試金錢：未接正式存檔。'],['研習數值','十項均為唯讀示意。'],['材料清冊','11種材料均為唯讀示意。']])stats.append(button(s,()=>{statDetail.textContent=txt}));stats.append(button('設定',()=>{stats.hidden=true;shell.classList.remove('city-immersive');ch('immersive',false);controls.open=true;controls.scrollIntoView({block:'nearest'})}),statDetail);
 const quick=el('aside','city-flyout city-quick');quick.hidden=true;
 const quickHeading=el('strong','','功能入口');quick.append(quickHeading);
 const quickList=el('div','city-quick-list');quick.append(quickList);
 const hint=el('p','city-hint','輕點地面尋路 ・ 按住滑動自由移動 ・ 點建築圖示前往');
 const guidance=el('div','city-bottom'); guidance.append(hint,nearBtn);
 const controls=el('details','city-controls');controls.open=globalThis.matchMedia?.('(min-width:981px)').matches??false;
 controls.append(el('summary','','試玩設定、音量與診斷'));
 const controlsContent=el('div','city-controls-content'),fields=el('div','city-fields'),metrics=el('output','city-metrics');
 const refs={}; const num=(k,v)=>['music','sfx'].includes(k)?Number(v):v;
 function select(key,label,options){
  const wrap=el('label','city-control'),caption=el('span','',label),input=el('select');input.setAttribute('aria-label',label);input.dataset.cityControl=key;
  input.addEventListener('change',()=>ch(key,num(key,input.value)));wrap.append(caption,input);fields.append(wrap);refs[key]=input;
  for(const [v,t] of options){const o=el('option','',t);o.value=v;input.append(o)}return input;
 }
 select('gender','人物',[['male','男生Q版'],['female','女生Q版']]);
 select('time','日夜時段',[['dawn','清晨'],['day','白天'],['dusk','黃昏'],['night','夜晚']]);
 select('weather','天氣',[['clear','晴天'],['cloud','陰天'],['rain','柔雨']]);
 const bgmChoices=(cb.bgmChoices??[]).map(v=>Array.isArray(v)?v:[v.id,v.label]).filter(v=>v[0]&&v[0]!=='auto');
 select('bgmMode','BGM 試聽',[['auto','自動輪播'],...bgmChoices]);
 function check(key,label){const w=el('label','city-check'),i=el('input');i.type='checkbox';i.dataset.cityControl=key;i.addEventListener('change',()=>ch(key,i.checked));w.append(i,el('span','',label));fields.append(w);refs[key]=i}
 check('autoDay','自動日夜');check('autoWeather','自動天氣');check('muted','全域靜音');
 for(const [k,t] of [['music','音樂音量'],['sfx','音效音量']]){
  const w=el('label','city-control'),i=el('input'),o=el('output');i.type='range';i.dataset.cityControl=k;i.min=0;i.max=100;i.step=1;i.addEventListener('input',()=>{o.value=i.value+'%';ch(k,Number(i.value))});w.append(el('span','',t),i,o);fields.append(w);refs[k]=i;refs[k+'Out']=o;
 }
 const reset=button('重置測試位置',()=>cb.onReset?.());
 controlsContent.append(fields,metrics,reset,el('p','city-note','主城設定已裁決收斂。保留曲目試聽與日夜、天氣測試；正式BGM曲目及週期仍待後續裁決。'));controls.append(controlsContent);
 const mapPanel=el('div','city-overlay city-map-overlay');mapPanel.hidden=true;mapPanel.setAttribute('role','dialog');mapPanel.setAttribute('aria-modal','true');mapPanel.setAttribute('aria-label','完整主城地圖');
 const mapCard=el('div','city-dialog'),mapHeader=el('header','city-dialog-header'),mapBody=el('div','city-map-body'),mapImage=el('img','city-map-image'),marker=el('span','city-map-player','●'),mapDoors=el('div','city-map-doors'),mapLegend=el('div','city-map-legend'),mapExplain=el('p','city-note');
 mapImage.alt='主城完整背景';mapBody.append(mapImage,mapDoors,marker);mapHeader.append(el('strong','','完整主城地圖'),button('關閉地圖',()=>setMapOpen(false)));mapCard.append(mapHeader,mapBody,mapExplain,mapLegend);mapPanel.append(mapCard);
 const feature=el('div','city-overlay city-feature-overlay');feature.hidden=true;feature.setAttribute('role','dialog');feature.setAttribute('aria-modal','true');feature.setAttribute('aria-label','功能原型');
 const featureCard=el('div','city-dialog city-feature-card'),featureHeader=el('header','city-dialog-header'),featureTitle=el('strong'),returnBtn=button('返回主城',()=>cb.onReturn?.()),featureDesc=el('p','city-note'),tabs=el('div','city-feature-tabs'),detail=el('div','city-feature-detail');
 featureHeader.append(featureTitle,returnBtn);featureCard.append(featureHeader,featureDesc,tabs,detail,el('small','city-note','隔離功能原型 ・ 不扣資源、不建立正式進度；正式功能未接線'));feature.append(featureCard);
 stage.append(canvas,hud,actions,stats,quick,guidance,mapPanel,feature);shell.append(stage,controls);container.append(shell);
 function setMapOpen(value){mapOpen=Boolean(value);mapPanel.hidden=!mapOpen;mapBtn.setAttribute('aria-expanded',String(mapOpen));if(mapOpen){if(state.map){const url=state.mapImageURL??(cb.assetURL?cb.assetURL(state.map.background):state.map.background);if(url)mapImage.src=url;}quick.hidden=true;stats.hidden=true; mapPanel.querySelector('button')?.focus()}else mapBtn.focus()}
 function showFeature(door){const id=typeof door==='string'?door:door?.id;if(!id)return;currentFeature=id;selectedGroupItem=0;const g=GROUPS[id]??{title:door.label??id,desc:'功能入口隔離測試',items:[['查看資訊','功能候選','沒有執行正式交易。']]};featureTitle.textContent=g.title;featureDesc.textContent=g.desc;tabs.replaceChildren();quick.hidden=true;stats.hidden=true;if(mapOpen){mapOpen=false;mapPanel.hidden=true};g.items.forEach(([s],i)=>tabs.append(button(s,()=>renderItem(g,i))));renderItem(g,0);feature.hidden=false;returnBtn.focus();}
 // Shared read-only appearance catalogues. Only fixture ownership and selection live
 // in this workshop's memory; never dispatch a transaction or write a player save.
 const fixtureOwnership={residence:new Set(['residence-01','residence-21']),outfit:new Set(['initial','outfit-01-01','outfit-01-02'])};
 const fixtureActive={residence:'residence-01',outfit:'initial'};
 let cataloguePromise=null,appearanceGeneration=0;
 const resolveAsset=p=>cb.assetURL?cb.assetURL(p):'../../'+p;
 function catalogue(){
  if(!cataloguePromise){
   const fetchIndex=async p=>{const r=await fetch(resolveAsset(p));if(!r.ok)throw new Error('目錄載入失敗 '+r.status);return r.json()};
   cataloguePromise=Promise.all([fetchIndex('assets/residences/residence-index.json'),fetchIndex('assets/outfits/outfit-index.json')]).then(([r,o])=>{
    const themes=new Map(o.themes.map(t=>[t.id,t]));
    return {residence:r.residences.map(v=>({id:v.id,name:v.name,path:v.path,tier:v.tier,order:v.number,price:20000*2**(v.tier-1),description:'第'+v.tier+'階住宅・無購買前置'})),
      outfit:o.outfits.filter(v=>v.view==='front').map(v=>{const t=themes.get(v.themeId);return {id:v.themeId??'initial',name:t?.name??'初始造型',gender:v.gender,path:v.path,order:v.academyNumber+'-'+v.theme,tier:t?.tier==='advanced'?2:t?1:0,price:t?(t.tier==='advanced'?6000:2000):0,description:t?(t.academyNumber+'院・'+(t.tier==='advanced'?'高階造型，須買齊該院兩款一般造型':'一般造型，同院兩款同價')):'免費初始造型'};})};
   }).catch(e=>{cataloguePromise=null;throw e});
  }
  return cataloguePromise;
 }
 function renderAppearance(type,mode,host){
  const token=++appearanceGeneration;host.append(el('p','city-note','載入既有正式外觀目錄…'));
  catalogue().then(data=>{
   if(disposed||token!==appearanceGeneration||!host.isConnected)return;
   host.replaceChildren();
   const gender=state.config?.gender??'male';
   const rows=k=>data[k].filter(v=>k==='residence'||v.gender===gender);
   const owned=(k,id)=>fixtureOwnership[k].has(id);
   const current=k=>rows(k).find(v=>v.id===fixtureActive[k]);
   const note=el('p','city-note','持有與目前使用狀態均為隔離示意；不改正式資料、週次或金錢。');
   if(mode==='home'){
    const scene=current('residence'),person=current('outfit');
    const composition=el('div','city-home-preview');
    if(scene){const img=el('img','city-home-background');img.alt=scene.name;img.src=resolveAsset(scene.path);composition.append(img)}
    if(person){const img=el('img','city-home-person');img.alt=person.name+'完整立繪';img.src=resolveAsset(person.path);composition.append(img)}
    host.append(composition,el('p','','目前住宅：'+(scene?.name??'－')+' ／ 目前造型：'+(person?.name??'－')),note);return;
   }
   const filter=el('div','city-appearance-filter'),find=el('input'),sort=el('select'),ownedSelect=el('select'),tierSelect=el('select');
   function option(select,v,label){const n=el('option','',label);n.value=v;select.append(n)}
   find.type='search';find.placeholder='搜尋名稱';find.setAttribute('aria-label','搜尋外觀名稱');
   sort.setAttribute('aria-label','外觀排序');option(sort,'index','原始排序');option(sort,'name','名稱排序');option(sort,'tier','價位階級');
   ownedSelect.setAttribute('aria-label','持有狀態篩選');option(ownedSelect,'all','全部商品');option(ownedSelect,'owned','示意已持有');option(ownedSelect,'locked','示意未持有');
   tierSelect.setAttribute('aria-label','外觀分類');option(tierSelect,'all','全部分類');if(type==='residence'){for(let i=1;i<=6;i++)option(tierSelect,String(i),'第'+i+'階')}else{option(tierSelect,'0','初始造型');option(tierSelect,'1','一般造型');option(tierSelect,'2','高階造型')}
   filter.append(find,sort,tierSelect);if(mode==='shop')filter.append(ownedSelect);
   const view=el('div','city-appearance-view'),im=el('img','city-appearance-image'),summary=el('div','city-appearance-summary'),nav=el('div','city-preview-nav'),count=el('span','city-note'),thumbs=el('div','city-appearance-thumbs');
   const prev=button('上一件',()=>{index=Math.max(0,index-1);sync()}),next=button('下一件',()=>{index=Math.min(items.length-1,index+1);sync()});
   nav.append(prev,count,next);view.append(im,summary);host.append(filter,view,nav,thumbs,note);
   let items=[],index=0;
   function refresh(){const q=find.value.trim().toLocaleLowerCase();items=rows(type).filter(v=>(mode==='private'?owned(type,v.id):v.tier!==0)&&(ownedSelect.value==='all'||(ownedSelect.value==='owned'?owned(type,v.id):!owned(type,v.id)))&&(tierSelect.value==='all'||String(v.tier)===tierSelect.value)&&(!q||(v.name+' '+v.description).toLocaleLowerCase().includes(q)));
    if(sort.value==='name')items.sort((a,b)=>a.name.localeCompare(b.name,'zh-Hant'));else if(sort.value==='tier')items.sort((a,b)=>a.tier-b.tier||a.order.localeCompare(b.order));
    index=0;sync();
   }
   function sync(){
    summary.replaceChildren();thumbs.replaceChildren();const item=items[index];prev.disabled=index<=0;next.disabled=index>=items.length-1;
    count.textContent=items.length?((index+1)+' / '+items.length):'沒有符合的項目';
    if(!item){im.removeAttribute('src');im.hidden=true;return}
    im.hidden=false;const url=resolveAsset(item.path);if(im.getAttribute('src')!==url)im.src=url;im.alt=item.name;
    summary.append(el('h3','',item.name),el('p','',item.description),el('p','city-note',(owned(type,item.id)?'示意已持有':'示意未持有')+(fixtureActive[type]===item.id?' ・ 目前使用':'')));
    if(mode==='shop'){
     summary.append(el('p','','研究定價：'+item.price.toLocaleString('zh-TW')+' 金錢（非正式售價）'));
     const b=button(owned(type,item.id)?'已持有 ・ 前往私人住宅更換':'購買（第6階段接線）',()=>{});b.disabled=true;summary.append(b);
    }else{
     const b=button(fixtureActive[type]===item.id?'目前使用':'試換此'+(type==='residence'?'住宅':'造型')+'（僅示意）',()=>{fixtureActive[type]=item.id;sync()});b.disabled=fixtureActive[type]===item.id;summary.append(b);
    }
    for(let j=Math.max(0,index-1);j<=Math.min(items.length-1,index+1);j++){
     const candidate=items[j],b=button('',()=>{index=j;sync()}),img=el('img'),label=el('span','',candidate.name);img.alt='';img.loading='lazy';img.src=resolveAsset(candidate.path);b.setAttribute('aria-label','試看 '+candidate.name);b.setAttribute('aria-pressed',String(j===index));b.append(img,label);thumbs.append(b);
    }
   }
   find.addEventListener('input',refresh);for(const field of [sort,ownedSelect,tierSelect])field.addEventListener('change',refresh);refresh();
  }).catch(()=>{if(disposed||token!==appearanceGeneration||!host.isConnected)return;host.replaceChildren(el('p','city-note','外觀目錄暫時無法載入。尚未執行任何正式操作。'),button('重新載入外觀目錄',()=>{host.replaceChildren();renderAppearance(type,mode,host)}))});
 }
 function renderItem(g,i){selectedGroupItem=i;appearanceGeneration++;const [title,status,description]=g.items[i];detail.replaceChildren(el('div','city-feature-status',status),el('h3','',title),el('p','',description));[...tabs.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  if(currentFeature==='shop'||currentFeature==='residence'){
   const host=el('div','city-appearance');detail.append(host);
   if(currentFeature==='shop')renderAppearance(i===0?'outfit':'residence','shop',host);
   else if(i===0)renderAppearance('residence','home',host);
   else renderAppearance(i===1?'outfit':'residence','private',host);
   return;
  }
  const sample=el('div','city-fixture');sample.append(el('span','','狀態｜僅示意'),el('strong','',title==='校外挑戰'?'資格未滿足':title==='開始下一週'?'尚未正式確認':'可查看'));detail.append(sample);
 }
 function hideFeature(){if(currentFeature!==null){currentFeature=null;appearanceGeneration++;feature.hidden=true;detail.replaceChildren();canvas.focus()}}
 const clickDoor=(id,mode)=>{quick.hidden=true;cb.onDoor?.(id,mode)};
 let renderedMap='',renderedQuick='';
 function update(next={}){
  if(disposed)return;const previousGender=state.config?.gender;state={...state,...next};const {map,position,near,metrics:m={},prefs={},config:c={}}=state;
  const all={...c,...prefs};for(const [k,n] of Object.entries(refs)){if(k.endsWith('Out'))continue;let v=all[k];if(v==null)continue;if(k==='weather'&&v==='cloudy')v='cloud';if(n.type==='checkbox')n.checked=Boolean(v);else if(document.activeElement!==n&&n.value!==String(v))n.value=String(v);if(refs[k+'Out'])refs[k+'Out'].value=String(v)+'%';}
  if(map){name.textContent=map.label??map.id;const imageURL=state.mapImageURL??(cb.assetURL?cb.assetURL(map.background):map.background);const mk=map.id+'|'+imageURL;
   if(mk!==renderedMap){renderedMap=mk;mapBody.style.aspectRatio=map.width+'/'+map.height;if(imageURL&&mapOpen)mapImage.src=imageURL;else mapImage.removeAttribute('src');mapDoors.replaceChildren();mapLegend.replaceChildren();
    for(const d of map.doors??[]){const text=(GROUPS[d.id]?.symbol??'◇')+' '+(d.label??GROUPS[d.id]?.title??d.id);const choose=()=>{setMapOpen(false);cb.onMap?.(d.id)};const b=button(text,choose);b.className='city-map-door city-btn';b.style.left=(d.x/map.width*100)+'%';b.style.top=(d.y/map.height*100)+'%';mapDoors.append(b);mapLegend.append(button(text,choose))}
    mapExplain.textContent='點選建築標記自動尋路；不瞬間傳送。';
   }
   if(position){marker.style.left=position.x/map.width*100+'%';marker.style.top=position.y/map.height*100+'%'}
   if(map.id!==renderedQuick){renderedQuick=map.id;menuBtn.hidden=false;quick.hidden=true;quickList.replaceChildren();quickHeading.textContent='自動尋路';for(const d of map.doors??[]){quickList.append(button((GROUPS[d.id]?.symbol??'◇')+' '+(d.label??GROUPS[d.id]?.title??d.id)+' · 前往',()=>clickDoor(d.id,'route')))}}
  }
  nearBtn.hidden=!near||Boolean(currentFeature);if(near)nearBtn.textContent='進入 '+(near.label??GROUPS[near.id]?.title??near.id);
  const im=Boolean(c.immersive);shell.classList.toggle('city-immersive',im);immerse.textContent=im?'退出沉浸':'沉浸試玩';if(im)controls.open=false;
  const tokens=[];const fps=m.fps??(m.p50>0?1000/m.p50:null),distance=m.distance??m.travel;if(Number.isFinite(fps))tokens.push(Math.round(fps)+' FPS');if(Number.isFinite(distance))tokens.push('移動 '+distance.toFixed(0)+' u');if(Number.isFinite(m.elapsed))tokens.push('行走 '+m.elapsed.toFixed(1)+' s');if(Number.isFinite(m.p95))tokens.push('P95 '+m.p95.toFixed(1)+' ms');if(Number.isFinite(m.tiles))tokens.push('切片 '+m.tiles);if(position)tokens.push('位置 '+Math.round(position.x)+', '+Math.round(position.y));metrics.textContent=tokens.join(' ・ ')||'等待場景載入';
  if('feature' in next){const id=typeof next.feature==='string'?next.feature:next.feature?.id;if(id&&id!==currentFeature)showFeature(next.feature);else if(!id&&currentFeature)hideFeature()}
  if(previousGender&&previousGender!==c.gender&&['shop','residence'].includes(currentFeature))renderItem(GROUPS[currentFeature],selectedGroupItem);
 }
 const keydown=e=>{if(e.key==='Escape'){if(mapOpen)setMapOpen(false);else if(!quick.hidden)quick.hidden=true;else if(!stats.hidden)stats.hidden=true;else if(currentFeature)cb.onReturn?.()}};shell.addEventListener('keydown',keydown);
 return {canvas,shell,stage,update,showFeature,hideFeature,setMapOpen,dispose(){disposed=true;shell.removeEventListener('keydown',keydown);shell.remove()}};
}
