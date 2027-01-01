import {AB01_NAMESPACE,openPlayerRepository} from '../../src/player-state/repository.mjs';
import {freshPlayerState,RESOURCE_KEYS} from '../../src/player-state/model.mjs';
import {advanceTime,acknowledgeSleep} from '../../src/player-state/time.mjs';
import {beginActivity,finishActivity,interruptActivity,applyKill,recoverAfterReload} from '../../src/player-state/activities.mjs';
const el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
const newId=()=>crypto.randomUUID();
const numberInput=(value)=>{const i=el('input');i.type='number';i.value=String(value);i.step='any';i.inputMode='decimal';return i;};
function testState(now=Date.now()){
 const s=freshPlayerState(now);for(const k of RESOURCE_KEYS)s.production.rates[k]=k==='gold'?100:5;
 s.tasks={'ab-fixture-a':{points:{'ab-quiz':{kind:'quiz',status:'available'},'ab-kill-a':{kind:'battle',status:'available',sceneId:'ab-scene',enemyId:'ab-enemy',kills:0,target:1}}},'ab-fixture-b':{points:{'ab-kill-b':{kind:'battle',status:'entered',sceneId:'ab-scene',enemyId:'ab-enemy',kills:0,target:1}}}};
 return s;
}
const timeText=ms=>new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',dateStyle:'medium',timeStyle:'medium',hour12:false}).format(ms);
export function mountAb01B(container){
 let disposed=false,repo=null,current=null,busy=false;const owner=newId();
 const section=el('section');section.dataset.ab01b='true';section.style.cssText='max-width:860px;margin:auto;display:grid;gap:12px;text-align:left;word-break:break-word;padding:12px';
 const title=el('h2','AB-01B｜存檔與現實時間隔離檢視');const notice=el('p','僅操作隔離測試存檔；模擬時間與測試結果不會修改正式玩家、研習工作室或競賽資料。所有欄位由同一 IndexedDB 交易權威讀回。');
 const status=el('p','開啟測試資料…');status.setAttribute('role','status');
 const summary=el('pre');summary.style.cssText='white-space:pre-wrap;margin:0;padding:12px;border:1px solid #81745b;border-radius:8px';
 const controls=[];const card=(name)=>{const box=el('fieldset');box.style.cssText='border:1px solid #81745b;border-radius:8px;min-width:0;padding:12px;display:flex;flex-wrap:wrap;align-items:center;gap:8px';box.append(el('legend',name));section.append(box);return box;};
 const button=(box,text,fn,{writer=true}={})=>{const b=el('button',text);b.type='button';b.style.cssText='padding:8px 12px;min-height:38px';controls.push({b,writer});b.onclick=()=>run(fn);box.append(b);return b;};
 section.append(title,notice,status,summary);container.append(section);
 function render(){
  const writer=current?.owner===owner;
  for(const {b,writer:need} of controls)b.disabled=busy||!repo||(need&&!writer);
  if(!current){summary.textContent='無法讀取目前快照；可查看狀態或嘗試驗證備份。';return;}
  const s=current.state;
  summary.textContent=[
   `版本 ${current.revision}｜寫入世代 ${current.fence}｜${writer?'本頁持有寫入權':'唯讀／未接管'}`,
   `模擬臺灣時間 ${timeText(s.time.wallMs)}｜有效日 ${s.time.day}`,
   `故事 ${s.quotas.story.points}/100（${s.quotas.story.remainingMs/1000}s）｜研習 ${s.quotas.study.points}/100（${s.quotas.study.remainingMs/1000}s）`,
   `競賽已用 ${s.contest.used.length}/13｜競賽0 Q=${s.contest.q['0']}｜校外今日 ${s.battle.successesToday}/10；累計 ${s.battle.cleared}/200`,
   `金錢 ${s.resources.gold}｜岩芯鋼 ${s.resources['岩芯鋼']}｜推理 ${s.abilities['推理']}`,
   `活動：${s.activity?.type??'無'}｜休眠說明：${s.time.sleepNotice?'待確認':'無'}｜時間異常：${s.time.anomaly?.reason??'無'}`,
   `測試支點：${Object.entries(s.tasks).flatMap(([id,t])=>Object.entries(t.points).map(([p,v])=>p+':'+v.status)).join('、')}`
  ].join('\n');
 }
 function report(x){status.textContent=typeof x==='string'?x:JSON.stringify(x);}
 async function run(fn){if(busy||disposed)return;busy=true;render();try{report(await fn()??'完成');}catch(e){report('未提交：'+e.message);try{current=await repo?.read()}catch{current=null;}}finally{busy=false;if(!disposed)render();}}
 async function refresh(){current=await repo.read();return '已讀回目前提交資料';}
 const ticket=()=>({owner,fence:current.fence,revision:current.revision});
 async function mutate(kind,input,fn){const r=await repo.commit({...ticket(),operationId:newId(),kind,input},fn);current=r;return r.result;}
 const db=card('存檔與寫入權');
 button(db,'讀回已提交資料',refresh,{writer:false});
 button(db,'接管寫入權',async()=>{current=await repo.claim(owner,{takeover:true});if(current.state.activity&&!['study','contest'].includes(current.state.activity.type))await mutate('reload-recovery',null,recoverAfterReload);return '已接管，其他頁舊世代寫入無效';},{writer:false});
 button(db,'檢查有效快照與備份',()=>repo.status(),{writer:false});
 button(db,'從已驗證備份復原',async()=>{if(!confirm('以最近已驗證備份替換隔離測試存檔？'))return '已取消';const lease=await repo.claimRecovery(owner);current=await repo.recoverBackup(lease);return '已從備份原子復原';},{writer:false});
 button(db,'重開隔離測試',async()=>{if(!confirm('重開隔離測試存檔？不會影響其他工作室。'))return '已取消';current=await repo.reset(ticket(),Date.now(),current.state.location,{testInitialState:testState()});return '隔離資料已重開';});
 const time=card('虛擬時鐘（僅測試）');const mins=numberInput(10);mins.setAttribute('aria-label','前進分鐘，可輸入負數');time.append(el('label','分鐘'),mins);
 const mode=el('select');mode.setAttribute('aria-label','時間模式');for(const [v,n] of [['offline','離線'],['active','前景正常流逝'],['anomaly','前景異常跳轉']]){const o=el('option',n);o.value=v;mode.append(o);}time.append(mode);
 button(time,'套用時間',()=>{const delta=Math.round(Number(mins.value)*60000);const opt={now:current.state.time.wallMs+delta,mode:mode.value==='offline'?'offline':'active',monotonicElapsedMs:mode.value==='offline'?null:mode.value==='anomaly'?0:Math.max(0,delta)};return mutate('clock',opt,s=>advanceTime(s,opt));});
 button(time,'確認休眠並繼續',()=>mutate('sleep-ack',null,s=>acknowledgeSleep(s)));
 const act=card('活動原子交易／隔離測試資料');
 const start=(type,payload)=>mutate('begin',{type,payload},s=>beginActivity(s,{id:newId(),type,payload}));
 button(act,'研習兩次（固定結果）',()=>start('study',{count:2,axes:['推理','感知','操控'],results:[false,true]}));
 button(act,'競賽（固定結果）',()=>start('contest',{contestId:'0',result:{qualified:true,calibratedQ:50,rewards:{gold:3200}}}));
 button(act,'開始下一校外關（1x）',()=>start('off-campus',{stage:current.state.battle.cleared+1,speed:1}));
 button(act,'開始問答測試',()=>start('task-quiz',{taskId:'ab-fixture-a',taskPointId:'ab-quiz'}));
 button(act,'開始同步擊殺測試',()=>start('task-battle',{taskId:'ab-fixture-a',taskPointId:'ab-kill-a'}));
 button(act,'完成活動（問答6正解）',()=>mutate('finish',null,s=>finishActivity(s,s.activity?.id,{success:true,correct:6})));
 button(act,'模擬玩法失敗（問答5正解）',()=>{if(['study','contest'].includes(current.state.activity?.type))throw new Error('鎖定結果活動不得改成失敗');return mutate('finish-fail',null,s=>finishActivity(s,s.activity?.id,{success:false,correct:5}));});
 button(act,'中斷／恢復判定',()=>mutate('interrupt',null,s=>interruptActivity(s,s.activity?.id)));
 button(act,'送出共同擊殺事件',()=>mutate('kill',null,s=>applyKill(s,{sceneId:'ab-scene',enemyId:'ab-enemy',count:1})));
 const exp=card('匯出／匯入隔離資料');const area=el('textarea');area.setAttribute('aria-label','隔離存檔 JSON');area.style.cssText='width:100%;min-height:140px;font-family:monospace';exp.append(area);
 button(exp,'匯出 JSON',async()=>{area.value=await repo.exportSave();return '已匯出目前提交版本';},{writer:false});
 button(exp,'下載 JSON',async()=>{const text=await repo.exportSave(),url=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=el('a');a.href=url;a.download='wandao-ab01b-test.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return '隔離存檔已準備下載';},{writer:false});
 button(exp,'驗證並匯入 JSON',async()=>{if(!confirm('以此資料替換隔離測試存檔？'))return '已取消';current=current?await repo.importSave(ticket(),area.value):await repo.restoreExternal(owner,area.value);return '匯入完成，舊世代已失效';},{writer:false});
 render();
 void run(async()=>{repo=await openPlayerRepository({namespace:AB01_NAMESPACE,initialState:testState()});if(disposed){repo.close();return;}const s=await repo.status();if(!s.currentOK){current=null;return '目前快照損壞，未自動重置；可檢查備份。';}current=await repo.read();if(current.owner===null)try{current=await repo.claim(owner);if(current.state.activity&&!['study','contest'].includes(current.state.activity.type))await mutate('reload-recovery',null,recoverAfterReload);}catch{current=await repo.read();}return current.owner===owner?'已取得測試存檔寫入權':'另一頁目前持有寫入權，可選擇接管';});
 const visibility=()=>{if(document.hidden&&!disposed&&current?.owner===owner&&current.state.activity?.type==='task-quiz')void run(()=>mutate('quiz-background-discard',null,s=>interruptActivity(s,s.activity.id)));};
 document.addEventListener('visibilitychange',visibility);
 return {dispose(){disposed=true;document.removeEventListener('visibilitychange',visibility);section.remove();if(repo){if(current?.owner===owner)void repo.release({owner,fence:current.fence}).catch(()=>{}).finally(()=>repo.close());else repo.close();}}};
}
