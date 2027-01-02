// Formal entry presentation. The existing IndexedDB repository, progression
// validator, task domain and service remain the only authorities. No test data.
import {CHARACTERS} from '../main-city/characters.mjs';
import {playerMessage} from './player-copy.mjs';
import {createImmersiveFrame} from './frame.mjs';
import {createFormalTaskWorkshop} from '../exploration/workshop.mjs';
import {FORMAL_NAMESPACE,openPlayerRepository,peekPlayerRepository,parseExport} from '../player-state/repository.mjs';
import {createPlayerService} from '../player-state/service.mjs';
import {createProgressionInitialState} from '../progression/economy.mjs';
import {validateProgressionState} from '../progression/acquisition.mjs';
import {validateEquipmentState} from '../progression/equipment.mjs';
import {validateAppearanceState} from '../main-city/appearance-authority.mjs';
import {assertWorldLocation} from '../exploration/world.mjs';
import {loadTaskDomain} from '../tasks/domain.mjs';
const css=new URL('./activity.css',import.meta.url).href;
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;};
const btn=(text,fn)=>{const b=make('button','imm-btn',text);b.type='button';b.onclick=fn;return b;};
const fmt=n=>new Intl.NumberFormat('zh-TW',{maximumFractionDigits:4}).format(n);
function style(){if(!document.querySelector('link[data-p3-style]')){const n=make('link');n.rel='stylesheet';n.href=css;n.dataset.p3Style='';document.head.append(n);}}
function validateFormal(s,domain){if(s.settings.explorationFixture||s.settings.progressionFixture)throw Error('隔離試玩不可進入正式存檔');validateProgressionState(s);validateEquipmentState(s);validateAppearanceState(s);assertWorldLocation(s.location);if(s.activity)assertWorldLocation(s.activity.returnPoint);if(s.settings.exploreGender!=null&&!['male','female'].includes(s.settings.exploreGender))throw Error('非法角色外觀');domain?.validate(s);return s;}
/** Non-creating probe; an unavailable store is not an absent save. */
export async function inspectFormalEntry({indexedDB=globalThis.indexedDB,domain}={}){
 if(!indexedDB?.open)return {kind:'unavailable',error:'本瀏覽器無法使用本機存檔。'};
 let result;
 try{result=await peekPlayerRepository(FORMAL_NAMESPACE,indexedDB);}catch(error){
  const message=error?.message??String(error);
  // The repository emits validation Errors for invalid records; IDB
  // request/transaction errors and an explicitly blocked open are unavailable.
  return {kind:error instanceof DOMException||/inspection (failed|blocked)|IndexedDB|transaction|read-only/i.test(message)?'unavailable':'corrupt',error:message};
 }
 if(!result)return {kind:'missing'};
 try{validateFormal(result.state,domain);return {kind:'valid',snapshot:result};}catch(error){return {kind:'corrupt',error:error.message};}
}
export function initialFormalCharacter(gender,now=Date.now()){
 if(!['male','female'].includes(gender))throw Error('請選擇人物');
 const s=createProgressionInitialState(now);s.settings.exploreGender=gender;return s;
}
function owner(){try{const key='wandao.formal.owner.v1',id=sessionStorage.getItem(key)||crypto.randomUUID();sessionStorage.setItem(key,id);return id;}catch{return crypto.randomUUID();}}
export function formatOfflineSummary(before,after,timing){
 if(!before||!after||!timing||timing.kind==='sleep'||timing.kind==='sleep-awaiting-confirmation')return null;
 if(timing.kind==='anomaly')return '裝置時間有異常變動，這段時間未發放額度或資源。原有進度不變。';
 const lines=[];for(const [kind,name] of [['story','故事額度'],['study','研習額度']]){const gain=after.quotas[kind].points-before.quotas[kind].points;if(gain>0)lines.push(name+' +'+gain);}
 const gains=Object.entries(after.resources).map(([key,value])=>[key,value-before.resources[key]]).filter(([,value])=>value>0);
 const gold=gains.find(([key])=>key==='gold');if(gold)lines.push('金錢 +'+fmt(gold[1]));const materials=gains.filter(([key])=>key!=='gold');if(materials.length)lines.push('材料 '+materials.map(([key,n])=>key+' +'+fmt(n)).join('、'));
 if(timing.resets>0)lines.push('每日競賽與校外次數已更新（'+timing.resets+' 日）');return lines.length?lines.join('\n'):null;
}
/** Explicit formal injection. The empty content definitions are deliberate:
 * D03 has not produced any official task/NPC campaign yet. */
