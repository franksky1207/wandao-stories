// UI-only view of the existing player's own time/remainingMs. Never credits quota.
// A shared display ticker updates text and a single small gauge; the only optional
// side effect asks the existing owning service to checkpoint at the due boundary.
const listeners=new Set();let timer=null,visibilityEpoch=0;
function onVisibility(){visibilityEpoch++;}
function pulse(){if(globalThis.document?.hidden)return;for(const fn of listeners)fn();}
function subscribe(fn){listeners.add(fn);if(timer===null){timer=setInterval(pulse,250);globalThis.document?.addEventListener('visibilitychange',onVisibility)}return ()=>{listeners.delete(fn);if(!listeners.size){clearInterval(timer);timer=null;globalThis.document?.removeEventListener('visibilitychange',onVisibility)}};}
const css=new URL('./quota.css',import.meta.url).href;
const element=(tag,cls)=>{const e=document.createElement(tag);e.className=cls;return e};
export function formatQuotaRemaining(ms){const seconds=Math.max(0,Math.ceil(ms/1000));return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;}
export function quotaDisplayState(q,elapsedMs=0,{paused=false}={}){
 if(!q)return {points:null,text:'—',full:false,remainingMs:0,progress:0};
 const full=q.points===100,remainingMs=full?600000:Math.max(0,Math.min(600000,q.remainingMs-(paused?0:Math.max(0,elapsedMs))));
 return {points:q.points,text:full?'':formatQuotaRemaining(remainingMs),full,remainingMs,progress:full?1:1-remainingMs/600000};
}
export function createQuotaMeter({label,kind,variant='a',onDue,now=()=>performance.now()}={}){
 if(!['story','study'].includes(kind))throw Error('不支援的額度種類');
 if(!document.querySelector('link[data-quota-style]')){const link=element('link','');link.rel='stylesheet';link.href=css;link.dataset.quotaStyle='';document.head.append(link)}
 const root=element('div','imm-meter quota-meter');root.dataset.quotaVariant=variant;root.dataset.quotaKind=kind;
 const heading=element('span','quota-label');heading.textContent=label;
 const values=element('div','quota-values'),value=element('strong','quota-number'),countdown=element('span','quota-countdown');value.dataset.immValue=kind;value.textContent='—';countdown.setAttribute('aria-label','下一點恢復時間');values.append(value,countdown);
 const bar=element('button','quota-bar');bar.type='button';bar.setAttribute('aria-label',`${label}下一點恢復進度，查看精確時間`);bar.setAttribute('aria-expanded','false');const fill=element('span','quota-fill');bar.append(fill);root.append(heading,values,bar);
 let q=null,anchor=now(),key=null,paused=false,disposed=false,due=false,expanded=false,seenVisibility=visibilityEpoch,renderedText=null,lastProgress=null;
 function sync(){if(disposed)return;const awaiting=seenVisibility!==visibilityEpoch;const projection=quotaDisplayState(q,now()-anchor,{paused:paused||awaiting});const {points,text,full,progress,remainingMs}=projection;const next=points===null?'—':`${points}/100`;if(value.textContent!==next)value.textContent=next;
  const isFull=full||points===null,fullFlag=String(isFull);if(root.dataset.quotaFull!==fullFlag)root.dataset.quotaFull=fullFlag;if(renderedText!==text){renderedText=text;countdown.textContent=text;countdown.title=text?`下一點：${text}`:'';bar.title=countdown.title;}
  const hasBar=root.dataset.quotaVariant==='b'&&!isFull;const p=Math.min(100,Math.round(progress*1000)/10);if(hasBar&&lastProgress!==p){lastProgress=p;fill.style.width=`${p}%`;}
  if(bar.hidden===hasBar)bar.hidden=!hasBar;const hideCountdown=isFull||(hasBar&&!expanded);if(countdown.hidden!==hideCountdown)countdown.hidden=hideCountdown;
  if(!isFull&&!paused&&!awaiting&&!document.hidden&&remainingMs===0&&!due){due=true;onDue?.(kind)}
 }
 bar.onclick=()=>{expanded=!expanded;bar.setAttribute('aria-expanded',String(expanded));sync();};
 // Snapshot refreshes from service only. Repeated UI rerenders of that exact
 // snapshot do not reset display interpolation. Clock corrections are left to
 // the existing owning service; background elapsed is not credited by this view.
 function project(s){if(disposed)return;const next=s?.quotas?.[kind];if(!next){q=null;sync();return;}const sleep=Boolean(s?.time?.sleepNotice);const nextKey=JSON.stringify([s?.time?.wallMs,next.points,next.remainingMs,sleep]);if(key!==nextKey){key=nextKey;q={...next};anchor=now();paused=sleep;due=false;seenVisibility=visibilityEpoch;}sync()}
 const unsubscribe=subscribe(sync);sync();return {root,value,project,setVariant(v){if(!['a','b','c'].includes(v))throw Error('未知額度呈現');root.dataset.quotaVariant=v;expanded=false;bar.setAttribute('aria-expanded','false');sync()},dispose(){if(!disposed){disposed=true;unsubscribe();root.remove()}}};
}

// Put this reason next to a disabled action. It uses the same authoritative
// snapshot and shared display ticker as the HUD, not a second quota clock.
export function createQuotaBlockReason({kind,required=1,onDue,now=()=>performance.now()}={}){
 if(!['story','study'].includes(kind))throw Error('不支援的額度種類');
 const root=element('p','quota-block-reason');
 root.hidden=true;root.setAttribute('role','status');
 let state=null,anchor=now(),key=null,seen=visibilityEpoch,due=false,disposed=false;
 function sync(){
  if(disposed)return;
  const q=state?.quotas?.[kind];
  const isBlocked=Boolean(q&&q.points<required);
  root.hidden=!isBlocked;
  if(!isBlocked)return;
  const paused=Boolean(state?.time?.sleepNotice)||seen!==visibilityEpoch;
  const next=quotaDisplayState(q,now()-anchor,{paused});
  const label=kind==='story'?'故事':'研習';
  const text=`${label}額度不足（${q.points}/${required}），下一點 ${next.text} 後恢復。`;
  if(root.textContent!==text)root.textContent=text;
  if(!paused&&!document.hidden&&next.remainingMs===0&&!due){due=true;onDue?.(kind);}
 }
 const unsubscribe=subscribe(sync);
 return {root,project(next){if(disposed)return;const q=next?.quotas?.[kind],nextKey=JSON.stringify([next?.time?.wallMs,q?.points,q?.remainingMs,Boolean(next?.time?.sleepNotice)]);if(key!==nextKey){anchor=now();key=nextKey;due=false;seen=visibilityEpoch;}state=next;sync()},setRequired(n){required=n;sync()},dispose(){disposed=true;unsubscribe();root.remove()}};
}
