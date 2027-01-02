// The game module graph is loaded only from the verified, pinned release.
// An entry hash or refresh never bypasses the resource gate.
import {ensurePlayerResources,openResourceManager} from '../../src/resources/gate.mjs';

const gate=document.getElementById('resource-gate');
const shell=document.getElementById('game-shell');
function errorView(error){
  gate.hidden=false;shell.hidden=true;gate.replaceChildren();
  const h=document.createElement('h1');h.textContent='無法載入遊戲資源';
  const message=document.createElement('p');message.setAttribute('role','alert');message.textContent=String(error?.message??error);
  const retry=document.createElement('button');retry.textContent='重新檢查';retry.onclick=()=>location.reload();
  gate.append(h,message,retry);
}
async function styleRelease(base){
  const entry=new URL('web/development-center/',base);
  await Promise.all([...document.querySelectorAll('link[data-wandao-style]')].map(source=>new Promise((resolve,reject)=>{
    const link=document.createElement('link');link.rel='stylesheet';link.href=new URL(source.getAttribute('href'),entry);
    link.onload=resolve;link.onerror=()=>reject(new Error('遊戲介面資源讀取失敗：'+source.getAttribute('href')));
    document.head.append(link);
  })));
}
try{
  const projectBase=new URL('../../../',location.href);
  const session=await ensurePlayerResources({container:gate,projectBase});
  window.WANDAO_ASSET_BASE=session.assetBase.href;
  await styleRelease(session.repoBase);
  // Static relative reference lets the release builder trace the real app.
  const entry=new URL('web/development-center/',session.repoBase);
  await import(new URL('./app.mjs',entry).href);
  window.WandaoOpenResourceManager=async()=>{
    if(window.WandaoDevelopmentCenter?.getView()!=='home')return;
    shell.hidden=true;gate.hidden=false;
    try{await openResourceManager({container:gate,projectBase,session});location.reload();}
    catch(error){errorView(error);}
  };
  gate.hidden=true;shell.hidden=false;
}catch(error){errorView(error);}
