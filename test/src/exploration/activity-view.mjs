/* Exploration-only presentation. All outcomes and persistent mutations belong to the shared controller. */
import {createStudyWorkshop} from '../study/workshop.mjs';
import {nextStudyBatch,startStudyPlanBatch} from '../progression/study-itinerary.mjs';
import {OFFICIAL_CONTESTS,PLACE_LABELS,MATERIALS} from '../contest/authority.mjs';
import {contestEligibility} from '../contest/live-authority.mjs';
import {normalizeContestIndex,makeAppearance,CUES} from '../contest/presentation.mjs';
import {ContestScene} from '../contest/scene.mjs';
import {chooseRacePlan} from '../contest/race.mjs';
import {chooseContestTrack} from '../contest/music.mjs';
import {createAudioEngine} from '../audio/audio-engine.mjs';
import {presentationPreferences} from '../audio/preferences.mjs';
import {quizDiagram} from '../interaction/quiz/batch1-quiz.mjs';
import {createStorySceneView,loadStoryCatalog} from '../story/scene-view.mjs';
import {BattlePresentation} from '../battle/presentation/renderer.mjs';
import {profiles as presentationProfiles} from '../battle/presentation/fixtures.mjs';
import {createPresentationBridge} from '../battle/runtime/presentation-bridge.mjs';
import {battleDecimal,battleInteger,battleSeconds,updateBattleText} from '../battle/presentation/live-hud.mjs';
import {FIXTURE_TASKS} from './fixtures.mjs';
import {CDV_TASKS} from '../tasks/sample.mjs';
import {mountLevel} from '../story/level-adapter.mjs';
import {createQuotaMeter,createQuotaBlockReason} from '../immersive/quota.mjs';
import {getAcquisitionTarget,canEnterOwnedBattle,readAcquisitionStatus} from '../progression/acquisition.mjs';
import {getWorldMap} from './world.mjs';
import {appearancePortraitPath} from '../main-city/appearance-authority.mjs';
import {createChronicleReader} from '../main-city/chronicle-reader.mjs';
import {playerMessage} from '../immersive/player-copy.mjs';
import {renderAbilityPresentation} from '../progression/ability-view.mjs';