export function createFormalSession({indexedDB=globalThis.indexedDB,initialState,initialExport,domain,before,onBoot=()=>{},ownerId=owner()}={}){
 return {formal:true,firstVisit:Boolean(initialState&&!initialExport),owner:ownerId,initialState,
  openRepository:opts=>openPlayerRepository({...opts,indexedDB,namespace:FORMAL_NAMESPACE,initialExport,requireMissing:Boolean(initialState||initialExport)}),
  loadTaskDomain:opts=>domain??loadTaskDomain({...opts,mode:'formal',definitions:[],npcs:[]}),
  createService:opts=>{let pendingSummary=null;const service=createPlayerService({...opts,onChange:next=>{opts.onChange?.(next);if(pendingSummary&&!next.state?.activity&&!next.state?.time?.sleepNotice){const msg=pendingSummary;pendingSummary=null;onBoot(msg);}}}),raw=service.open;service.open=async args=>{const outcome=await raw(args);const msg=formatOfflineSummary(before?.state,outcome?.state,outcome?.result?.timing);if(msg){if(outcome?.state?.activity)pendingSummary=msg;else onBoot(msg);}return outcome;};return service;}
 };
}
/** Begin at the true entry point. Valid saves bypass the title. New players
 * choose the existing appearance; an empty official opening hook means no
 * invented campaign. This stage has not produced opening art or story. */
