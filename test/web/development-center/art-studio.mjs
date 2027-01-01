// One visual studio, exactly one mounted child. No player state or copied
// art; all previews still use their existing catalogue and renderer.
const TABS=Object.freeze([
 {id:'gallery',label:'素材資料',name:'美術資料館',load:()=>import('./gallery.mjs').then(m=>m.createGallery)},
 {id:'city',label:'館舍外觀',name:'館舍與外觀展示',load:()=>import('../../src/main-city/prototype.mjs').then(m=>m.createCityWorkshop)},
 {id:'panorama',label:'場景住宅',name:'環景與住宅',load:()=>import('./panorama-workshop.mjs').then(m=>m.createPanoramaWorkshop)},
 {id:'contest-visual',label:'競賽演出',name:'競賽演出與對手造型',load:()=>import('./contest-workshop.mjs').then(m=>m.createContestWorkshop)},
 {id:'effects',label:'戰鬥特效',name:'戰鬥特效圖鑑',load:()=>import('./effect-workshop.mjs').then(m=>m.createEffectWorkshop)},
 {id:'locations',label:'開發定位點',name:'開發工具／學院定位點',load:()=>import('./ab01-a.mjs').then(m=>m.createAb01A)}
]);
const specs=new Map(TABS.map(x=>[x.id,x]));
const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!=null)node.textContent=text;return node};
const childIds={gallery:'school-gallery',city:'main-city-workshop',panorama:'panorama-workshop','contest-visual':'contest-visual-workshop',effects:'effect-workshop',locations:'ab01-location-workshop'};
const legacyAliases=new Map([['art','gallery'],['city','city'],['panorama','panorama'],['contest-visual','contest-visual'],['effects','effects'],['locations','locations']]);
export const artStudioTabs=Object.freeze(TABS.map(({id,label,name})=>Object.freeze({id,label,name})));
function tabFromHash(hash){
 const [route,query='']=String(hash??'').replace(/^#/,'').split('?');
 if(route==='art'){const requested=new URLSearchParams(query).get('view');return specs.has(requested)?requested:'gallery';}
 return legacyAliases.get(route)??null;
}
function ensureStyle(){if(document.querySelector('link[data-art-studio-style]'))return;const link=el('link');link.rel='stylesheet';link.href=new URL('./art-studio.css',import.meta.url).href;link.dataset.artStudioStyle='';document.head.append(link);}
export async function createArtStudio({container,repoBase,assetBase=repoBase.href,initialTab,initialView,onTabChange,onViewChange,isCurrent=()=>true,...args}={}){
 if(!container)throw Error('缺少美術檢閱容器');
 ensureStyle();
 const root=el('section','art-studio'),bar=el('nav','art-studio-tabs'),host=el('div','art-studio-host');
 bar.setAttribute('aria-label','美術與視覺檢閱項目');bar.setAttribute('role','tablist');
 root.append(bar,host);container.replaceChildren(root);
 let disposed=false,serial=0,requested=null,mounted=null,child=null,queue=Promise.resolve(),lastError=null,latestAudio=null,mounts=0,disposeTask=null;
 const prefix='art-studio-'+crypto.randomUUID(),buttons=new Map();
 for(const tab of TABS){
  const b=el('button','art-studio-tab',tab.label);b.type='button';b.id=prefix+'-'+tab.id;b.dataset.artTab=tab.id;b.setAttribute('role','tab');b.setAttribute('aria-controls',prefix+'-panel');b.title=tab.name;
  b.onclick=()=>void selectTab(tab.id);bar.append(b);buttons.set(tab.id,b);
 }
 host.id=prefix+'-panel';host.setAttribute('role','tabpanel');host.tabIndex=0;
 const alive=(token)=>!disposed&&token===serial&&isCurrent();
 function paintTabs(){for(const [id,b] of buttons){const active=id===requested;b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;}host.setAttribute('aria-labelledby',buttons.get(requested)?.id??'');root.dataset.artView=requested??'';}
 async function retire(){
  const old=child;if(!old)return;
  await old.dispose?.();if(child===old){child=null;mounted=null;}
 }
 function fail(mount,error,tab){lastError=String(error?.message??error);const message=el('p','art-studio-message','載入失敗：'+lastError),retry=el('button','secondary-button','重新載入');retry.type='button';retry.onclick=()=>void selectTab(tab,{retry:true});mount.replaceChildren(message,retry);}
 function selectTab(tab,{retry=false,notify=true}={}){
  if(disposed||!specs.has(tab))return Promise.resolve(false);
  if(!retry&&requested===tab)return queue;
  const token=++serial;requested=tab;lastError=null;paintTabs();
  if(notify){const notifyTab=onTabChange??onViewChange;notifyTab?.(tab);}
  // Serialized retirement also handles rapid requests while a child is loading;
  // the old child gets only its private mount and cannot replace the new view.
  queue=queue.catch(()=>{}).then(async()=>{
   if(!alive(token))return false;
   try{await retire();}catch(error){if(alive(token))fail(host,error,tab);return false;}
   if(!alive(token))return false;
   const mount=el('div','art-studio-child p4-legacy-mount p4-legacy-'+tab);mount.dataset.artChild=tab;mount.id=childIds[tab];
   mount.append(el('p','art-studio-message','正在載入 '+specs.get(tab).name+'…'));host.replaceChildren(mount);
   try{
    const factory=await specs.get(tab).load();
    if(!alive(token))return false;
    const result=await factory({...args,container:mount,repoBase,assetBase:String(assetBase),publicScenario:true,sharedControls:true,isolatedPresentation:true,isCurrent:()=>alive(token)});
    if(!alive(token)){await result?.dispose?.();return false;}
    if(!result)throw Error('未取得檢閱介面');
    child=result;mounted=tab;mounts++;
    if(latestAudio)try{await child.applyAudio?.(latestAudio);}catch(error){console.warn("美術檢閱音量同步失敗",error);}
    return true;
   }catch(error){if(alive(token))fail(mount,error,tab);return false;}
  });
  return queue;
 }
 function keyboard(event){const ids=TABS.map(x=>x.id),i=ids.indexOf(requested);let next=null;
  if(event.key==='ArrowRight')next=ids[(i+1)%ids.length];else if(event.key==='ArrowLeft')next=ids[(i+ids.length-1)%ids.length];else if(event.key==='Home')next=ids[0];else if(event.key==='End')next=ids.at(-1);
  if(next){event.preventDefault();void selectTab(next);buttons.get(next).focus({preventScroll:true});}
 }
 // Hall preview crosslinks remain actionable, but switch the same studio host
 // instead of mounting another independent top-level art route.
 function crosslink(event){
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const link=event.target.closest?.('a[href]');if(!link||link.target==='_blank'||link.hasAttribute('download'))return;
  const url=new URL(link.href,location.href),here=new URL(location.href);
  if(url.origin!==here.origin||url.pathname!==here.pathname||url.search!==here.search)return;
  const tab=tabFromHash(url.hash);if(!tab)return;
  event.preventDefault();void selectTab(tab);
 }
 bar.addEventListener('keydown',keyboard);root.addEventListener('click',crosslink);
 const wanted=initialTab??initialView??tabFromHash(location.hash)??'gallery';
 await selectTab(specs.has(wanted)?wanted:'gallery',{notify:false});
 return {
  getActiveTab:()=>requested,getView:()=>requested,
  getStudioStats:()=>({requested,mounted,mounts,liveChildren:child?1:0,error:lastError}),
  getStats:()=>child?.getStats?.()??child?.getStatus?.()??null,
  getState:()=>child?.getState?.()??null,getFixture:()=>child?.getFixture?.(),getCoverage:()=>child?.getCoverage?.()??[],
  applyAudio(value){latestAudio=value;return child?.applyAudio?.(value);},selectTab,
  dispose(){if(disposeTask)return disposeTask;disposed=true;serial++;bar.removeEventListener('keydown',keyboard);root.removeEventListener('click',crosslink);disposeTask=(async()=>{try{await queue;await retire();}finally{root.remove();}})();return disposeTask;}
 };
}
