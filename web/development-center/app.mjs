// Development workbench. The only presentation renderer and fixture builder are shared
// with later batches; this UI never computes damage, AI, timing, or victory.
import {BattlePresentation,MODULES} from '../../src/battle/presentation/renderer.mjs';
import * as fixtures from '../../src/battle/presentation/fixtures.mjs';
import {loadVisualPrototype,prototypeCoverage,coverageLabel,mappedCount} from './prototype.mjs';

const $=id=>document.getElementById(id);
const repoBase=new URL('../../',import.meta.url);
const localURL=path=>new URL(path.replace(/^\/+/,''),repoBase).href;
let assetBase=window.WANDAO_ASSET_BASE || repoBase.href;
let releaseInfo={};
let releasePromise=null;
function assetURL(path) {
  if(typeof path!=='string')return path;
  if(/^(https?:|blob:|data:)/i.test(path))return path;
  return new URL(path.replace(/^\/+/,''),assetBase.endsWith('/')?assetBase:assetBase+'/').href;
}
function getReleaseInfo(){
  if(!releasePromise)releasePromise=fetch(localURL('release-info.json'),{cache:'no-store'}).then(r=>r.ok?r.json():{}).catch(()=>({})).then(info=>{
    releaseInfo=info||{};
    if(!window.WANDAO_ASSET_BASE&&releaseInfo.assetBase)assetBase=new URL(releaseInfo.assetBase,repoBase).href;
    let stamp=releaseInfo.commit || releaseInfo.sourceCommit || releaseInfo.sha || '';
    $('version-label').textContent=stamp?('版本 '+String(stamp).slice(0,7)):'開發測試版';
    if(releaseInfo.stage){
      const horde=releaseInfo.stage==='HORDE',contest=releaseInfo.stage==='CONTEST',label=contest?'全校資源・校內競賽開發測試':horde?'大規模校外對戰・新版200關':releaseInfo.stage==='AV4'?'戰鬥演出重建・第四階段':'校外對戰・開發測試';
      for(const x of document.querySelectorAll('[data-stage-label]'))x.textContent=label;
      for(const x of document.querySelectorAll('[data-release-title]'))x.textContent='目前階段：'+label;
      if(contest)for(const x of document.querySelectorAll('[data-release-note]'))x.textContent='全校正式素材、校外對戰和競賽測試入口集中管理。新競賽演出及音樂候選待使用者驗收；正式玩家存檔及實機限制均不變。';
      if(horde)for(const x of document.querySelectorAll('[data-release-note]'))x.textContent='新版正式200關、同版合法代表養成及第1關不足養成體驗均已接入。正式玩家存檔仍隔離，等待使用者遊玩驗收；手機真機及Safari相容性不冒稱已通過。';
    }
    $('version-label').title=stamp?('來源提交 '+stamp+(releaseInfo.publishedAt?' · '+releaseInfo.publishedAt:'')):'本地開發環境';
    return releaseInfo;
  });
  return releasePromise;
}
const profiles=Array.isArray(fixtures.profiles)?fixtures.profiles:Object.values(fixtures.profiles||{});
const getProfile=id=>fixtures.getProfile?.(id)||profiles.find(p=>p.id===id);
const tierNames={I:'I',II:'II',III:'III',IV:'IV',1:'I',2:'II',3:'III',4:'IV'};
const typeNames={skill:'技能',item:'學院道具',system:'系統演出',ability:'技能'};
const previewNames={representative:'高風險代表樣本',nominal:'名目合法呈現',conditional:'條件式樣本'};
const previewName=p=>previewNames[p.previewKind]||(typeOf(p)==='system'?'系統事件':'合成呈現樣本');
const moduleNames=MODULES;
const glyphs={V01:'➶',V02:'◉',V03:'ϟ',V04:'⟐',V05:'✺',V06:'▧',V07:'✚',V08:'✧',V09:'♟',V10:'✿',V11:'↔',V12:'✹',V13:'◇',V14:'⬡',V15:'✦',V16:'◈'};
const state={view:'home',active:profiles.find(p=>p.id==='01A-I')?.id||profiles[0]?.id||'',combo:[],mode:'single',loop:false,paused:false,renderer:null,fixture:null,battleIndex:null,assetsLoaded:null,serial:0,bgm:null,bgmToken:0,mobileFilterOpen:false};
let resourceError='';
let prototypeManifest=null,coverageMap=new Map(),visualMode='rebuild';
function setStatus(message='',error=false){$('studio-alert').textContent=message;$('studio-alert').classList.toggle('error',error);}
function schoolOf(p){return typeof p.school==='object'?(p.school?.name||p.school?.id||''):String(p.school||p.academy||'');}
function modulesOf(p){return [...new Set([...(p.moduleIds||p.modules||[]),...(p.optionalModuleIds||[])].map(m=>typeof m==='string'?m:(m.id||m.name)).filter(Boolean))];}
function typeOf(p){return p.category||p.type||'skill';}
function tierOf(p){return p.tier==null?'':tierNames[p.tier]||String(p.tier);}
function addOption(select,value,label){const option=document.createElement('option');option.value=value;option.textContent=label;select.append(option);return option;}
function replaceOptions(select,values,label,value=select.value){select.replaceChildren();addOption(select,'',label);for(const [key,name] of values)addOption(select,key,name);select.value=values.some(([k])=>k===value)?value:'';}
function element(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=String(text);return e;}
function profileSearchText(p){return [p.id,p.name,p.skillId,schoolOf(p),typeNames[typeOf(p)],tierOf(p),p.motif,p.style,p.description,p.sourceID,p.tierCue,p.fixtureNote,p.previewKind,previewName(p),...modulesOf(p).map(m=>m+' '+(moduleNames[m]||''))].filter(Boolean).join(' ').toLocaleLowerCase();}
function initFilters(){
  const schoolEntries=[...new Set(profiles.map(schoolOf).filter(Boolean))].map(s=>{const first=profiles.find(p=>schoolOf(p)===s);const number=String(first?.id||'').match(/^\d{2}/)?.[0];return [s,number?number+' · '+s:s];});
  replaceOptions($('school-filter'),schoolEntries,'全部學院');
  replaceOptions($('category-filter'),[...new Set(profiles.map(typeOf))].map(x=>[x,typeNames[x]||x]),'全部效果');
  replaceOptions($('tier-filter'),['I','II','III','IV'].filter(x=>profiles.some(p=>tierOf(p)===x)).map(x=>[x,x+' 階']),'不限階級');
  let mids=[...new Set(profiles.flatMap(modulesOf))].sort();replaceOptions($('module-filter'),mids.map(x=>[x,x+' '+(moduleNames[x]||'')]),'不限模組');
  $('profile-total').textContent=profiles.length+' 項';
  $('profile-total-mobile').textContent=profiles.length+' 項';
  const skillItems=profiles.filter(p=>typeOf(p)!=='system').length;
  $('effects-nav-count').textContent=String(skillItems);
  $('home-profile-count').textContent=skillItems+' 項效果＋'+(profiles.length-skillItems)+' 項系統演出';
}