const mk=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
const styleURL=new URL('../immersive/activity.css',import.meta.url).href;
const names={'task-quiz':'問答','task-challenge':'挑戰','task-narrative':'劇情',study:'學院研習',contest:'校內競賽','task-battle':'任務戰鬥','off-campus':'校外戰鬥'};
const fmt=x=>Number.isFinite(x)?Number(x.toFixed(2)).toLocaleString('zh-TW'):'—';
export function offCampusOffer(s,{requireOwned=false}={}){
 const remaining=10-s.battle.successesToday,stage=s.battle.cleared+1;
 const reason=requireOwned&&!canEnterOwnedBattle(s)?'先習得任一具有傷害能力的主動技能，才能挑戰。':stage>200?'已完成全部200關。':remaining<=0?'今日已突破10關，05:00重置後開放下一關。':null;
 return {available:!reason,stage,remaining,text:reason??'下一關：'+stage+'・今日剩餘 '+remaining+' 關'};
}
export async function mountActivityView({container,service,controller,onExit=()=>{},onChange=()=>{},repoBase,assetBase,activityType,context={},sharedControls=false,formalScope=false,signal,actionKey,getResults=()=>({}),consumeAwards=()=>{},onNextAction,onNextTarget,onPlanStudy,onWorldMusicSuppressed=()=>{}}){
 if(signal?.aborted)throw new DOMException('已取消活動載入','AbortError');
 if(sharedControls&&!document.querySelector('link[data-p3-style]')){const style=mk('link');style.rel='stylesheet';style.href=styleURL;style.dataset.p3Style='';document.head.append(style);}
 const snap=()=>service.getSnapshot()?.state;
 const initial=controller.getView();
 const canonical=t=>({quiz:'task-quiz',challenge:'task-challenge',narrative:'task-narrative',offcampus:'off-campus',taskBattle:'task-battle'}[t]??t);
 let type=canonical(initial?.activity?.type??initial?.activity?.kind??activityType);
 let disposed=false,child=null,refreshEntry=null,cleanup=()=>{},poll=null,raf=0,busy=false,localResult=null,seenActive=false,visibilitySerial=0;
 const visibilityWaiters=new Set();
 const abort=new AbortController();
 let retire=()=>{disposed=true;abort.abort()};const externalAbort=()=>retire();signal?.addEventListener('abort',externalAbort,{once:true});
 const asset=p=>new URL(p,assetBase||repoBase).href;
 const json=async p=>{const r=await fetch(new URL(p,repoBase),{signal:abort.signal});if(!r.ok)throw Error('無法讀取素材索引：'+r.status);return r.json();};
 const kind=type;
 const exit=()=>{if(!disposed)onExit();};
 const ctx={...context,academyId:context.academyId??'01',gender:context.gender??'male'};
 if(type==='study'){
  const saved=initial?.activity?.payload;
  const state=()=>{const s=snap(),a=s?.activity;const q=s?.quotas?.study,p=a?.type==='study'?a.payload:null;return {quota:q?.points??0,nextAt:q?.points<100?(s.time?.wallMs??Date.now())+q.remainingMs:null,values:s?.abilities??{},authorityState:s,pending:p?{id:a.id,academy:p.academyId,gender:p.gender,axes:p.axes,results:p.results}:null};};
  const nextBatch=async()=>{if(disposed||!saved?.studyPlanId)return false;const next=nextStudyBatch(snap());if(!next||next.planId!==saved.studyPlanId||next.academyId!==saved.academyId)return false;const activityId=crypto.randomUUID();try{await service.command('study-plan-batch',{planId:next.planId},s=>startStudyPlanBatch(s,{planId:next.planId,activityId,gender:saved.gender}));}catch(e){if(snap()?.activity?.id!==activityId)return false;}return !disposed&&snap()?.activity?.id===activityId;};
  child=await createStudyWorkshop({container,repoBase,assetBase,isCurrent:()=>!disposed,integration:{state,sharedControls,formalScope,autoPlay:!!ctx.freshPlanBatch,autoReturn:saved?.studyPlanId?exit:undefined,nextBatch:saved?.studyPlanId?nextBatch:undefined,academy:saved?.academyId??ctx.academyId,gender:saved?.gender??ctx.gender,begin:s=>controller.start('study',{academyId:s.academy,gender:s.gender,count:s.count}),settle:id=>controller.finishLocked(id),exit}});
  const disposeStudy=()=>{if(disposed&&child==null)return;disposed=true;abort.abort();signal?.removeEventListener('abort',externalAbort);const old=child;child=null;return old?.dispose();};retire=disposeStudy;if(disposed||signal?.aborted){await disposeStudy();throw new DOMException('已取消活動載入','AbortError');}
  return {ready:child.ready,applyAudio:()=>child.applyAudio?.(),canLeave:()=>child.canLeave?.()!==false,getStats:()=>child?.getStats(),projectState:s=>child?.projectState?.(s),dispose:disposeStudy};
 }
 const root=mk('section','exploration-activity');root.dataset.activity=type;root.dataset.immersiveActivity=String(sharedControls);root.dataset.phase='active';
 const head=mk('header','exploration-activity-head');head.append(mk('div','exploration-activity-kicker','萬道學園・探索世界'),mk('h2','',names[type]??(type==='chronicle'?'紀事錄':type)),mk('p','exploration-activity-note',formalScope?'': '試玩'));
 const area=mk('div','exploration-activity-main'),foot=mk('div','exploration-activity-actions'),message=mk('output','exploration-activity-message');message.setAttribute('aria-live','polite');
 root.append(head,area,message,foot);container.replaceChildren(root);
 const quotaMeter=sharedControls&&type.startsWith('task-')?createQuotaMeter({kind:'story',label:'故事額度'}):null;if(quotaMeter){quotaMeter.root.classList.add('p3-activity-quota');head.append(quotaMeter.root);quotaMeter.project(snap());}
 function announce(t){if(!disposed)message.textContent=t??'';}
 function button(label,fn,target=foot,primary=true){
  const b=mk('button',primary?'primary-button':'secondary-button',label);b.type='button';
  b.addEventListener('click',()=>{if(disposed||busy)return;void run(fn);});target.append(b);return b;
 }
 async function run(fn){if(disposed||busy)return;busy=true;announce('');try{await fn();}catch(e){const detail=e?.message??String(e);announce(/contest ability requirements not met/.test(detail)?'指定能力未達參賽門檻。':/contest unavailable or no locked outcome/.test(detail)?'今日此項競賽已參加，可選其他競賽，或等05:00重置。':playerMessage(e));}finally{busy=false;if(!disposed){quotaMeter?.project(snap());refreshEntry?.();}}}
 const back=()=>button('返回探索',exit,foot,false);
 if(type==='chronicle'){onWorldMusicSuppressed(false);let reader=null;if(formalScope)area.append(mk('p','','尚無可回顧的篇章。'));else reader=createChronicleReader({container:area,assetURL:asset});back();const dispose=()=>{if(disposed)return;disposed=true;signal?.removeEventListener('abort',externalAbort);abort.abort();reader?.dispose();root.remove();};retire=dispose;return {canLeave:()=>true,getStats:()=>({type,reader:reader?.getStats()}),dispose};}
 let quotaBlock=null;
 function attachQuotaBlock(){quotaBlock?.dispose();quotaBlock=createQuotaBlockReason({kind:'story',onDue:()=>void service.checkpoint?.().catch(()=>{})});area.append(quotaBlock.root);quotaBlock.project(snap());}
 function reset(){quotaBlock?.dispose();quotaBlock=null;root.dataset.phase='active';refreshEntry=null;area.replaceChildren();foot.replaceChildren();announce('');}
 function start(params=ctx){return controller.start(type,params);}
 async function cancel(){await controller.interrupt();exit();}
 function result(v){return v?.lastResult??localResult;}
 // A task battle succeeds at the committed point target, not when the
 // representative off-campus encounter's unrelated enemy roster is cleared.
 let taskBattlePeers=[],taskEnemyName='指定敵人';
 function taskPoint(payload){return snap()?.tasks?.[payload?.taskId]?.points?.[payload?.taskPointId];}
 function taskBattleProgress(payload){
  const point=taskPoint(payload);
  const text=point?taskEnemyName+' '+point.kills+'／'+point.target:'指定敵人進度尚未讀取';
  const peers=taskBattlePeers.map(p=>{
   const progress=taskPoint(p);
   if(!progress)return null;
   const label=FIXTURE_TASKS.find(t=>t.id===p.taskId)?.label??CDV_TASKS.find(t=>t.id===p.taskId)?.title??'其他調查';
   return label+' '+progress.kills+'／'+progress.target;
  }).filter(Boolean);
  return text+(peers.length?'・同步：'+peers.join('、'):'');
 }
 // Live slots are structural once mounted; only value text changes. Peers
 // retain their own rows and never change the visual cell's dimensions.
 function createLiveBattleStatus(payload){
  const root=mk('div','battle-scene-status'),metrics=mk('div','battle-live-metrics');
  const metric=(label,key)=>{const row=mk('div','battle-live-metric'),value=mk('strong','battle-live-value','—');value.dataset.battleMetric=key;row.append(mk('span','battle-live-label',label),value);metrics.append(row);return value;};
  const time=metric('時間','time'),kills=metric(type==='task-battle'?'指定敵人':'擊倒','kills'),life=metric('HP','hp');
  root.append(metrics);
  const peers=taskBattlePeers.map(p=>{
   const label=FIXTURE_TASKS.find(t=>t.id===p.taskId)?.label??CDV_TASKS.find(t=>t.id===p.taskId)?.title??'其他調查';
   const row=mk('div','battle-live-peer'),name=mk('span','battle-live-peer-name',label),value=mk('strong','battle-live-value','—');row.append(name,value);return {p,row,value};
  });
  if(type==='task-battle'){
   root.dataset.taskBattleProgress='';
   if(peers.length){const list=mk('section','battle-live-peers');list.append(mk('span','battle-live-label','同步進度'),...peers.map(x=>x.row));root.append(list);}
  }
  return {root,project(battle){
   updateBattleText(time,battleSeconds(battle.time)+'秒');
   const point=type==='task-battle'?taskPoint(payload):null;
   updateBattleText(kills,type==='task-battle'?(point?battleInteger(point.kills)+'／'+battleInteger(point.target):'—'):battleInteger(battle.counts?.killed??battle.killed??0)+'／'+battleInteger(battle.counts?.planned));
   updateBattleText(life,battleDecimal(battle.playerHp));
   for(const {p,value} of peers){const q=taskPoint(p);updateBattleText(value,q?battleInteger(q.kills)+'／'+battleInteger(q.target):'—');}
  }};
 }
 function currentBattleDetail(node,battle,payload){
  if(type==='task-battle'){
   node.dataset.taskBattleProgress='';
   node.textContent='戰鬥 '+fmt(battle.time)+' 秒・指定敵人：'+taskBattleProgress(payload)+'・剩餘 HP '+fmt(battle.playerHp);
  }else node.textContent='戰鬥 '+fmt(battle.time)+' 秒\n擊倒 '+(battle.counts?.killed??battle.killed??0)+'／'+(battle.counts?.planned??'—')+'\nHP '+fmt(battle.playerHp);
 }
 function showResult(v){
  if(type==='off-campus')onWorldMusicSuppressed(false);
  reset();root.dataset.phase='result';const r=result(v);const success=r?.success??r?.result?.success;
  const title=success===true?'完成！':success===false?'本次未通過':'本次活動已中止';
  area.append(mk('h3','',title));
  if(ctx.label&&type.startsWith('task-'))area.append(mk('p','exploration-result-detail',(ctx.taskLabel?ctx.taskLabel+'・':'')+ctx.label));
  const battle=v?.battleBatch?.snapshot;
  if(battle){const detail=mk('p','exploration-result-detail');if(type==='task-battle')currentBattleDetail(detail,battle,r?.activity?.payload);else detail.textContent=`戰鬥時間 ${fmt(battle.time)} 秒・擊倒 ${battle.counts?.killed??0} 名敵人・剩餘 HP ${fmt(battle.playerHp)}`;area.append(detail);}
  const resultInfo=getResults({actionKey,context:ctx,result:r})??{};
  const awardEntries=resultInfo.awards??[];
  const grants=new Map();
  for(const g of [...(r?.acquired??r?.applied?.acquired??[]),...awardEntries.map(x=>({targetId:x.target?.id??x.targetId}))]){
   if(!g.targetId)continue;try{grants.set(g.targetId,getAcquisitionTarget(g.targetId))}catch{}
  }
  for(const [id,t] of grants){
   const reward=mk('section','s12-result-award');reward.append(mk('strong','','已取得 '+t.name+' '+['','I','II','III','IV'][t.stage]+(t.kind==='fragment'?'碎片':'階')));
   if(t.kind==='fragment'&&t.stage<4)reward.append(mk('p','','集齊四片後永久生效。'));else reward.append(renderAbilityPresentation(t.abilityId,t.stage));
   const next=t.stage<4?readAcquisitionStatus(snap(),t.abilityId+'-'+(t.stage+1)):null;
   const actualNext=awardEntries.find(x=>x.target?.id===id)?.next;
   if(next)reward.append(mk('p','',next.missing.length?'下一階需求：'+next.requirements.map(q=>q.label+' '+q.actual+'／'+q.required).join('、'):'下一階能力條件已達成，可查看任務總覽。'));
   if(actualNext?.status==='available'&&actualNext?.contentConnected&&actualNext.taskId&&onNextTarget)button('追蹤下一階',()=>onNextTarget(actualNext.taskId),reward);
   area.append(reward);
  }
  if(grants.size)consumeAwards([...grants.keys()]);
  if(r?.correct!=null||r?.result?.correct!=null){const q=r.result??r;area.append(mk('p','',`答對 ${q.correct}／${q.total??10} 題`));}
  if(v?.kind==='offcampus'||type==='offcampus'||type==='off-campus'){
   area.append(mk('p','',success?'本關成果已結算。':'本次挑戰未扣除校外突破次數。'));
   const next=button(success?'挑戰下一關':'重新挑戰',()=>startAndDraw());
   const remaining=mk('p','exploration-activity-note');area.append(remaining);
   refreshEntry=()=>{const offer=offCampusOffer(snap());next.hidden=!offer.available;remaining.textContent=offer.text;};refreshEntry();
  }else{
   area.append(mk('p','',success?'本次成果已保存。':'本次失敗不扣額度，可重新挑戰。'));
   if(type.startsWith('task-')&&ctx.taskId&&ctx.taskLabel){
    const points=Object.values(snap()?.tasks?.[ctx.taskId]?.points??{}),done=points.filter(p=>p.status==='completed').length;
    area.append(mk('p','exploration-result-detail',ctx.taskLabel+'：'+done+'／'+points.length+(points.length&&done===points.length?'・所有支點已完成':'・可繼續其他支點')));
    if(success&&onNextAction)for(const next of resultInfo.nextActions??[]){
     const label=next.label??next.title??'下一目標';
     if(next.blockedReason||next.level==='clue'){area.append(mk('p','','下一目標：'+label+'・'+(next.blockedReason??next.clue??'請依線索探索')));continue;}
     button('前往：'+label,()=>onNextAction(next.key??next.actionKey??next));
    }
   }
   if(success!==true){const retry=button('重新挑戰',()=>startAndDraw());if(type.startsWith('task-')){attachQuotaBlock();refreshEntry=()=>{retry.disabled=snap().quotas.story.points===0};refreshEntry()}}
  }
  back();
 }
 let qKey='',qTimer=null,qSeconds=null;
 async function renderQuiz(v){
  const s=v?.presentation;if(!v?.activity||!s){if(seenActive){seenActive=false;showResult(v);}else if(!area.childElementCount)entry();return;}
  seenActive=true;
  const q=s.question;if(!q){showResult(v);return;}
  const key=`${v.activity.id}:${s.index}:${Boolean(s.review)}`;
  if(key===qKey){if(qTimer){qTimer.value=Math.max(0,s.remainingMs);qTimer.title=String(Math.ceil(s.remainingMs/1000))+'秒';if(qSeconds)qSeconds.textContent=Math.ceil(s.remainingMs/1000)+' 秒';}return;}
  qKey=key;reset();
  area.append(mk('h3','',`第 ${s.index+1}／${s.total} 題`),mk('p','exploration-activity-note',formalScope?(getWorldMap('academy-'+v.activity.payload.academyId).label.replace(/^\d+\s*/,'')+'問答'):(v.activity.payload.quizTheme??v.activity.payload.academyId)==='02'?'天文學院代表性測試題庫':'數學學院代表性測試題庫'));
  qTimer=mk('progress','exploration-time');qTimer.max=10000;qTimer.value=s.remainingMs;qTimer.setAttribute('aria-label','答題時間');qSeconds=mk('span','exploration-quiz-seconds',Math.ceil(s.remainingMs/1000)+' 秒');const timerRow=mk('div','exploration-quiz-time');timerRow.append(qTimer,qSeconds);area.append(timerRow,mk('p','exploration-quiz-prompt',q.prompt));
  if(q.diagram){const svg=mk('div','exploration-quiz-diagram');svg.append(quizDiagram(q.diagram));area.append(svg);}
  const options=mk('div','exploration-quiz-options');area.append(options);
  q.options.forEach((label,i)=>{const b=button(label,async()=>{await controller.quizAnswer(i,s.index);await renderQuiz(controller.getView());},options,false);b.dataset.option=i;b.disabled=Boolean(s.review);if(s.review?.correctIndex===i)b.classList.add('correct');if(s.review?.selectedIndex===i&&!s.review.correct)b.classList.add('wrong');});
  if(s.review){area.append(mk('p','exploration-review',`${s.review.timeout?'逾時':s.review.correct?'答對了':'答錯了'}。 ${s.review.explanation??''}`));button(s.index+1===s.total?'查看結果':'下一題',async()=>{await controller.quizNext(s.index);await renderQuiz(controller.getView());});}
  button('中止本次問答',cancel,foot,false);
 }
 let formalChallengeView=null,formalChallengeId=null,formalChallengeAudio=null;
 async function renderChallenge(v){
  const formalLevel=controller.getFormalLevel?.();
  if(formalLevel&&v?.activity){
   if(formalChallengeId===v.activity.id)return;
   seenActive=true;reset();formalChallengeId=v.activity.id;const mount=mk('div','exploration-formal-challenge');area.append(mount);
   const roster=await json('src/interaction/catalogue.json');if(disposed)return;
   const au=await sound('exploration-challenge');if(disposed){await au.dispose();return;}formalChallengeAudio=au;await au.audio.unlock();if(disposed)return;
   const sessionId=v.activity.id;
   formalChallengeView=mountLevel({container:mount,level:{...formalLevel,roster,formal:true},assetURL:asset,
    playSound:cue=>{const id={interaction:'AV-WOOD-CLICK',click:'AV-WOOD-CLICK',hit:'P-S04-a',error:'P-S14-a',miss:'P-S14-a'}[cue];if(id)void au.audio.playEffect(id);},
    onResult:result=>void run(async()=>{const settled=await controller.finishAuthorityChallenge(sessionId,result);if(disposed||settled.activity?.id===sessionId||settled.lastResult?.activity?.id!==sessionId)return;formalChallengeView?.dispose();formalChallengeView=null;formalChallengeId=null;if(!document.hidden)void au.audio.playEffect(result.success?'G04':'G05');showResult(controller.getView());}),
    onRetry:()=>true});
   button('暫時離開',cancel,foot,false);return;
  }
  const s=v?.presentation;if(!v?.activity||!s){if(seenActive){seenActive=false;showResult(v);}else if(!area.childElementCount)entry();return;}
  seenActive=true;reset();
  area.append(mk('h3','','燈陣翻轉'),mk('p','','點選任一燈格，翻轉自己及上下左右相鄰燈格；全部符合目標圖樣即完成。'),mk('p','exploration-activity-note','遺物學院・燈陣翻轉'));
  const boards=mk('div','exploration-boards');
  const board=(values,title,action)=>{const block=mk('div','');block.append(mk('h4','',title));const grid=mk('div','exploration-board');values.forEach((on,i)=>{const el=action?button('',async()=>{await controller.challengeAction({type:'toggle',index:i});await renderChallenge(controller.getView());},grid,false):mk('span','');if(!action){grid.append(el);el.dataset.target=i;el.setAttribute('aria-label',`目標方格 ${i+1}：${on?'亮':'暗'}`);el.setAttribute('data-lit',String(on));}el.classList.add('exploration-cell');if(on)el.classList.add('lit');if(action){el.dataset.cell=i;el.setAttribute('aria-label',`方格 ${i+1}`);el.setAttribute('aria-pressed',String(on));}});block.append(grid);return block;};
  boards.append(board(s.target,'目標圖樣',false),board(s.cells,'你的圖樣',true));area.append(boards);
  button('暫時離開',cancel,foot,false);
 }
 let storyView=null,storyHost=null,catalog=null;
 async function renderNarrative(v){
  const s=v?.presentation;if(!v?.activity||!s){storyView?.dispose();storyView=null;if(seenActive){seenActive=false;showResult(v);}else entry();return;}
  seenActive=true;
  if(!storyView){
   reset();storyHost=mk('div','exploration-story');area.append(storyHost);
   catalog=await loadStoryCatalog({repoBase,assetBase,signal:abort.signal});
   if(disposed)return;
   const nextView=await createStorySceneView({container:storyHost,repoBase,assetBase,catalog,formal:sharedControls,onExit:sharedControls?()=>run(cancel):undefined,signal:abort.signal,onAdvance:()=>run(async()=>{const current=controller.getView()?.presentation;if(!current)return;await controller.narrativeNext(current.index);await renderNarrative(controller.getView());}),onError:e=>announce(playerMessage(e))});
   if(disposed){nextView.dispose();return;}storyView=nextView;
   if(!sharedControls)button('暫時離開',cancel,foot,false);
  }
  if(disposed)return;
  const p=s.paragraphs[s.index],npcs=(p.visibleNpcIndices??[]).map(i=>s.npcIds?.[i]??[...catalog.characters.values()].find(x=>x.name===s.npcNames[i])?.id).filter(Boolean);
  const speakerId=p.speakerIndex==null?null:s.npcIds?.[p.speakerIndex]??[...catalog.characters.values()].find(x=>x.name===s.npcNames[p.speakerIndex])?.id??null;
  await storyView.show({sceneId:s.sceneId,npcIds:npcs,speakerId,text:p.text},{storyName:ctx.taskLabel??'任務劇情',levelType:'N',phase:'narrative',nextLabel:s.index===s.paragraphs.length-1?'完成劇情':'繼續'});
 }
 let contestScene=null,contestAudio=null,contestPrefsUnsub=null;
 async function sound(ownerId){
  const [music,sounds]=await Promise.allSettled([json('assets/music/music-index.json'),json('assets/sound-effects/sound-index.json')]);
  const musicIndex=music.status==='fulfilled'?music.value:{tracks:[]},soundIndex=sounds.status==='fulfilled'?sounds.value:{sounds:[]};
  if(disposed)throw Error('活動已離開');
  if(music.status==='rejected'||sounds.status==='rejected')announce('音訊素材未能載入，不影響本次活動。');
  const prefs=presentationPreferences(),apply=(audio,p)=>{audio.setMusicVolume(p.music/100);audio.setSfxVolume(p.sfx/100);audio.setMuted(p.muted);};
  const p=prefs.get(),audio=createAudioEngine({ownerId,musicIndex,soundIndex,assetURL:asset,settings:{musicVolume:p.music/100,sfxVolume:p.sfx/100,muted:p.muted}});
  const unsubscribe=prefs.subscribe?.(v=>apply(audio,v));
  return {audio,musicIndex,dispose:()=>{unsubscribe?.();return audio.dispose({fadeSeconds:.12});}};
 }
 function waitVisible(ms,frame=()=>{}){
  return new Promise(resolve=>{let elapsed=0,last=null,epoch=visibilitySerial;
   const finish=ok=>{visibilityWaiters.delete(finish);resolve(ok)};
   visibilityWaiters.add(finish);
   const paint=t=>{if(disposed){finish(false);return;}if(epoch!==visibilitySerial){last=null;epoch=visibilitySerial;}if(document.hidden)last=null;else{if(last!=null)elapsed+=Math.min(100,t-last);last=t;frame(Math.min(1,elapsed/ms));}if(elapsed>=ms){finish(true);return;}raf=requestAnimationFrame(paint);};raf=requestAnimationFrame(paint);
  });
 }
 async function playContest(v){
  if(!v?.activity)return;
  seenActive=true;reset();
  const id=v.activity.id,payload=v.activity.payload,r=payload.result;const event=OFFICIAL_CONTESTS.find(e=>String(e.id)===String(payload.contestId))??OFFICIAL_CONTESTS[0];
  const h=mk('h3','contest-event-title',event.name),line=mk('p','contest-round-line','海選結果確認中…'),stage=mk('canvas','exploration-contest-canvas');stage.width=stage.height=900;stage.setAttribute('aria-label','競賽演出');
  const table=mk('div','exploration-contest-stats');event.axes.forEach((axis,i)=>table.append(mk('span','',axis+' '+fmt(Array.isArray(r.stats)?r.stats[i]:r.stats?.[axis]))));
  const rail=sharedControls?mk('section','contest-scene-rail'):null,presentation=rail?mk('div','contest-presentation'):null;
  if(rail){const visual=mk('div','contest-scene-visual');visual.append(stage);rail.append(h,line,table);presentation.append(visual,rail);area.append(presentation);}else area.append(h,line,stage,table);
  if(!r.qualified){stage.hidden=true;line.textContent='海選未通過；四項指定能力需各達 '+fmt(r.threshold)+'。';if(!await waitVisible(900))return;}
  else{
   const [raw,effectIndex]=await Promise.all([json('assets/contest/index.json'),json('assets/battle/effects/index.json')]);if(disposed)return;
   const au=await sound('exploration-contest');if(disposed){await au.dispose();return;}
   const index=normalizeContestIndex(raw);contestAudio=au.audio;contestPrefsUnsub=au.dispose;
   contestScene=new ContestScene({canvas:stage,index,assetURL:asset,effectIndex,onStatus:s=>{if(!disposed){const failed=(s.failures?.length??0)+(s.missing?.length??0)+(s.colorErrors?.length??0);if(failed)announce('部分競賽素材尚未載入（'+failed+'項）。');}}});
   const seed=Array.from(id).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,1);
   const player=makeAppearance({index,event,sex:ctx.gender==='female'?'F':'M',player:true,seed}),used=[];
   const track=chooseContestTrack(au.musicIndex,event.artId);
   await contestAudio.unlock();if(disposed)return;if(track){void contestAudio.playTrack(track,{loop:true});if(document.hidden)contestAudio.pause();}
   for(const [i,round] of (r.rounds??[]).entries()){
    if(disposed)return;
    line.textContent=round.label??['八強賽','四強賽','冠亞賽'][i];
    const opponent=makeAppearance({index,event,player:false,seed:seed+i+1,used});if(opponent.headId)used.push(opponent.headId);
    if(!await contestScene.prepare({event,player,opponent})){if(disposed)return;throw Error('競賽場景載入失敗，重新進入可恢復原比賽。');}if(disposed)return;
    // A small ambient tint derived once from the already rendered square.
    // No additional image request, canvas, crop or redraw loop; the square
    // remains the only scene image and both characters remain fully visible.
    if(i===0&&presentation){try{const art=stage.getContext('2d'),samples=[[.12,.12],[.88,.12],[.12,.88],[.88,.88],[.5,.2]].map(([x,y])=>art.getImageData(Math.floor(x*stage.width),Math.floor(y*stage.height),1,1).data);const tone=[0,1,2].map(c=>Math.round(samples.reduce((n,p)=>n+p[c],0)/samples.length));presentation.style.setProperty('--contest-ambient',tone.join(' '));}catch{/* Keep neutral CSS tint when the browser denies pixel reads. */}}
    if(event.artId==='12')contestScene.setRacePlan(chooseRacePlan({won:round.won,cosmeticKey:id+'|'+i,playerStats:r.stats,opponentStats:Array(4).fill(round.opponentRaw)}));
    let cue=false;
    if(!await waitVisible(4000,progress=>{contestScene.render(progress);if(progress>.22&&!cue){cue=true;const effect=CUES[event.artId];if(effect)void contestAudio.playEffect(effect,{priority:1});}}))return;
    contestScene.render(1,round.won?0:1);line.textContent=(round.label??'本輪')+(round.won?'・勝出':'・落敗')+`　${fmt(round.playerScore)}：${fmt(round.opponentScore)}`;
    if(!await waitVisible(900))return;
   }
  }
  if(disposed)return;await controller.finishLocked(id);if(disposed)return;if(contestAudio)void contestAudio.finishBattle(r.place===5?'win':'lose');
  root.dataset.phase='result';line.textContent='本次競賽已結算。';
  const summary=mk('section','exploration-contest-result');summary.dataset.contestResult='';
  const resultHead=mk('div','exploration-contest-result-head');
  if(r.place>1){const trophy=mk('img','exploration-trophy');trophy.alt=PLACE_LABELS[r.place];trophy.src=asset('assets/ui/icons/trophies/'+['top8','top4','runnerup','champion'][r.place-2]+'.webp');resultHead.append(trophy);}
  const resultTitle=mk('div');resultTitle.append(mk('h3','',PLACE_LABELS[r.place]??'競賽結束'),mk('p','exploration-activity-note','競賽成果已保存'));resultHead.append(resultTitle);summary.append(resultHead);
  const gains=Object.entries(r.rewards??{}).filter(([,n])=>n>0);
  if(gains.length){const rewards=mk('div','exploration-contest-rewards');for(const [key,n] of gains){const item=mk('div','exploration-contest-reward');item.append(mk('span','',key==='gold'?'金錢':key),mk('strong','','+'+fmt(n)));rewards.append(item);}summary.append(rewards);}
  else summary.append(mk('p','','本次沒有競賽獎勵。'));
  button('確認結果',async()=>{
   contestScene?.dispose();contestScene=null;await contestPrefsUnsub?.();contestPrefsUnsub=null;contestAudio=null;
   entry();
  },summary);if(rail)rail.append(summary);else area.insertBefore(summary,stage);
  if(sharedControls){area.scrollTop=0;}else summary.scrollIntoView({block:'start',behavior:'smooth'});
 }
 let battleRenderer=null,battleBridge=null,battleAudio=null,battleCleanup=null;
 async function playBattle(v){
  seenActive=true;reset();
  const payload=v.activity.payload;
  const goal=mk('p','',type==='task-battle'?'任務目標：擊倒 '+(taskPoint(payload)?.target??'指定數量')+' 名指定敵人':`校外第 ${payload.stage} 關`);
  const layout=sharedControls?mk('div','battle-presentation'):null,visualHost=layout?mk('div','battle-scene-visual'):area,rail=layout?mk('section','battle-scene-rail'):area;
  if(layout){layout.append(visualHost,rail);area.append(layout);goal.className='battle-scene-title';}rail.append(goal);
  taskBattlePeers=[];taskEnemyName='指定敵人';
  if(type==='task-battle')for(const [taskId,task] of Object.entries(snap()?.tasks??{}))for(const [pointId,p] of Object.entries(task.points??{})){
   if(taskId===payload.taskId&&pointId===payload.taskPointId)continue;
   if(p.kind==='battle'&&p.status==='entered'&&p.sceneId===payload.sceneId&&p.enemyId===payload.enemyId)taskBattlePeers.push({taskId,taskPointId:pointId});
  }
  const stage=mk('canvas','exploration-battle-canvas');stage.width=720;stage.height=720;stage.setAttribute('aria-label','戰鬥畫面');
  const liveStatus=createLiveBattleStatus(payload),hp=mk('progress','exploration-hp');hp.setAttribute('aria-label','生命值');if(layout){rail.append(liveStatus.root,hp);visualHost.append(stage);}else area.append(liveStatus.root,hp,stage);
  const [index,effectIndex]=await Promise.all([json('assets/battle/battle-index.json'),json('assets/battle/effects/index.json')]);if(disposed)return;
  const au=await sound('exploration-battle');if(disposed){await au.dispose();return;}
  battleAudio=au.audio;battleCleanup=au.dispose;
  const byId=new Map(index.assets.map(a=>[a.id,a]));
  // The formal player's currently worn gender/theme determines only the art.
  // The index is the existing 242-pose authority; no combat stats depend on it.
  const playerState=snap(),playerArt=formalScope||playerState.settings?.progressionFixture?index.assets.find(a=>a.path===appearancePortraitPath(playerState).replace(/-front\.webp$/,'-battle.webp')):byId.get('battle-player-00-'+ctx.gender);
  if(!playerArt)throw Error('目前玩家造型缺少正式戰鬥圖片');
  if(type==='task-battle'){taskEnemyName=byId.get(payload.enemyId)?.name??'指定敵人';const point=taskPoint(payload);goal.textContent='任務目標：擊倒 '+(point?.target??'指定數量')+' 名 '+taskEnemyName;}
  const visual=a=>{let row=a.kind==='player'?playerArt:byId.get(a.enemyId);if(!row&&a.enemyId){const n=String(a.enemyId).match(/(\d{1,2})$/);if(n)row=byId.get('battle-'+(a.kind==='boss'?'boss':'enemy')+'-'+n[1].padStart(2,'0'));}if(!row)return {};const out={image:row.path,name:row.name,shadow:row.shadow,locomotion:row.locomotion,floatingOffset:row.floating_offset,mirrorAllowed:row.mirror_allowed};if(row.anchor&&row.width&&row.height)out.anchor={x:row.anchor.x/row.width,y:row.anchor.y/row.height};if(row.visible_bbox&&row.width&&row.height){const [x1,y1,x2,y2]=row.visible_bbox;out.visibleBounds={x:x1/row.width,y:y1/row.height,width:(x2-x1)/row.width,height:(y2-y1)/row.height};}return out;};
  battleRenderer=new BattlePresentation(stage,{speed:1,quality:'standard',autoStart:false,assetResolver:asset,shakeStrength:presentationPreferences().get().shake});
  battleRenderer.setProfiles(presentationProfiles);battleRenderer.setVisualManifest(effectIndex);
  battleBridge=createPresentationBridge({renderer:battleRenderer,audio:battleAudio,actorVisualResolver:visual,onError:e=>announce(playerMessage(e))});
  await battleAudio.unlock();if(disposed)return;const initialSnap=v.presentation;
  const background=v.battleBackground??v.background??'assets/battle/backgrounds/01.webp';
  // Most encounters start with no spawned enemies. Preload the distinct
  // legal roster images before advancing the clock so even a t=0 / one-hit
  // death still has its real sprite available for the defeat presentation.
  const rosterImages=(v.battleEnemyIds??[]).map(id=>{const path=byId.get(id)?.path;if(!path)throw Error('戰場敵人缺少正式圖片：'+id);return path;});
  const required=[background,playerArt.path,...rosterImages,...(initialSnap?.actors??[]).map(a=>visual(a).image)].filter(Boolean);
  await battleRenderer.preloadSceneAssets([...new Set(required)]);if(disposed)return;
  battleBridge.beginBattle(initialSnap?.kind==='boss'?'boss':'general',{background,snapshot:initialSnap});if(document.hidden)battleAudio.pause();
  const draw=(next,dt)=>{const batch=next.battleBatch??next.batch;const s=batch?.snapshot??next.presentation;if(!s)return;battleBridge.consume(batch?.events??[],s,{realDeltaSeconds:dt/1000});hp.max=s.playerMaxHp??s.actors?.find(a=>a.kind==='player')?.maxHp??Math.max(1,s.playerHp);hp.value=Math.max(0,s.playerHp);liveStatus.project(s);};
  draw(v,0);
  let last=null,stopped=false,epoch=visibilitySerial;
  if(type==='task-battle')button('暫時離開任務戰鬥',async()=>{stopped=true;cancelAnimationFrame(raf);await controller.interrupt();exit();},layout?rail:foot,false);
  const loop=async t=>{if(disposed||stopped)return;if(epoch!==visibilitySerial){last=null;epoch=visibilitySerial;}if(document.hidden){last=null;raf=requestAnimationFrame(loop);return;}if(last===null){last=t;raf=requestAnimationFrame(loop);return;}const dt=Math.min(100,t-last);last=t;
   try{const next=await controller.tickBattle(dt);if(disposed||stopped)return;const live=next?.activity??controller.getView()?.activity;draw(next??controller.getView(),dt);if(!live){localResult=result(next);await waitVisible(600);battleBridge?.dispose({preserveTerminalAudio:true});battleBridge=null;if(!disposed)showResult(next);return;}}catch(e){if(disposed||stopped)return;if(e?.message==='foreground command unavailable'&&(document.hidden||epoch!==visibilitySerial)){last=null;raf=requestAnimationFrame(loop);return;}announce(playerMessage(e));return;}raf=requestAnimationFrame(loop);};raf=requestAnimationFrame(loop);
 }
 async function draw(v=controller.getView()){
  if(type==='task-quiz')return renderQuiz(v);
  if(type==='task-challenge')return renderChallenge(v);
  if(type==='task-narrative')return renderNarrative(v);
  if(type==='contest'&&v.activity)return playContest(v);
  if(['offcampus','off-campus','taskBattle','task-battle'].includes(type)&&v.activity)return playBattle(v);
  entry();
 }
 async function startAndDraw(params=ctx){const prev=formalChallengeAudio,prevBattle=battleCleanup;formalChallengeAudio=null;battleCleanup=null;battleAudio=null;await Promise.allSettled([prev?.dispose(),prevBattle?.()]);if(disposed)return;localResult=null;seenActive=false;qKey='';await start(params);if(!disposed)onWorldMusicSuppressed(['contest','off-campus','task-battle'].includes(type));await draw();}
 function entry(){
  reset();root.dataset.phase='entry';let params=ctx;
  // Hall selection is an ordinary indoor function. Only actual specialized
  // gameplay takes the music owner; confirming a result restores this menu.
  if(type==='contest'||type==='off-campus')onWorldMusicSuppressed(false);
  // In the public exploration fixture, completing the publishing dialogue
  // accepts the task automatically. This is not a second acceptance prompt.
  // Engineering-only activity mounts lacking a taskId keep their direct path.
  const task=ctx.taskId?snap()?.tasks?.[ctx.taskId]:null;
  if(ctx.taskId&&ctx.opening&&!task?.accepted&&!Object.keys(task?.points??{}).length){
   const d=mk('div','exploration-opening');if(ctx.npcName)d.append(mk('strong','',ctx.npcName));d.append(mk('h3','',ctx.taskLabel??'任務'),mk('p','',ctx.opening));area.append(d);
   button('繼續',async()=>{await controller.acceptFixtureTask({taskId:ctx.taskId});entry();});
   back();return;
  }
  if(ctx.taskId&&ctx.taskLabel){
   const progress=Object.values(task?.points??{}),completed=progress.filter(p=>p.status==='completed').length;
   const d=mk('div','exploration-opening');d.append(mk('strong','',ctx.taskLabel),mk('p','',`已承接・已完成 ${completed}／${progress.length} 個支點`));area.append(d);
  }else if(ctx.dialogue){const d=mk('div','exploration-opening');if(ctx.npcName)d.append(mk('strong','',ctx.npcName));d.append(mk('p','',ctx.dialogue));area.append(d);}
  if(type==='contest'){
   let selected=ctx.contestId==null?String(OFFICIAL_CONTESTS.find(e=>{const q=contestEligibility(snap(),e.id);return q.qualified&&!q.used;})?.id??OFFICIAL_CONTESTS[0].id):String(ctx.contestId),signature='';
   const groups=mk('div','s12-contest-groups'),detail=mk('section','s12-contest-detail');
   const participate=button('參加競賽',()=>startAndDraw({...params,contestId:selected}));
   participate.hidden=true;
   const plan=button('規劃研習',()=>onPlanStudy?.({kind:'contest',id:selected}),detail,false);
   const describe=()=>{
    detail.replaceChildren();participate.hidden=true;
    const state=snap();if(!state||selected==null)return;
    const event=OFFICIAL_CONTESTS.find(e=>String(e.id)===selected),q=contestEligibility(state,selected);
    detail.append(mk('h3','',event.name),mk('p','',q.used?'今日已參賽':q.qualified?'符合參賽條件':'能力未達參賽條件'),mk('p','','四項能力各需 '+fmt(q.threshold)));
    const axes=mk('div','s12-contest-axes');
    event.axes.forEach((axis,i)=>{const n=mk('p','',axis+' '+fmt(q.stats[i])+'／'+fmt(q.threshold)+(q.stats[i]<q.threshold?' 未達':' 達成'));axes.append(n)});detail.append(axes);
    detail.append(mk('p','','競賽獎勵材料：'+MATERIALS[event.material].join('、')+'、金錢'));
    participate.hidden=q.used||!q.qualified;
    if(!q.qualified&&!q.used&&onPlanStudy)detail.append(plan);
   };
   area.append(mk('p','','每日每種競賽可參加一次。選擇一項競賽查看條件及獎勵。'),detail,groups);
   refreshEntry=()=>{
    const state=snap();if(!state)return;
    const nextSig=JSON.stringify([state.abilities,state.contest.used,state.contest.q,selected]);if(signature===nextSig)return;signature=nextSig;
    groups.replaceChildren();
    const records=OFFICIAL_CONTESTS.map(event=>({event,q:contestEligibility(state,event.id)}));
    for(const [key,title,predicate] of [['available','可參加',x=>!x.q.used&&x.q.qualified],['locked','能力不足',x=>!x.q.used&&!x.q.qualified],['used','今日已參加',x=>x.q.used]]){
     const group=mk('section','s12-contest-group'),list=mk('div','s12-contest-list'),entries=records.filter(predicate);group.dataset.contestGroup=key;
     group.append(mk('h3','',title+'（'+entries.length+'）'),list);
     for(const {event} of entries){const b=button(event.name,()=>{selected=String(event.id);refreshEntry();detail.scrollIntoView({block:'nearest'});},list,false);b.dataset.contestId=String(event.id);b.setAttribute('aria-pressed',String(selected===String(event.id)));}
     if(!entries.length)list.append(mk('p','','—'));groups.append(group);
    }
    describe();
   };refreshEntry();
  }else{
   const desc={'task-quiz':'十題四選一，每題10秒，至少答對六題通過。中止或離開分頁後將重新抽題。','task-challenge':ctx.taskId?'完成挑戰即可推進任務，失敗可免費重試。':'翻轉燈格以復原指定圖樣，成功後才扣故事額度。','task-narrative':'閱讀劇情至最後，即可推進任務。',offcampus:'挑戰尚未通過的下一關。失敗可免費重試。','off-campus':'挑戰尚未通過的下一關。失敗可免費重試。',taskBattle:'擊倒指定敵人，即可推進任務。','task-battle':'擊倒指定敵人，即可推進任務。'};
   area.append(mk('p','',desc[type]??'準備開始'));
   const launch=button('開始'+names[type],()=>startAndDraw(params));if(type.startsWith('task-')){attachQuotaBlock();refreshEntry=()=>{launch.disabled=snap()?.quotas?.story.points<=0};refreshEntry()}if(type==='off-campus'){const hint=mk('p','exploration-activity-note');area.append(hint);refreshEntry=()=>{const s=snap(),offer=offCampusOffer(s,{requireOwned:formalScope||s.settings?.progressionFixture});launch.hidden=!offer.available;hint.textContent=offer.text;};refreshEntry();}
  }
  back();
 }
 const visibility=()=>{visibilitySerial++;for(const audio of [contestAudio,battleAudio,formalChallengeAudio?.audio]){if(!audio)continue;if(document.hidden)void audio.pause();else void audio.resume();}};
 document.addEventListener('visibilitychange',visibility);
 cleanup=async()=>{formalChallengeView?.dispose();const challengeRelease=formalChallengeAudio?.dispose();formalChallengeAudio=null;document.removeEventListener('visibilitychange',visibility);for(const finish of [...visibilityWaiters])finish(false);storyView?.dispose();contestScene?.dispose();battleBridge?.dispose();await Promise.allSettled([contestPrefsUnsub?.(),battleCleanup?.(),challengeRelease]);};
 if(type==='task-quiz')poll=setInterval(()=>{if(!disposed&&!busy&&seenActive)void renderQuiz(controller.getView()).catch(e=>announce(playerMessage(e)));},150);
 if(initial?.activity){void run(()=>draw(initial));}else if(type==='task-narrative'&&ctx.taskId&&(ctx.taskPointId||ctx.pointId)&&!ctx.opening){void run(async()=>{try{await startAndDraw()}catch(e){entry();throw e}});}else entry();
 const disposeView=()=>{if(disposed)return;disposed=true;signal?.removeEventListener('abort',externalAbort);abort.abort();clearInterval(poll);cancelAnimationFrame(raf);quotaMeter?.dispose();quotaBlock?.dispose();const released=cleanup();root.remove();return released;};retire=disposeView;if(signal?.aborted){await disposeView();throw new DOMException('已取消活動載入','AbortError');}
 return {projectState:s=>{quotaMeter?.project(s);quotaBlock?.project(s);refreshEntry?.()},applyAudio(){const p=presentationPreferences().get();for(const a of [contestAudio,battleAudio,formalChallengeAudio?.audio]){a?.setMusicVolume(p.music/100);a?.setSfxVolume(p.sfx/100);a?.setMuted(p.muted)}},canLeave:()=>!busy,getStats:()=>({type,activity:controller.getView()?.activity?.id,seenActive,children:storyView?.getStats()??null,audio:(contestAudio??battleAudio)?.getStatus()??null,battle:battleBridge?.getStatus()??null}),dispose:disposeView};
}
