// User-facing isolated visual comparison, no player-state access or writes.
export async function createVisualPrototype({container,repoBase,assetBase,releaseInfo,isCurrent=()=>true}={}){
  const root=document.createElement('div');root.className='visual-prototype';
  root.innerHTML=`<header class="visual-prototype-header"><div class="eyebrow">VISUAL / PROTOTYPE</div><h1>視覺原型試玩</h1><p>比較原始與改善後的畫面。只有少量代表案例，既有地圖、人物、戰鬥規則與正式素材保持不變。</p></header><div class="visual-prototype-tabs" aria-label="原型類型"><button data-visual-tab="map" type="button" aria-pressed="true">地圖遮擋與環境</button><button data-visual-tab="battle" type="button" aria-pressed="false">戰鬥演出</button></div><div data-visual-mount class="visual-prototype-mount"></div>`;
  container.replaceChildren(root);
  const buttons=[...root.querySelectorAll('[data-visual-tab]')],host=root.querySelector('[data-visual-mount]');
  const create={map:()=>import('../../src/main-city/visual-map-prototype.mjs').then(m=>m.createVisualMapPrototype),battle:()=>import('../../src/battle/visual-workshop.mjs').then(m=>m.createVisualBattlePrototype)};
  let tab='',session=null,seq=0,disposed=false,cleanup=Promise.resolve(),lastError=null;
  function release(){
    if(!session)return cleanup;
    const old=session;session=null;
    cleanup=cleanup.then(()=>old.dispose?.()).catch(e=>console.error('視覺原型釋放失敗',e));
    return cleanup;
  }
  async function select(next){
    if(disposed||tab===next)return;
    const token=++seq;tab=next;lastError=null;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.visualTab===next)));
    const mount=document.createElement('div');mount.dataset.visualPanel=next;mount.textContent='正在載入原型…';host.replaceChildren(mount);
    await release();
    if(disposed||token!==seq||!isCurrent())return;
    try{
      const factory=await create[next]();
      if(disposed||token!==seq||!isCurrent())return;
      const result=await factory({container:mount,repoBase,assetBase,releaseInfo,isCurrent:()=>!disposed&&token===seq&&isCurrent()});
      if(disposed||token!==seq||!isCurrent()){await result?.dispose?.();return;}
      session=result;
    }catch(error){
      if(!disposed&&token===seq&&isCurrent()){
        lastError=error.message;mount.textContent='原型載入失敗：'+error.message;console.error(error);
      }
    }
  }
  const listeners=buttons.map(b=>{const handler=()=>{void select(b.dataset.visualTab)};b.addEventListener('click',handler);return [b,handler]});
  await select('map');
  return {
    getStats:()=>({tab,loaded:!!session,error:lastError,prototype:session?.getStats?.()??null}),
    async dispose(){if(disposed)return cleanup;disposed=true;seq++;for(const[b,h] of listeners)b.removeEventListener('click',h);root.remove();return release();}
  };
}
