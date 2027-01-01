import {OFFICIAL_CONTESTS,PLACE_LABELS,ROUND_LABELS,createContestState,createContestEdition,modelBands} from '../../src/contest/authority.mjs';
import {normalizeContestIndex,makeAppearance,makeTimeline,DURATION,CUES,commonApprovedColors,commonApprovedSkinGains,isAccessoryCompatible,accessoryColorOptions} from '../../src/contest/presentation.mjs';
import {ContestScene} from '../../src/contest/scene.mjs';
import {chooseRacePlan} from '../../src/contest/race.mjs';
import {createAudioEngine} from '../../src/audio/audio-engine.mjs';
import {presentationPreferences} from '../../src/audio/preferences.mjs';
import {chooseContestTrack} from '../../src/contest/music.mjs';

const mk=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const button=(cls,text)=>{const b=mk('button',cls,text);b.type='button';return b};
function option(value,label){const o=mk('option','',label);o.value=value;return o}
const label=(name,input)=>{const l=mk('label','contest-field');l.append(mk('span','',name),input);return l};
function numberInput(v,min=0){const i=mk('input','');i.type='number';i.min=min;i.step='any';i.value=v;return i}
const f=x=>Number.isFinite(x)?Number(x.toFixed(2)).toLocaleString('zh-TW'):'—';
const AUTO_SKIP_KEY='wandao.development-center.contest-autoskip.v1';
const TROPHY=['top8','top4','runnerup','champion'];
const TEST_NAMES={custom:'自訂（正式公式）',qualification:'海選未通過',top8:'八強落敗',top4:'四強落敗',runnerup:'亞軍',champion:'冠軍完整測試'};
const TEST_PLACES={qualification:1,top8:2,top4:3,runnerup:4,champion:5};
/** Select small legitimate deterministic test inputs without forcing any outcome. */
export function selectContestFixture(event,Q,kind,seed=1){
 const floor=Math.ceil(Q);
 if(kind==='qualification')return {stats:[Math.max(0,floor-1),floor,floor,floor],seed};
 if(kind==='custom')return {stats:Array(4).fill(floor+12),seed};
 const rawStats=p=>{const sum=Math.max(floor*4,Math.round(p*4)),base=Math.floor(sum/4),extra=sum%4;return Array.from({length:4},(_,i)=>base+(i<extra?1:0));};
 const bands=modelBands(Q);
 const mids=bands.map(([a,b])=>(a+b)/2),target=TEST_PLACES[kind]??5;
 const start=target===2?Q:target===3?(mids[0]+mids[1])/2:target===4?(mids[1]+mids[2])/2:bands[2][1]/.90+2;
 const week=event.index+1;
 // Six small offset options × eight seeds only if needed. Not a balance study.
 for(const i of [0,1,-1,2,-2,4,-4]){
  const P=Math.max(Q,start+i*Math.max(.5,Q*.01));
  for(let n=0;n<8;n++){
   const s=seed+n,stats=rawStats(P),state=createContestState();state.Q[event.id]=Q;
   const ed=createContestEdition({state,week,stats,seed:s});let v=ed.enter();
   for(let k=0;k<3&&v.phase!=='finished';k++){const startRound=ed.beginRound();v=ed.reveal(startRound.token);if(v.phase==='round-revealed')v=ed.nextRound()}
   if(v.place===target)return {stats,seed:s};
  }
 }
 return {stats:rawStats(start),seed};
}
export async function createContestWorkshop({container,repoBase=new URL('../../',import.meta.url),assetBase=repoBase.href,releaseInfo={},musicIndexOverride,isCurrent=()=>true,publicScenario=false,sharedControls=false}={}){
 if(!container)throw new TypeError('缺少競賽工作室容器');
 const base=String(assetBase).endsWith('/')?String(assetBase):String(assetBase)+'/';
 const assetURL=p=>new URL(String(p).replace(/^\/+/,''),base).href;
 const localURL=p=>new URL(p,repoBase).href;
 const fetchJSON=async(p,mandatory=false)=>{try{const r=await fetch(assetURL(p));if(!r.ok)throw new Error(r.status);return await r.json()}catch(e){if(mandatory)throw new Error(p+'：'+e.message);return null}};
 const [manifest,soundIndex,effects,musicIndex]=await Promise.all([
  fetchJSON('assets/contest/index.json',true),fetchJSON('assets/sound-effects/sound-index.json'),fetchJSON('assets/battle/effects/index.json'),
  musicIndexOverride?Promise.resolve(musicIndexOverride):fetchJSON('assets/music/music-index.json')
 ]);
 const index=normalizeContestIndex(manifest);
 const pref=presentationPreferences();const p0=pref.get();
 const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
 if(!isCurrent())return null;
 const audio=createAudioEngine({ownerId:'contest-workshop',musicIndex:musicIndex??{tracks:[]},soundIndex:soundIndex??{sounds:[]},assetURL,settings:{musicVolume:p0.music/100,sfxVolume:p0.sfx/100,muted:p0.muted}});
 let disposed=false,active=null,viewState=null,testState=null,timeline=null,visualReady=false,loading=false,appearanceUsed=[],actorPlayer=null,actorOpponent=null,lastToken=null,activeSequence=0;
 let cosmeticSeed=1021,editionTrack=null;
 const root=mk('div','contest-workshop');
 const title=mk('section','contest-intro');title.append(mk('p','',publicScenario?'競賽演出及對手造型觀察樣本。正式每日資格、勝負及獎勵請使用「校內競賽」情境；此處不授予任何資源。':'短演出只揭曉既定勝負。沿用已結案的歷史競賽演出模型測資（舊週次僅為模型輸入，不代表新版活動制度）。不改正式玩家存檔、不產生額外資源。'));
 const selector=mk('select','');selector.setAttribute('aria-label','競賽項目');for(const ev of OFFICIAL_CONTESTS)selector.append(option(ev.artId,ev.artId+' · '+ev.name));
 const sex=mk('select','');sex.setAttribute('aria-label','玩家性別');sex.append(option('M','男玩家'),option('F','女玩家'));
 const fixture=mk('select','');fixture.setAttribute('aria-label','測試情境');for(const k of ['champion','runnerup','top4','top8','qualification','custom'])fixture.append(option(k,TEST_NAMES[k]));
 const setup=mk('div','contest-selectors');setup.append(label('競賽項目',selector),label('玩家',sex),label('測試情境',fixture));
 const note=mk('p','contest-note','情境僅挑選合法數值及亂數輸入來驗證流程，從不指定或竄改正式勝負。');
 const advanced=mk('details','contest-advanced');advanced.append(mk('summary','','歷史模型進階輸入（週次、門檻、研習及測試種子）'));
 const advGrid=mk('div','contest-selectors');const week=numberInput(1,1),threshold=numberInput(12,12),seed=numberInput(1234,0);
 week.step=seed.step='1';week.setAttribute('aria-label','測試週次');threshold.setAttribute('aria-label','測試海選門檻');seed.setAttribute('aria-label','權威測試種子');
 const axesBox=mk('div','contest-axes-inputs');const stats=Array.from({length:4},()=>numberInput(60));const cosmetic=numberInput(cosmeticSeed,0);cosmetic.step='1';cosmetic.setAttribute('aria-label','外觀亂數種子');advGrid.append(label('測試週次',week),label('海選門檻 Q',threshold),label('權威種子',seed),label('外觀種子（只影響頭身等）',cosmetic));advanced.append(advGrid,axesBox,mk('p','contest-note','舊模型測資週次必須符合原13週循環；新版每日強度尚待裁決。任意測試門檻與合法研習快照非實際養成進度證明。'));
 const grid=mk('div','contest-layout');
 const visual=mk('section','contest-visual');const frame=mk('div','contest-stage');
 const canvas=mk('canvas','');canvas.setAttribute('aria-label','精緻Q版競賽場景與演出');frame.append(canvas);
 const badge=mk('div','contest-stage-badge','場景預覽'),actorLabels=mk('div','contest-stage-labels');const playerLabel=mk('span','','我方'),opponentLabel=mk('span','','對手・未產生');actorLabels.append(playerLabel,opponentLabel);frame.append(badge,actorLabels);
 const stageStatus=mk('p','contest-note','載入場景中的必要素材…');visual.append(frame,stageStatus);
 const panel=mk('section','contest-panel');
 const phase=mk('div','contest-phase','準備參賽');phase.setAttribute('aria-live','polite');
 const score=mk('div','contest-score');score.setAttribute('aria-label','正式比較四軸研習值');
 const progress=mk('div','contest-progress');progress.setAttribute('role','progressbar');progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax','100');progress.setAttribute('aria-valuenow','0');const bar=mk('i','');progress.append(bar);
 const result=mk('section','contest-result');result.setAttribute('aria-live','polite');result.hidden=true;
 const actions=mk('div','contest-actions');
 const enter=button('primary-button','參加海選'),decline=button('secondary-button','本屆不參賽'),start=button('primary-button','開始本輪'),skip=button('secondary-button','立即跳過'),next=button('primary-button','下一輪'),replay=button('secondary-button','重播上輪演出'),reset=button('secondary-button','重新建立測試樣本');
 actions.append(enter,decline,start,skip,next,replay,reset);
 const skipCheck=mk('input','');skipCheck.type='checkbox';try{skipCheck.checked=localStorage.getItem(AUTO_SKIP_KEY)==='1'}catch{}
 skipCheck.onchange=()=>{try{localStorage.setItem(AUTO_SKIP_KEY,skipCheck.checked?'1':'0')}catch{}};
 const skipLabel=mk('label','contest-skip-label');skipLabel.append(skipCheck,mk('span','','自動略過演出'));
 const rounds=mk('div','contest-rounds');panel.append(phase,score,rounds,actions,skipLabel,progress,result);
 grid.append(visual,panel);
 const aud=mk('section','contest-audio');const music=mk('input','');music.type='range';music.min=0;music.max=100;music.value=p0.music;music.setAttribute('aria-label','音樂音量');
 const sfx=mk('input','');sfx.type='range';sfx.min=0;sfx.max=100;sfx.value=p0.sfx;sfx.setAttribute('aria-label','音效音量');
 const mute=mk('input','');mute.type='checkbox';mute.checked=p0.muted;const ml=mk('label','contest-skip-label');ml.append(mute,mk('span','','全域靜音'));
 const mv=mk('output','',p0.music+'%'),sv=mk('output','',p0.sfx+'%');
 const soundDefaults=button('secondary-button','恢復預設音量');const audTitle=mk('div','contest-audio-title');const audioLink=mk('a','link-button','正式音訊工作室');audioLink.href='#audio';audTitle.append(mk('strong','','共用音訊設定'),audioLink);
 const musicStatus=mk('p','contest-note','每屆海選通過後依賽事類型，在三首正式曲目中抽選一首。');
 const audGrid=mk('div','contest-audio-grid');const mfield=label('音樂',music),sf=label('音效',sfx);mfield.append(mv);sf.append(sv);audGrid.append(mfield,sf,ml,soundDefaults);aud.append(audTitle,audGrid,musicStatus,mk('p','contest-note','同一屆的所有輪次沿用同一首正式配樂；離開或重新試玩時清理聲音。'));
 const moduleLab=mk('details','contest-advanced contest-module-lab');moduleLab.append(mk('summary','','Q版頭身、姿勢、配件及配色合成試看（不影響競賽）'));
 const labLayout=mk('div','contest-layout contest-module-layout'),labFrame=mk('div','contest-stage'),labCanvas=mk('canvas','');labCanvas.setAttribute('aria-label','獨立Q版人物模組合成預覽');labFrame.append(labCanvas);
 const labPanel=mk('div','contest-panel');const labGender=mk('select',''),labHead=mk('select',''),labBody=mk('select',''),labAccessory=mk('select',''),labColor=mk('select',''),labHairColor=mk('select',''),labSkin=mk('select','');
 labGender.append(option('M','男'),option('F','女'));labGender.setAttribute('aria-label','合成試看性別');labHead.setAttribute('aria-label','合成試看頭部');labBody.setAttribute('aria-label','合成試看衣體姿勢');labAccessory.setAttribute('aria-label','合成試看配件');labColor.setAttribute('aria-label','合成試看衣料配色');labHairColor.setAttribute('aria-label','合成試看髮色');labSkin.setAttribute('aria-label','合成試看膚色');
 const labNote=mk('p','contest-note','配色僅顯示已核可色票；對手衣料、髮色與膚色使用相同正式演出引擎。');
 const labReason=mk('p','contest-note',''),labDiagnostic=mk('p','contest-note','');
 const clothLabel=label('衣料配色',labColor),hairLabel=label('髮色（核可頭部）',labHairColor),skinLabel=label('膚色（核可配對）',labSkin);
 labDiagnostic.setAttribute('role','status');labDiagnostic.setAttribute('aria-label','配色像素驗證');
 labPanel.append(label('性別',labGender),label('完整頭部',labHead),label('衣體姿勢',labBody),label('配件（相容組合）',labAccessory),clothLabel,hairLabel,skinLabel,labNote,labReason,labDiagnostic);
 labLayout.append(labFrame,labPanel);moduleLab.append(labLayout);root.append(title,setup,note,advanced,grid,aud,moduleLab);if(publicScenario)advanced.hidden=true;if(sharedControls)aud.hidden=true;container.replaceChildren(root);
 let labScene=null,labSeq=0;
 function refill(select,rows,empty=null){
  const old=select.value;select.replaceChildren();if(empty!=null)select.append(option('',empty));for(const a of rows)select.append(option(a[0],a[1]));if([...select.options].some(x=>x.value===old))select.value=old;
 }
 function labRefreshOptions(){
  const g=labGender.value;
  refill(labHead,index.assets.filter(a=>a.kind==='head'&&a.gender===g).map(a=>[a.id,(a.variant==='player'?'玩家 ': '對手 ')+a.id]));
  refill(labBody,index.assets.filter(a=>a.kind==='body'&&a.gender===g).map(a=>[a.id,(a.contest?'競賽 '+a.contest:'共用 '+a.family)+' · '+a.pose+' · '+a.id]));
  labRefreshAccessories();
 }
 function labRefreshAccessories(){
  const head=index.byId.get(labHead.value),body=index.byId.get(labBody.value);
  refill(labAccessory,index.assets.filter(a=>a.kind==='accessory'&&isAccessoryCompatible(a,head,[body],body?.contest??currentEvent().artId)).map(a=>[a.id,a.id]),'無配件');
 }
 function paletteName(hex){
  if(!/^#[0-9a-f]{6}$/i.test(hex))return hex;
  const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;
  let hue=d===0?0:max===r?60*((g-b)/d%6):max===g?60*((b-r)/d+2):60*((r-g)/d+4);
  if(hue<0)hue+=360;
  const sat=max?d/max:0;
  const tone=max<.32?'深':max>.68?'亮':'';
  const name=sat<.17?(max<.35?'墨灰':'銀灰'):hue<18||hue>=345?'紅棕':hue<48?'棕金':hue<75?'橄欖':hue<155?'草綠':hue<200?'青綠':hue<255?'靛藍':hue<292?'紫羅蘭':'玫紫';
  return tone+name+' '+hex;
 }
 const skinName=g=>({'0.92':'淺暖膚色','0.78':'自然中間膚色','0.64':'深暖膚色'}[String(g)]??'核可膚色 '+Math.round(g*100)+'%');
 function labRefreshColors(){
  const body=index.byId.get(labBody.value),head=index.byId.get(labHead.value),back=index.byId.get(head?.backHairId??head?.backHair)??index.assets.find(x=>x.kind==='back-hair'&&(x.headId===head?.id||x.parent===head?.id||x.forHead===head?.id))??null;
  const accessory=index.byId.get(labAccessory.value);
  const approved=isAccessoryCompatible(accessory,head,[body],body?.contest??currentEvent().artId);
  const colors=accessoryColorOptions(approved?accessory:null,head,back,[body]);
  refill(labColor,colors.cloth.map(c=>[c,paletteName(c)]),'原色');
  refill(labHairColor,colors.hair.map(c=>[c,paletteName(c)]),'原髮色');
  refill(labSkin,colors.skin.map(g=>[String(g),skinName(g)]),'原膚色');
  for(const input of [labColor,labHairColor,labSkin])input.disabled=input.options.length<=1;
  const reasons=[];
  if(labColor.disabled)reasons.push('衣料：此姿勢或配件無核可替代色票。');
  if(labHairColor.disabled)reasons.push(head?.variant==='player'?'髮色：正式玩家保留母體原髮色。':'髮色：此頭部／後髮或配件未核可替代色。');
  if(labSkin.disabled)reasons.push(head?.variant==='player'?'膚色：正式玩家保留母體原膚色。':'膚色：此頭部、衣體或配件無共同核可膚色。');
  labReason.textContent=reasons.join(' ')||'三類均有核可替代色；不相容才重設為原色。';
 }
 async function labRender(){
  if(disposed||!moduleLab.open||!labScene)return;
  const seq=++labSeq,head=index.byId.get(labHead.value),body=index.byId.get(labBody.value),accessory=index.byId.get(labAccessory.value)??null;
  if(!head||!body){labNote.textContent='目前缺少此性別的完整頭及衣體素材，等待正式清冊。';return}
  const back=index.byId.get(head.backHairId??head.backHair)??index.assets.find(x=>x.kind==='back-hair'&&(x.headId===head.id||x.parent===head.id||x.forHead===head.id))??null;
  const approved=isAccessoryCompatible(accessory,head,[body],body.contest??currentEvent().artId);
  const actor={head,back,contestId:body.contest??currentEvent().artId,poses:{neutral:body,action:body,finish:body},accessory:approved?accessory:null,color:labColor.value||null,headColor:labHairColor.value||null,skinGain:Number(labSkin.value)||1};
  labNote.textContent='合成試看：'+head.id+' × '+body.id+(actor.accessory?' × '+actor.accessory.id:'')+'（競賽 '+actor.contestId+'）。未核可組合不接入正式演出與合成試看。';
  labDiagnostic.textContent='正在套用所選配色…';labDiagnostic.dataset.colorAudit='';
  const renderer=labScene;
  await renderer.prepareActorPreview(actor,body.pose);
  if(seq!==labSeq||disposed||labScene!==renderer)return;
  const actual=renderer.status;
  const errors=[...actual.failures,...actual.colorErrors];
  const ops=actual.colorResults.flatMap(r=>r.operations.map(o=>({...o,assetId:r.id})));
  labDiagnostic.dataset.colorAudit=JSON.stringify({operations:ops,errors});
  if(errors.length){labDiagnostic.textContent='配色或素材讀取失敗：'+errors.join('；')+'。未完成的配色保留原圖。';labDiagnostic.classList.add('contest-warning');}
  else {labDiagnostic.textContent=ops.length?'實際像素已改色：'+ops.map(o=>(o.kind==='cloth'?'衣料':o.kind==='hair'?'髮色':'膚色')+' '+o.changedPixels.toLocaleString('zh-TW')+' 像素').join('；')+'。':'原色顯示（沒有套用替代色）。';labDiagnostic.classList.remove('contest-warning');}

 }
 moduleLab.ontoggle=()=>{
  if(moduleLab.open&&!labScene){labScene=new ContestScene({canvas:labCanvas,index,assetURL,reducedMotion});labRefreshOptions();labRefreshColors();void labRender()}
  else if(!moduleLab.open&&labScene){labSeq++;labScene.dispose();labScene=null;}
 };
 labGender.onchange=()=>{labRefreshOptions();labRefreshColors();void labRender()};labBody.onchange=()=>{labRefreshAccessories();labRefreshColors();void labRender()};labHead.onchange=()=>{labRefreshAccessories();labRefreshColors();void labRender()};labAccessory.onchange=()=>{labRefreshColors();void labRender()};for(const x of [labColor,labHairColor,labSkin])x.onchange=()=>void labRender();

 const scene=new ContestScene({canvas,index,assetURL,effectIndex:effects??{},reducedMotion,onStatus:s=>{
  const fail=s.failures.length+s.missing.length+s.colorErrors.length;
  stageStatus.textContent=fail?'素材或配色失敗 '+fail+' 項；'+s.colorErrors.join('；')+' 不作完整美術驗收。':'當前場景必要素材依需載入（'+s.requested+' 項引用，已快取 '+s.cache+'）';
  stageStatus.classList.toggle('contest-warning',fail>0);
 }});
 function syncAudio(p=pref.get()){music.value=p.music;sfx.value=p.sfx;mv.value=mv.textContent=p.music+'%';sv.value=sv.textContent=p.sfx+'%';mute.checked=p.muted;audio.setMusicVolume(p.music/100);audio.setSfxVolume(p.sfx/100);audio.setMuted(p.muted);}
 music.oninput=()=>syncAudio(pref.set({music:Number(music.value)}));sfx.oninput=()=>syncAudio(pref.set({sfx:Number(sfx.value)}));mute.onchange=()=>syncAudio(pref.set({muted:mute.checked}));soundDefaults.onclick=()=>syncAudio(pref.set({music:70,sfx:35,muted:false}));
 function currentEvent(){return OFFICIAL_CONTESTS.find(x=>x.artId===selector.value)??OFFICIAL_CONTESTS[0]}
 function syncInput(resetWeek=true){
  const event=currentEvent();if(resetWeek)week.value=event.index+1;
  if(fixture.value!=='custom'){
   const Q=Number(threshold.value),v=selectContestFixture(event,Number.isFinite(Q)&&Q>=12?Q:12,fixture.value,Number.isSafeInteger(+seed.value)?+seed.value:1234);
   stats.forEach((s,i)=>s.value=v.stats[i]);seed.value=v.seed;
  }
  axesBox.replaceChildren(...stats.map((s,i)=>{s.setAttribute('aria-label',event.axes[i]);return label(event.axes[i],s)}));
 }
 function getActorPlayer(event){return makeAppearance({index,event,sex:sex.value,player:true,seed:cosmeticSeed})}
 function resetTest({preserveInputs=false}={}){
  activeSequence++;active?.abort();active=null;viewState=null;testState=null;timeline?.cancel();timeline=null;audio.stop();editionTrack=null;lastToken=null;appearanceUsed=[];
  loading=false;visualReady=false;
  if(!preserveInputs)syncInput(true);
  cosmeticSeed=Number(cosmetic.value)||0;
  actorPlayer=getActorPlayer(currentEvent());actorOpponent=null;
  update();badge.textContent='場景預覽';
  scene.prepare({event:currentEvent(),player:actorPlayer,opponent:null}).catch(e=>stageStatus.textContent='場景無法載入：'+e.message);
 }
 function setProgress(p){const n=Math.round(Math.max(0,Math.min(1,p))*100);bar.style.width=n+'%';progress.setAttribute('aria-valuenow',String(n));}
 function create(){const e=currentEvent(),w=+week.value,Q=+threshold.value,values=stats.map(x=>+x.value),s=+seed.value;
  if((w-1)%13!==e.index)throw new Error('試驗週次須屬於該競賽週序。');
  if(!Number.isSafeInteger(w)||w<1||!Number.isFinite(Q)||Q<12||!Number.isSafeInteger(s)||!Number.isSafeInteger(+cosmetic.value))throw new Error('請輸入有效測試條件。');
  testState=createContestState();testState.Q[e.id]=Q;
  active=createContestEdition({state:testState,week:w,stats:values,seed:s,cosmeticSeed:+cosmetic.value});
  return active;
 }
 function update(){
  const e=currentEvent(),v=viewState,st=v?.phase??'entry';
  const has=!!v?.opponent,finished=st==='finished',revealed=st==='round-revealed',ready=st==='round-ready';
  enter.hidden=decline.hidden=st!=='entry';start.hidden=!ready;skip.hidden=st!=='round-active';next.hidden=!revealed;
  replay.hidden=!(v?.lastRound&&(revealed||finished));reset.hidden=false;
  enter.disabled=decline.disabled=loading;start.disabled=!visualReady&&loading;skip.disabled=false;next.disabled=loading;replay.disabled=loading;
  selector.disabled=sex.disabled=fixture.disabled=st!=='entry';for(const x of [week,threshold,seed,cosmetic,...stats])x.disabled=st!=='entry';
  const title=st==='entry'?'準備參賽':st==='round-ready'?(v.roundName+' · 待開始'):st==='round-active'?(v.roundName+' · 演出中'):finished?PLACE_LABELS[v.place]:revealed?(v.roundName+' · 晉級'):st;
  phase.textContent=title;playerLabel.textContent=(e.artId==='12'?'近道・':'')+'我方・'+(sex.value==='M'?'男':'女');opponentLabel.textContent=(e.artId==='12'?'遠道・':'')+'對手・'+(v?.opponent?.name??'未產生');
  const vals=st==='entry'?stats.map(x=>+x.value):v.stats;
  const tbl=mk('table','contest-stats-table');const thead=mk('thead','');const tr=mk('tr','');for(const x of ['研習','我方',has?v.opponent.name:'當屆海選'])tr.append(mk('th','',x));thead.append(tr);tbl.append(thead);
  const tb=mk('tbody','');for(let i=0;i<4;i++){const row=mk('tr','');row.append(mk('th','',e.axes[i]),mk('td','',f(vals[i])),mk('td','',f(has?v.opponent.stats[i]:(v?.threshold??+threshold.value))));tb.append(row);}tbl.append(tb);score.replaceChildren(tbl);
  rounds.replaceChildren(...ROUND_LABELS.map((n,i)=>{const div=mk('div','contest-round-chip');div.textContent=n;if(v&&i===v.round&&!finished)div.classList.add('active');if(v&&i<v.round||v?.lastRound?.round===i&&v.lastRound.won)div.classList.add('complete');return div;}));
  result.hidden=!finished;if(finished){
   const grade=Math.max(0,v.place-1),rec=v.receipt?.reward,heading=mk('div','contest-award');
   if(grade){const trophy=mk('img','contest-trophy');trophy.loading='lazy';trophy.alt=PLACE_LABELS[v.place]+'獎盃';trophy.src=assetURL('assets/ui/icons/trophies/'+TROPHY[grade-1]+'.webp');heading.append(trophy);}
   heading.append(mk('h3','',PLACE_LABELS[v.place]));
   const line=mk('p','',grade&&rec?('金錢 '+f(rec.cash)+' · '+rec.materialNames.join('、')+' 各 '+f(rec.perMaterial)): '無獎勵；不扣研習或養成資源。');
   result.replaceChildren(heading,line,mk('p','contest-note','下一屆門檻：'+f(v.nextThreshold)+'。本隔離樣本只產生一次結算。'));
  }else result.replaceChildren();
  if(st==='entry'||ready)setProgress(0);
  musicStatus.textContent=editionTrack?'本屆配樂：'+(musicIndex?.tracks?.find(t=>t.id===editionTrack)?.title??editionTrack):'每屆海選通過後依賽事類型，在三首正式曲目中抽選一首。';
 }
 async function prepareRound(){
  const seq=++activeSequence;loading=true;visualReady=false;
  const v=viewState,e=v.event;
  actorOpponent=makeAppearance({index,event:e,player:false,seed:v.opponent.cosmeticSeed,used:appearanceUsed});
  if(actorOpponent.headId)appearanceUsed.push(actorOpponent.headId);
  update();badge.textContent='素材載入中';
  const ok=await scene.prepare({event:e,player:actorPlayer,opponent:actorOpponent});
  if(disposed||seq!==activeSequence)return;
  loading=false;visualReady=ok;update();badge.textContent=v.roundName;
 }
 function updateInput(){syncInput(false);resetTest({preserveInputs:true})}
 selector.onchange=()=>{resetTest();if(moduleLab.open){labRefreshAccessories();labRefreshColors();void labRender()}};sex.onchange=()=>resetTest({preserveInputs:true});fixture.onchange=updateInput;for(const x of [threshold,seed])x.onchange=updateInput;for(const x of [week,cosmetic,...stats])x.onchange=()=>{if(x!==week&&x!==cosmetic)fixture.value='custom';resetTest({preserveInputs:true})};
 async function unlocked(){try{return await audio.unlock()}catch{return false}}
 async function playMusic(seq){
  if(!await unlocked()||disposed||seq!==activeSequence||viewState?.phase!=='round-active')return;
  if(!editionTrack)return;
  const state=audio.getStatus();
  if(state.trackId!==editionTrack)await audio.playTrack(editionTrack,{loop:true});
  else if(state.paused&&!document.hidden)await audio.resume();
 }
 async function soundCue(id,seq){if(!id)return;if(!await unlocked()||disposed||seq!==activeSequence)return;void audio.playEffect(id,{priority:1})}
 function doEnter(attend){
  try{
   viewState=attend?create().enter():create().decline();
   actorPlayer=getActorPlayer(currentEvent());
   editionTrack=viewState.phase==='round-ready'?chooseContestTrack(musicIndex,currentEvent().artId):null;
   update();
   if(viewState.phase==='round-ready')void prepareRound();else {badge.textContent=PLACE_LABELS[viewState.place];audio.stop();}
  }catch(e){phase.textContent=e.message;active?.abort();active=null;}
 }
 enter.onclick=()=>doEnter(true);decline.onclick=()=>doEnter(false);
 start.onclick=()=>{
  if(!active||viewState?.phase!=='round-ready'||loading)return;
  timeline?.cancel();const v=active.beginRound();viewState=v;lastToken=v.token;update();badge.textContent=v.roundName;
  if(v.event.artId==='12'){
   // The plan is a cosmetic interpretation of one pre-frozen authority
   // boolean. It stays with the loaded round scene during skip and replay.
   const won=active.presentationResult(lastToken);
   scene.setRacePlan(chooseRacePlan({won,cosmeticKey:v.opponent.cosmeticSeed+'|'+lastToken,playerStats:v.stats,opponentStats:v.opponent.stats}));
  }
  const seq=++activeSequence,auto=skipCheck.checked;
  if(!auto)void playMusic(seq);else void unlocked();
  timeline=makeTimeline({duration:DURATION,onFrame:p=>{if(disposed||seq!==activeSequence)return;scene.render(p);setProgress(p)},
   onCue:()=>{if(!auto)void soundCue(CUES[v.event.artId],seq)},
   onReveal:()=>{
    if(disposed||seq!==activeSequence)return;
    viewState=active.reveal(lastToken);const win=viewState.lastRound?.won===true;
    badge.textContent=win?'我方勝出':'本輪落敗';scene.render(1,win?0:1);update();
    if(viewState.phase==='finished'){void audio.finishBattle(win?'win':'lose');}
    else if(!auto)void soundCue('G04',seq);
   }
  });
  timeline.start({skip:auto});
 };
 skip.onclick=()=>timeline?.skip();
 next.onclick=()=>{if(viewState?.phase!=='round-revealed'||loading)return;viewState=active.nextRound();timeline?.cancel();update();void prepareRound()};
 replay.onclick=()=>{
  if(!viewState?.lastRound||timeline?.running)return;
  const seq=++activeSequence,win=viewState.lastRound.won;
  replay.disabled=next.disabled=true;badge.textContent='演出重播（不結算）';
  timeline=makeTimeline({duration:DURATION,onFrame:p=>{if(seq!==activeSequence||disposed)return;scene.render(p);setProgress(p)},
   onReveal:()=>{if(seq!==activeSequence||disposed)return;scene.render(1,win?0:1);badge.textContent='重播完成（無新結算）';update()}});
  timeline.start();
 };
 reset.onclick=()=>resetTest();
 function onVisibility(){if(document.hidden){audio.pause()}else if(editionTrack===audio.getStatus().trackId&&['round-active','round-ready','round-revealed'].includes(viewState?.phase)){void audio.resume()}}
 document.addEventListener('visibilitychange',onVisibility);syncAudio();resetTest();
 return {applyAudio:syncAudio,async dispose(){
  if(disposed)return;disposed=true;activeSequence++;timeline?.cancel();active?.abort();scene.dispose();labSeq++;labScene?.dispose();labScene=null;await audio.dispose();document.removeEventListener('visibilitychange',onVisibility);container.replaceChildren();
 },getState:()=>{const visual=a=>a?{sex:a.sex,head:a.head?.id??null,back:a.back?.id??null,poses:Object.fromEntries(Object.entries(a.poses).map(([k,x])=>[k,x?.id??null])),accessory:a.accessory?.id??null,color:a.color??null,headColor:a.headColor??null,skinGain:a.skinGain??1}:null;return {view:viewState,appearance:{player:visual(actorPlayer),opponent:visual(actorOpponent)},scene:{...scene.status,headDisplayScale:scene.headDisplayScale},preferences:pref.get(),musicTrackId:editionTrack,audio:audio.getStatus(),release:releaseInfo.sourceCommit??releaseInfo.commit??null}},};
}
