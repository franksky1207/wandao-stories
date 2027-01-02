// A single view for both the entry gate and resource settings. Controller owns
// validation, writes, lock state and the actual decision to enter.
export function mountDownloadView(container,controller){
 const d=container.ownerDocument,el=(tag,cls,text)=>{const n=d.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
 const panel=el('section','wd-resource-panel');panel.setAttribute('aria-label','遊戲資源管理');
 const top=el('header','wd-resource-header'),kicker=el('p','wd-resource-kicker','萬道學園'),heading=el('h1','','準備遊戲資源'),desc=el('p','wd-resource-description','下載並驗證完整資源後即可進入。已驗證的資源會保留，日後只需補齊變更部分。');
 top.append(kicker,heading,desc);panel.append(top);
 const status=el('output','wd-resource-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const progress=el('progress','wd-resource-progress');progress.max=1;progress.value=0;progress.setAttribute('aria-label','下載進度');
 const counters=el('dl','wd-resource-counters');
 const count=(label)=>{const group=el('div');group.append(el('dt','',label));const value=el('dd','','—');group.append(value);counters.append(group);return value;};
 const files=count('已完成檔案'),bytes=count('已下載容量'),stored=count('已使用儲存空間'),revision=count('資源版本');
 const error=el('p','wd-resource-error');error.hidden=true;error.setAttribute('role','alert');
 const controls=el('div','wd-resource-controls'),confirm=el('section','wd-resource-confirm');confirm.hidden=true;confirm.setAttribute('role','group');confirm.setAttribute('aria-label','確認清除下載');
 const button=(label,fn,primary=false)=>{const b=el('button',primary?'wd-resource-primary':'',label);b.type='button';b.onclick=fn;return b;};
 let operation=0,disposed=false,current=null;
 function showError(value){const raw=String(value?.message||value||'操作未完成，請稍後重試。');error.title=raw;error.textContent=/quota|storage.{0,20}full|disk.{0,20}space|儲存空間不足/i.test(raw)?'儲存空間不足。請釋放裝置空間後重試；已驗證的資源仍可保留。':/failed to fetch|networkerror|load failed/i.test(raw)?'無法連線取得資源，請確認網路後重試。':raw;error.hidden=false;}
 function run(fn){const id=++operation;confirm.hidden=true;error.hidden=true;Promise.resolve().then(fn).catch(e=>{if(!disposed&&id===operation){showError(e);}});}
 const primary=button('開始下載',()=>run(()=>current?.phase==='ready'?controller.enter():current?.phase==='error'&&!current.releaseId?d.defaultView.location.reload():controller.start()),true);
 const pause=button('暫停',()=>run(()=>controller.pause())),cancel=button('取消下載',()=>run(()=>controller.cancel())),check=button('檢查完整性',()=>run(()=>controller.verify())),repair=button('修復資源',()=>run(()=>controller.repair())),update=button('檢查更新',()=>run(()=>controller.checkUpdate())),clear=button('清除下載資源',()=>{confirm.hidden=false;confirm.querySelector('button').focus();}),close=button('返回',()=>controller.close());
 controls.append(primary,pause,cancel,check,repair,update,clear,close);
 confirm.append(el('strong','','確定清除已下載的遊戲資源？'),el('p','','不會刪除遊戲存檔。清除後，下次進入前必須重新下載並驗證。'),button('保留資源',()=>{confirm.hidden=true;clear.focus();}),button('確認清除',()=>run(()=>controller.clear())));
 panel.append(status,progress,counters,error,controls,confirm);
 container.replaceChildren(panel);
 const num=x=>Number.isFinite(x)?x.toLocaleString('zh-TW'):'—';
 const size=x=>Number.isFinite(x)?(x/1e6).toLocaleString('zh-TW',{maximumFractionDigits:2})+' MB':'—';
 const titles={first:'首次下載',update:'資源更新',repair:'資源修復'},states={checking:'正在檢查資源版本…',required:'尚未完成必要資源',downloading:'正在下載及驗證…',paused:'已暫停，完成的檔案仍會保留',verifying:'正在驗證完整性…',ready:'資源已備妥',error:'未能完成資源準備',clearing:'正在清除下載資源…'};
 const unsubscribe=controller.subscribe(s=>{
  if(disposed)return;current=s;heading.textContent=controller.management?'遊戲資源管理':s.phase==='ready'?'資源已備妥':titles[s.mode]||'準備遊戲資源';const announcement=states[s.phase]||'正在檢查…';if(status.textContent!==announcement)status.textContent=announcement;
  files.textContent=num(s.doneFiles)+' / '+num(s.totalFiles);bytes.textContent=size(s.doneBytes)+' / '+size(s.totalBytes);stored.textContent=size(s.storedBytes);revision.title=s.releaseId||'';revision.textContent=s.releaseId?.length>14?s.releaseId.slice(0,12)+'…':s.releaseId||'—';
  progress.value=s.totalBytes>0?Math.max(0,Math.min(1,s.doneBytes/s.totalBytes)):0;
  if(s.error){showError(s.error);}else{error.hidden=true;}
  const running=s.phase==='downloading',busy=running||['checking','verifying','clearing'].includes(s.phase),ready=s.phase==='ready';
  primary.hidden=busy||(ready&&controller.management);primary.textContent=ready?'進入萬道學園':s.phase==='paused'?'繼續下載':s.phase==='error'?'重試下載':'開始下載';
  pause.hidden=!running;cancel.hidden=!running&&!['paused','error'].includes(s.phase);
  const empty=s.mode==='first'&&s.doneFiles===0&&s.storedBytes===0&&!controller.management&&s.phase==='required';check.hidden=busy||empty;repair.hidden=busy||empty;update.hidden=busy||empty;clear.hidden=busy||empty;close.hidden=!controller.management;close.disabled=busy;
 });
 return ()=>{disposed=true;unsubscribe?.();panel.remove();};
}