// Direct hierarchical selector independent of optional advanced catalogue filters.
const quickSchoolKey=p=>typeOf(p)==='system'?'SYS':String(p.id).slice(0,2);
const quickAbilityKey=p=>p.skillId||p.id;
const quickSchools=[...new Map(profiles.map(p=>[quickSchoolKey(p),schoolOf(p)])).entries()];
function fillQuickOptions(node,entries,preferred){
  node.replaceChildren();
  for(const [value,label] of entries)addOption(node,value,label);
  node.value=entries.some(([v])=>v===preferred)?preferred:entries[0]?.[0]||'';
}
function quickRows(school,ability){
  return profiles.filter(p=>quickSchoolKey(p)===school&&(!ability||quickAbilityKey(p)===ability));
}
function syncQuickSelector(p,{school,ability,tier}={}){
  school=school??quickSchoolKey(p);ability=ability??quickAbilityKey(p);tier=tier??tierOf(p);
  fillQuickOptions($('quick-school'),quickSchools.map(([id,name])=>[id,id==='SYS'?'系統演出':id+'．'+name]),school);
  const rows=quickRows($('quick-school').value);
  const abilities=[...new Map(rows.map(x=>[quickAbilityKey(x),(typeOf(x)==='item'?'道具｜':typeOf(x)==='system'?'':'技能｜')+x.name])).entries()];
  fillQuickOptions($('quick-ability'),abilities,ability);
  const choices=quickRows($('quick-school').value,$('quick-ability').value);
  const tiers=choices.map(x=>[tierOf(x),tierOf(x)?tierOf(x)+' 階':'不分階級']);
  fillQuickOptions($('quick-tier'),tiers,tier);
  $('quick-tier').disabled=tiers.length<2;
  return choices.find(x=>tierOf(x)===$('quick-tier').value);
}
async function changeQuick(level){
  const current=getProfile(state.active)||profiles[0];
  const school=$('quick-school').value;
  const ability=level==='school'?'':$('quick-ability').value;
  const tier=level==='school'||level==='ability'?'':$('quick-tier').value;
  const next=syncQuickSelector(current,{school,ability,tier});
  if(!next)return;
  // Moving to a new effect should show its default representative context rather than
  // carrying over a forced enemy side or a specialised branch from the previous effect.
  $('variant').value='';$('actor-side').value='player';
  return selectProfile(next.id);
}

