import * as s from './store.js';const entry=location.pathname.endsWith('/test/')?'test':'game';const $=id=>document.getElementById(id);let ctrl;
$('entry').textContent=entry==='test'?'開發測試入口':'未來正式入口（研究替身）';
function progress(p){$('bar').value=p.bytes/p.totalBytes;$('counts').textContent=p.done+'/'+p.total+' 檔 · '+p.bytes.toLocaleString()+'/'+p.totalBytes.toLocaleString()+' bytes';}
const sw=await navigator.serviceWorker.register('../sw.js',{type:'module',scope:'../'});await navigator.serviceWorker.ready;if(!navigator.serviceWorker.controller)await new Promise(r=>navigator.serviceWorker.addEventListener('controllerchange',r,{once:true}));
async function check(){const m=await s.active(entry);if(m){$('version').value=m.version;const st=await s.status(m,progress);$('start').disabled=!!st.missing.length;$('state').textContent=st.missing.length?'缺件或損壞，請修復':'已完成完整驗證';}else{$('start').disabled=true;$('state').textContent='請先完成資源下載';$('counts').textContent='尚未安裝';}}
$('download').onclick=async()=>{ctrl=new AbortController();$('download').disabled=true;$('pause').disabled=false;$('start').disabled=true;try{await s.install(entry,+$('version').value,{signal:ctrl.signal,progress});await check();}catch(e){$('state').textContent=String(e);const old=await s.active(entry);$('start').disabled=!old||!!(await s.status(old)).missing.length;}finally{$('download').disabled=false;$('pause').disabled=true;ctrl=null;}};
$('pause').onclick=()=>ctrl?.abort();
$('start').onclick=async()=>{const m=await s.active(entry);if(!m||(await s.status(m)).missing.length)return check();$('view').replaceChildren(...m.files.map(f=>{const img=new Image();img.src=s.root+'res/'+entry+'/'+m.version+'/'+f.id;img.alt=f.id;return img;}));};
$('clear').onclick=async()=>{if(confirm('全面清除已下載資源？不清除遊戲存檔。')&&confirm('確定清除？')){await s.clear();$('view').replaceChildren();await check();}};
window.lab={...s,entry,check};await check();window.ready=true;
