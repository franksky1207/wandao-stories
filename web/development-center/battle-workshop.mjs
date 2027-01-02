import {createFullscreenController} from '../../src/immersive/fullscreen.mjs';
import {presentationPreferences} from '../../src/audio/preferences.mjs';
// Permanent development-center battle page. The sole authoritative battle engine
// resolves all combat. UI drives elapsed time and observes snapshots; no simulated
// damage, enemy timeline, outcome, or save progression exists in this module.
import {createAsyncBattleSession} from '../../src/battle/runtime/async-session.mjs';
import {loadVisualPrototype} from './prototype.mjs';
import {HORDE_QUICK_PROFILES} from './horde-profiles.mjs';
import {listStages,buildFormalEncounter,BATTLE_PRECISION_STEP,formalStageConfig} from '../../src/battle/engine/formal-stages.mjs';
import {getLegalProfiles,validateDebugBuild,prepareDebugBattle,listDebugEnemyChoices,validateDebugEnemyConfig} from '../../src/battle/engine/battle-gate.mjs';
import {catalog,FORMAL_AFFIXES,affixBaseline} from '../../src/battle/engine/catalog.mjs';
import {abilityHeader,renderAbilityPresentation,configureAbilityAssetBase} from '../../src/progression/ability-view.mjs';
import {getAffixPresentation} from '../../src/progression/ability-presentation.mjs';
import {BattlePresentation} from '../../src/battle/presentation/renderer.mjs';
import {profiles as presentationProfiles} from '../../src/battle/presentation/fixtures.mjs';
import {createAudioEngine} from '../../src/audio/audio-engine.mjs';
import {createPresentationBridge} from '../../src/battle/runtime/presentation-bridge.mjs';
import {battleClock,battleDecimal,battleInteger,updateBattleText} from '../../src/battle/presentation/live-hud.mjs';

const el=(tag,cls,text)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=String(text);return e;};
const btn=(id,text,primary=false)=>{let e=el('button',primary?'primary-button':'secondary-button',text);e.id=id;e.type='button';return e;};
const lbl=(caption,input)=>{const l=el('label','battle-field');l.htmlFor=input.id;l.append(el('span','',caption),input);return l;};
const select=(id,options)=>{let e=el('select');e.id=id;for(const [value,name] of options){let o=el('option','',name);o.value=String(value);e.append(o);}return e;};
const input=(id,type,attrs={})=>{const i=el('input');i.id=id;i.type=type;Object.assign(i,attrs);return i;};
// Decorative UI only, triggered by the already-returned real outcome. This
// never awards progress, alters statistics or substitutes for the result text.
export function appendFormalResultRibbon(title,{outcome,observing,visualManifest,assetURL}={}){
  if(observing||!['win','loss'].includes(outcome))return null;
  const source=visualManifest?.assets?.find(a=>a.id==='fx-global-result-ribbon')?.frames?.[0]?.path;
  if(!source||typeof assetURL!=='function')return null;
  try{
    const image=el('img','battle-result-ribbon');
    image.alt='';image.setAttribute('aria-hidden','true');image.decoding='async';
    image.onerror=()=>image.remove();
    image.src=assetURL(source);
    title.append(image);return image;
  }catch{return null;}
}
const rankName=['未習得','I','II','III','IV'];
const tierName=x=>rankName[Number(x)]||String(x??'');
const valnum=(x,d=0)=>Number.isFinite(Number(x))?Number(x):d;
const fmt=x=>typeof x==='number'&&Number.isFinite(x)?x.toLocaleString('zh-TW',{maximumFractionDigits:2}):'—';
const clock=battleClock;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const clone=x=>JSON.parse(JSON.stringify(x));
const actualSkillId=s=>typeof s==='string'?s.replace(/-(I|II|III|IV)$/,''):s?.id||s?.skillId;
const exactQualificationHint='學會任一具傷害能力的主動技能後，即可參加校外對戰。';
const stages=Array.from(listStages()),profiles=Array.from(getLegalProfiles());
const QUICK_OBSERVATION_STAGES=[1,5,25,50,75,100,125,150,175,198,200];
// Data is generated from legal research, not from the battle UI. New authority
// fails closed unless every quick-stage input belongs to the same formal version.
function verifyQuickProfile(row,stage){
  if(!row||Number(row.stage)!==stage||!row.player||!row.player.progress?.storyByRoute||!row.player.progress?.attainedStudy||!Number.isInteger(row.seed)||row.seed<0||row.seed>0xffffffff||![.05,.025,.0125,.00625].includes(row.step))throw Error('快速配置缺少正式養成／種子／精度見證：第'+stage+'關');
  const checked=validateDebugBuild(row.player);
  if(!checked.ok||!checked.eligible)throw Error('快速配置未通過權威資格：第'+stage+'關');
  return row;
}
function loadVerifiedQuickProfiles(){
  if(!formalStageConfig.version.startsWith('off-campus-200-horde-'))throw Error('目前工作室只接新版正式200關；歷史C請重現原發布來源。');
  const data=HORDE_QUICK_PROFILES;
  if(!data||data.formalVersion!==formalStageConfig.version)throw Error('本版正式關卡與快速配置的來源版本不符；拒絕載入舊C資料。');
  const rows=data.profiles||{};
  if(Object.keys(rows).length!==QUICK_OBSERVATION_STAGES.length)throw Error('新版11個快速配置不完整。');
  for(const n of QUICK_OBSERVATION_STAGES){
    const row=verifyQuickProfile(rows[n],n);
    if(row.outcome!=='win'||!row.source||!Number.isFinite(row.sourceWeek)||!Number.isFinite(row.time)||!(/^[a-f0-9]{64}$/).test(row.inputHash||'')||!(/^[a-f0-9]{64}$/).test(row.authorityDigest||''))throw Error('新版快速配置缺少有效研究首勝或代表性合法通關證據：第'+n+'關');
  }
  const insufficient=verifyQuickProfile(data.insufficient,1);
  if(!['loss','timeout'].includes(insufficient.outcome)||!insufficient.source||!Number.isFinite(insufficient.sourceWeek)||!Number.isFinite(insufficient.time)||!(insufficient.kills>0)||!(/^[a-f0-9]{64}$/).test(insufficient.inputHash||'')||!(/^[a-f0-9]{64}$/).test(insufficient.authorityDigest||''))throw Error('缺少新版第1關不足養成的擊殺及失敗實證。');
  return rows;
}
const QUICK_OBSERVATION_PROFILES=loadVerifiedQuickProfiles();
const insufficientProfile=HORDE_QUICK_PROFILES.insufficient;
const quickResearchProfiles=[
  {id:'career-mid',name:'中期｜合法代表養成',stage:100},
  {id:'career-late',name:'後期｜合法代表養成',stage:150},
  {id:'career-complete',name:'終局｜合法代表養成',stage:200}
].map(p=>({...p,description:'第'+p.stage+'關已驗證的合法養成快照（可在其他關作隔離測試，並非該關通關證據）。',player:QUICK_OBSERVATION_PROFILES[p.stage].player}));
for(const p of quickResearchProfiles){const checked=validateDebugBuild(p.player);if(!checked.ok||!checked.eligible)throw Error('不合法快速測試範本 '+p.id);profiles.push(p);}
const quickProfileIds=['starter','career-mid','career-late','career-complete'];
// Living module stores advanced test choices only for route transitions. Three basic UI preferences
// can persist in the current tab's isolated sessionStorage; never store player data or authority.
const testPreferenceKey='wandao.development-center.battle-ui.v2';
let lastWorkshopSettings=null;
const debugEnemies=Array.from(listDebugEnemyChoices()),debugEnemyMap=new Map(debugEnemies.map(e=>[e.id,e]));
const skillFamilies=[...new Map(catalog.skills.map(s=>[s.id,s])).values()];
const itemMap=new Map(catalog.items.map(x=>[x.id,x]));
const nonCombatFamilies=catalog.nonCombat;
const activeMap=new Map(skillFamilies.map(s=>[s.id,s]));
const enemyMap=new Map(catalog.enemies.map(e=>[e.id,e]));
const skillName=id=>activeMap.get(id)?.name||itemMap.get(id)?.name||id||'—';
const profileById=new Map(profiles.map(p=>[p.id,p]));
const resultType={win:'挑戰成功',loss:'挑戰失敗',timeout:'時間結束',victory:'挑戰成功',defeat:'挑戰失敗'};
const reasonText={'all-planned-dead':'所有預定敵人均已有效消滅','player-dead':'玩家生命值歸零','time-limit':'達到正式戰鬥時間上限'};
const kindNames={W:'武器',A:'防具',X:'飾品'};
const craftSkill={W:'20N',A:'23N',X:'27N'};
function rawRanks(player){let r=player?.skills??player?.ranks??{};if(Array.isArray(r))return Object.fromEntries(r.map(s=>[actualSkillId(s),s.tier??s.rank??1]).filter(([id])=>id));return Object.fromEntries(Object.entries(r).filter(([id])=>activeMap.has(id)));}
function makeRank(id,value){let x=select(id,rankName.map((r,i)=>[i,r]));x.value=String(clamp(valnum(value),0,4));return x;}
function createCheck(id,label,initial=false){let i=input(id,'checkbox',{checked:initial}),l=el('label','battle-check');l.append(i,el('span','',label));return {i,l};}
function summarizeBuild(player){const normalized=validateDebugBuild(player);return normalized;}
function cleanDraft(player){
  const checked=validateDebugBuild(player);
  const normal=checked.normalized;
  const p=normal||player;
  const equipment=(p.equipment||player.equipment||[]).filter(Boolean).map(slot=>{
    const s=slot.selected||slot;
    const lines=s.lines||s.rolls||(s.main&&typeof s.main==='object'? [{...s.main,main:true},...(s.subs||[]).map(q=>({...q,main:false}))]:[]);
    return {kind:s.kind||slot.kind,tier:Number(s.tier),lines:lines.map(l=>({id:l.id,main:!!l.main,...(Number.isFinite(l.q)?{q:l.q}:{value:l.value})}))};
  });
  return {skills:rawRanks(normal?{ranks:normal.ranks}:player),nonCombatRanks:clone(p.nonCombatRanks||player.nonCombatRanks||{}),items:(p.items||player.items||[]).map(i=>typeof i==='string'?i:i.id),equipment,spec:p.spec||player.spec||'直擊'};
}
function stageDescription(stage){
  return [stage.kind==='boss'||stage.bossId?'魔王關':'一般關',stage.bossName||'',stage.plannedEnemies!=null?'預定敵人 '+stage.plannedEnemies+' 位':'',stage.waveCount!=null?stage.waveCount+' 波':'',stage.timeout?stage.timeout+' 秒上限':''].filter(Boolean).join(' · ');
}