function visibleProfiles(){
  const query=$('effect-search').value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean), school=$('school-filter').value, type=$('category-filter').value, tier=$('tier-filter').value,mod=$('module-filter').value,kind=$('preview-kind-filter').value;
  return profiles.filter(p=>(!school||schoolOf(p)===school)&&(!type||typeOf(p)===type)&&(!tier||tierOf(p)===tier)&&(!mod||modulesOf(p).includes(mod))&&(!kind||p.previewKind===kind)&&query.every(q=>profileSearchText(p).includes(q)));
}
function showProfiles(){
  const list=$('effect-list');list.replaceChildren();
  let shown=visibleProfiles();$('filter-result-count').textContent=shown.length+' 項符合條件';
  if(!shown.length){list.append(element('p','effect-empty','沒有符合條件的效果。嘗試清除篩選或縮短關鍵字。'));return;}
  for(const p of shown){
    const row=element('button','effect-row'+(p.id===state.active?' active':''));row.type='button';row.dataset.effectId=p.id;row.setAttribute('role','listitem');row.setAttribute('aria-pressed',String(p.id===state.active));row.title=p.name+' · '+p.id;
    const glyph=element('span','glyph',glyphs[modulesOf(p)[0]]||'✦');const copy=element('span','effect-copy');copy.append(element('strong','',p.name||p.id),element('small','',[p.id,schoolOf(p),typeNames[typeOf(p)]||typeOf(p),p.previewKind==='conditional'?'條件式':''].filter(Boolean).join(' · ')));
    row.append(glyph,copy); if(tierOf(p))row.append(element('span','tier-chip',tierOf(p)));
    row.addEventListener('click',()=>selectProfile(p.id));list.append(row);
  }
}
function updateFilterActive(){for(const row of $('effect-list').querySelectorAll('[data-effect-id]')){let sel=row.dataset.effectId===state.active;row.classList.toggle('active',sel);row.setAttribute('aria-pressed',String(sel));}}
function profileDetail(){
  const p=getProfile(state.active);if(!p)return;
  $('active-effect-id').textContent=p.id;$('active-effect-name').textContent=p.name||p.id;
  $('active-effect-kind').textContent=[schoolOf(p),typeNames[typeOf(p)]||typeOf(p),tierOf(p)?tierOf(p)+' 階':'',previewName(p)].filter(Boolean).join(' · ');
  const target=$('profile-detail');target.replaceChildren();
  const desc=element('p','',p.description||p.motif||'隔離權威事件樣本。');target.append(desc);
  const previewBadge=element('span','preview-kind '+(p.previewKind||'nominal'),previewName(p));target.append(previewBadge);
  if(p.fixtureNote)target.append(element('p','fixture-note',p.fixtureNote));
  for(const [name,value] of [['風格',p.style||p.motif],['階級特徵',p.tierCue],['權威來源',p.source||p.sourceID]]){
    if(value){const paragraph=element('p');paragraph.append(element('strong','',name+'：'),document.createTextNode(String(value)));target.append(paragraph);}
  }
  const chips=element('div','module-chips');for(const m of modulesOf(p))chips.append(element('span','module-chip',m+' '+(moduleNames[m]||'')+((p.optionalModuleIds||[]).includes(m)?'（選用）':'')));target.append(chips);
  // The compiler is the owner of legal fixture variants and roles. Do not invent authority.
  const skill=p.skillId||p.id.split('-')[0];
  const configured=p.supportedVariants||p.variants;
  let supported=new Set(configured?[]:['normal']);
  if(configured){for(const v of Array.isArray(configured)?configured:Object.keys(configured))if(typeof v==='string')supported.add(v);else if(v?.id||v?.value||v?.key)supported.add(v.id||v.value||v.key);}
  else if(p.previewKind==='representative'||!p.previewKind){
    if(typeOf(p)!=='system'&& !['09A','36A','38D'].includes(skill))supported.add('miss');
    if(['04B','35A','30D'].includes(skill))supported.add('boss');
    if(['07A','11A'].includes(skill))supported.add('solo');
    if(skill==='35A')supported.add('earlyDeath');
    if(skill==='30D')supported.add('wall');
    if(['09A','36A','38D'].includes(skill))supported.add('fullHp');
  }
  const labels={default:'標準',normal:'標準',miss:'未命中',boss:'魔王／免疫',earlyDeath:'召物提早死亡',wall:'邊界／阻擋',solo:'單一目標',fullHp:'完整生命',triggered:'已具備合法觸發事件',untriggered:'未具備合法觸發',rejected:'拒絕／免疫反例',terminal:'合法終端',accepted:'合法觸發'};
  const variant=$('variant');const v=variant.value;variant.replaceChildren();
  for(const key of supported){const descriptor=Array.isArray(configured)?configured.find(d=>typeof d==='object'&&(d.id||d.value||d.key)===key):configured&&typeof configured==='object'?configured[key]:null;addOption(variant,key,(typeof descriptor==='string'?descriptor:descriptor?.label)||labels[key]||key);}variant.value=supported.has(v)?v:(supported.has('default')?'default':(supported.has('normal')?'normal':variant.options[0]?.value||''));
  const teams=p.supportedTeams||p.teams||p.legalTeams;
  const enemySupported=teams?Array.isArray(teams)?teams.some(t=>t==='enemy'||t?.id==='enemy'||t?.value==='enemy'):Boolean(teams.enemy):((p.previewKind==='representative'||!p.previewKind)&&['01A','04B','07A','40A'].includes(skill));
  $('actor-side').querySelector('option[value="enemy"]').disabled=!enemySupported;if(!enemySupported)$('actor-side').value='player';
}
function selectedPrototypeAsset(){return (prototypeManifest?.assets||[]).find(a=>a.id===$('prototype-asset-select').value);}
function updatePrototypeFrame(reset=false){
  const a=selectedPrototypeAsset(),frames=a?.frames||[],input=$('prototype-asset-frame');
  input.max=String(Math.max(1,frames.length));if(reset)input.value='1';input.disabled=frames.length<=1;
  const frame=frames[Math.max(0,Number(input.value)-1)];$('prototype-asset-image').hidden=!frame;
  if(frame){$('prototype-asset-image').src=assetURL(frame.path);$('prototype-asset-image').alt=(a.name||a.id)+' 正式素材 '+input.value;}
  else $('prototype-asset-image').removeAttribute('src');
  $('prototype-asset-frame-label').textContent=frames.length?input.value+'／'+frames.length:'無可用素材';
}
function updatePrototypeAssetViewer(){
  const panel=$('prototype-assets'),row=coverageMap.get(state.active),ids=row?.readyAssets||[];
  panel.hidden=ids.length===0;
  if(!panel.open||panel.hidden)return;
  const select=$('prototype-asset-select'),previous=select.value;select.replaceChildren();
  for(const id of ids){const asset=(prototypeManifest?.assets||[]).find(a=>a.id===id);if(asset)addOption(select,id,asset.name||id);}
  select.value=[...select.options].some(o=>o.value===previous)?previous:select.options[0]?.value||'';
  updatePrototypeFrame(true);
}
function fixtureHasMappedEvent(fixture,effectId){
  const mapping=coverageMap.get(effectId)?.formalEvents||{};
  return (fixture?.events||[]).some(e=>{
    if(e.cueOnly&&!e.previewOnly||e.effectId!==effectId)return false;
    const phase=e.cueOnly&&e.previewOnly?'preview':e.type;
    const idx=e.segmentIndex??e.segment??'*';
    return (mapping[phase+'|'+idx]||mapping[phase+'|*']||[]).length>0;
  });
}
function updatePrototypeUI(){
  const row=coverageMap.get(state.active),count=mappedCount(prototypeManifest);
  $('prototype-count').textContent=count+'／296 項正式效果配置';
  $('prototype-status').textContent=typeOf(getProfile(state.active)||{})==='system'?'系統演出樣本；不進行實戰判定。':coverageLabel(row)+'｜選擇後自動播放代表情境，不進行實戰判定。';
  updatePrototypeAssetViewer();
}
async function initPrototype(){
  if(!prototypeManifest){
    prototypeManifest=await loadVisualPrototype(repoBase);coverageMap=prototypeCoverage(prototypeManifest);
  }
  return prototypeManifest;
}
async function selectProfile(id){
  if(!getProfile(id))return;state.active=id;state.mode='single';profileDetail();updatePrototypeUI();syncQuickSelector(getProfile(id));updateFilterActive();
  const row=$('effect-list').querySelector('.active');if(row)row.scrollIntoView({block:'nearest'});
  if(matchMedia('(max-width:860px)').matches)setMobileProfile(false);
  return showFixture({autoplay:true,loop:false});
}
function setMobileProfile(open){
  state.mobileFilterOpen=open;$('profile-browser').classList.toggle('hidden-mobile',!open);$('profile-toggle').setAttribute('aria-expanded',String(open));
}
function setInspector(open){$('inspector').hidden=!open;$('toggle-inspector').setAttribute('aria-expanded',String(open));document.querySelector('.studio-grid').classList.toggle('inspector-hidden',!open);}
const fallbackAssets={
  player:[{id:'battle-player-00-male',type:'player',name:'初始男主角',path:'assets/outfits/00/male-battle.webp',size_class:'player',anchor:{x:290,y:1203},width:555,height:1309,visible_bbox:[25,25,530,1284]},{id:'battle-player-00-female',type:'player',name:'初始女主角',path:'assets/outfits/00/female-battle.webp',size_class:'player'}],
  enemy:[{id:'battle-enemy-01',type:'enemy',name:'赭背伏豚',path:'assets/battle/enemies/01.webp',size_class:'small'}],
  boss:[{id:'battle-boss-01',type:'boss',name:'門背岩獸',path:'assets/battle/bosses/01.webp',size_class:'boss'}],
  background:[{id:'battle-background-01',type:'background',name:'日照苔石原',path:'assets/battle/backgrounds/01.webp'}]
};
let assetMap=new Map();
let assetGroups=fallbackAssets;
function assetLabel(a){
  if(a.type==='player'){
    const sex=a.gender==='female'||a.id.endsWith('female')?'女':'男';
    return (a.academy||'00')+' · '+a.name+'（'+sex+'）';
  }
  const number=a.id.match(/(\d+)$/)?.[1]||'';
  return (number?number+' · ':'')+a.name;
}
function setupAssetOptions(assets){
  const groups={player:[],enemy:[],boss:[],background:[]};
  for(const a of assets){const t=String(a.type||'').replace('battle-','');if(groups[t]&&a.path&&a.id)groups[t].push({...a,type:t});}
  for(const k of Object.keys(groups))if(!groups[k].length)groups[k]=fallbackAssets[k];
  assetGroups=groups;assetMap=new Map(Object.values(groups).flat().map(a=>[a.id,a]));
  for(const type of Object.keys(groups)){
    let select=$(type+'-select'),old=select.value;select.replaceChildren();
    groups[type].forEach(a=>addOption(select,a.id,assetLabel(a)));
    if(assetMap.has(old))select.value=old;
    else if(type==='player')select.value='battle-player-00-male';
    else select.value=groups[type][0].id;
  }
}
async function loadAssets(){
  if(!state.assetsLoaded)state.assetsLoaded=(async()=>{
    await getReleaseInfo();
    try {
      const res=await fetch(localURL('assets/battle/battle-index.json'));if(!res.ok)throw new Error('HTTP '+res.status);
      const data=await res.json();if(!Array.isArray(data.assets))throw new Error('索引結構錯誤');
      state.battleIndex=data;setupAssetOptions(data.assets.filter(a=>a.status==='complete'||a.status==='正式完成'||!a.status));
    }catch(error){resourceError='戰鬥素材索引載入失敗，暫用已知初始資產：'+error.message;setupAssetOptions(Object.values(fallbackAssets).flat());}
  })();
  return state.assetsLoaded;
}
function decorateActor(actor){
  let type=actor.kind==='player'?'player':actor.kind==='boss'?'boss':actor.kind==='enemy'?'enemy':null;
  // Synthesized summons/decoys deliberately use renderer's abstract proxy, not unrelated art.
  if(!type)return {...actor};
  const a=assetMap.get($(type+'-select').value)||assetGroups[type]?.[0];
  if(!a)return {...actor};
  const result={...actor,image:a.path,name:a.name,sizeClass:a.size_class||a.sizeClass||actor.sizeClass,shadow:a.shadow,locomotion:a.locomotion,floatingOffset:a.floating_offset,mirrorAllowed:a.mirror_allowed};
  if(a.anchor&&a.width&&a.height)result.anchor={x:a.anchor.x/a.width,y:a.anchor.y/a.height};
  if(a.visible_bbox&&a.width&&a.height){
    const [x1,y1,x2,y2]=a.visible_bbox;result.visibleBounds={x:x1/a.width,y:y1/a.height,width:(x2-x1)/a.width,height:(y2-y1)/a.height};
  }
  return result;
}
function buildCurrent(){
  const variant=$('variant').value||'default';
  const opts={variant:variant==='fullHp'?'default':variant,fullHp:variant==='fullHp',team:$('actor-side').value||'player',density:Number($('density').value)||67};
  let fixture;
  if(state.mode==='stress')fixture=fixtures.buildStressFixture({...opts,variant:'default',team:'player'});
  else if(state.mode==='combined'&&state.combo.length)fixture=fixtures.buildCombinedFixture(state.combo,{...opts,variant:'default',team:'player'});
  else fixture=fixtures.buildFixture(state.active,opts);
  if(!fixture||!Array.isArray(fixture.events)||!Array.isArray(fixture.scene?.actors))throw new Error('代表性事件配置資料不完整');
  const bg=assetMap.get($('background-select').value)||assetGroups.background[0];
  const scene={...fixture.scene,background:bg?.path,actors:fixture.scene.actors.map(decorateActor)};
  const events=fixture.events.map(e=>e.actor?{...e,actor:decorateActor(e.actor)}:e);
  return {...fixture,scene,events,backgroundName:bg?.name||'初始場景'};
}
function ensureRenderer(){
  if(state.renderer)return state.renderer;
  state.renderer=new BattlePresentation($('battle-canvas'),{quality:$('quality').value,speed:Number($('speed').value),damageMode:$('damage-mode').value,shake:$('shake').checked,assetResolver:assetURL});
  state.renderer.setProfiles(profiles);
  state.renderer.setVisualManifest?.(prototypeManifest);state.renderer.setVisualMode?.(visualMode);
  return state.renderer;
}
function setLoop(on){state.loop=on;$('loop-play').setAttribute('aria-pressed',String(on));$('loop-play').textContent=on?'⇄ 停止連續':'⇄ 連續播放';}
function setPaused(on){state.paused=on;$('pause-play').textContent=on?'▶ 繼續':'Ⅱ 暫停';}
async function showFixture({autoplay=true,loop=state.loop}={}){
  if(state.view!=='effects')return;
  let token=++state.serial;
  setStatus('準備隔離事件樣本…');$('battle-loading').hidden=false;
  try{
    await Promise.all([loadAssets(),initPrototype()]);if(token!==state.serial)return;profileDetail();updatePrototypeUI();
    let renderer=ensureRenderer();renderer.setVisualManifest?.(prototypeManifest);renderer.setVisualMode?.(visualMode);renderer.stop();renderer.clear();setPaused(false);setLoop(loop);
    const fixture=buildCurrent();state.fixture=fixture;renderer.start();
    if(visualMode==='rebuild'&&coverageMap.has(state.active)&&state.mode==='single'&&!fixtureHasMappedEvent(fixture,state.active))$('prototype-status').textContent+='；此樣本未觸發對應正式事件，可單獨檢視素材，不宣稱已發動。';
    $('scene-name').textContent=fixture.backgroundName+' · '+fixture.scene.actors.length+' 名角色';
    await renderer.setScene(fixture.scene);if(token!==state.serial)return;
    renderer.preloadVisualEffects?.(state.mode==='single'?[state.active]:state.mode==='combined'?state.combo:[]);
    $('battle-loading').hidden=true;
    if(autoplay)renderer.play(fixture.events,{duration:fixture.duration,loop});else renderer.render();
    const modeNote=state.mode==='stress'?'高密度合成壓測（額外角色不產生權威事件）':state.mode==='combined'?'多效果組合（合成樣本）':(previewName(getProfile(state.active)||{})+' · '+(getProfile(state.active)?.name||state.active));
    setStatus((resourceError?resourceError+'；':'')+modeNote+'，'+fixture.events.length+' 個合成事件。'+(fixture.events.length===0?'此情境沒有合法事件。':'')+(fixture.fixtureNote||fixture.description?' '+(fixture.fixtureNote||fixture.description):''));
  }catch(error){if(token!==state.serial)return;$('battle-loading').hidden=true;setStatus('無法載入或播放樣本：'+error.message,true);console.error(error);}
}
function replayCurrent({loop=false}={}){
  const r=state.renderer;
  if(!r||!state.fixture){showFixture({autoplay:true,loop});return;}
  setLoop(loop);setPaused(false);r.start();r.play(state.fixture.events,{duration:state.fixture.duration,loop});
}
function renderCombo(){
  const target=$('combination-list');target.replaceChildren();
  if(!state.combo.length){target.textContent='尚未加入效果';}else for(const id of state.combo){
    const p=getProfile(id);const chip=element('span','combination-chip',p?.name||id);
    const button=element('button','','×');button.type='button';button.setAttribute('aria-label','移除 '+(p?.name||id));button.onclick=()=>{state.combo=state.combo.filter(x=>x!==id);renderCombo();};chip.append(button);target.append(chip);
  }
  $('play-combination').disabled=state.combo.length===0;
}
function refreshMetrics(){
  if(state.view!=='effects'||!state.renderer)return;
  const s=state.renderer.getStats();
  $('prototype-scene-label').textContent=s.spriteRendered>0?'正式特效':s.spritePending>0?'正在載入素材':'等候效果發動';
  const fmt=x=>Number.isFinite(x)?Number(x).toFixed(2):'—';
  $('playback-time').textContent=fmt(s.time)+' / '+fmt(s.duration)+' 秒';
  const ratio=s.duration?Math.max(0,Math.min(100,100*s.time/s.duration)):0;
  $('timeline-fill').style.width=ratio+'%';document.querySelector('.timeline')?.setAttribute('aria-valuenow',String(Math.round(ratio)));
  $('play-status').textContent=state.paused?'暫停':s.playing?(state.loop?'循環中':'播放中'):s.completed?'完成':'待播放';
  $('metric-fps').textContent=Number.isFinite(s.fps)?Math.round(s.fps):'—';
  $('metric-effects').textContent=s.activeEffects??'—';$('metric-decorations').textContent=s.activeDecorations??'—';$('metric-events').textContent=s.eventsRendered??'—';
  if(!$('inspector').hidden&&document.querySelector('.inspector-section.diagnostics')?.open){const rows=[['畫面時間',fmt(s.frameMs)+' ms'],['效果峰值',s.peakEffects],['裝飾峰值',s.peakDecorations],['傷害數字',s.visibleNumbers],['完成事件',s.eventsRendered],['正式素材已對應',s.spriteMapped],['正式素材已繪製',s.spriteRendered],['素材待載入',s.spritePending],['暫行提示',s.legacyRendered],['資產失敗',s.assetFailures],['速度',s.speed+'×'],['資料來源','合成權威樣本']];
  const dl=$('debug-stats');dl.replaceChildren(...rows.map(([key,value])=>{const div=element('div');div.append(element('dt','',key),element('dd','',value??'—'));return div;}));}
}
// 4C: load only when the user opens the audio workshop; dispose on route change.
let audioWorkshop=null,audioLoadPromise=null,audioRouteToken=0;
function stopBgm(){
  audioRouteToken++;audioLoadPromise=null;if(audioWorkshop){audioWorkshop.dispose();audioWorkshop=null;}
}
async function loadBgm(){
  if(audioWorkshop)return audioWorkshop;if(audioLoadPromise)return audioLoadPromise;
  const token=++audioRouteToken;
  audioLoadPromise=(async()=>{
    await getReleaseInfo();
    const box=$('bgm-library');box.replaceChildren(element('p','audio-status','正在載入共用音訊工作室…'));
    try{
      const {createAudioWorkshop}=await import('./audio-workshop.mjs');
      if(token!==audioRouteToken||state.view!=='audio')return null;
      const result=await createAudioWorkshop({container:box,repoBase,assetBase,stage:'4C'});
      if(token!==audioRouteToken||state.view!=='audio'){result?.dispose();return null;}
      audioWorkshop=result;return result;
    }catch(error){if(token===audioRouteToken){box.textContent='音訊工作室載入失敗：'+error.message;audioLoadPromise=null;}console.error(error);return null;}
  })();
  return audioLoadPromise;
}
// 7: load actual authoritative battle only when its development page is opened.
let battleWorkshop=null,battleLoadPromise=null,battleRouteToken=0;
function stopBattleWorkshop(){
  battleRouteToken++;battleLoadPromise=null;
  if(battleWorkshop){battleWorkshop.dispose();battleWorkshop=null;}
}
async function loadBattleWorkshop(){
  if(battleWorkshop)return battleWorkshop;if(battleLoadPromise)return battleLoadPromise;
  const token=++battleRouteToken;
  battleLoadPromise=(async()=>{
    await getReleaseInfo();
    const box=$('live-battle-workshop');box.replaceChildren(element('p','battle-note','正在載入正式權威戰鬥引擎…'));
    try{
      const {createBattleWorkshop}=await import('./battle-workshop.mjs');
      if(token!==battleRouteToken||state.view!=='battle')return null;
      const result=await createBattleWorkshop({container:box,repoBase,assetBase,releaseInfo});
      if(token!==battleRouteToken||state.view!=='battle'){result?.dispose();return null;}
      battleWorkshop=result;return result;
    }catch(error){if(token===battleRouteToken){box.textContent='正式戰鬥測試中心載入失敗：'+error.message;battleLoadPromise=null;}console.error(error);return null;}
  })();
  return battleLoadPromise;
}
// Every new workshop is lazily mounted, and separate route tokens prevent
// late imports from leaving an active animation or audio player off-screen.
const extendedRoutes={
  art:{id:'school-gallery',title:'美術資料館',load:()=>import('./gallery.mjs').then(m=>m.createGallery)},
  contest:{id:'contest-workshop',title:'校內競賽測試',load:()=>import('./contest-workshop.mjs').then(m=>m.createContestWorkshop)},
  'contest-music':{id:'contest-music-workshop',title:'競賽音樂候選',load:()=>import('./contest-music-workshop.mjs').then(m=>m.createContestMusicWorkshop)}
};
let extension=null,extensionRoute='',extensionToken=0;
function stopExtension(){
  extensionToken++;if(extension){extension.dispose();extension=null;}
  if(extensionRoute)$(extendedRoutes[extensionRoute].id).replaceChildren();
  extensionRoute='';
}
async function loadExtension(view){
  if(extensionRoute===view)return;
  stopExtension();extensionRoute=view;
  const spec=extendedRoutes[view],box=$(spec.id),token=extensionToken;
  // Isolated early mount avoids a stale async constructor altering a re-opened route.
  const mount=element('div','extension-mount');box.replaceChildren(mount);mount.append(element('p','subnote','正在載入'+spec.title+'…'));
  try{
    await getReleaseInfo();
    const create=await spec.load();if(token!==extensionToken||state.view!==view)return;
    const result=await create({container:mount,repoBase,assetBase,releaseInfo});
    if(token!==extensionToken||state.view!==view){result?.dispose();return;}
    extension=result;
  }catch(error){if(token===extensionToken){mount.textContent=spec.title+'載入失敗：'+error.message;extensionRoute='';}console.error(error);}
}
async function navigate(){
  const route=location.hash.replace(/^#/,'');
  const views=['home','effects','audio','battle',...Object.keys(extendedRoutes)];
  const view=views.includes(route)?route:'home';
  state.view=view;
  if(view!=='battle')stopBattleWorkshop();
  if(extensionRoute!==view)stopExtension();
  for(const id of views){$(id+'-view').hidden=id!==view;}
  for(const a of document.querySelectorAll('[data-nav]')){if(a.dataset.nav===view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
  $('profile-browser').hidden=view!=='effects';
  if(view==='effects'){
    stopBgm();
    setMobileProfile(!matchMedia('(max-width:860px)').matches);
    setInspector(false);$('advanced-catalog').open=false;
    profileDetail();await showFixture({autoplay:true,loop:false});
  }else{
    state.serial++;state.renderer?.stop();state.renderer?.clear();
    if(view==='audio')await loadBgm();else {stopBgm();if(view==='battle')await loadBattleWorkshop();else if(extendedRoutes[view])await loadExtension(view);}
  }
}
$('prototype-assets').ontoggle=updatePrototypeAssetViewer;$('prototype-asset-select').onchange=()=>updatePrototypeFrame(true);$('prototype-asset-frame').oninput=()=>updatePrototypeFrame(false);
for(const id of ['quick-school','quick-ability','quick-tier'])$(id).addEventListener('change',()=>changeQuick(id.replace('quick-','')));
for(const id of ['effect-search','school-filter','category-filter','tier-filter','module-filter','preview-kind-filter'])$(id).addEventListener(id==='effect-search'?'input':'change',showProfiles);
$('reset-filters').onclick=()=>{for(const id of ['effect-search','school-filter','category-filter','tier-filter','module-filter','preview-kind-filter'])$(id).value='';showProfiles();};
$('profile-toggle').onclick=()=>setMobileProfile(!state.mobileFilterOpen);
$('toggle-inspector').onclick=()=>setInspector($('inspector').hidden);
$('quality').onchange=()=>ensureRenderer().setQuality($('quality').value);
$('damage-mode').onchange=()=>ensureRenderer().setDamageMode($('damage-mode').value);
$('speed').onchange=()=>ensureRenderer().setSpeed(Number($('speed').value));
$('shake').onchange=()=>ensureRenderer().setShakeEnabled($('shake').checked);
for(const type of ['background','player','enemy','boss'])$(type+'-select').onchange=()=>showFixture({autoplay:true,loop:state.loop});
for(const id of ['variant','actor-side'])$(id).onchange=()=>{state.mode='single';showFixture({autoplay:true,loop:false});};
$('density').onchange=()=>{if(state.mode==='stress')showFixture({autoplay:true,loop:state.loop});};
$('play-once').onclick=()=>{state.mode='single';showFixture({autoplay:true,loop:false});};
$('replay').onclick=()=>replayCurrent({loop:false});
$('loop-play').onclick=()=>{if(state.loop){replayCurrent({loop:false});}else replayCurrent({loop:true});};
$('pause-play').onclick=()=>{if(!state.renderer)return;if(state.paused){setPaused(false);state.renderer.start();}else{setPaused(true);state.renderer.stop();}};
$('fullscreen-button').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if($('battle-frame').requestFullscreen)await $('battle-frame').requestFullscreen();else setStatus('此瀏覽器不支援元素全螢幕。');}catch(e){setStatus('無法切換全螢幕：'+e.message,true);}};
$('add-combination').onclick=()=>{if(!state.combo.includes(state.active)){if(state.combo.length>=8){setStatus('最多同時加入8個效果樣本；更大情境請使用高密度測試。');return;}state.combo.push(state.active);renderCombo();setStatus('已加入：'+(getProfile(state.active)?.name||state.active));}};
$('clear-combination').onclick=()=>{state.combo=[];renderCombo();};
$('play-combination').onclick=()=>{if(state.combo.length){state.mode='combined';showFixture({autoplay:true,loop:false});}};
$('stress-test').onclick=()=>{state.mode='stress';showFixture({autoplay:true,loop:false});};
window.addEventListener('hashchange',navigate);
window.addEventListener('keydown',event=>{if(event.key==='/'&&state.view==='effects'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)){event.preventDefault();setMobileProfile(true);$('advanced-catalog').open=true;$('effect-search').focus();}});
window.addEventListener('pagehide',()=>{stopBgm();stopBattleWorkshop();stopExtension();state.renderer?.destroy();});
initFilters();syncQuickSelector(getProfile(state.active));showProfiles();renderCombo();profileDetail();getReleaseInfo();navigate();setInterval(refreshMetrics,140);
// Safe read-only debug hook for automated workbench verification, not player state.
window.WandaoDevelopmentCenter={getStats:()=>state.renderer?.getStats()||null,getFixture:()=>state.fixture,getProfiles:()=>profiles.map(({id,name,category,tier,school,previewKind})=>({id,name,category,tier,school,previewKind})),getRelease:()=>({...releaseInfo}),getVisualMode:()=>visualMode,getPrototypeCoverage:()=>[...coverageMap.values()],getView:()=>state.view,getExtensionStats:()=>extension?.getStats?.()||null,getContest:()=>state.view==='contest'?(extension?.getState?.()||null):null};
