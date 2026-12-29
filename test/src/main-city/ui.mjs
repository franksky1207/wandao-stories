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
 shop:{title:'外觀商店',symbol:'♧',desc:'40棟住宅、120款男女正式造型仍由原外觀介面管理。',items:[
 ['統一商店','住宅・收藏服裝','購買仍依正式金錢及解鎖條件。'],
 ['我的住宅','試看已持有住宅','不新增室內行走；主城背景不變。'],
 ['衣櫃試穿','男女正式立繪','正式造型與主城Q版脫鉤。'],
 ['角色性別','更換角色性別','正式費用與合法時機不變。']]},
 library:{title:'資料館',symbol:'▤',desc:'閱讀及查詢，不由資料館啟動故事或研習。',items:[
 ['個人能力','技能、道具及門檻','依正式取得狀態顯示。'],
 ['研習總覽','十項研習資訊','讀取既有養成，不影響週次。'],
 ['學院一覽','40院資料','合法可見資訊，不揭露劇透。'],
 ['故事一覽','120條故事','僅查閱既有解鎖與進度。'],
 ['紀事錄','已解鎖篇章','未知內容不以提示暴露。']]},
 arcade:{title:'遊藝館',symbol:'◇',desc:'收藏開放時機仍待正式裁決；只示意入口。',items:[
 ['挑戰收藏','已通關的具體挑戰','自由進入、離開、重玩，不重得故事資源。']]},
 residence:{title:'我的住宅',symbol:'⌂',desc:'單獨住宅門候選，沿用既有住宅與立繪，無室內走動。',items:[
 ['住宅・更換','私人外觀收藏','更換後不改主城景觀，也不消耗週數。']]}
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
 const controls=el('details','city-controls');controls.open=true;
 controls.append(el('summary','','比較設定與操作證據'));
 const controlsContent=el('div','city-controls-content'),fields=el('div','city-fields'),metrics=el('output','city-metrics');
 const refs={}; const num=(k,v)=>['size','music','sfx'].includes(k)?Number(v):v;
 function select(key,label,options){
  const wrap=el('label','city-control'),caption=el('span','',label),input=el('select');input.setAttribute('aria-label',label);input.dataset.cityControl=key;
  input.addEventListener('change',()=>ch(key,num(key,input.value)));wrap.append(caption,input);fields.append(wrap);refs[key]=input;
  for(const [v,t] of options){const o=el('option','',t);o.value=v;input.append(o)}return input;
 }
 const mapSel=select('mapId','場景・視角與布局',[]);
 select('gender','人物',[['male','男生Q版'],['female','女生Q版']]);
 select('size','人物顯示',[['48','48 px'],['54','54 px'],['64','64 px'],['80','80 px']]);
 select('density','環境動態',[['fixed','固定場景'],['medium','適量動態'],['rich','較豐富動態']]);
 select('time','日夜',[['dawn','清晨'],['day','白天'],['dusk','黃昏'],['night','夜晚']]);
 select('weather','天氣',[['clear','晴天'],['cloud','陰天'],['rain','柔雨']]);
 select('audio','聲景',[['silent','無聲'],['music','音樂'],['ambient','音樂與環境音'],['steps','音樂、環境與腳步']]);
 select('shortcut','快捷比較',[['walk','S0｜完全走動'],['direct','S1｜選單直接開啟'],['route','S2｜選單尋路'],['mixed','S3｜混合']]);
 select('mapMode','地圖比較',[['view','M0｜只顯示位置'],['route','M1｜指定門口尋路']]);
 select('returnMode','快捷直入返回',[['origin','回原位置'],['door','回對應門口']]);
 function check(key,label){const w=el('label','city-check'),i=el('input');i.type='checkbox';i.dataset.cityControl=key;i.addEventListener('change',()=>ch(key,i.checked));w.append(i,el('span','',label));fields.append(w);refs[key]=i}
 check('auto','自動日夜與天氣');check('muted','全域靜音');
 for(const [k,t] of [['music','音樂音量'],['sfx','音效音量']]){
  const w=el('label','city-control'),i=el('input'),o=el('output');i.type='range';i.dataset.cityControl=k;i.min=0;i.max=100;i.step=1;i.addEventListener('input',()=>{o.value=i.value+'%';ch(k,Number(i.value))});w.append(el('span','',t),i,o);fields.append(w);refs[k]=i;refs[k+'Out']=o;
 }
 const reset=button('重置測試位置',()=>cb.onReset?.());
 controlsContent.append(fields,metrics,reset,el('p','city-note','候選不是正式規則；沒有最低橫越秒數，移動時間僅供實玩比較。'));controls.append(controlsContent);
 const mapPanel=el('div','city-overlay city-map-overlay');mapPanel.hidden=true;mapPanel.setAttribute('role','dialog');mapPanel.setAttribute('aria-modal','true');mapPanel.setAttribute('aria-label','完整主城地圖');
 const mapCard=el('div','city-dialog'),mapHeader=el('header','city-dialog-header'),mapBody=el('div','city-map-body'),mapImage=el('img','city-map-image'),marker=el('span','city-map-player','●'),mapDoors=el('div','city-map-doors'),mapLegend=el('div','city-map-legend'),mapExplain=el('p','city-note');
 mapImage.alt='主城完整背景';mapBody.append(mapImage,mapDoors,marker);mapHeader.append(el('strong','','完整主城地圖'),button('關閉地圖',()=>setMapOpen(false)));mapCard.append(mapHeader,mapBody,mapExplain,mapLegend);mapPanel.append(mapCard);
 const feature=el('div','city-overlay city-feature-overlay');feature.hidden=true;feature.setAttribute('role','dialog');feature.setAttribute('aria-modal','true');feature.setAttribute('aria-label','功能原型');
 const featureCard=el('div','city-dialog city-feature-card'),featureHeader=el('header','city-dialog-header'),featureTitle=el('strong'),returnBtn=button('返回主城',()=>cb.onReturn?.()),featureDesc=el('p','city-note'),tabs=el('div','city-feature-tabs'),detail=el('div','city-feature-detail');
 featureHeader.append(featureTitle,returnBtn);featureCard.append(featureHeader,featureDesc,tabs,detail,el('small','city-note','隔離功能原型 ・ 不扣資源、不建立正式進度；正式功能未接線'));feature.append(featureCard);
 stage.append(canvas,hud,actions,stats,quick,guidance,mapPanel,feature);shell.append(stage,controls);container.append(shell);
 function setMapOpen(value){mapOpen=Boolean(value);mapPanel.hidden=!mapOpen;mapBtn.setAttribute('aria-expanded',String(mapOpen));if(mapOpen){if(state.map){const url=state.mapImageURL??(cb.assetURL?cb.assetURL(state.map.background):state.map.background);if(url)mapImage.src=url;}quick.hidden=true;stats.hidden=true; mapPanel.querySelector('button')?.focus()}else mapBtn.focus()}
 function showFeature(door){const id=typeof door==='string'?door:door?.id;if(!id)return;currentFeature=id;selectedGroupItem=0;const g=GROUPS[id]??{title:door.label??id,desc:'功能入口隔離測試',items:[['查看資訊','功能候選','沒有執行正式交易。']]};featureTitle.textContent=g.title;featureDesc.textContent=g.desc;tabs.replaceChildren();quick.hidden=true;stats.hidden=true;if(mapOpen){mapOpen=false;mapPanel.hidden=true};g.items.forEach(([s],i)=>tabs.append(button(s,()=>renderItem(g,i))));renderItem(g,0);feature.hidden=false;returnBtn.focus();}
 function renderItem(g,i){selectedGroupItem=i; const [title,status,description]=g.items[i];detail.replaceChildren(el('div','city-feature-status',status),el('h3','',title),el('p','',description));[...tabs.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));const sample=el('div','city-fixture');sample.append(el('span','','狀態｜僅示意'),el('strong','',title==='校外挑戰'?'資格未滿足':title==='開始下一週'?'尚未正式確認':'可查看'));detail.append(sample);if(title.includes('住宅')){let i=0;const images=['01','21','40'];const img=el('img','city-residence-preview');img.alt='既有住宅外觀試看';const label=el('span','city-note');const sync=()=>{const path='assets/residences/'+images[i]+'.webp';img.src=cb.assetURL?cb.assetURL(path):'../../'+path;label.textContent='既有住宅 '+images[i]+' ・ 唯讀試看，不變更正式住宅。'};const bar=el('div','city-preview-nav');bar.append(button('上一棟',()=>{i=(i+images.length-1)%images.length;sync()}),label,button('下一棟',()=>{i=(i+1)%images.length;sync()}));detail.append(img,bar);sync();}}
 function hideFeature(){if(currentFeature!==null){currentFeature=null;feature.hidden=true;canvas.focus()}}
 const clickDoor=(id,mode)=>{quick.hidden=true;cb.onDoor?.(id,mode)};
 let renderedMap='',renderedQuick='',mapsStamp='';
 function update(next={}){
  if(disposed)return;state={...state,...next};const {map,maps=[],position,near,metrics:m={},prefs={},config:c={}}=state;
  const stamp=maps.map(v=>v.id+v.label).join('|');if(stamp!==mapsStamp){mapsStamp=stamp;mapSel.replaceChildren(...maps.map(v=>{const o=el('option','',v.label??v.id);o.value=v.id;return o}))}
  const all={...c,mapId:map?.id??c.mapId,...prefs};for(const [k,n] of Object.entries(refs)){if(k.endsWith('Out'))continue;let v=all[k];if(v==null)continue;if(k==='weather'&&v==='cloudy')v='cloud';if(n.type==='checkbox')n.checked=Boolean(v);else if(document.activeElement!==n&&n.value!==String(v))n.value=String(v);if(refs[k+'Out'])refs[k+'Out'].value=String(v)+'%';}
  if(map){name.textContent=map.label??map.id; const imageURL=state.mapImageURL??(cb.assetURL?cb.assetURL(map.background):map.background);const mode=c.mapMode??'view';const mk=map.id+'|'+mode+'|'+imageURL;
   if(mk!==renderedMap){renderedMap=mk;mapBody.style.aspectRatio=map.width+'/'+map.height;if(imageURL&&mapOpen)mapImage.src=imageURL;else mapImage.removeAttribute('src');mapDoors.replaceChildren();mapLegend.replaceChildren();
    for(const d of map.doors??[]){const b=button((GROUPS[d.id]?.symbol??'◇')+' '+(d.label??GROUPS[d.id]?.title??d.id),()=>{if(mode==='route'){setMapOpen(false);cb.onMap?.(d.id);}});b.className='city-map-door city-btn';b.disabled=mode!=='route';b.style.left=(d.x/map.width*100)+'%';b.style.top=(d.y/map.height*100)+'%';mapDoors.append(b);const l=button((GROUPS[d.id]?.symbol??'◇')+' '+(d.label??GROUPS[d.id]?.title??d.id),()=>{if(mode==='route'){setMapOpen(false);cb.onMap?.(d.id)}});l.disabled=mode!=='route';mapLegend.append(l)}
    mapExplain.textContent=mode==='route'?'點選門口標記自動尋路；不瞬間傳送。':'查看建築位置與玩家標記，不啟動尋路。';
   }
   if(position){marker.style.left=position.x/map.width*100+'%';marker.style.top=position.y/map.height*100+'%'}
   const qmode=c.shortcut??'walk';const qk=map.id+'|'+qmode;if(qk!==renderedQuick){renderedQuick=qk;menuBtn.hidden=qmode==='walk';quick.hidden=true;quickList.replaceChildren();quickHeading.textContent=qmode==='direct'?'直接開啟｜候選':qmode==='route'?'自動尋路｜候選':'混合快捷｜候選';for(const d of map.doors??[]){if(qmode==='walk')break;const mode=qmode==='direct'||(qmode==='mixed'&&['library','shop','residence'].includes(d.id))?'direct':'route';quickList.append(button((GROUPS[d.id]?.symbol??'◇')+' '+(d.label??GROUPS[d.id]?.title??d.id)+' · '+(mode==='direct'?'開啟':'前往'),()=>clickDoor(d.id,mode)))}}
  }
  nearBtn.hidden=!near||Boolean(currentFeature);if(near)nearBtn.textContent='進入 '+(near.label??GROUPS[near.id]?.title??near.id);
  const im=Boolean(c.immersive);shell.classList.toggle('city-immersive',im);immerse.textContent=im?'退出沉浸':'沉浸試玩';if(im)controls.open=false;
  const tokens=[];const fps=m.fps??(m.p50>0?1000/m.p50:null),distance=m.distance??m.travel;if(Number.isFinite(fps))tokens.push(Math.round(fps)+' FPS');if(Number.isFinite(distance))tokens.push('移動 '+distance.toFixed(0)+' u');if(Number.isFinite(m.elapsed))tokens.push('行走 '+m.elapsed.toFixed(1)+' s');if(Number.isFinite(m.p95))tokens.push('P95 '+m.p95.toFixed(1)+' ms');if(Number.isFinite(m.tiles))tokens.push('切片 '+m.tiles);if(position)tokens.push('位置 '+Math.round(position.x)+', '+Math.round(position.y));metrics.textContent=tokens.join(' ・ ')||'等待場景載入';
  if('feature' in next){const id=typeof next.feature==='string'?next.feature:next.feature?.id;if(id&&id!==currentFeature)showFeature(next.feature);else if(!id&&currentFeature)hideFeature()}
 }
 const keydown=e=>{if(e.key==='Escape'){if(mapOpen)setMapOpen(false);else if(!quick.hidden)quick.hidden=true;else if(!stats.hidden)stats.hidden=true;else if(currentFeature)cb.onReturn?.()}};shell.addEventListener('keydown',keydown);
 return {canvas,shell,stage,update,showFeature,hideFeature,setMapOpen,dispose(){disposed=true;shell.removeEventListener('keydown',keydown);shell.remove()}};
}