export async function mountFormalEntry({container,repoBase,assetBase=repoBase,indexedDB=globalThis.indexedDB,isCurrent=()=>true,onError=()=>{},onOpening=async()=>{},workshopFactory=createFormalTaskWorkshop}={}){
 if(!container)throw Error('缺少正式入口容器');style();
 let closed=false,busy=false,frame=null,workshop=null,domain=null,kind='loading',epoch=0;
 let openingCancel=new AbortController();const own=owner();
 const current=token=>!closed&&isCurrent()&&token===epoch;
 const clear=async()=>{frame?.dispose();frame=null;if(workshop){const old=workshop;workshop=null;await old.dispose?.();}container.replaceChildren();};
 function screen(title,detail){
  frame?.dispose();frame=createImmersiveFrame({container,canOpenPanel:()=>false});frame.setScreen('notice');
  const card=make('section','p3-entry');const inner=make('div','p3-entry-inner');inner.append(make('p','p3-brand','萬道學園'),make('h1','',title),make('p','p3-entry-detail',detail));card.append(inner);frame.stage.append(card);return inner;
 }
 const output=host=>{const n=make('output','p3-error');n.setAttribute('role','status');host.append(n);return n;};
 const execute=(host,fn)=>async()=>{if(busy||closed)return;busy=true;const e=host.querySelector('.p3-error');if(e)e.textContent='';for(const b of host.querySelectorAll('button,input'))b.disabled=true;try{await fn();}catch(error){if(!closed){if(e?.isConnected)e.textContent=playerMessage(error,{save:true});onError(error);}}finally{busy=false;for(const b of host.querySelectorAll('button,input'))b.disabled=false;}};
 async function mount({before,initialState,initialExport}={}){
  const token=++epoch;kind='game';await clear();if(!current(token))return;
  let bootMessage=null;const offline=m=>{if(!m||!current(token))return;const stage=container.querySelector('.immersive-frame');if(!stage||!workshop){bootMessage=m;return;}const n=make('section','p3-offline-summary');n.setAttribute('role','status');n.append(make('h2','','離線摘要'),make('p','',m),btn('繼續探索',()=>n.remove()));stage.append(n);};const session=createFormalSession({indexedDB,initialState,initialExport,domain,before,ownerId:own,onBoot:offline});
  const candidate=await workshopFactory({container,repoBase,assetBase,immersive:true,session,isCurrent:()=>current(token),onError});
  if(!current(token)){await candidate.dispose?.();return;}workshop=candidate;
  if(bootMessage)offline(bootMessage);
 }
 async function importFile(file,restore=false){
  if(!file)throw Error('請先選擇備份檔案。');const serialized=await file.text();const parsed=parseExport(serialized,{expectedScope:'formal'});validateFormal(parsed.state,domain);
  if(restore){const repo=await openPlayerRepository({namespace:FORMAL_NAMESPACE,indexedDB});try{await repo.restoreExternal(own,serialized,{validate:s=>validateFormal(s,domain)});}finally{repo.close();}await mount({before:{state:parsed.state}});}
  else await mount({initialState:parsed.state,initialExport:serialized,before:{state:parsed.state}});
 }
 function importControls(host,restore=false){const label=make('label','p3-file','選擇正式存檔備份'),input=make('input');input.type='file';input.accept='.json,application/json';label.append(input);host.append(label,btn(restore?'匯入有效外部備份':'匯入正式存檔',execute(host,()=>importFile(input.files?.[0],restore))));}
 function createCharacter(){kind='character';const host=screen('建立角色','選擇基本人物造型，開啟你的學園冒險。');const cards=make('div','p3-character');for(const [gender,label] of [['male','男主角'],['female','女主角']]){const b=btn(label,()=>void execute(host,async()=>{const state=initialFormalCharacter(gender);await onOpening({state,signal:openingCancel.signal});if(closed||openingCancel.signal.aborted)return;validateFormal(state,domain);await mount({initialState:state});})());b.dataset.character=gender;const portrait=make('img');portrait.alt='';portrait.src=new URL(CHARACTERS[gender].frames.down.idle[0],assetBase).href;b.prepend(portrait);cards.append(b);}host.append(cards,btn('返回開始畫面',()=>{if(!busy)showMissing();}));output(host);}
 function showMissing(){kind='missing';const host=screen('開始冒險','你的學園旅程，從萬道廣場開始。');host.append(btn('開始新遊戲',createCharacter));importControls(host);output(host);}
 async function showCorrupt(probe){kind='corrupt';const host=screen('存檔需要復原','目前存檔無法讀取。原有進度不會自動清除，請復原有效備份。');const e=output(host);e.textContent='';let status=null;try{const repo=await openPlayerRepository({namespace:FORMAL_NAMESPACE,indexedDB});try{status=await repo.status();}finally{repo.close();}}catch(error){e.textContent=playerMessage(error,{save:true});}if(closed||!host.isConnected)return;
  if(status?.backupOK)host.append(btn('復原本機備份',execute(host,async()=>{const repo=await openPlayerRepository({namespace:FORMAL_NAMESPACE,indexedDB});let restored;try{restored=await repo.recoverBackup(await repo.claimRecovery(own),{validate:s=>validateFormal(s,domain)});}finally{repo.close();}await mount({before:restored});})));
  importControls(host,true);
 }
 async function boot(){kind='loading';screen('讀取學園','正在讀取遊戲進度…');try{domain=await loadTaskDomain({repoBase,assetBase,mode:'formal',definitions:[],npcs:[],signal:openingCancel.signal});if(closed)return;const probe=await inspectFormalEntry({indexedDB,domain});if(closed)return;if(probe.kind==='valid')await mount({before:probe.snapshot});else if(probe.kind==='missing')showMissing();else if(probe.kind==='corrupt')await showCorrupt(probe);else throw Error(probe.error);}catch(error){if(closed)return;kind='unavailable';const host=screen('暫時無法開啟遊戲','原有存檔不會被清除。請確認本機儲存權限或重新讀取。');host.append(make('p','p3-error',playerMessage(error,{save:true})),btn('重新讀取',()=>{if(!busy)void boot();}));onError(error);}}
 await boot();
 return {getStats:()=>({kind,game:workshop?.getStats?.()??null}),canLeave:()=>workshop?.canLeave?.()!==false&&!busy,async dispose(){if(closed)return;closed=true;++epoch;openingCancel.abort();await clear();}};
}
