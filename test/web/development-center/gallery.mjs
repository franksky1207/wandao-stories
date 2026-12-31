// Index-driven art museum. One page at a time; FX sequences are inspected as
// logical groups, and individual frames are loaded only on demand.
const PAGE_SIZE=24;
const genderLabel={male:'男',female:'女'};
const byKindGroup={
  'study-animation':'研習動畫','study-prop':'研習動畫','academy-map':'學院與住宅','city-map':'主城','city-hall':'主城','city-hall-panorama':'主城','city-entry-ui':'主城','city-reader-ui':'主城','city-character':'主城',scene:'學院與住宅','scene-panorama':'學院與住宅',npc:'學院與住宅',residence:'學院與住宅','residence-panorama':'學院與住宅',player:'玩家造型',outfit:'玩家造型',
  'skill-icon':'技能／道具／獎盃','item-icon':'技能／道具／獎盃','trophy-icon':'技能／道具／獎盃',
  'battle-player':'校外對戰','battle-enemy':'校外對戰','battle-boss':'校外對戰','battle-background':'校外對戰','battle-effect':'校外對戰'
};
const toText=v=>v==null?'':String(v);
function node(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function selectField(label){const root=node('label','gallery-field'),select=node('select');select.setAttribute('aria-label',label);root.append(node('span','',label),select);return {root,select};}
function options(select,values,first,chosen=select.value){select.replaceChildren();let o=node('option','',first);o.value='';select.append(o);for(const [value,label] of values){o=node('option','',label);o.value=value;select.append(o)}select.value=values.some(([v])=>v===chosen)?chosen:''}
function clamp(n,low,high){return Math.max(low,Math.min(high,n))}
function safePath(p){if(typeof p!=='string'||!/^assets\/[A-Za-z0-9_./-]+\.(?:png|webp|svg)$/i.test(p)||p.split('/').some(x=>!x||x==='.'||x==='..'))throw Error('非正式素材路徑');return p}
export async function createGallery({container,repoBase,assetBase,releaseInfo}){
  let disposed=false,controller=new AbortController(),modalFrame=0,modalAsset=null,modalTrigger=null;
  const root=node('div','gallery-shell');
  const status=node('p','gallery-status','正在讀取正式素材索引…');status.setAttribute('role','status');root.append(status);container.replaceChildren(root);
  const response=await fetch(new URL('assets/gallery-index.json',repoBase),{signal:controller.signal});
  if(!response.ok)throw Error('正式美術資料館索引未發布（HTTP '+response.status+'），請以正式發布版本開啟。');
  const data=await response.json();
  if(!Array.isArray(data.rows)||!data.statistics?.counts)throw Error('正式索引結構錯誤');
  const rows=data.rows;const counts=data.statistics.counts;for(const r of rows){if(!Array.isArray(r.frames)||!r.frames.length)throw Error('素材沒有有效影格：'+r.id);for(const f of r.frames)safePath(f.path);}
  const label=r=>counts[r.kind]?.label||r.kind;
  const base=assetBase.endsWith('/')?assetBase:assetBase+'/';
  const assetURL=path=>new URL(safePath(path),base).href;
  function discardImages(el){for(const image of el.querySelectorAll('img')){image.removeAttribute('src');image.onload=image.onerror=null}}
  const toolbar=node('div','gallery-toolbar');
  const category=selectField('素材分類'),academy=selectField('學院'),gender=selectField('性別'),pose=selectField('姿勢'),contest=selectField('競賽'),searchLabel=node('label','gallery-field gallery-search'),search=node('input');search.type='search';search.placeholder='名稱、編號、關鍵字';search.autocomplete='off';search.setAttribute('aria-label','搜尋素材');searchLabel.append(node('span','','搜尋'),search);
  const groupOrder=['學院與住宅','玩家造型','技能／道具／獎盃','校外對戰','校內競賽','研習動畫'];
  const groupOf=r=>byKindGroup[r.kind]||(r.kind.startsWith('contest-')?'校內競賽':'其他');
  const groupTabs=node('div','gallery-group-tabs');groupTabs.setAttribute('aria-label','美術分類群組');
  const groupCounts=new Map();for(const r of rows)groupCounts.set(groupOf(r),(groupCounts.get(groupOf(r))||0)+1);
  let group='學院與住宅',page=0,filtered=[];
  if(!groupCounts.has(group))group='';
  const groupButtons=new Map();
  for(const key of [...new Set([...groupOrder,...groupCounts.keys()])])if(groupCounts.has(key)){const button=node('button','gallery-tab',key+' '+groupCounts.get(key));button.type='button';button.onclick=()=>{group=key;category.select.value='';resetSecondary();refreshGroup();};groupTabs.append(button);groupButtons.set(key,button);}
  const all=node('button','gallery-tab','全部 '+rows.length);all.type='button';all.onclick=()=>{group='';category.select.value='';resetSecondary();refreshGroup()};groupTabs.append(all);groupButtons.set('',all);
  const reset=node('button','secondary-button','清除篩選');reset.type='button';reset.onclick=()=>{category.select.value='';resetSecondary();search.value='';refreshGroup()};
  toolbar.append(category.root,academy.root,gender.root,pose.root,contest.root,searchLabel,reset);
  const grid=node('div','gallery-grid');grid.setAttribute('aria-label','素材清單');grid.tabIndex=-1;
  const pager=node('div','gallery-pagination');const prev=node('button','secondary-button','← 上一頁'),next=node('button','secondary-button','下一頁 →'),pageLabel=node('span');prev.type=next.type='button';
  function changePage(delta){
    page+=delta;renderPage();const shown=page;
    // Existing square thumbnail boxes reserve the lazy-loaded image layout.
    // Anchor the new list below the sticky appbar, not the website top or
    // the old bottom-focused pager. No animation/late re-scroll.
    requestAnimationFrame(()=>{if(disposed||page!==shown)return;grid.focus({preventScroll:true});grid.scrollIntoView({block:'start',inline:'nearest',behavior:'auto'});});
  }
  prev.onclick=()=>changePage(-1);next.onclick=()=>changePage(1);pager.append(prev,pageLabel,next);
  const dialog=node('dialog','gallery-dialog');dialog.setAttribute('aria-label','放大檢閱素材');const modalHead=node('div','gallery-modal-head'),modalTitle=node('h2'),close=node('button','secondary-button','關閉 ×');close.type='button';close.onclick=()=>closeModal();modalHead.append(modalTitle,close);
  const preview=node('div','gallery-large-preview checker');const big=node('img');big.alt='';big.decoding='async';preview.append(big);const modalInfo=node('p','gallery-modal-info');
  const controls=node('div','gallery-modal-controls'),frameRange=node('input'),frameLabel=node('span'),before=node('button','secondary-button','← 前一幀'),after=node('button','secondary-button','下一幀 →');
  frameRange.type='range';frameRange.min='1';frameRange.setAttribute('aria-label','檢閱影格');frameRange.oninput=()=>{modalFrame=Number(frameRange.value)-1;showFrame()};
  before.type=after.type='button';before.onclick=()=>{modalFrame--;showFrame()};after.onclick=()=>{modalFrame++;showFrame()};
  const modes=node('div','gallery-backdrops');for(const [key,text] of [['checker','格紋'],['dark','深色'],['light','淺色']]){const b=node('button','secondary-button',text);b.type='button';b.onclick=()=>{preview.classList.remove('checker','dark','light');preview.classList.add(key)};modes.append(b)}
  controls.append(before,frameRange,after,frameLabel);dialog.append(modalHead,preview,modalInfo,modes,controls);
  dialog.addEventListener('close',()=>{discardImages(dialog);modalAsset=null;modalTrigger?.focus();modalTrigger=null});
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeModal()});
  dialog.addEventListener('click',e=>{if(e.target===dialog)closeModal()});
  function showFrame(){
    if(!modalAsset)return;modalFrame=clamp(modalFrame,0,modalAsset.frames.length-1);
    const f=modalAsset.frames[modalFrame];big.src=assetURL(f.path);big.alt=modalAsset.name+' 影格 '+(modalFrame+1);
    modalInfo.textContent=[modalAsset.id,label(modalAsset),f.width+' × '+f.height,['scene-panorama','residence-panorama','city-hall-panorama'].includes(modalAsset.kind)?'原景衍生，不計新場景':modalAsset.derived?'派生遮罩，不計獨立繪圖':null,modalAsset.kind==='contest-mask'?null:modalAsset.pose].filter(Boolean).join(' ・ ');
    frameRange.max=String(modalAsset.frames.length);frameRange.value=String(modalFrame+1);frameLabel.textContent=(modalFrame+1)+' / '+modalAsset.frames.length;before.disabled=modalFrame===0;after.disabled=modalFrame===modalAsset.frames.length-1;controls.hidden=modalAsset.frames.length<=1;
  }
  function openModal(asset,trigger){modalAsset=asset;modalFrame=0;modalTitle.textContent=asset.name;modalTrigger=trigger;showFrame();dialog.showModal();close.focus();}
  function closeModal(){discardImages(dialog);if(dialog.open)dialog.close();modalAsset=null}
  function resetSecondary(){academy.select.value=gender.select.value=pose.select.value=contest.select.value='';}
  function categoryBase(){return rows.filter(r=>(!group||groupOf(r)===group)&&(!category.select.value||r.kind===category.select.value));}
  function valuesFrom(rows,key,pretty=x=>x){return [...new Set(rows.map(r=>toText(r[key])).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'zh-Hant')).map(x=>[x,pretty(x)]);}
  function refreshSecondary(){
    const baseRows=categoryBase();
    options(academy.select,valuesFrom(baseRows,'academy',x=>x+' '+(baseRows.find(r=>r.academy===x)?.academyName||'')),'全部學院');
    options(gender.select,valuesFrom(baseRows,'gender',x=>genderLabel[x]||x),'不限性別');
    options(pose.select,valuesFrom(baseRows,'pose'),'不限姿勢');
    options(contest.select,valuesFrom(baseRows,'contest',x=>x+' '+(baseRows.find(r=>r.contest===x)?.contestName||'')),'全部競賽');
    for(const f of [academy,gender,pose,contest])f.root.hidden=f.select.options.length<=1;
  }
  function refreshGroup(){
    const keys=[...new Set(rows.filter(r=>!group||groupOf(r)===group).map(r=>r.kind))];
    options(category.select,keys.map(k=>[k,(counts[k]?.label||k)+' ('+counts[k].logical+')']),'全部素材');
    for(const [k,b] of groupButtons)b.setAttribute('aria-pressed',String(k===group));
    refreshSecondary();applyFilters();
  }
  function applyFilters(){
    const query=search.value.trim().toLocaleLowerCase();
    filtered=categoryBase().filter(r=>{
      for(const [f,key] of [[academy,'academy'],[gender,'gender'],[pose,'pose'],[contest,'contest']])if(f.select.value&&toText(r[key])!==f.select.value)return false;
      const text=[r.name,r.id,label(r),r.academy,r.academyName,genderLabel[r.gender],r.pose,r.contest,r.contestName,r.usage].filter(Boolean).join(' ').toLocaleLowerCase();
      return !query||query.split(/\s+/).every(q=>text.includes(q));
    });page=0;renderPage();
  }
  function renderPage(){
    if(disposed)return;
    closeModal();discardImages(grid);grid.replaceChildren();
    const max=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));page=clamp(page,0,max-1);
    const slice=filtered.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE),frag=document.createDocumentFragment();
    for(const r of slice){
      const f=r.frames[0],button=node('button','gallery-card'),imageBox=node('div','gallery-thumbnail checker'),image=node('img'),body=node('span','gallery-card-copy'),sub=node('span','gallery-card-meta');
      button.type='button';button.title='放大檢閱 '+r.name;button.setAttribute('aria-label',r.name+'，'+label(r)+'，放大檢閱');
      image.loading='lazy';image.decoding='async';image.alt=r.name;image.src=assetURL(f.path);image.width=f.width;image.height=f.height;
      image.onerror=()=>{imageBox.classList.add('gallery-load-error');image.removeAttribute('src');image.alt='素材讀取失敗，請確認網路連線或版本。';};
      imageBox.append(image);if(r.frames.length>1)imageBox.append(node('span','gallery-frames-badge',r.frames.length+' 幀'));
      sub.textContent=[label(r),r.academyName,genderLabel[r.gender],r.pose,r.contestName].filter(Boolean).join(' ・ ');
      body.append(node('strong','',r.name),sub);button.append(imageBox,body);button.onclick=()=>openModal(r,button);frag.append(button);
    }
    grid.append(frag);if(!slice.length)grid.append(node('p','gallery-empty','找不到符合條件的素材。'));
    prev.disabled=page===0;next.disabled=page>=max-1;pager.hidden=max<=1;
    pageLabel.textContent='第 '+(page+1)+' / '+max+' 頁';
    status.textContent='共 '+filtered.length+' 種素材，'+filtered.reduce((s,r)=>s+r.frames.length,0)+' 張可檢閱圖像；本頁最多 '+PAGE_SIZE+' 張預覽。';
  }
  category.select.onchange=()=>{resetSecondary();refreshSecondary();applyFilters()};for(const f of [academy,gender,pose,contest])f.select.onchange=applyFilters;
  search.oninput=applyFilters;
  const summary=node('p','gallery-summary','全校共 '+data.statistics.logical+' 種可檢閱素材、'+data.statistics.files+' 張獨立圖像（含序列影格'+(rows.some(r=>r.derived)?'及派生遮罩':'')+'）。影格不等於邏輯素材；既有素材維持原正式裁決，本次競賽接入素材仍待使用者驗收。');
  root.replaceChildren(summary,groupTabs,toolbar,status,grid,pager,dialog);refreshGroup();
  return {dispose(){disposed=true;controller.abort();closeModal();discardImages(root);root.replaceChildren();},getStats(){return {total:rows.length,files:data.statistics.files,filtered:filtered.length,page,rendered:grid.querySelectorAll('img').length}}};
}
