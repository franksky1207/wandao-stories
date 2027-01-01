import {ACADEMY_MAPS} from '../../src/academies/maps.mjs';
import {loadAcademyPoints} from '../../src/academies/points.mjs';
import {createCityWorkshop} from '../../src/main-city/prototype.mjs';

const NAMES={npc:'NPC配置',item:'任務物件',investigate:'調查',narrative:'劇情',battle:'戰鬥觸發',guidance:'任務指引',entrance:'入口'};
const el=(tag,text)=>{const node=document.createElement(tag);if(text!=null)node.textContent=text;return node};
function button(text,handler){const node=el('button',text);node.type='button';node.className='city-btn';node.addEventListener('click',handler);return node}
function option(value,text){const node=el('option',text);node.value=value;return node}

/** AB-01A isolated inspection: use the existing full academy renderer, camera,
 * sprite, movement and map cache. No formal quest or NPC entities are created. */
export function createAb01A({container,repoBase,assetBase,releaseInfo,isCurrent=()=>true,isolatedPresentation=false}){
 container.replaceChildren();
 const intro=el('p','隔離定位點檢視：綠色圓點可配置NPC，金色菱點為其他用途。選擇定位點後可使用正式地圖移動引擎，核對人物實際抵達原座標。此處不建立正式玩家、NPC或任務進度。');
 const form=el('div');form.style.cssText='display:flex;gap:.65rem;align-items:center;flex-wrap:wrap;margin:.5rem 0';
 const academyLabel=el('label','學院 '),academySelect=el('select');academySelect.setAttribute('aria-label','定位點學院');
 for(const map of ACADEMY_MAPS)academySelect.append(option(map.id,map.label));
 academySelect.style.minHeight='38px';academyLabel.append(academySelect);
 const toggleLabel=el('label'),toggle=el('input');toggle.type='checkbox';toggle.checked=true;toggleLabel.append(toggle,document.createTextNode(' 顯示定位點'));
 const onlyLabel=el('label'),onlyNpc=el('input');onlyNpc.type='checkbox';onlyLabel.append(onlyNpc,document.createTextNode(' 只顯示NPC點'));
 const count=el('strong','載入定位點…');count.setAttribute('aria-live','polite');
 form.append(academyLabel,toggleLabel,onlyLabel,count);
 const pointRow=el('div');pointRow.style.cssText=form.style.cssText;
 const pointLabel=el('label','定位點 '),pointSelect=el('select');pointSelect.setAttribute('aria-label','選擇定位點');pointSelect.style.cssText='max-width:100%;min-height:38px';pointLabel.style.maxWidth='100%';pointLabel.append(pointSelect);
 const walk=button('走到此點',()=>startWalk());walk.disabled=true;pointRow.append(pointLabel,walk);
 const detail=el('section');detail.style.cssText='min-height:6rem;padding:.65rem;border:1px solid rgba(145,172,166,.55);border-radius:.65rem;overflow-wrap:anywhere';
 const title=el('strong','尚未選取定位點'),info=el('p',''),description=el('p',''),notes=el('p','');detail.append(title,info,description,notes);
 const status=el('p','載入地圖與固定資料中…');status.setAttribute('role','status');status.style.margin='.5rem 0';
 const overview=el('details');overview.style.margin='.75rem 0';overview.append(el('summary','全圖定位點對照（可點選）'));
 const overviewBox=el('div');overviewBox.style.cssText='position:relative;width:min(100%,680px);aspect-ratio:1;margin:.5rem auto;background:#243137;overflow:hidden';
 const overviewImg=el('img');overviewImg.alt='正式學院完整地圖';overviewImg.style.cssText='width:100%;height:100%;display:block;object-fit:contain';
 const overviewMarks=el('div');overviewMarks.style.cssText='position:absolute;inset:0;pointer-events:none';
 const playerMark=el('span','▲');playerMark.title='玩家目前位置';playerMark.style.cssText='display:none;position:absolute;color:white;text-shadow:0 0 4px #17232a;transform:translate(-50%,-50%);font-size:17px;pointer-events:none';
 overviewBox.append(overviewImg,overviewMarks,playerMark);overview.append(overviewBox);
 const mapMount=el('div');container.append(intro,form,pointRow,status,mapMount,detail,overview);
 let disposed=false,loading=null,generation=0,map=ACADEMY_MAPS[0],registry=null,selection=null,walking=null;
 const city=createCityWorkshop({container:mapMount,repoBase,assetBase,releaseInfo,isolatedPresentation,inspection:{
  mapId:map.id,onMap(id){void changeMap(id)},onPoint(id){selectPoint(id)}
 }});
 // The registry selector owns this route; avoid exposing a duplicate selector.
 mapMount.querySelector('.city-map-picker')?.style.setProperty('display','none');
 for(const b of mapMount.querySelectorAll('.city-actions button'))if(b.textContent==='沉浸試玩')b.style.display='none';
 const visible=()=>registry?.points.filter(p=>!onlyNpc.checked||p.uses.includes('npc'))??[];
 function updateMarks(){
  city.setInspectionPoints(visible(),{show:toggle.checked,selected:selection?.id??null});
  overviewMarks.replaceChildren();
  if(!overview.open||!toggle.checked)return;
  for(const p of visible()){
   const npc=p.uses.includes('npc'),selected=p.id===selection?.id;
   const mark=button(npc?'●':'◆',()=>selectPoint(p.id));
   mark.setAttribute('aria-label',p.id+' '+p.name);
   mark.setAttribute('aria-pressed',String(selected));mark.title=p.name+' · '+p.id;
   mark.style.cssText='position:absolute;pointer-events:auto;left:'+p.x/map.width*100+'%;top:'+p.y/map.height*100+'%;transform:translate(-50%,-50%);padding:0;border:0;border-radius:50%;min-width:0;min-height:0;width:20px;height:20px;line-height:20px;font-size:17px;background:#172631;color:'+(npc?'#77e6bc':'#ffd386')+';box-shadow:'+(selected?'0 0 0 3px white':'0 0 0 1px #35464a');
   overviewMarks.append(mark);
  }
 }
 function syncList(){
  pointSelect.replaceChildren(option('','— 選擇定位點 —'),...visible().map(p=>option(p.id,(p.uses.includes('npc')?'● ':'◆ ')+p.id.split(':')[1]+' '+p.name)));
  if(selection&&!visible().some(p=>p.id===selection.id)){selection=null;walking=null;renderDetail();}
  pointSelect.value=selection?.id??'';
  updateMarks();
 }
 function renderDetail(){
  title.textContent=selection?.name??'尚未選取定位點';
  info.textContent=selection?selection.id+' ｜ ('+selection.x+', '+selection.y+') ｜ '+(selection.uses.includes('npc')?'NPC合法點':'其他定位點')+' ｜ '+({unoccupied:'未佔用',permanent:'固定佔用',reusable:'可重複使用'}[selection.occupancy]??selection.occupancy):'';
  description.textContent=selection?selection.description+' ｜ '+selection.uses.map(u=>NAMES[u]??u).join('、'):'';
  notes.textContent=selection?'配置注意：'+selection.notes:'';
  walk.disabled=!selection||!city.getStats().ready;
 }
 function selectPoint(id){
  selection=registry?.points.find(p=>p.id===id)??null;walking=null;
  pointSelect.value=selection?.id??'';renderDetail();updateMarks();status.textContent=selection?'可按「走到此點」驗證原始座標。':'尚未選取定位點';
 }
 async function changeMap(id){
  const next=ACADEMY_MAPS.find(m=>m.id===id);if(!next||disposed)return;
  loading?.abort();loading=new AbortController();const token=++generation,signal=loading.signal;
  map=next;academySelect.value=id;registry=null;selection=null;walking=null;count.textContent='載入定位點…';status.textContent='切換地圖中…';renderDetail();syncList();
  if(overview.open)overviewImg.src=new URL(map.background,repoBase).href;else overviewImg.removeAttribute('src');
  try{
   const data=await loadAcademyPoints(map,{repoBase,signal});
   if(disposed||!isCurrent()||token!==generation)return;
   registry=data;const n=data.points.filter(p=>p.uses.includes('npc')).length;
   count.textContent=n+' 個NPC合法點／'+data.points.length+' 個語意點';
   syncList();status.textContent='已載入正式定位資料。選擇定位點可查看配置說明。';
  }catch(e){if(!disposed&&token===generation&&e.name!=='AbortError')status.textContent='定位資料載入失敗：'+e.message}
 }
 function startWalk(){
  if(!selection)return;
  if(!city.goInspectionPoint(selection.id)){status.textContent='目前無法開始尋路。請等待地圖與人物載入，或從場景返回。';return;}
  walking=selection;status.textContent='使用既有路徑與半徑8碰撞規則前往 '+selection.name+'…';
 }
 academySelect.addEventListener('change',()=>city.switchMap(academySelect.value));
 toggle.addEventListener('change',updateMarks);
 onlyNpc.addEventListener('change',syncList);
 pointSelect.addEventListener('change',()=>selectPoint(pointSelect.value));
 overview.addEventListener('toggle',()=>{
  if(overview.open)overviewImg.src=new URL(map.background,repoBase).href;else overviewImg.removeAttribute('src');
  updateMarks();
 });
 const interval=setInterval(()=>{
  if(disposed)return;
  const s=city.getStats(),p=s.position;
  walk.disabled=!selection||!s.ready||Boolean(s.feature)||s.paused;
  playerMark.style.display=overview.open?'block':'none';
  playerMark.style.left=p.x/map.width*100+'%';playerMark.style.top=p.y/map.height*100+'%';
  if(walking&&s.mapId===walking.mapId&&!s.path.length){
   const d=Math.hypot(p.x-walking.x,p.y-walking.y);
   status.textContent=d<=1e-6?'原始座標抵達成功（未吸附）｜ '+walking.id+' ｜誤差 '+d.toFixed(6):
    '本次行走未抵達原點（中止、其他操作或阻擋），誤差 '+d.toFixed(2)+'；可重新尋路。';
   walking=null;
  }
 },160);
 void changeMap(map.id);
 return {applyAudio:p=>city.applyAudio?.(p),getStats:()=>({...city.getStats(),pointInspection:{mapId:map.id,npc:registry?.points.filter(p=>p.uses.includes('npc')).length??0,total:registry?.points.length??0,selected:selection?.id??null,show:toggle.checked,status:status.textContent}}),
  async dispose(){if(disposed)return;disposed=true;generation++;loading?.abort();clearInterval(interval);await city.dispose();overviewImg.removeAttribute('src');container.replaceChildren()}};
}