export async function createBattleWorkshop({container,repoBase,assetBase,releaseInfo={},isCurrent=()=>true,publicScenario=false,sharedControls=false}={}){
  if(!container||!repoBase)throw TypeError('battle workshop needs container and repository URL');
  if(['HORDE','CONTEST'].includes(releaseInfo.stage)&&releaseInfo.formalBattle?.formalVersion!==formalStageConfig.version)throw Error('公開發布資訊與正式關卡版本不一致；中止測試以避免誤用舊資料。');
  const base=assetBase||repoBase.href;configureAbilityAssetBase(base);
  const assetURL=path=> typeof path==='string'&&!/^(https?:|blob:|data:)/i.test(path)?new URL(path.replace(/^\/+/,''),base.endsWith('/')?base:base+'/').href:path;
  const getJson=async p=>{let r=await fetch(new URL(p,repoBase).href);if(!r.ok)throw Error(p+' HTTP '+r.status);return r.json();};
  container.replaceChildren(el('p','battle-note','載入戰鬥…'));
  const [gameAssets,visualPrototype]=await Promise.all([getJson('assets/battle/battle-index.json'),loadVisualPrototype(repoBase)]);
  if(!isCurrent())return null;
  const assets=(gameAssets.assets||[]).filter(x=>x.path&&x.id);
  if(assets.length!==342)throw new Error('戰鬥美術配置數量不符（預期正式342筆）');
  if(stages.length!==200||!profiles.length)throw new Error('正式200關／測試配置未完整載入');
  let audio=null,audioNote='';
  const visualMode='rebuild';
  try{const [musicIndex,soundIndex]=await Promise.all([getJson('assets/music/music-index.json'),getJson('assets/sound-effects/sound-index.json')]);
    if(!isCurrent())return null;
    audio=createAudioEngine({ownerId:'battle-workshop',musicIndex,soundIndex,assetBase:base});
  }
  catch(e){audioNote='音訊模組無法載入，仍可進行戰鬥：'+e.message;}
  if(!isCurrent())return null;
  const byAsset=new Map(assets.map(a=>[a.id,a])),playerAssets=assets.filter(x=>x.type==='player');
  const state={disposed:false,serial:0,inFlight:false,pausing:false,initializing:false,backend:null,quickObservation:true,quickPreset:true,quickInsufficient:false,activeQuickMode:null,activeObservation:false,stage:Number(stages[0].stage),profileId:profiles[0].id,custom:false,draft:null,checked:null,session:null,renderer:null,bridge:null,raf:null,lastWall:null,frameIntervals:[],target:0,speed:1,lastSnapshot:null,running:false,paused:false,hiddenPause:false,done:false,seed:null,selectedPlayerAsset:'battle-player-00-male',recent:[],debugEvents:[],lastUiTime:-Infinity,wallStart:0,actualWallMs:0,runStartWall:null,lastResult:null,lastError:null,lockedConfig:false,enemyChecked:null};
  container.replaceChildren();
  const setup=el('details','battle-setup');setup.id='battle-setup';setup.open=true;
  const setupSummary=el('summary','','選擇關卡與配置');setupSummary.append(el('span','setup-tag','試玩・不保存進度'));setup.append(setupSummary);
  const setupBody=el('div','battle-setup-body');
  const topControls=el('div','battle-config-grid');
  const stageSel=select('battle-stage',stages.map(s=>[s.stage,'第'+String(s.stage).padStart(3,'0')+'關 · '+(s.bossName||((s.kind==='boss'||s.bossId)?'魔王':'一般戰鬥'))]));
  const orderedProfiles=[...quickProfileIds.map(id=>profileById.get(id)),...profiles.filter(p=>!quickProfileIds.includes(p.id))];
  const profileSel=select('battle-profile',orderedProfiles.map(p=>[p.id,p.id==='starter'?'初期｜入門直擊 I':p.name||p.id]));
  const outfitSel=select('battle-player-outfit',[['random','每場隨機造型（預設）'],...playerAssets.map(a=>[a.id,(a.academy||'00')+' · '+(a.name||a.id)+'（'+((a.gender==='female'||a.id.endsWith('female'))?'女':'男')+'）'])]);
  outfitSel.value='random';
  const seedField=input('battle-seed','number',{min:'0',max:'4294967295',step:'1',value:'',placeholder:'自動獨立種子'});
  const fixedSeed=createCheck('battle-fixed-seed','重試使用指定種子',false);
  topControls.append(lbl('選擇關卡（1–200）',stageSel),lbl('測試戰力',profileSel),lbl('角色造型',outfitSel));
  const taskMode=select('battle-test-mode',[['observe','快速視聽觀察（玩家不死亡）'],['quick-authority','快速正常挑戰（使用代表養成）'],['insufficient','第1關｜養成不足挑戰'],['authority','進階自訂（正常規則）']]);taskMode.value=publicScenario?'quick-authority':'observe';
  const quickBanner=el('div','battle-quick-banner');const quickModeLabel=el('strong','','快速視聽觀察');const quickModeDescription=el('p','battle-note','選一關開始觀察；玩家不會死亡，不計通關。');
  quickBanner.append(lbl('測試模式',taskMode),quickModeLabel,quickModeDescription);quickModeLabel.hidden=publicScenario;
  const quickStages=el('div','battle-quick-stages');quickStages.id='battle-quick-stages';quickStages.setAttribute('aria-label','快速跳至代表關卡');
  quickStages.append(el('span','battle-quick-label','快速關卡'));
  for(const n of QUICK_OBSERVATION_STAGES){const b=btn('battle-stage-quick-'+n,String(n));b.dataset.stage=String(n);b.onclick=()=>{if(state.running||state.lockedConfig)return;stageSel.value=String(n);if(taskMode.value==='insufficient')taskMode.value='quick-authority';updateMode();};quickStages.append(b);}
  const advanced=el('details','battle-custom battle-advanced');advanced.id='battle-advanced';advanced.append(el('summary','',publicScenario?'關卡與養成配置':'進階設定與除錯（選用）'));
  const advancedBasics=el('div','battle-config-grid battle-advanced-grid');
  advancedBasics.append(lbl('種子（留白則獨立抽選）',seedField));
  const advancedNotice=el('p','battle-note',publicScenario?'選擇關卡、技能、道具與裝備。':'展開可選額外戰力範本、自訂技能／道具／裝備／敵人、固定種子及時間精度。全部仍由正式共用守門驗證。');
  function syncProfileOptions(){for(const o of profileSel.options)o.hidden=!advanced.open&&!quickProfileIds.includes(o.value)&&o.value!==profileSel.value;}
  advanced.ontoggle=syncProfileOptions;syncProfileOptions();
  const shortageButton=btn('battle-quick-insufficient','體驗養成不足｜第1關');
  shortageButton.classList.add('battle-shortage');shortageButton.hidden=!insufficientProfile;
  shortageButton.onclick=()=>{if(state.running||state.lockedConfig||!insufficientProfile)return;stageSel.value='1';taskMode.value='insufficient';updateMode();};
  if(insufficientProfile)quickStages.append(shortageButton);
  const setupMeta=el('div','battle-setup-meta');const stageInfo=el('p','battle-note','');stageInfo.id='battle-stage-info';
  const buildInfo=el('p','battle-note','');buildInfo.id='battle-profile-info';
  setupMeta.append(stageInfo,buildInfo);const advancedState=el('p','battle-note battle-advanced-state','');advancedState.id='battle-advanced-state';advancedState.hidden=true;setupMeta.append(advancedState);
  const configure=el('details','battle-custom');configure.id='battle-custom';
  const customSummary=el('summary','',publicScenario?'自訂技能、道具及裝備':'自訂技能、道具及裝備（開發除錯）');configure.append(customSummary);
  const customBody=el('div','battle-custom-body');
  const customToggle=createCheck('battle-use-custom','自訂本次戰力',false);
  customBody.append(el('p','battle-note','請依技能及裝備規則配置戰力。本次設定不會修改正式進度。'),customToggle.l);
  const customControls=el('div','battle-custom-controls');customControls.id='battle-custom-controls';customControls.hidden=true;
  const specSel=select('battle-spec',[['直擊','直擊'],['召喚','召喚'],['持續','持續']]);
  const skillSearch=input('battle-skill-search','search',{placeholder:'搜尋64種技能…'});
  const skillGrid=el('div','battle-rank-grid');skillGrid.id='battle-custom-skills';
  const itemSearch=input('battle-item-search','search',{placeholder:'搜尋40件道具…'});
  const itemGrid=el('div','battle-item-grid');itemGrid.id='battle-custom-items';
  const nonRankGrid=el('div','battle-rank-grid');nonRankGrid.id='battle-custom-noncombat';
  const gearGrid=el('div','battle-gear-grid');gearGrid.id='battle-custom-gear';
  const skillDetails=el('details','battle-custom-group');skillDetails.append(el('summary','','主動技能（只設定最高已習得階級）'),skillSearch,skillGrid);
  const itemDetails=el('details','battle-custom-group');itemDetails.append(el('summary','','專屬道具（須符合技能階級）'),itemSearch,itemGrid);
  const nonDetails=el('details','battle-custom-group');nonDetails.append(el('summary','','非戰鬥技能／製作資格'),nonRankGrid);
  const gearDetails=el('details','battle-custom-group');gearDetails.append(el('summary','','裝備與詞綴品質'),el('p','battle-note','依裝備階級選詞綴；品質倍率為0.75–1.25。'),gearGrid);
  const rawDetails=el('details','battle-custom-group');rawDetails.append(el('summary','','原始配置JSON（進階測試）'));const raw=el('textarea','battle-config-json');raw.id='battle-build-json';raw.rows=9;raw.spellcheck=false;
  const applyRaw=btn('battle-build-json-apply','套用JSON並驗證');rawDetails.append(raw,applyRaw);
  const restore=btn('battle-build-restore','重設為選中範本');
  customControls.append(lbl('研究傷害類型（僅本次測試）',specSel),el('p','battle-note','正式玩家的直擊傷害詞綴固定只加成直擊；此處可改類型以隔離比較，不代表正式玩法。'),skillDetails,itemDetails,nonDetails,gearDetails,rawDetails,restore);
  customBody.append(customControls);configure.append(customBody);
  const rosterDetails=el('details','battle-custom-group');rosterDetails.id='battle-roster-details';rosterDetails.append(el('summary','','本關敵人與能力'));
  const rosterBody=el('div','battle-roster-summary');rosterBody.id='battle-roster-summary';rosterDetails.append(rosterBody);
  const precision=select('battle-precision',[['','正式候選 '+BATTLE_PRECISION_STEP+'s'],['.05','0.05s（隔離診斷）'],['.025','0.025s（隔離診斷）'],['.0125','0.0125s（隔離診斷）'],['.00625','0.00625s（隔離診斷）']]);
  const enemyDebug=el('details','battle-custom');enemyDebug.id='battle-enemy-debug';
  enemyDebug.append(el('summary','','自訂敵方（明確隔離除錯，不更改正式配置）'));
  const enemyEnable=createCheck('battle-enemy-override-enabled','啟用敵方除錯覆寫（不授予正式通關）',false);
  const enemyConfigArea=el('div','battle-enemy-config-area');enemyConfigArea.hidden=true;
  const enemyMobSelector=select('battle-debug-enemy',[['','保留本關正式一般敵人'],...debugEnemies.filter(x=>x.kind!=='boss').map(x=>[x.id,x.id+' · '+x.name])]);
  const enemyBossSelector=select('battle-debug-boss',[['','保留本關正式魔王'],...debugEnemies.filter(x=>x.kind==='boss').map(x=>[x.id,x.id+' · '+x.name])]);
  const replaceGrid=el('div','battle-enemy-controls');replaceGrid.append(lbl('一般敵人替換（保留總數、波次）',enemyMobSelector),lbl('魔王替換（僅原魔王關）',enemyBossSelector));
  const overrideTarget=select('battle-debug-override-target',[['','不覆寫能力']]);
  const enemySkillOverride=createCheck('battle-debug-override-skills','覆寫目標既有技能',false);
  const enemyItemOverride=createCheck('battle-debug-override-items','覆寫目標既有道具',false);
  const abilityGrid=el('div','battle-enemy-ability-grid');
  const effectOptions=[['','不配置'],...catalog.skills.map(x=>{
    const tier=x.tier??x.rank;const roman=typeof tier==='string'?tier:tierName(tier);return [x.id+'-'+roman,x.id+'-'+roman+' · '+x.name];}).filter(x=>/^[0-9]{2}[AB]-(I|II|III|IV)$/.test(x[0]))];
  const itemOptions=[['','不配置'],...catalog.items.map(x=>[x.id,x.id+' · '+x.name])];
  const skillRows=[],itemRows=[];
  for(let i=0;i<4;i++){const c=select('battle-debug-enemy-skill-'+(i+1),effectOptions);skillRows.push(c);abilityGrid.append(lbl('主動技 '+(i+1),c));}
  for(let i=0;i<2;i++){const c=select('battle-debug-enemy-item-'+(i+1),itemOptions);itemRows.push(c);abilityGrid.append(lbl('道具 '+(i+1),c));}
  const enemyValidation=el('p','battle-note enemy-config-message','未啟用時使用正式關卡數值、波次及80組敵方能力配置。');enemyValidation.id='battle-enemy-config-validation';
  enemyConfigArea.append(el('p','battle-note','覆寫只存在本次隔離場次，使用相同正式引擎；不得更動正式配置或正式玩家進度。選擇既有敵人或能力後，由權威gate驗證敵方技能數、階級、道具依存與真實波次合法性。'),replaceGrid,lbl('覆寫能力的對象（本場實際存在）',overrideTarget),enemySkillOverride.l,enemyItemOverride.l,abilityGrid,enemyValidation);
  enemyDebug.append(el('p','battle-note','預設完全承接正式配置。只有明確勾選才允許測試覆寫。'),enemyEnable.l,enemyConfigArea);
  advanced.append(advancedNotice,topControls,advancedBasics,fixedSeed.l,lbl('時間精度（僅測試工具，正式研究候選不可擅改）',precision),rosterDetails,configure,enemyDebug);if(publicScenario){advancedBasics.hidden=true;fixedSeed.l.hidden=true;precision.parentElement.hidden=true;enemyDebug.hidden=true;rawDetails.hidden=true;}setupBody.append(quickBanner,quickStages,setupMeta,advanced);setup.append(setupBody);
  const eligibility=el('div','battle-eligibility');eligibility.id='battle-eligibility';eligibility.setAttribute('role','status');eligibility.setAttribute('aria-live','polite');
  const setupActions=el('div','battle-start-row');const begin=btn('battle-begin','▶ 開始測試',true), retry=btn('battle-retry','↻ 重試同關'), abandon=btn('battle-abandon','返回設定');
  retry.disabled=true;abandon.disabled=true;retry.hidden=abandon.hidden=publicScenario;setupActions.append(begin,retry,abandon);
  const battleStatus=el('p','battle-note battle-status',publicScenario?'':'準備開始。');battleStatus.id='battle-workshop-status';battleStatus.setAttribute('role','status');
  container.append(setup,eligibility,setupActions,battleStatus);
  const layout=el('div','battle-workshop-grid');layout.hidden=true;
  const sceneCol=el('section','battle-scene-col');sceneCol.id='live-battle-scene';
  const stageBar=el('div','battle-live-header');const stageTitle=el('strong','','尚未進入場次');stageTitle.id='battle-live-stage';const liveTime=el('span','battle-clock','00:00');liveTime.id='battle-live-time';liveTime.title='遊戲時間';
  const wallTime=el('span','battle-wall-clock','實際 00:00');wallTime.id='battle-live-real-time';wallTime.title='實際遊玩時間（暫停不計）';
  const fullscreen=btn('battle-fullscreen','全螢幕');stageBar.append(stageTitle,liveTime,wallTime,fullscreen);fullscreen.hidden=true;wallTime.hidden=publicScenario;
  const bossBar=el('div','battle-boss-bar');bossBar.id='battle-boss-bar';bossBar.hidden=true;const bossHead=el('div','battle-hp-head');const bossName=el('strong','','魔王');bossName.id='battle-boss-name';const bossValue=el('span','','—');bossValue.id='battle-boss-value';bossHead.append(bossName,bossValue);const bossProgress=el('progress','battle-hp boss-progress');bossProgress.id='battle-boss-hp';bossProgress.max=1;bossProgress.value=0;bossProgress.setAttribute('aria-label','魔王生命值');bossBar.append(bossHead,bossProgress);
  const square=el('div','battle-authority-frame');square.id='battle-authority-frame';const canvas=el('canvas');canvas.id='battle-authority-canvas';canvas.width=720;canvas.height=720;canvas.setAttribute('aria-label','校外戰場');
  const placeholder=el('div','battle-placeholder');placeholder.id='battle-placeholder';placeholder.append(el('div','placeholder-symbol','◎'),el('strong','','準備校外對戰'),el('span','','選擇戰力配置後開始。'));
  const bossToast=el('div','battle-boss-toast');bossToast.id='battle-boss-toast';bossToast.hidden=true;bossToast.setAttribute('role','status');square.append(canvas,placeholder,bossToast);
  const transport=el('div','battle-live-transport');const speed=select('battle-speed',[['1','1×'],['2','2×（開發驗證）'],['3','3×（開發驗證）'],['4','4×（尚未開放）']]);speed.querySelector('option[value="4"]').disabled=true;
  const pause=btn('battle-pause','Ⅱ 暫停'),resume=btn('battle-resume','▶ 繼續'),liveExit=btn('battle-live-exit','返回設定');pause.disabled=true;resume.disabled=true;liveExit.disabled=true;
  transport.append(lbl('戰鬥倍速',speed),pause,resume,liveExit);if(publicScenario){speed.value='1';speed.disabled=true;speed.parentElement.hidden=true;}
  sceneCol.append(stageBar,bossBar,square,transport);
  const side=el('aside','battle-info-side');side.id='battle-information';const hpPanel=el('div','battle-panel');hpPanel.append(el('h3','','玩家生命'));
  const playerHead=el('div','battle-hp-head');const playerName=el('strong','','玩家');const playerValue=el('span','','— / —');playerValue.id='battle-player-value';playerHead.append(playerName,playerValue);
  const hp=el('progress','battle-hp player-progress');hp.id='battle-player-hp';hp.max=1;hp.value=0;hp.setAttribute('aria-label','玩家生命值');
  const lowWarning=el('p','battle-low-warning','生命值偏低');lowWarning.id='battle-low-warning';lowWarning.hidden=true;
  hpPanel.append(playerHead,hp,lowWarning);
  const waveInfo=el('div','battle-live-counters');
  const counters={};
  for(const [key,caption] of [['planned','預定敵人'],['spawned','已生成'],['killed','已擊殺'],['remaining','剩餘敵人（含未生成）'],['alive','場上存活']]) {const item=el('div','battle-counter');item.append(el('span','',caption));const value=el('strong','','—');value.id='battle-count-'+key;counters[key]=value;item.append(value);waveInfo.append(item);}
  hpPanel.append(waveInfo);const battleBuildSummary=el('p','battle-build-summary battle-note','');battleBuildSummary.id='battle-active-profile-summary';hpPanel.append(battleBuildSummary);
  const skillPanel=el('div','battle-panel');const recentHeading=el('div','battle-panel-heading');recentHeading.append(el('h3','','近期技能'),el('small','','最近施放'));const recentList=el('div','battle-recent-list');recentList.id='battle-recent-skills';recentList.textContent='尚未施放技能。';
  const allSkills=el('details','battle-monitor');const allSummary=el('summary','','展開全部已習得技能與冷卻');allSkills.append(allSummary);const fullList=el('div','battle-monitor-list');fullList.id='battle-full-monitor';allSkills.append(fullList);
  skillPanel.append(recentHeading,recentList,allSkills);
  const settings=el('details','battle-panel battle-settings');settings.append(el('summary','','戰鬥呈現設定'));const quality=select('battle-quality',[['full','完整'],['standard','標準'],['minimal','精簡']]);quality.value='standard';
  const cosmetic=select('battle-cosmetic-mode',[['on','改善版'],['off','原版']]);cosmetic.value='on';
  const numbers=select('battle-damage-mode',[['full','完整'],['merged','合併'],['minimal','精簡'],['off','關閉']]);numbers.value='merged';
  const prefs=presentationPreferences();
  const shake=select('battle-shake',[['off','關閉'],['light','輕微（預設）'],['strong','較明顯']]);
  const mute=createCheck('battle-mute','全域靜音',false);
  const musicVolume=input('battle-music-volume','range',{min:'0',max:'100',step:'1',value:'70'}), sfxVolume=input('battle-sfx-volume','range',{min:'0',max:'100',step:'1',value:'35'});
  const musicPct=el('output','battle-volume-pct','70%'),sfxPct=el('output','battle-volume-pct','35%');musicPct.htmlFor=musicVolume.id;sfxPct.htmlFor=sfxVolume.id;
  const musicLabel=lbl('音樂音量',musicVolume),sfxLabel=lbl('音效音量',sfxVolume);musicLabel.append(musicPct);sfxLabel.append(sfxPct);
  const audioDetails=el('details','battle-presentation-controls');audioDetails.id='battle-audio-settings';
  const audioSummary=el('summary','','音量／震動');audioSummary.id='battle-audio-summary';
  const audioGrid=el('div','battle-audio-grid');const restorePresentation=btn('battle-audio-defaults','恢復預設');
  const shakeLabel=lbl('畫面震動',shake);audioGrid.append(musicLabel,sfxLabel,shakeLabel,restorePresentation);audioDetails.append(audioSummary,audioGrid);
  const setupPreferenceRow=el('div','battle-setup-prefs');setupPreferenceRow.append(mute.l,audioDetails);container.append(setupPreferenceRow);
  const settingsGrid=el('div','battle-settings-grid');settingsGrid.append(lbl('特效品質',quality),lbl('特效補強',cosmetic),lbl('傷害數字',numbers));
  if(sharedControls){mute.l.hidden=true;audioDetails.hidden=true;settingsGrid.append(shakeLabel)}settings.append(settingsGrid,el('p','battle-note','特效調整不影響傷害與勝敗。'));
  side.append(hpPanel,skillPanel,settings);
  layout.append(sceneCol,side);container.append(layout);
  // Only the public shared-frame workshop uses the bounded live composition.
  // Reparent existing controls (not copies) and restore the prior setup/result
  // document when combat ends. Conditional rows scroll inside the right rail.
  const liveRail=el('aside','battle-live-rail');
  function setLiveLayout(active){
    if(!publicScenario||!sharedControls)return;
    if(active){
      layout.dataset.live='true';sceneCol.replaceChildren(square);
      liveRail.append(stageBar,bossBar,transport,battleStatus,side);layout.append(liveRail);
      container.closest('.p4-legacy-stage')?.scrollTo(0,0);
    }else{
      delete layout.dataset.live;
      sceneCol.replaceChildren(stageBar,bossBar,square,transport);
      layout.append(side);container.insertBefore(battleStatus,layout);liveRail.remove();
    }
  }
  const endPanel=el('section','battle-result');endPanel.id='battle-result';endPanel.hidden=true;endPanel.tabIndex=-1;endPanel.setAttribute('aria-label','戰鬥結算');container.append(endPanel);
  const diagnostics=el('details','battle-debug');diagnostics.id='battle-debug';diagnostics.hidden=true;diagnostics.append(el('summary','','除錯資訊／權威事件（最近36筆，僅本場）'));const debugStats=el('div','battle-debug-grid');debugStats.id='battle-debug-stats';const diagLog=el('ol','battle-debug-log');diagLog.id='battle-event-log';diagnostics.append(debugStats,diagLog,el('p','battle-note','除錯事件僅保留本場最近36筆，不讀寫正式存檔，不保存永久逐擊紀錄。完整有效貢獻只在結束後由引擎統計提供。'));container.append(diagnostics);

  function stageMeta(){return stages.find(s=>Number(s.stage)===Number(stageSel.value))||stages[0];}
  function currentProfile(){return profileById.get(profileSel.value)||profiles[0];}
  function quickProfile(){return state.quickInsufficient?insufficientProfile:QUICK_OBSERVATION_PROFILES[stageSel.value];}
  function playerInput(){return state.quickPreset?quickProfile().player:state.custom?state.draft:currentProfile().player;}
  function describeQuick(p){
    if(!p)return '本關沒有預設戰力，請自訂配置。';
    const counts=[0,0,0,0,0];for(const tier of Object.values(rawRanks(p.player)))counts[tier]++;
    const ranks=counts.slice(1).map((c,i)=>c?rankName[i+1]+'階 '+c+'種':'').filter(Boolean).join('、');
    const gear=(p.player.equipment||[]).map(a=>a?rankName[a.tier]+'階':'無').join('／');
    const strategy={balanced:'均衡型',casual:'隨興型',active:'積極型',aggressive:'積極型'}[String(p.source||'').split('-')[0]];
    const sourceName=(strategy||'研究代表')+'合法養成'+(String(p.source||'').includes('first-eligible')?'（首次具參戰資格）':'快照');
    return (publicScenario?'代表戰力':'第'+p.sourceWeek+'週・'+sourceName)+'｜技能 '+ranks+'｜道具 '+(p.player.items||[]).length+'件｜武器／防具／飾品 '+gear+'。';
  }
  function keepQuickStage(){
    if(state.quickInsufficient){stageSel.value='1';return;}
    if(state.quickPreset&&!QUICK_OBSERVATION_PROFILES[stageSel.value])stageSel.value=String(QUICK_OBSERVATION_STAGES.filter(x=>x<=Number(stageSel.value)).at(-1)||1);
  }
  function updateMode(){
    state.quickObservation=taskMode.value==='observe';
    state.quickInsufficient=taskMode.value==='insufficient';
    state.quickPreset=taskMode.value!=='authority';
    advanced.hidden=state.quickPreset;
    shortageButton.setAttribute('aria-pressed',String(state.quickInsufficient));
    keepQuickStage();
    if(state.quickPreset){
      state.speed=1;speed.value='1';
      if(state.quickObservation){
        begin.textContent='▶ 開始視聽觀察';quickModeLabel.textContent='快速視聽觀察（不死）';
        quickModeDescription.textContent='玩家不會死亡，僅觀察戰鬥演出，不計通關。';
      }else if(state.quickInsufficient){
        begin.textContent='▶ 挑戰第1關';quickModeLabel.textContent='正常勝敗・初期養成不足';
        quickModeDescription.textContent='使用早期戰力挑戰第1關，可體驗失敗及重試。';
      }else{
        begin.textContent='▶ 開始正常挑戰';quickModeLabel.textContent='快速正常挑戰';
        quickModeDescription.textContent='使用該關的代表戰力，正常挑戰。';
      }
    }else{advanced.open=true;begin.textContent='▶ 開始挑戰';quickModeLabel.textContent='進階自訂測試';quickModeDescription.textContent='可選200關、自訂技能、道具與裝備，正常挑戰。'}
    state.stage=Number(stageSel.value);syncEnemyTargets(false);updateSetupMeta();checkBuild();saveSimplePreferences();
  }
  function renderRoster(){rosterBody.replaceChildren();const encounter=buildFormalEncounter(Number(stageMeta().stage));const rows=new Map();
    for(const w of encounter.waves)for(const a of w.actors){let r=rows.get(a.enemyId);if(!r){r={id:a.enemyId,hp:a.hp,attack:a.attack,count:0};rows.set(a.enemyId,r);}r.count++;}
    for(const info of rows.values()){const enemy=enemyMap.get(info.id);const card=el('div','battle-roster-card');card.append(el('strong','',(enemy?.name||info.id)+' × '+info.count),el('span','','HP '+fmt(info.hp)+' · ATK '+fmt(info.attack)));const skills=(enemy?.skills||[]).map(x=>skillName(x.id||x.skillId||x)+' '+tierName(x.tier||x.rank));const items=(enemy?.items||[]).map(x=>skillName(x.id||x));card.append(el('small','',(skills.length?'技能：'+skills.join('、'):'')+(items.length?'｜道具：'+items.join('、'):'')));rosterBody.append(card);}
    rosterBody.append(el('p','battle-note','本關敵人技能與數值依既有關卡規格。')); }
  function updateSetupMeta(){const stage=stageMeta(),profile=currentProfile();stageInfo.textContent=stageDescription(stage);buildInfo.textContent=state.quickPreset?describeQuick(quickProfile()):state.custom?'本次使用自訂戰力。':(profile.description||profile.name||'本次使用預設戰力。');for(const b of quickStages.querySelectorAll('button[data-stage]'))b.setAttribute('aria-pressed',String(b.dataset.stage===String(stage.stage)));if(!state.quickPreset&&rosterDetails.open)renderRoster();}
  function debugEnemyConfig(){
    if(!enemyEnable.i.checked)return null;
    const out={enabled:true};
    if(enemyMobSelector.value)out.enemyId=enemyMobSelector.value;
    if(enemyBossSelector.value)out.bossId=enemyBossSelector.value;
    if(overrideTarget.value&&(enemySkillOverride.i.checked||enemyItemOverride.i.checked)){
      const o={enemyId:overrideTarget.value};const boss=debugEnemyMap.get(overrideTarget.value)?.kind==='boss';if(enemySkillOverride.i.checked)o.skills=skillRows.filter((r,i)=>i<(boss?4:2)&&r.value).map(r=>r.value);if(enemyItemOverride.i.checked)o.items=itemRows.filter((r,i)=>i<(boss?2:1)&&r.value).map(r=>r.value);out.overrides=[o];
    }
    return out;
  }
  function checkEnemyConfig(){
    if(!enemyEnable.i.checked){state.enemyChecked=null;enemyValidation.textContent='未啟用：本場為正式配置。';return true;}
    try{state.enemyChecked=validateDebugEnemyConfig(Number(stageMeta().stage),debugEnemyConfig());}
    catch(e){state.enemyChecked={ok:false,error:e.message};}
    enemyValidation.textContent=state.enemyChecked.ok?'合法隔離覆寫：本場測試會採用所選敵方配置，正式資料與正式通關均不變。':'未通過權威驗證：'+(state.enemyChecked.error||'請設定一個有效替換或覆寫。');
    enemyValidation.classList.toggle('error',!state.enemyChecked.ok);return Boolean(state.enemyChecked.ok);
  }
  function syncEnemyAbilityControls({reset=false}={}){
    const target=debugEnemyMap.get(overrideTarget.value),boss=target?.kind==='boss';
    if(reset){enemySkillOverride.i.checked=false;enemyItemOverride.i.checked=false;const skills=(target?.skills||[]).map(x=>typeof x==='string'?x:(x.effectId||x.id+'-'+tierName(x.tier??x.rank)));const items=(target?.items||[]).map(x=>typeof x==='string'?x:x.id);for(let i=0;i<skillRows.length;i++)skillRows[i].value=skills[i]||'';for(let i=0;i<itemRows.length;i++)itemRows[i].value=items[i]||'';}
    enemySkillOverride.i.disabled=!target||state.lockedConfig;enemyItemOverride.i.disabled=!target||state.lockedConfig;
    for(let i=0;i<skillRows.length;i++){skillRows[i].disabled=!target||!enemySkillOverride.i.checked||i>=(boss?4:2)||state.lockedConfig;skillRows[i].parentElement.hidden=!target||i>=(boss?4:2);}
    for(let i=0;i<itemRows.length;i++){itemRows[i].disabled=!target||!enemyItemOverride.i.checked||i>=(boss?2:1)||state.lockedConfig;itemRows[i].parentElement.hidden=!target||i>=(boss?2:1);}
  }
  function syncEnemyTargets(reset=false){
    if(state.quickPreset)return; // hidden advanced options need no full encounter scan
    const stage=stageMeta(),bossStage=stage.kind==='boss'||!!stage.bossId;enemyBossSelector.disabled=!bossStage||state.lockedConfig;
    if(!bossStage)enemyBossSelector.value='';
    const encounter=buildFormalEncounter(Number(stage.stage)),ids=new Set();
    for(const w of encounter.waves)for(const a of w.actors){const e=debugEnemyMap.get(a.enemyId);ids.add(e?.kind==='boss'?(enemyBossSelector.value||a.enemyId):(enemyMobSelector.value||a.enemyId));}
    const old=overrideTarget.value;overrideTarget.replaceChildren();let defaultOption=el('option','','不覆寫能力');defaultOption.value='';overrideTarget.append(defaultOption);
    for(const id of ids){const o=el('option','',id+' · '+(debugEnemyMap.get(id)?.name||id));o.value=id;overrideTarget.append(o);}
    overrideTarget.value=ids.has(old)?old:'';
    syncEnemyAbilityControls({reset:reset||overrideTarget.value!==old});
  }
  function checkBuild(){
    const advancedFlags=state.quickPreset?[]:[state.custom?'自訂玩家':null,enemyEnable.i.checked?'敵方覆寫':null,precision.value?'時間步長 '+precision.value+'s':null,fixedSeed.i.checked?'固定種子':null,!quickProfileIds.includes(profileSel.value)?'進階範本':null].filter(Boolean);
    advancedState.hidden=advancedFlags.length===0;advancedState.textContent=advancedFlags.length?'目前啟用進階設定：'+advancedFlags.join('／'):'';
    let result;try{result=validateDebugBuild(playerInput());}catch(e){result={ok:false,eligible:false,error:e.message};}
    state.checked=result;
    if(state.quickPreset)state.enemyChecked=null;
    const enemyOk=state.quickPreset?true:checkEnemyConfig();
    const ok=Boolean(result.ok&&result.eligible&&enemyOk);
    eligibility.classList.toggle('eligible',ok);eligibility.classList.toggle('ineligible',!ok);
    eligibility.textContent=ok?(state.quickObservation?'可開始觀察。':(state.quickInsufficient?'可開始挑戰。':'可開始挑戰。')):(!result.ok?('配置未通過驗證：'+(result.error||result.hint||'請核對正式階級、道具與裝備。')+' '+exactQualificationHint):(!result.eligible?exactQualificationHint:'敵方除錯覆寫未通過權威驗證，請修正或解除啟用。'));
    begin.disabled=state.running||state.lockedConfig||!ok;return result;
  }
  function touchDraft(){if(!state.custom)return;raw.value=JSON.stringify(state.draft,null,2);checkBuild();}
  function searchFilter(text,query){return !query||String(text).toLowerCase().includes(query.toLowerCase());}
  // Selected configuration and inspection are separate controls. Viewing a
  // description never selects a rank, adds a special item or starts a fight.
  const openAbilityPreview=new Set(),openAffixPreview=new Set();
  function makeAbilityPreview(id,name,category,tier,control,{configured=()=>true,onChange=()=>{}}={}){
    const item=el('div','battle-ability-item'),head=el('div','battle-rank-item'),inspect=el('button','battle-ability-toggle'),slot=el('div','battle-ability-preview');inspect.type='button';
    inspect.id='battle-inspect-'+id;inspect.setAttribute('aria-label',name+'・能力介紹');slot.id='battle-preview-'+id;inspect.setAttribute('aria-controls',slot.id);head.append(inspect,control);item.append(head,slot);
    let selectedTier=tier;
    const label=()=>{inspect.replaceChildren(...abilityHeader(id,Math.max(1,selectedTier),{name:id+' · '+name,category}),el('span','battle-preview-arrow',slot.hidden?'▾':'▴'));};
    function update(){const detailOpen=slot.querySelector('[data-ability-detail]')?.open??false;slot.replaceChildren();if(!slot.hidden){slot.append(el('small','battle-preview-state',configured()?'本次測試設定・基礎數值':'本次未配置，僅預覽'),renderAbilityPresentation(id,Math.max(1,selectedTier),{detailOpen}));}label();inspect.setAttribute('aria-expanded',String(!slot.hidden));}
    slot.hidden=!openAbilityPreview.has(id);inspect.onclick=()=>{slot.hidden=!slot.hidden;if(slot.hidden)openAbilityPreview.delete(id);else openAbilityPreview.add(id);update();};
    control.onchange=()=>{onChange();selectedTier=control.type==='checkbox'?1:Number(control.value);update();touchDraft();};
    update();return item;
  }
  function renderRankGrid(){
    if(!state.draft)return;
    const query=skillSearch.value.trim();skillGrid.replaceChildren();
    for(const s of skillFamilies){if(!searchFilter([s.id,s.name,s.school].join(' '),query))continue;
      const r=makeRank('battle-rank-'+s.id,state.draft.skills[s.id]||0);r.setAttribute('aria-label',s.name+' 階級');
      skillGrid.append(makeAbilityPreview(s.id,s.name,'戰鬥技能',Number(r.value),r,{configured:()=>Number(r.value)>0,onChange:()=>{if(Number(r.value)>0)state.draft.skills[s.id]=Number(r.value);else delete state.draft.skills[s.id];}}));
    }
  }
  function renderItemGrid(){
    if(!state.draft)return;
    const query=itemSearch.value.trim();itemGrid.replaceChildren();
    for(const item of catalog.items){if(!searchFilter([item.id,item.name,item.school].join(' '),query))continue;
      const c=input('battle-item-'+item.id,'checkbox',{checked:state.draft.items.includes(item.id)});c.setAttribute('aria-label','配置 '+item.name);
      itemGrid.append(makeAbilityPreview(item.id,item.name,'特殊道具',1,c,{configured:()=>c.checked,onChange:()=>{if(c.checked&&!state.draft.items.includes(item.id))state.draft.items.push(item.id);if(!c.checked)state.draft.items=state.draft.items.filter(x=>x!==item.id);}}));
    }
  }
  function renderNonRanks(){
    if(!state.draft)return;nonRankGrid.replaceChildren();
    for(const s of nonCombatFamilies){const r=makeRank('battle-rank-'+s.id,state.draft.nonCombatRanks[s.id]||0);r.setAttribute('aria-label',s.name+' 階級');nonRankGrid.append(makeAbilityPreview(s.id,s.name,'生產技能',Number(r.value),r,{configured:()=>Number(r.value)>0,onChange:()=>{if(Number(r.value)>0)state.draft.nonCombatRanks[s.id]=Number(r.value);else delete state.draft.nonCombatRanks[s.id];}}));}
  }
  function gearDefaults(kind,tier){const main=FORMAL_AFFIXES.find(a=>a.kind===kind&&a.pool!=='副'),subs=FORMAL_AFFIXES.filter(a=>a.kind===kind&&a.pool!=='主').slice(0,tier);return {kind,tier,lines:[{id:main.id,main:true,q:1},...subs.map(s=>({id:s.id,main:false,q:1}))]};}
  function renderGear(){
    if(!state.draft)return;gearGrid.replaceChildren();
    for(const kind of ['W','A','X']){
      const slot=state.draft.equipment.find(e=>e?.kind===kind);
      const panel=el('div','battle-gear-slot');const head=el('div','battle-gear-heading');head.append(el('strong','',kindNames[kind]),el('small','','製作 '+craftSkill[kind]));
      const t=select('battle-gear-tier-'+kind,[['0','未裝備'],...rankName.slice(1).map((name,i)=>[i+1,name+'階'])]);t.value=String(slot?.tier||0);t.setAttribute('aria-label',kindNames[kind]+'階級');
      t.onchange=()=>{const next=Number(t.value);state.draft.equipment=state.draft.equipment.filter(e=>e?.kind!==kind);if(next)state.draft.equipment.push(gearDefaults(kind,next));renderGear();touchDraft();};
      head.append(t);panel.append(head);
      if(slot){for(let i=0;i<slot.lines.length;i++){
        const line=slot.lines[i],r=el('div','battle-affix-row'),candidates=FORMAL_AFFIXES.filter(a=>a.kind===kind&&(line.main?a.pool!=='副':a.pool!=='主'));
        r.append(el('span','',line.main?'主詞綴':'副詞綴 '+i));
        const affix=select('battle-gear-'+kind+'-'+i,candidates.map(a=>[a.id,a.id==='typ'&&state.draft.spec!=='直擊'?getAffixPresentation(a.id,slot.tier).name+'（研究改測'+state.draft.spec+'）':getAffixPresentation(a.id,slot.tier).name]));affix.value=line.id;affix.setAttribute('aria-label',kindNames[kind]+'詞綴');
        const q=input('battle-quality-'+kind+'-'+i,'number',{min:'.75',max:'1.25',step:'.01',value:String(Number.isFinite(line.q)?line.q:1)});q.setAttribute('aria-label',kindNames[kind]+'詞綴品質q');
        const info=el('details','battle-affix-info'),infoHead=el('summary','','詞綴效果及基準'),body=el('div','battle-affix-info-body'),key=kind+':'+i;info.append(infoHead,body);
        function refreshInfo(){if(!info.open)return;const v=line.value??(Number.isFinite(line.q)?affixBaseline(line.id,slot.tier,line.main)*line.q:NaN),actual=Number.isFinite(v)?'+'+new Intl.NumberFormat('zh-TW',{maximumFractionDigits:3}).format(v*(['hp','qty'].includes(line.id)?1:100))+(['hp','qty'].includes(line.id)?'':'%'):undefined;
          body.replaceChildren(renderAbilityPresentation(line.id,slot.tier,{affix:true,main:line.main,actualValue:actual,actualLabel:'本次配置加值',actualNote:'此為研究配置，並非正式玩家取得的裝備。'}));if(line.id==='typ'&&state.draft.spec!=='直擊')body.prepend(el('p','battle-note','本次研究另以 '+state.draft.spec+' 傷害比較；正式玩家規則仍固定直擊。'));}
        info.open=openAffixPreview.has(key);if(info.open)refreshInfo();info.ontoggle=()=>{if(info.open){openAffixPreview.add(key);refreshInfo();}else openAffixPreview.delete(key);};
        affix.onchange=()=>{line.id=affix.value;delete line.value;line.q=Number(q.value);refreshInfo();touchDraft();};q.onchange=()=>{delete line.value;line.q=Number(q.value);refreshInfo();touchDraft();};r.append(affix,q);panel.append(r,info);
      }}gearGrid.append(panel);
    }
  }
  function renderDraft(){if(!state.draft)return;specSel.value=state.draft.spec;renderRankGrid();renderItemGrid();renderNonRanks();renderGear();raw.value=JSON.stringify(state.draft,null,2);checkBuild();}
  function resetDraft(){state.draft=cleanDraft(currentProfile().player);renderDraft();}
  function lockSetup(yes){state.lockedConfig=yes;if(publicScenario)setupActions.hidden=yes||!!state.lastResult;for(const c of setupBody.querySelectorAll('input,select,button,textarea'))c.disabled=yes;begin.disabled=yes||!(state.checked?.ok&&state.checked?.eligible);retry.disabled=yes||!state.lastResult;abandon.disabled=!yes&&!state.lastResult;if(!yes){syncEnemyTargets(false);checkBuild();}}
  function clearBoss(){bossBar.hidden=true;bossToast.hidden=true;}
  function visualResolver(actor){
    let a;if(actor.kind==='player'||actor.team==='player'&&actor.id==='player')a=byAsset.get(state.selectedPlayerAsset);
    else if(actor.kind==='enemy'||actor.kind==='boss'){
      const id=String(actor.enemyId??actor.assetId??actor.templateId??actor.enemy?.id??'');
      a=byAsset.get(id);
      if(!a){const match=id.match(/(?:^|[-_])(\d{1,2})$/),type=actor.kind==='boss'?'boss':'enemy';if(match)a=byAsset.get('battle-'+type+'-'+match[1].padStart(2,'0'));}
    }
    if(!a)return {};
    const out={image:a.path,name:a.name,shadow:a.shadow,locomotion:a.locomotion,floatingOffset:a.floating_offset,mirrorAllowed:a.mirror_allowed};
    if(a.anchor&&a.width&&a.height)out.anchor={x:a.anchor.x/a.width,y:a.anchor.y/a.height};
    if(a.visible_bbox&&a.width&&a.height){const [x1,y1,x2,y2]=a.visible_bbox;out.visibleBounds={x:x1/a.width,y:y1/a.height,width:(x2-x1)/a.width,height:(y2-y1)/a.height};}
    return out;
  }
  function resetController(){
    if(state.raf!=null)cancelAnimationFrame(state.raf);state.raf=null;state.runStartWall=null;state.lastWall=null;state.frameIntervals=[];state.target=0;
    state.running=false;state.paused=false;state.hiddenPause=false;state.inFlight=false;state.pausing=false;state.initializing=false;
  }
  function stopSession({abandonResult=true}={}){
    state.serial++;
    resetController();try{state.session?.dispose();}catch(e){console.warn(e);}
    try{state.bridge?.stop();}catch(e){console.warn(e);}
    state.session=null;state.lastSnapshot=null;
    if(abandonResult){setLiveLayout(false);layout.hidden=true;setupPreferenceRow.hidden=false;setupPreferenceRow.append(mute.l,audioDetails);diagnostics.hidden=true;state.activeObservation=false;state.activeQuickMode=null;state.lastResult=null;state.done=false;state.activeRanks=null;state.activeStageMeta=null;state.activePrecision=null;state.frameCosts=null;fullList.replaceChildren();recentList.textContent='尚未施放技能。';debugStats.replaceChildren();diagLog.replaceChildren();endPanel.hidden=true;endPanel.replaceChildren();clearBoss();placeholder.hidden=false;stageTitle.textContent='尚未進入場次';liveTime.textContent='00:00';wallTime.textContent='實際 00:00';battleBuildSummary.textContent='';hp.max=1;hp.value=0;playerValue.textContent='— / —';lowWarning.hidden=true;square.classList.remove('low-hp');for(const cell of Object.values(counters))cell.textContent='—';}
    pause.disabled=true;resume.disabled=true;abandon.disabled=true;liveExit.disabled=true;
    lockSetup(false);refreshFrameDiagnostics();
  }
  function getActualSeed(retryRun=false){
    if(fixedSeed.i.checked){
      if(seedField.value===''){let n=crypto.getRandomValues(new Uint32Array(1))[0];seedField.value=String(n);}
      const seed=Number(seedField.value);if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('種子需為0至4294967295整數。');return seed;
    }
    if(!retryRun&&seedField.value!==''){const seed=Number(seedField.value);if(!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error('種子需為0至4294967295整數。');return seed;}
    return crypto.getRandomValues(new Uint32Array(1))[0];
  }
  async function beginRun(retryRun=false){
    // Browser audio unlock is invoked directly within the user gesture before any await.
    if(state.disposed||state.running||state.lockedConfig||state.initializing)return;
    try{
      if(audio)void Promise.resolve(audio.unlock()).catch(()=>{});
    }catch(e){audioNote='音訊解鎖失敗，不影響引擎：'+e.message;}
    const checked=checkBuild();if(!(checked.ok&&checked.eligible)||!state.quickPreset&&enemyEnable.i.checked&&!state.enemyChecked?.ok)return;
    stopSession({abandonResult:true});let token=++state.serial;
    const stage=stageMeta();
    state.initializing=true;lockSetup(true);battleStatus.textContent="正在準備戰鬥…";
    try{
      const observing=state.quickObservation;
      const quick=state.quickPreset?quickProfile():null;
      const seed=quick?.seed??getActualSeed(retryRun);
      const uiProfile=currentProfile();
      const chosenPlayer=quick?.player??(state.custom?state.draft:(quickResearchProfiles.some(p=>p.id===uiProfile.id)?uiProfile.player:undefined));
      const inputData=prepareDebugBattle({profileId:state.profileId,stage:Number(stage.stage),seed,...(quick?{step:quick.step}:precision.value?{step:Number(precision.value)}:{}),...(chosenPlayer?{player:chosenPlayer}:{}),...(!state.quickPreset&&enemyEnable.i.checked?{enemyConfig:debugEnemyConfig()}:{})});
      if(observing){inputData.visualImmortalPlayer=true;inputData.encounter={...inputData.encounter,visualImmortalPlayer:true};}
      // Factory returns actual legal normalized input and exact formal stage roster.
      // The only session is created from that factory. It advances incrementally below.
      state.selectedPlayerAsset=(observing||outfitSel.value==='random')?(playerAssets[crypto.getRandomValues(new Uint32Array(1))[0]%playerAssets.length]?.id||'battle-player-00-male'):outfitSel.value;
      state.seed=seed;const session=await createAsyncBattleSession(inputData,{preferWorker:true});
      if(state.disposed||token!==state.serial){session.dispose();return;}
      state.session=session;state.activeObservation=observing;state.activeQuickMode=state.quickPreset?taskMode.value:null;state.backend=session.backend;state.stage=Number(stage.stage);state.activeStageMeta=stage;state.activePrecision=inputData.params?.step??(precision.value||BATTLE_PRECISION_STEP);state.activeRanks=clone(checked.normalized?.ranks||rawRanks(playerInput()));state.sframe=0;
      const snapshot=session.initial.snapshot;
      if(!state.renderer){state.renderer=new BattlePresentation(canvas,{showBossWorldBar:false,quality:quality.value,speed:state.speed,damageMode:numbers.value,shake:shake.value!=='off',shakeStrength:shake.value,autoStart:false,assetResolver:assetURL,proceduralVisuals:cosmetic.value==='on'});state.renderer.setShakeStrength?.(shake.value);state.renderer.setProfiles(presentationProfiles);state.renderer.setVisualManifest?.(visualPrototype);}
      state.renderer.setVisualMode?.(visualMode);
      const preload=new Set(Object.entries(state.activeRanks||{}).filter(([,rank])=>Number(rank)>0).map(([id,rank])=>id+'-'+tierName(rank)));
      const addItems=entries=>{for(const v of (Array.isArray(entries)?entries:[])){const id=typeof v==='string'?v:v?.id;if(id)preload.add(id);}};
      addItems((checked.normalized||playerInput())?.items);
      const background=stage.backgroundPath||byAsset.get(stage.backgroundId)?.path;
      // Warm only actual source images and unique ability families, not one
      // identical preload job per enemy instance. No enemy/event is removed.
      const required=new Set([background,byAsset.get(state.selectedPlayerAsset)?.path]),defaultKinds=new Set();
      for(const wave of inputData.encounter?.waves||[])for(const actor of wave.actors||[]){
        const image=byAsset.get(actor.enemyId)?.path;if(!image)throw Error('本關敵人缺少正式圖片：'+actor.enemyId);required.add(image);
        if(!actor.skills&&!actor.items&&defaultKinds.has(actor.enemyId))continue;
        const defined=enemyMap.get(actor.enemyId)||{};
        for(const ability of (actor.skills||defined.skills||[])){const id=actualSkillId(ability),tier=ability?.tier??ability?.rank;if(typeof ability==='string'&&/-(I|II|III|IV)$/.test(ability))preload.add(ability);else if(id&&tier)preload.add(id+'-'+tierName(tier));}
        addItems(actor.items||defined.items);
        if(!actor.skills&&!actor.items)defaultKinds.add(actor.enemyId);
      }
      for(const effect of (state.quickPreset?[]:(state.enemyChecked?.normalized?.overrides||[]))){for(const skill of effect.skills||[])preload.add(skill);addItems(effect.items);}
      void Promise.resolve(state.renderer.preloadVisualEffects?.([...preload])).catch(()=>{});
      // Wait for actual battle source images before the authority clock starts.
      if([...required].some(path=>!path))throw Error('本關場景或玩家缺少正式圖片');
      battleStatus.textContent='正在載入本關戰場、角色與敵人圖片（'+required.size+' 張），完成後開始戰鬥。';
      if(state.renderer.preloadSceneAssets)await state.renderer.preloadSceneAssets([...required]);
      else{
        const images=await Promise.all([...required].map(async path=>{const img=await state.renderer._image(path);if(!img)throw Error('正式圖片未能載入：'+path);if(img.decode)await img.decode();return img;}));
        if(images.length!==required.size)throw Error('本關正式主圖載入不完整');
      }
      if(state.disposed||token!==state.serial){session.dispose();return;}
      state.initializing=false;
      if(!state.bridge)state.bridge=createPresentationBridge({renderer:state.renderer,audio,actorVisualResolver:visualResolver});
      state.bridge.setSpeed(state.speed);
      const cat=stage.kind==='boss'||stage.bossId?'boss':'general';
      state.recent=[];state.debugEvents=[];state.done=false;state.lastResult=null;state.lastSnapshot=snapshot;state.lastUiTime=-Infinity;state.target=Number(snapshot.time)||0;state.actualWallMs=0;state.frameCosts={frames:0,authorityMs:0,ipcWaitMs:0,rafIdleMs:0,presentationMs:0,domMs:0,maxBacklog:0,lastFrameEnd:null,intervals:[]};
      clearBoss();placeholder.hidden=true;endPanel.hidden=true;endPanel.replaceChildren();
      stageTitle.textContent='第 '+stage.stage+' 關｜'+(observing?'不死觀察':state.quickInsufficient?'不足養成挑戰':!state.quickPreset&&enemyEnable.i.checked?'隔離敵方覆寫':stage.bossName||'一般戰鬥');
      battleBuildSummary.textContent=state.quickPreset?describeQuick(quick):state.custom?'本次使用自訂戰力。':uiProfile.description||uiProfile.name;
      layout.hidden=false;setupPreferenceRow.hidden=true;transport.append(mute.l,audioDetails);diagnostics.hidden=publicScenario;transport.hidden=false;setup.open=false;lockSetup(true);pause.disabled=false;resume.disabled=true;liveExit.disabled=false;
      // Keep scene header and fixed boss HP below the sticky app bar when setup collapses.
      setLiveLayout(true);if(!publicScenario||!sharedControls)layout.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});
      battleStatus.textContent=(observing?'戰鬥觀察中（不死）':!state.quickPreset&&enemyEnable.i.checked?'隔離敵方設定測試中':'戰鬥進行中')+'｜不影響正式進度'+(audioNote?'｜'+audioNote:'');
      state.running=true;state.paused=false;state.hiddenPause=false;state.runStartWall=performance.now();state.lastWall=null;
      // Do not await BGM/audio/asset fetch. These operations must never delay authority.
      Promise.resolve(state.bridge.beginBattle(cat,{background,snapshot})).catch(e=>{if(token===state.serial)battleStatus.textContent='部分演出資源載入失敗：'+e.message;});
      const initial=session.initial.events;state.bridge.consume(initial,snapshot,{realDeltaSeconds:0});observe(initial,snapshot,true);
      if(document.hidden)doPause("hidden");else state.raf=requestAnimationFrame(frame);
    }catch(error){if(state.disposed||token!==state.serial)return;stopSession({abandonResult:true});state.lastError=error.message;eligibility.textContent='無法開始戰鬥：'+error.message;eligibility.classList.add('ineligible');battleStatus.textContent='尚未開始，請重試。';console.error(error);}
  }
  function readCooldowns(snapshot){
    const p=(snapshot?.actors||[]).find(a=>a.team==='player'&&a.kind==='player')||(snapshot?.actors||[]).find(a=>a.id==='player');
    const c=snapshot?.cooldowns??snapshot?.playerCooldowns??p?.cooldowns??p?.skillCooldowns??p?.skillDue;
    if(Array.isArray(c))return c.map(x=>({id:x.skillId||x.id||x.effectId,due:x.dueSeconds??x.dueTime??x.due??x.readyAt,remaining:x.remainingSeconds??x.remaining,tier:x.tier})).filter(x=>x.id);
    if(c&&typeof c==='object')return Object.entries(c).map(([id,x])=>({id,due:typeof x==='number'?x:x?.dueSeconds??x?.dueTime??x?.due,remaining:typeof x==='object'?x?.remainingSeconds??x?.remaining:undefined,tier:x?.tier}));
    return [];
  }
  // This observer never drops authority events from the bridge. Only UI
  // text/diagnostics are coalesced: snapshot counters are exact and a high-rate
  // hit/control burst must not continuously re-create menus for each event.
  const debugTypes=new Set(['root','cast','hit','heal','control','death','spawn','bossEnter','boss-enter','summon-end','summonEnd','terminal','end']);
  function observe(events,snapshot,force=false){
    state.lastSnapshot=snapshot;
    const time=valnum(snapshot?.time),actors=snapshot?.actors||[],batch=events||[];
    const playerActorIds=new Set(actors.filter(a=>a.team==='player').map(a=>a.id));
    let major=false;
    for(const event of batch){
      const typ=event.type||event.kind,key=event.skillId||event.effectId;
      if((typ==='root'||typ==='cast')&&(event.team==='player'||event.actorId==='player'||event.ownerId==='player'||playerActorIds.has(event.actorId))&&key&&!event.itemId){
        const id=String(key).replace(/-(I|II|III|IV)$/,'');
        if(activeMap.has(id)){state.recent=state.recent.filter(x=>x.id!==id);state.recent.unshift({id,tier:event.tier??event.rank??event.effectId?.split('-')[1],at:valnum(event.t,time)});state.recent=state.recent.slice(0,8);}
      }
      if(typ==='bossEnter'||typ==='boss-enter'||(typ==='spawn'&&(event.actor?.kind==='boss'||event.kind==='boss'))){
        bossToast.textContent='魔王登場｜'+(event.name||visualResolver(event.actor||{}).name||(state.activeStageMeta||stageMeta()).bossName||'魔王');bossToast.hidden=false;bossToast.dataset.until=String(time+1.25);major=true;
      }
      if(typ==='end'||typ==='terminal')major=true;
    }
    // The window is explicitly the latest 36 *matching* events, regardless
    // of whether debug is open. Scan newest-first, stopping at the cap.
    if(batch.length){
      const newest=[];
      for(let i=batch.length-1;i>=0&&newest.length<36;i--){
        const event=batch[i],typ=event.type||event.kind;if(!debugTypes.has(typ))continue;
        newest.push({time:event.t??event.time??time,type:typ,id:event.itemId||event.skillId||event.effectId||event.actorId||'',target:event.targetId||event.actor?.id||'',amount:event.actual??event.amount,accepted:event.accepted,reason:event.reason});
      }
      if(newest.length)state.debugEvents=[...newest,...state.debugEvents].slice(0,36);
    }
    if(!bossToast.hidden&&time>=Number(bossToast.dataset.until))bossToast.hidden=true;
    const actual='實際 '+clock((state.actualWallMs+(state.runStartWall==null?0:Math.max(0,performance.now()-state.runStartWall)))/1000);
    if(wallTime.textContent!==actual)wallTime.textContent=actual;
    if(!force&&!major&&time-state.lastUiTime<.1)return;
    state.lastUiTime=time;
    const player=actors.find(a=>a.id==='player')||actors.find(a=>a.kind==='player'&&a.team==='player');
    if(player&&Number.isFinite(player.hp)&&Number.isFinite(player.maxHp)){hp.max=Math.max(1,player.maxHp);hp.value=clamp(player.hp,0,player.maxHp);updateBattleText(playerValue,battleDecimal(player.hp)+' / '+battleDecimal(player.maxHp));const low=player.hp/player.maxHp<=.25;lowWarning.hidden=!low;square.classList.toggle('low-hp',low);}
    updateBattleText(liveTime,clock(time));
    const boss=actors.find(a=>a.kind==='boss'&&a.alive!==false&&a.hp>0);
    if(boss){bossBar.hidden=false;bossName.textContent=visualResolver(boss).name||(state.activeStageMeta||stageMeta()).bossName||'魔王';bossProgress.max=Math.max(1,valnum(boss.maxHp,1));bossProgress.value=clamp(valnum(boss.hp),0,bossProgress.max);updateBattleText(bossValue,battleDecimal(boss.hp)+' / '+battleDecimal(boss.maxHp));}else bossBar.hidden=true;
    const counts=snapshot?.counts||{};
    const alive=Array.isArray(snapshot?.actors)?snapshot.actors.filter(a=>a.team==='enemy'&&a.alive!==false&&a.hp>0&&(a.kind==='enemy'||a.kind==='boss')).length:null;
    updateBattleText(counters.planned,battleInteger(counts.planned??(state.activeStageMeta||stageMeta()).plannedEnemies));
    updateBattleText(counters.spawned,battleInteger(counts.spawned??snapshot?.spawned));
    updateBattleText(counters.killed,battleInteger(counts.killed??snapshot?.killed));
    updateBattleText(counters.alive,battleInteger(alive));
    const planned=counts.planned??(state.activeStageMeta||stageMeta()).plannedEnemies,killed=counts.killed??snapshot?.killed;
    updateBattleText(counters.remaining,battleInteger(Number.isFinite(planned)&&Number.isFinite(killed)?Math.max(0,planned-killed):null));
    const cooldowns=readCooldowns(snapshot);let dueMap=new Map(cooldowns.map(x=>[String(x.id).replace(/-(I|II|III|IV)$/,''),x]));
    recentList.replaceChildren();
    if(!state.recent.length)recentList.textContent='尚未施放技能。';
    for(const entry of state.recent){const item=el('div','battle-recent-item');item.append(el('span','',skillName(entry.id)),el('small','',entry.id+(entry.tier?' · '+tierName(entry.tier):'')));const cd=dueMap.get(entry.id);const remaining=Number.isFinite(cd?.remaining)?cd.remaining:Number.isFinite(cd?.due)?Math.max(0,cd.due-time):null;if(remaining!==null)item.append(el('b','',remaining.toFixed(1)+'s'));recentList.append(item);}
    // A collapsed monitor stays out of the render loop. Opening it reads the latest
    // actual snapshot via ontoggle; no cooldown, event, or effect is omitted.
    if(allSkills.open){
      const ranks=state.activeRanks||state.checked?.normalized?.ranks||rawRanks(playerInput());
      fullList.replaceChildren();
      for(const [id,rank] of Object.entries(ranks||{}).filter(([id])=>activeMap.has(id)).sort(([a],[b])=>a.localeCompare(b))){const row=el('div','battle-monitor-row');row.append(el('span','',id+' · '+skillName(id)+' '+tierName(rank)));const cd=dueMap.get(id);
        const remaining=Number.isFinite(cd?.remaining)?cd.remaining:Number.isFinite(cd?.due)?Math.max(0,cd.due-time):null;
        row.append(el('span','',remaining===null?'尚未提供權威冷卻':remaining<=0?'已準備':remaining.toFixed(2)+' 秒'));fullList.append(row);}
      if(!fullList.children.length)fullList.textContent='尚未習得主動技能。';
    }
    if(!diagnostics.open&&!force)return;
    const stats=state.renderer?.getStats?.()||{},bridgeStatus=state.bridge?.getStatus?.()||{};
    const debugFields=[['運算方式',state.backend==='worker'?'背景工作者':'主執行緒'],['seed',state.seed],['權威時間',time.toFixed(3)+'s'],['時間精度',(state.activePrecision??(precision.value||BATTLE_PRECISION_STEP))+'s'],['目標時間',state.target.toFixed(3)+'s'],['追趕差',Math.max(0,state.target-time).toFixed(3)+'s'],['實際 UI RAF FPS',frameDiagnostic().text],['活動效果',fmt(stats.activeEffects)],['音訊狀態',audio?.getStatus?.().playing?'播放':'未播放'],['橋接事件',fmt(bridgeStatus.stats?.consumed??bridgeStatus.consumed??bridgeStatus.eventsConsumed??bridgeStatus.events)]];
    // Stable diagnostics nodes avoid rebuilding the hidden DOM on every authority frame.
    for(const [n,v] of debugFields){let d=[...debugStats.children].find(el=>el.dataset.metric===n);if(!d){d=el('div');d.dataset.metric=n;const value=el('strong','',v??'—');if(n==='實際 UI RAF FPS')value.id='battle-observed-fps';d.append(el('span','',n),value);debugStats.append(d);}else d.lastElementChild.textContent=v??'—';}
    refreshCostDiagnostics();
    if(diagnostics.open){diagLog.replaceChildren(...state.debugEvents.map(e=>el('li','',fmt(e.time)+' · '+e.type+' '+e.id+(e.target?' → '+e.target:'')+(e.amount!=null?' '+fmt(e.amount):'')+(e.accepted===false?'／拒絕 '+(e.reason||''):''))));}
  }
  function frameDiagnostic(){
    // One bridge.consume call renders each successful RAF. Use actual elapsed wall
    // intervals, not simulated seconds or the renderer's disabled autonomous RAF.
    const samples=state.frameIntervals;
    const meanMs=samples.length?samples.reduce((sum,ms)=>sum+ms,0)/samples.length:null;
    if(state.paused)return {status:'paused',fps:null,meanMs:null,text:'已暫停'};
    if(!state.running)return {status:state.done?'ended':'idle',fps:null,meanMs:null,text:state.done?'已結束':'尚未開始'};
    return meanMs>0?{status:'running',fps:1000/meanMs,meanMs,text:(1000/meanMs).toFixed(1)+' FPS · '+meanMs.toFixed(1)+' ms'}:{status:'measuring',fps:null,meanMs:null,text:'量測中'};
  }
  function refreshFrameDiagnostics(){const v=debugStats.querySelector('#battle-observed-fps');if(v)v.textContent=frameDiagnostic().text;}
  function frameCostSummary(){
    const c=state.frameCosts;if(!c)return null;const {intervals=[],lastFrameEnd,...s}=c;
    const a=[...intervals].sort((x,y)=>x-y);const percentile=q=>a.length?a[Math.floor(q*(a.length-1))]:null;
    return {...s,samples:a.length,frameIntervalP50Ms:percentile(.5),frameIntervalP95Ms:percentile(.95),frameIntervalMaxMs:a.at(-1)??null};
  }
  function refreshCostDiagnostics(){
    const cost=state.frameCosts;if(!cost||!diagnostics.open)return;
    const fields=[['計量幀數',cost.frames],['權威運算／快照 ms',cost.authorityMs.toFixed(1)],['工作者接收與排程等待 ms',cost.ipcWaitMs.toFixed(1)],['RAF間隔及閒置 ms',cost.rafIdleMs.toFixed(1)],['橋接／Canvas／音訊路由 ms',cost.presentationMs.toFixed(1)],['介面更新 ms',cost.domMs.toFixed(1)],['最大追趕差 s',cost.maxBacklog.toFixed(3)]];
    for(const [n,v] of fields){let d=[...debugStats.children].find(el=>el.dataset.metric===n);if(!d){d=el('div');d.dataset.metric=n;d.append(el('span','',n),el('strong','','—'));debugStats.append(d);}d.lastElementChild.textContent=v;}
  }
  async function frame(now){
    if(state.disposed||!state.running||state.paused||state.inFlight||!state.session)return;
    const token=state.serial, session=state.session;state.inFlight=true;state.raf=null;
    const dt=state.lastWall==null?0:Math.max(0,(now-state.lastWall)/1000);state.lastWall=now;
    // No fabricated movement steps, dropped time, or outcome logic. If a slow device
    // cannot keep up, continue draining the same integral authority timestamps.
    state.target+=dt*state.speed;
    try{
      const started=performance.now();
      const cost0=state.frameCosts;if(cost0&&cost0.lastFrameEnd!=null)cost0.rafIdleMs+=Math.max(0,started-cost0.lastFrameEnd);
      const {update,snapshot,events,result,authorityMs}=await session.advanceTo(state.target,{maxTimestamps:120});
      if(state.disposed||state.serial!==token||state.session!==session)return;
      state.inFlight=false;
      const afterAuthority=performance.now();
      state.bridge.consume(events,snapshot,{realDeltaSeconds:dt});
      const afterPresentation=performance.now();
      if(dt>0){state.frameIntervals.push(dt*1000);if(state.frameIntervals.length>30)state.frameIntervals.shift();}
      observe(events,snapshot,Boolean(update.done));
      const afterDom=performance.now(),cost=state.frameCosts;
      if(cost){cost.frames++;cost.authorityMs+=Number.isFinite(authorityMs)?authorityMs:afterAuthority-started;cost.ipcWaitMs+=Math.max(0,afterAuthority-started-(Number.isFinite(authorityMs)?authorityMs:afterAuthority-started));cost.presentationMs+=afterPresentation-afterAuthority;cost.domMs+=afterDom-afterPresentation;cost.maxBacklog=Math.max(cost.maxBacklog,Math.max(0,state.target-snapshot.time));cost.lastFrameEnd=afterDom;if(dt>0&&cost.intervals.length<30000)cost.intervals.push(dt*1000);}
      if(update.done){refreshCostDiagnostics();finish(result);return;}
      if(state.pausing){state.pausing=false;state.bridge?.pause();pause.disabled=true;resume.disabled=false;battleStatus.textContent='已暫停。';refreshFrameDiagnostics();if(state.hiddenPause&&!document.hidden)doResume();return;}
      if(!state.paused)state.raf=requestAnimationFrame(frame);
    }catch(error){if(state.disposed||state.serial!==token||state.session!==session)return;state.inFlight=false;state.lastError=error.message;battleStatus.textContent='此場戰鬥中止：'+error.message;console.error(error);stopSession({abandonResult:true});}
  }
  function accumulateWall(){if(state.runStartWall!=null){state.actualWallMs+=Math.max(0,performance.now()-state.runStartWall);state.runStartWall=null;}}
  function doPause(reason='manual'){
    if(!state.running||state.paused||!state.session)return;state.paused=true;state.hiddenPause=reason==='hidden';accumulateWall();if(state.raf!=null)cancelAnimationFrame(state.raf);state.raf=null;state.lastWall=null;if(state.inFlight){state.pausing=true;resume.disabled=true;}else{state.bridge?.pause();resume.disabled=false;}pause.disabled=true;refreshFrameDiagnostics();
    battleStatus.textContent=state.pausing?'正在暫停…':reason==='hidden'?'切換至背景，已暫停。':'已暫停。';
  }
  function doResume(){
    if(!state.running||!state.paused||state.pausing||state.inFlight||!state.session||document.hidden)return;state.paused=false;state.hiddenPause=false;state.runStartWall=performance.now();state.lastWall=null;state.frameIntervals=[];if(state.frameCosts)state.frameCosts.lastFrameEnd=null;refreshFrameDiagnostics();void Promise.resolve(state.bridge?.resume()).catch(()=>{});pause.disabled=false;resume.disabled=true;battleStatus.textContent='已繼續戰鬥。';state.raf=requestAnimationFrame(frame);
  }
  function showResults(result){
    endPanel.hidden=false;endPanel.replaceChildren();
    const outcome=result?.outcome??(result?.win===true?'win':result?.win===false?'loss':null);
    const title=el('div','battle-result-title '+(outcome==='win'?'victory':'defeat'));
    title.append(el('span','',outcome==='win'?'✧':'◇'),el('h2','',state.activeObservation?'視聽觀察結束':resultType[outcome]||'測試結束'),el('p','',state.activeObservation?(outcome==='win'?'已清除所有敵人（不死觀察）':'本次觀察已結束。'):(reasonText[result?.reason]||result?.reason||'戰鬥已結束。')));
    appendFormalResultRibbon(title,{outcome,observing:state.activeObservation,visualManifest:visualPrototype,assetURL});
    endPanel.append(title);
    const grid=el('div','battle-result-grid'),counts=result?.counts||{};
    const playerDamage=result?.stats?.damageBySource?Object.entries(result.stats.damageBySource).filter(([k])=>k.startsWith('player|')).reduce((n,[,v])=>n+(Number.isFinite(v)?v:0),0):null;
    for(const [n,v] of [['遊戲時間',fmt(result?.time)+' 秒'],...(publicScenario?[]:[['實際遊玩時間',(state.actualWallMs/1000).toFixed(2)+' 秒']]),['已擊殺',fmt(counts.killed)+' / '+fmt(counts.planned)],['已生成',fmt(counts.spawned)],['未擊殺敵軍',fmt(Number.isFinite(counts.killed)&&Number.isFinite(counts.planned)?counts.planned-counts.killed:null)],['剩餘生命',fmt(result?.playerHp)+' / '+fmt(result?.playerMaxHp)],['玩家有效總傷害',fmt(playerDamage)],['平均每秒擊殺',fmt(Number.isFinite(result?.time)&&result.time>0&&Number.isFinite(counts.killed)?counts.killed/result.time:null)]]){const d=el('div');d.append(el('span','',n),el('strong','',v));grid.append(d);}
    endPanel.append(grid);
    const actions=el('div','battle-result-actions');
    const resultRetry=btn('battle-result-retry','↻ 重試同關'),resultSetup=btn('battle-result-setup','返回設定'),next=btn('battle-result-next','下一關測試 →',true);
    const priorMode=state.activeQuickMode||'authority',priorStage=state.activeStageMeta?.stage??state.stage;
    resultRetry.onclick=()=>{stageSel.value=String(priorStage);taskMode.value=priorMode;updateMode();beginRun(true);};
    resultSetup.onclick=()=>{returnToSetup();};
    const nextStage=state.activeQuickMode==='insufficient'?null:state.activeQuickMode?QUICK_OBSERVATION_STAGES.find(n=>n>state.stage):state.stage<stages.at(-1).stage?state.stage+1:null;
    if(state.activeQuickMode)next.textContent='下一代表關卡 →';
    if(state.activeQuickMode==='insufficient'){next.hidden=true;const mature=btn('battle-result-compare-mature','比較成長後第1關 →',true);mature.onclick=()=>{stopSession({abandonResult:true});stageSel.value='1';taskMode.value='quick-authority';updateMode();beginRun(false);};actions.append(mature);}
    next.disabled=nextStage==null;if(publicScenario&&nextStage==null)next.hidden=true;
    next.onclick=()=>{if(nextStage==null)return;stopSession({abandonResult:true});stageSel.value=String(nextStage);taskMode.value=priorMode;setup.open=true;updateMode();beginRun(false);};
    actions.append(resultRetry,resultSetup,next);endPanel.append(actions);
    const stats=result?.stats||{},c=result?.contributions||{};const sourceKeys=new Set([...Object.keys(stats.damageBySource||{}),...Object.keys(stats.healingBySource||{}),...Object.keys(stats.controlBySource||{}),...Object.keys(c.castsBySource||{}),...Object.keys(c.hitsBySource||{}),...Object.keys(c.killsBySource||{})]);const rows=[...sourceKeys].map(key=>({key,damage:stats.damageBySource?.[key],heal:stats.healingBySource?.[key],control:stats.controlBySource?.[key],healCount:c.healsBySource?.[key],controlCount:c.controlsBySource?.[key],casts:c.castsBySource?.[key],hits:c.hitsBySource?.[key],kills:c.killsBySource?.[key]}));
    const playerKeys=rows.filter(r=>r.key.split('|')[0]==='player');
    const contribution=el('details','battle-contribution');contribution.append(el('summary','',state.activeObservation?'觀察統計：有效傷害、治療、控場':'戰後統計：有效傷害、治療、控場'));
    const table=el('table','battle-contribution-table');const thead=el('thead'),hr=el('tr');for(const label of ['來源','有效傷害','有效治療','有效控場','施放','命中','擊殺'])hr.append(el('th','',label));thead.append(hr);table.append(thead);
    const body=el('tbody');for(const row of playerKeys.sort((a,b)=>(b.damage||0)-(a.damage||0))){const source=row.key.split('|').slice(1).join('|'),r=el('tr');r.append(el('th','',skillName(source)+' · '+source),el('td','',fmt(row.damage??0)),el('td','',fmt(row.heal??0)+(c.healsBySource?'（'+fmt(row.healCount??0)+'次）':'')),el('td','',fmt(row.control??0)+(c.controlsBySource?'（'+fmt(row.controlCount??0)+'次）':'')),el('td','',c.castsBySource?fmt(row.casts??0):'—'),el('td','',c.hitsBySource?fmt(row.hits??0):'—'),el('td','',c.killsBySource?fmt(row.kills??0):'—'));body.append(r);}
    table.append(body);
    if(playerKeys.length)contribution.append(table);else contribution.append(el('p','battle-note','本場尚無有效傷害、治療或控場紀錄。'));
    contribution.append(el('p','battle-note','統計依本次實際戰鬥結果顯示。'));
    endPanel.append(contribution);
    const signature=el('details','battle-result-debug');signature.append(el('summary','',state.activeObservation?'本次隔離觀察識別碼':'本次權威結果識別碼'));signature.append(el('p','battle-note','seed '+state.seed+'｜'+(result?.authorityDigest||result?.stateHash||'—')));if(!publicScenario)endPanel.append(signature);
    endPanel.append(el('p','battle-safe-end','試玩結果不影響正式進度；不死觀察不計通關。'));
  }
  function finish(result){
    if(state.done||!state.session)return;if(!result)throw Error("權威終局沒有回傳結果");state.done=true;accumulateWall();
    state.lastResult=result;
    const endingTarget=state.target;resetController();state.target=endingTarget;state.paused=false;pause.disabled=true;resume.disabled=true;lockSetup(false);retry.disabled=false;abandon.disabled=false;refreshFrameDiagnostics();
    // Terminal event has already been sent to the bridge. No duplicate audio cue or victory logic.
    battleStatus.textContent=state.activeObservation?'觀察已結束。':'戰鬥已結束。';
    if(publicScenario)transport.hidden=true;setLiveLayout(false);state.renderer?.playTerminalAnimation?.();showResults(result);endPanel.focus({preventScroll:true});endPanel.scrollIntoView({block:'start',inline:'nearest',behavior:'instant'});try{state.session.dispose();}catch(e){console.warn(e);}state.session=null;
  }
  function onVisibility(){if(document.hidden&&state.running&&!state.paused)doPause('hidden');else if(!document.hidden&&state.running&&state.hiddenPause)doResume();}
  rosterDetails.ontoggle=()=>{if(!state.quickPreset&&rosterDetails.open)renderRoster();};
  allSkills.ontoggle=()=>{if(allSkills.open&&state.lastSnapshot)observe([],state.lastSnapshot,true);};
  diagnostics.ontoggle=()=>{if(diagnostics.open&&state.lastSnapshot)observe([],state.lastSnapshot,true);};
  taskMode.onchange=updateMode;
  stageSel.onchange=()=>{keepQuickStage();state.stage=Number(stageSel.value);syncEnemyTargets(false);updateSetupMeta();checkBuild();saveSimplePreferences();};
  enemyEnable.i.onchange=()=>{enemyConfigArea.hidden=!enemyEnable.i.checked;syncEnemyTargets(false);checkBuild();};
  enemyMobSelector.onchange=enemyBossSelector.onchange=()=>{syncEnemyTargets(false);checkBuild();};
  overrideTarget.onchange=()=>{syncEnemyAbilityControls({reset:true});checkBuild();};
  enemySkillOverride.i.onchange=enemyItemOverride.i.onchange=()=>{syncEnemyAbilityControls();checkBuild();};
  for(const c of [...skillRows,...itemRows])c.onchange=checkBuild;
  profileSel.onchange=()=>{state.profileId=profileSel.value;if(state.custom)resetDraft();syncProfileOptions();updateSetupMeta();checkBuild();saveSimplePreferences();};
  outfitSel.onchange=()=>{if(outfitSel.value!=='random')state.selectedPlayerAsset=outfitSel.value;saveSimplePreferences();};
  precision.onchange=fixedSeed.i.onchange=checkBuild;
  customToggle.i.onchange=()=>{state.custom=customToggle.i.checked;customControls.hidden=!state.custom;if(state.custom)resetDraft();updateSetupMeta();checkBuild();};
  specSel.onchange=()=>{state.draft.spec=specSel.value;renderGear();touchDraft();};
  skillSearch.oninput=renderRankGrid;itemSearch.oninput=renderItemGrid;restore.onclick=resetDraft;
  applyRaw.onclick=()=>{try{
    const x=JSON.parse(raw.value);const result=validateDebugBuild(x);
    if(!result.ok){eligibility.textContent='自訂JSON未套用，舊配置保留；驗證失敗：'+(result.error||result.hint||'不合法配置');eligibility.classList.add('ineligible');begin.disabled=true;return;}
    state.draft=cleanDraft(x);renderDraft();
  }catch(error){eligibility.textContent='JSON 格式或配置錯誤：'+error.message;eligibility.classList.add('ineligible');begin.disabled=true;}};
  function returnToSetup(){
    legacyFullscreen?.leave();
    accumulateWall();stopSession({abandonResult:true});
    // Explicit departure releases decoded/GPU and audio buffers. Automatic
    // same-stage retry/next may reuse bounded caches before leaving the lab.
    const cleanupErrors=[];
    try{state.renderer?.clearAssets?.();}catch(e){cleanupErrors.push(e.message);}
    try{audio?.clearCache?.();}catch(e){cleanupErrors.push(e.message);}
    if(cleanupErrors.length)state.lastError='資源清理：'+cleanupErrors.join('；');
    battleStatus.textContent='已返回設定，可再次挑戰。'+(cleanupErrors.length?' 資源清理待確認。':'');
    setup.open=true;setup.scrollIntoView({block:'start',behavior:'instant'});
  }
  begin.onclick=()=>beginRun(false);retry.onclick=()=>beginRun(true);abandon.onclick=returnToSetup;liveExit.onclick=returnToSetup;pause.onclick=()=>doPause('manual');resume.onclick=doResume;
  speed.onchange=()=>{const v=Number(speed.value);if(v===4){speed.value=String(state.speed);return;}state.speed=[1,2,3].includes(v)?v:1;state.bridge?.setSpeed(state.speed);};
  cosmetic.onchange=()=>state.renderer?.setProceduralVisuals(cosmetic.value==='on');quality.onchange=()=>state.renderer?.setQuality(quality.value);numbers.onchange=()=>state.renderer?.setDamageMode(numbers.value);
  let appliedPrefs=null;
  function applyPresentationPrefs(p){
    musicVolume.value=String(p.music);sfxVolume.value=String(p.sfx);mute.i.checked=p.muted;shake.value=p.shake;
    musicPct.textContent=p.music+'%';sfxPct.textContent=p.sfx+'%';
    audioSummary.textContent='音量／震動 · 音樂 '+p.music+'%／音效 '+p.sfx+'%';
    if(appliedPrefs?.music!==p.music)audio?.setMusicVolume(p.music/100);
    if(appliedPrefs?.sfx!==p.sfx)audio?.setSfxVolume(p.sfx/100);
    if(appliedPrefs?.muted!==p.muted)audio?.setMuted(p.muted);
    if(appliedPrefs?.shake!==p.shake){if(state.renderer?.setShakeStrength)state.renderer.setShakeStrength(p.shake);else state.renderer?.setShakeEnabled(p.shake!=='off');}
    appliedPrefs=p;
  }
  shake.onchange=()=>applyPresentationPrefs(prefs.set({shake:shake.value}));
  mute.i.onchange=()=>applyPresentationPrefs(prefs.set({muted:mute.i.checked}));
  musicVolume.oninput=()=>applyPresentationPrefs(prefs.set({music:Number(musicVolume.value)}));
  sfxVolume.oninput=()=>applyPresentationPrefs(prefs.set({sfx:Number(sfxVolume.value)}));
  restorePresentation.onclick=()=>applyPresentationPrefs(prefs.reset());
  // Public routes already have the one shared frame control. Standalone
  // legacy lab must use the same actual capability/ownership guard. Its
  // target contains both the native exit button and real battle/result UI.
  const legacyFullscreen=sharedControls?null:createFullscreenController({root:container,button:fullscreen,onUnavailable:()=>{battleStatus.textContent='目前無法切換全螢幕，仍可正常遊玩。'}});
  if(legacyFullscreen){container.classList.add('battle-standalone-fullscreen');fullscreen.onclick=()=>void legacyFullscreen.toggle();}
  document.addEventListener('visibilitychange',onVisibility);
  function rememberWorkshopSettings(){
    saveSimplePreferences();if(publicScenario)return;lastWorkshopSettings={stage:stageSel.value,mode:taskMode.value,profile:profileSel.value,outfit:outfitSel.value,visualMode,seed:seedField.value,fixedSeed:fixedSeed.i.checked,precision:precision.value,custom:state.custom,draft:state.custom?clone(state.draft):null,enemyEnabled:enemyEnable.i.checked,enemyMob:enemyMobSelector.value,enemyBoss:enemyBossSelector.value,overrideTarget:overrideTarget.value,enemySkillOverride:enemySkillOverride.i.checked,enemyItemOverride:enemyItemOverride.i.checked,skills:skillRows.map(r=>r.value),items:itemRows.map(r=>r.value),speed:speed.value,quality:quality.value,numbers:numbers.value};
  }
  const publicInitialKey='wandao.p4.battle.initial-options.v1';
  function saveSimplePreferences(){try{
    // Only selected initial inputs, no result, seed, combat state or enemy override.
    const initial={stage:stageSel.value,mode:taskMode.value,profile:publicScenario?profileSel.value:quickProfileIds.includes(profileSel.value)?profileSel.value:'starter',outfit:outfitSel.value,...(publicScenario&&state.custom?{custom:true,draft:clone(state.draft)}:{})};
    sessionStorage.setItem(publicScenario?publicInitialKey:testPreferenceKey,JSON.stringify(initial));
  }catch{/* unavailable private/storage mode: defaults still work */}}
  setupBody.addEventListener('change',saveSimplePreferences);
  const memory=publicScenario?null:lastWorkshopSettings;
  if(memory){
    if([...taskMode.options].some(o=>o.value===memory.mode))taskMode.value=memory.mode;
    stageSel.value=memory.stage;state.stage=Number(stageSel.value);profileSel.value=memory.profile;state.profileId=profileSel.value;syncProfileOptions();outfitSel.value=memory.outfit;seedField.value=memory.seed;fixedSeed.i.checked=memory.fixedSeed;precision.value=memory.precision;
    state.custom=memory.custom;customToggle.i.checked=memory.custom;customControls.hidden=!memory.custom;
    if(memory.custom&&memory.draft){state.draft=clone(memory.draft);renderDraft();}
    enemyEnable.i.checked=memory.enemyEnabled;enemyConfigArea.hidden=!memory.enemyEnabled;enemyMobSelector.value=memory.enemyMob;enemyBossSelector.value=memory.enemyBoss;
    state.quickPreset=taskMode.value!=='authority';syncEnemyTargets(true);
    if([...overrideTarget.options].some(o=>o.value===memory.overrideTarget)){overrideTarget.value=memory.overrideTarget;syncEnemyAbilityControls({reset:true});enemySkillOverride.i.checked=memory.enemySkillOverride;enemyItemOverride.i.checked=memory.enemyItemOverride;skillRows.forEach((r,i)=>r.value=memory.skills[i]||'');itemRows.forEach((r,i)=>r.value=memory.items[i]||'');syncEnemyAbilityControls();}
    speed.value=memory.speed;state.speed=[1,2,3].includes(Number(memory.speed))?Number(memory.speed):1;speed.value=String(state.speed);quality.value=memory.quality;numbers.value=memory.numbers;
  }else{
    try{
     const p=JSON.parse(sessionStorage.getItem(publicScenario?publicInitialKey:testPreferenceKey)||'null');
     if(p&&[...stageSel.options].some(o=>o.value===p.stage))stageSel.value=p.stage;
     if(p&&[...taskMode.options].some(o=>o.value===p.mode))taskMode.value=p.mode;
     if(p&&(publicScenario?[...profileSel.options].some(o=>o.value===p.profile):quickProfileIds.includes(p.profile)))profileSel.value=p.profile;
     if(p&&[...outfitSel.options].some(o=>o.value===p.outfit))outfitSel.value=p.outfit;
     if(publicScenario&&p?.custom===true&&p.draft&&taskMode.value==='authority'){state.custom=true;customToggle.i.checked=true;customControls.hidden=false;state.draft=clone(p.draft);renderDraft();}
    }catch{/* invalid/stale test preference: default values */}
    state.stage=Number(stageSel.value);state.profileId=profileSel.value;syncProfileOptions();syncEnemyTargets(true);
  }
  applyPresentationPrefs(prefs.get());
  updateMode();
  const api={applyAudio:applyPresentationPrefs,getProgress:()=>({running:state.running,done:state.done,paused:state.paused,pausing:state.pausing,time:state.lastSnapshot?.time??0,actualWallSeconds:(state.actualWallMs+(state.runStartWall==null?0:Math.max(0,performance.now()-state.runStartWall)))/1000,counts:state.lastSnapshot?.counts??null,bossAlive:Boolean(state.lastSnapshot?.actors?.some(a=>a.kind==='boss'&&a.alive!==false&&a.hp>0))}),getStatus:()=>({running:state.running,paused:state.paused,pausing:state.pausing,quickObservation:state.quickObservation,quickPreset:state.quickPreset,quickInsufficient:state.quickInsufficient,activeQuickMode:state.activeQuickMode,formalVersion:formalStageConfig.version,activeObservation:state.activeObservation,backend:state.backend,visualMode,done:state.done,stage:state.stage,seed:state.seed,target:state.target,actualWallSeconds:(state.actualWallMs+(state.runStartWall==null?0:Math.max(0,performance.now()-state.runStartWall)))/1000,snapshot:state.lastSnapshot,result:state.lastResult,error:state.lastError,stats:state.renderer?.getStats?.(),uiFrame:frameDiagnostic(),frameCosts:frameCostSummary(),audio:audio?.getStatus?.()}),getStageList:()=>stages,getQuickObservationProfiles:()=>clone(QUICK_OBSERVATION_PROFILES),getInsufficientProfile:()=>clone(insufficientProfile),getProfiles:()=>profiles.map(({id,name,description})=>({id,name,description})),getBuildValidation:()=>state.checked,getEnemyValidation:()=>state.enemyChecked,getEnemyConfig:debugEnemyConfig,async dispose(){if(state.disposed)return;rememberWorkshopSettings();state.disposed=true;legacyFullscreen?.dispose();container.classList.remove('battle-standalone-fullscreen');document.removeEventListener('visibilitychange',onVisibility);state.serial++;resetController();try{state.session?.dispose();}catch{}try{state.bridge?.dispose?.();}catch{}try{state.renderer?.destroy?.();}catch{}try{await Promise.resolve(audio?.dispose()).catch(()=>{});}catch{}if(window.WandaoBattleWorkshop===api)delete window.WandaoBattleWorkshop;}};
  window.WandaoBattleWorkshop=api;return api;
}
