/* Exploration-only presentation. All outcomes and persistent mutations belong to the shared controller. */
import {createStudyWorkshop} from '../study/workshop.mjs';
import {OFFICIAL_CONTESTS,PLACE_LABELS} from '../contest/authority.mjs';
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

const mk=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
const names={'task-quiz':'問答','task-challenge':'挑戰','task-narrative':'劇情',study:'學院研習',contest:'校內競賽','task-battle':'任務戰鬥','off-campus':'校外戰鬥'};
const fmt=x=>Number.isFinite(x)?Number(x.toFixed(2)).toLocaleString('zh-TW'):'—';
export async function mountActivityView({container,service,controller,onExit=()=>{},onChange=()=>{},repoBase,assetBase,activityType,context={}}){
 const snap=()=>service.getSnapshot()?.state;
 const initial=controller.getView();
 const canonical=t=>({quiz:'task-quiz',challenge:'task-challenge',narrative:'task-narrative',offcampus:'off-campus',taskBattle:'task-battle'}[t]??t);
 let type=canonical(initial?.activity?.type??initial?.activity?.kind??activityType);
 let disposed=false,child=null,cleanup=()=>{},poll=null,raf=0,busy=false,localResult=null,seenActive=false,visibilitySerial=0;
 const abort=new AbortController();
 const asset=p=>new URL(p,assetBase||repoBase).href;
 const json=async p=>{const r=await fetch(new URL(p,repoBase),{signal:abort.signal});if(!r.ok)throw Error('無法讀取素材索引：'+r.status);return r.json();};
 const kind=type;
 const exit=()=>{if(!disposed)onExit();};
 const ctx={...context,academyId:context.academyId??'01',gender:context.gender??'male'};
 if(type==='study'){
  const saved=initial?.activity?.payload;
  const state=()=>{const s=snap(),a=s?.activity;const q=s?.quotas?.study,p=a?.type==='study'?a.payload:null;return {quota:q?.points??0,nextAt:q?.points<100?Date.now()+q.remainingMs:null,values:s?.abilities??{},pending:p?{id:a.id,academy:p.academyId,gender:p.gender,axes:p.axes,results:p.results}:null};};
  child=await createStudyWorkshop({container,repoBase,assetBase,isCurrent:()=>!disposed,integration:{state,academy:saved?.academyId??ctx.academyId,gender:saved?.gender??ctx.gender,begin:s=>controller.start('study',{academyId:s.academy,gender:s.gender,count:s.count}),settle:id=>controller.finishLocked(id),exit}});
  return {getStats:()=>child.getStats(),dispose(){disposed=true;abort.abort();return child?.dispose();}};
 }
 const root=mk('section','exploration-activity');root.dataset.activity=type;
 const head=mk('header','exploration-activity-head');head.append(mk('div','exploration-activity-kicker','萬道學園・探索世界'),mk('h2','',names[type]??type),mk('p','exploration-activity-note','隔離試玩：以正式規格及代表性資料驗證活動，不發放正式遊戲成果。'));
 const area=mk('div','exploration-activity-main'),foot=mk('div','exploration-activity-actions'),message=mk('output','exploration-activity-message');message.setAttribute('aria-live','polite');
 root.append(head,area,message,foot);container.replaceChildren(root);
 function announce(t){message.textContent=t??'';}
 function button(label,fn,target=foot,primary=true){
  const b=mk('button',primary?'primary-button':'secondary-button',label);b.type='button';
  b.addEventListener('click',()=>{if(disposed||busy)return;void run(fn);});target.append(b);return b;
 }
 async function run(fn){if(disposed||busy)return;busy=true;announce('');try{await fn();}catch(e){announce(e?.message??String(e));}finally{busy=false;}}
 const back=()=>button('返回探索',exit,foot,false);
 function reset(){area.replaceChildren();foot.replaceChildren();announce('');}
 function start(params=ctx){return controller.start(type,params);}
 async function cancel(){await controller.interrupt();exit();}
 function result(v){return v?.lastResult??localResult;}
 function showResult(v){
  reset();const r=result(v);const success=r?.success??r?.result?.success;
  const title=success===true?'完成！':success===false?'本次未通過':'本次活動已中止';
  area.append(mk('h3','',title));
  const battle=v?.battleBatch?.snapshot;
  if(battle)area.append(mk('p','exploration-result-detail',`戰鬥時間 ${fmt(battle.time)} 秒・擊倒 ${battle.counts?.killed??0} 名敵人・剩餘 HP ${fmt(battle.playerHp)}`));
  if(r?.correct!=null||r?.result?.correct!=null){const q=r.result??r;area.append(mk('p','',`答對 ${q.correct}／${q.total??10} 題`));}
  if(v?.kind==='offcampus'||type==='offcampus'||type==='off-campus'){
   area.append(mk('p','',success?'本關成果已結算。':'本次挑戰未扣除校外突破次數。'));
   if(success&&snap()?.battle?.successesToday<10&&snap()?.battle?.cleared<200)button('挑戰下一關',()=>startAndDraw());
  }else area.append(mk('p','',success?'本次成果已在探索試玩中結算。':'本次失敗不扣額度，可重新挑戰。'));
  if(success!==true)button('重新挑戰',()=>startAndDraw());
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
  area.append(mk('h3','',`第 ${s.index+1}／${s.total} 題`),mk('p','exploration-activity-note',v.activity.payload.quizTheme==='02'?'天文學院代表性測試題庫':'數學學院代表性測試題庫'));
  qTimer=mk('progress','exploration-time');qTimer.max=10000;qTimer.value=s.remainingMs;qTimer.setAttribute('aria-label','答題時間');qSeconds=mk('span','exploration-quiz-seconds',Math.ceil(s.remainingMs/1000)+' 秒');const timerRow=mk('div','exploration-quiz-time');timerRow.append(qTimer,qSeconds);area.append(timerRow,mk('p','exploration-quiz-prompt',q.prompt));
  if(q.diagram){const svg=mk('div','exploration-quiz-diagram');svg.append(quizDiagram(q.diagram));area.append(svg);}
  const options=mk('div','exploration-quiz-options');area.append(options);
  q.options.forEach((label,i)=>{const b=button(label,async()=>{await controller.quizAnswer(i,s.index);await renderQuiz(controller.getView());},options,false);b.dataset.option=i;b.disabled=Boolean(s.review);if(s.review?.correctIndex===i)b.classList.add('correct');if(s.review?.selectedIndex===i&&!s.review.correct)b.classList.add('wrong');});
  if(s.review){area.append(mk('p','exploration-review',`${s.review.timeout?'逾時':s.review.correct?'答對了':'答錯了'}。 ${s.review.explanation??''}`));button(s.index+1===s.total?'查看結果':'下一題',async()=>{await controller.quizNext(s.index);await renderQuiz(controller.getView());});}
  button('中止本次問答',cancel,foot,false);
 }
 async function renderChallenge(v){
  const s=v?.presentation;if(!v?.activity||!s){if(seenActive){seenActive=false;showResult(v);}else if(!area.childElementCount)entry();return;}
  seenActive=true;reset();
  area.append(mk('h3','','燈陣翻轉'),mk('p','','點選任一燈格，翻轉自己及上下左右相鄰燈格；全部符合目標圖樣即完成。'),mk('p','exploration-activity-note','遺物學院既有代表性題材（隔離跨院試玩）。'));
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
   storyView=await createStorySceneView({container:storyHost,repoBase,assetBase,catalog,signal:abort.signal,onAdvance:()=>run(async()=>{const current=controller.getView()?.presentation;if(!current)return;await controller.narrativeNext(current.index);await renderNarrative(controller.getView());}),onError:e=>announce(e.message)});
   button('暫時離開',cancel,foot,false);
  }
  if(disposed)return;
  const p=s.paragraphs[s.index],npcs=(p.visibleNpcIndices??[]).map(i=>[...catalog.characters.values()].find(x=>x.name===s.npcNames[i])?.id).filter(Boolean);
  const speakerId=p.speakerIndex==null?null:[...catalog.characters.values()].find(x=>x.name===s.npcNames[p.speakerIndex])?.id??null;
  await storyView.show({sceneId:s.sceneId,npcIds:npcs,speakerId,text:p.text},{storyName:'代表性劇情',levelType:'N',phase:'narrative',nextLabel:s.index===s.paragraphs.length-1?'完成劇情':'繼續'});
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
  return {audio,musicIndex,dispose:()=>{unsubscribe?.();audio.dispose({fadeSeconds:.12});}};
 }
 function waitVisible(ms,frame=()=>{}){
  return new Promise(resolve=>{let elapsed=0,last=null,epoch=visibilitySerial;const paint=t=>{if(disposed){resolve(false);return;}if(epoch!==visibilitySerial){last=null;epoch=visibilitySerial;}if(document.hidden)last=null;else{if(last!=null)elapsed+=Math.min(100,t-last);last=t;frame(Math.min(1,elapsed/ms));}if(elapsed>=ms){resolve(true);return;}raf=requestAnimationFrame(paint);};raf=requestAnimationFrame(paint);});
 }
 async function playContest(v){
  if(!v?.activity)return;
  seenActive=true;reset();
  const id=v.activity.id,payload=v.activity.payload,r=payload.result;const event=OFFICIAL_CONTESTS.find(e=>String(e.id)===String(payload.contestId))??OFFICIAL_CONTESTS[0];
  const h=mk('h3','',event.name),line=mk('p','','海選結果確認中…'),stage=mk('canvas','exploration-contest-canvas');stage.width=720;stage.height=480;stage.setAttribute('aria-label','競賽演出');area.append(h,line,stage);
  const table=mk('div','exploration-contest-stats');event.axes.forEach((axis,i)=>table.append(mk('span','',axis+' '+fmt(Array.isArray(r.stats)?r.stats[i]:r.stats?.[axis]))));area.append(table);
  if(!r.qualified){stage.hidden=true;line.textContent='海選未通過；四項指定能力需各達 '+fmt(r.threshold)+'。';if(!await waitVisible(900))return;}
  else{
   const [raw,effectIndex,au]=await Promise.all([json('assets/contest/index.json'),json('assets/battle/effects/index.json'),sound('exploration-contest')]);if(disposed){au.dispose();return;}
   const index=normalizeContestIndex(raw);contestAudio=au.audio;contestPrefsUnsub=au.dispose;
   contestScene=new ContestScene({canvas:stage,index,assetURL:asset,effectIndex,onStatus:s=>{if(!disposed){const failed=(s.failures?.length??0)+(s.missing?.length??0)+(s.colorErrors?.length??0);if(failed)announce('部分競賽素材尚未載入（'+failed+'項）。');}}});
   const seed=Array.from(id).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,1);
   const player=makeAppearance({index,event,sex:ctx.gender==='female'?'F':'M',player:true,seed}),used=[];
   const track=chooseContestTrack(au.musicIndex,event.artId);
   await contestAudio.unlock();if(track&&!disposed)void contestAudio.playTrack(track,{loop:true});
   for(const [i,round] of (r.rounds??[]).entries()){
    if(disposed)return;
    line.textContent=round.label??['八強賽','四強賽','冠亞賽'][i];
    const opponent=makeAppearance({index,event,player:false,seed:seed+i+1,used});if(opponent.headId)used.push(opponent.headId);
    if(!await contestScene.prepare({event,player,opponent}))throw Error('競賽場景載入失敗，重新進入可恢復原比賽。');
    if(event.artId==='12')contestScene.setRacePlan(chooseRacePlan({won:round.won,cosmeticKey:id+'|'+i,playerStats:r.stats,opponentStats:Array(4).fill(round.opponentRaw)}));
    let cue=false;
    if(!await waitVisible(4000,progress=>{contestScene.render(progress);if(progress>.22&&!cue){cue=true;const effect=CUES[event.artId];if(effect)void contestAudio.playEffect(effect,{priority:1});}}))return;
    contestScene.render(1,round.won?0:1);line.textContent=(round.label??'本輪')+(round.won?'・勝出':'・落敗')+`　${fmt(round.playerScore)}：${fmt(round.opponentScore)}`;
    if(!await waitVisible(900))return;
   }
   void contestAudio.finishBattle(r.place===5?'win':'lose');
  }
  if(disposed)return;await controller.finishLocked(id);
  line.textContent=PLACE_LABELS[r.place]??'競賽結束';
  if(r.place>1){const trophy=mk('img','exploration-trophy');trophy.alt=PLACE_LABELS[r.place];trophy.src=asset('assets/ui/icons/trophies/'+['top8','top4','runnerup','champion'][r.place-2]+'.webp');area.append(trophy);}
  const gains=Object.entries(r.rewards??{}).filter(([,n])=>n>0).map(([key,n])=>(key==='gold'?'金錢':key)+' '+fmt(n));
  area.append(mk('p','exploration-result-detail',gains.length?'隔離試玩收益：'+gains.join('、'):'本次沒有競賽獎勵。'),mk('p','','本次競賽已結算。'));back();
 }
 let battleRenderer=null,battleBridge=null,battleAudio=null,battleCleanup=null;
 async function playBattle(v){
  seenActive=true;reset();
  area.append(mk('p','',type==='task-battle'?'任務目標：擊倒5名指定敵人・固定1倍速；使用隔離的代表性養成配置。':`校外第 ${v.activity.payload.stage} 關・固定1倍速；使用隔離的代表性養成配置。`));
  const stage=mk('canvas','exploration-battle-canvas');stage.width=720;stage.height=720;stage.setAttribute('aria-label','戰鬥畫面');
  const status=mk('p',''),hp=mk('progress','exploration-hp');hp.setAttribute('aria-label','生命值');area.append(status,hp,stage);
  const [index,effectIndex,au]=await Promise.all([json('assets/battle/battle-index.json'),json('assets/battle/effects/index.json'),sound('exploration-battle')]);if(disposed){au.dispose();return;}
  battleAudio=au.audio;battleCleanup=au.dispose;
  const byId=new Map(index.assets.map(a=>[a.id,a]));
  const visual=a=>{let row=a.kind==='player'?byId.get('battle-player-00-'+ctx.gender):byId.get(a.enemyId);if(!row&&a.enemyId){const n=String(a.enemyId).match(/(\d{1,2})$/);if(n)row=byId.get('battle-'+(a.kind==='boss'?'boss':'enemy')+'-'+n[1].padStart(2,'0'));}if(!row)return {};const out={image:row.path,name:row.name,shadow:row.shadow,locomotion:row.locomotion,floatingOffset:row.floating_offset,mirrorAllowed:row.mirror_allowed};if(row.anchor&&row.width&&row.height)out.anchor={x:row.anchor.x/row.width,y:row.anchor.y/row.height};if(row.visible_bbox&&row.width&&row.height){const [x1,y1,x2,y2]=row.visible_bbox;out.visibleBounds={x:x1/row.width,y:y1/row.height,width:(x2-x1)/row.width,height:(y2-y1)/row.height};}return out;};
  battleRenderer=new BattlePresentation(stage,{speed:1,quality:'standard',autoStart:false,assetResolver:asset,shakeStrength:presentationPreferences().get().shake});
  battleRenderer.setProfiles(presentationProfiles);battleRenderer.setVisualManifest(effectIndex);
  battleBridge=createPresentationBridge({renderer:battleRenderer,audio:battleAudio,actorVisualResolver:visual,onError:e=>announce(e.message)});
  await battleAudio.unlock();const initialSnap=v.presentation;
  const background=v.battleBackground??v.background??'assets/battle/backgrounds/01.webp';
  const required=[background,byId.get('battle-player-00-'+ctx.gender)?.path,...(initialSnap?.actors??[]).map(a=>visual(a).image)].filter(Boolean);
  await battleRenderer.preloadSceneAssets([...new Set(required)]);if(disposed)return;
  battleBridge.beginBattle(initialSnap?.kind==='boss'?'boss':'general',{background,snapshot:initialSnap});
  const draw=(next,dt)=>{const batch=next.battleBatch??next.batch;const s=batch?.snapshot??next.presentation;if(!s)return;battleBridge.consume(batch?.events??[],s,{realDeltaSeconds:dt/1000});hp.max=s.playerMaxHp??s.actors?.find(a=>a.kind==='player')?.maxHp??Math.max(1,s.playerHp);hp.value=Math.max(0,s.playerHp);status.textContent=`戰鬥 ${fmt(s.time)} 秒 ・ 擊倒 ${s.counts?.killed??s.killed??0}／${s.counts?.planned??'—'} ・ HP ${fmt(s.playerHp)}`;};
  draw(v,0);
  let last=null,stopped=false,epoch=visibilitySerial;
  if(type==='task-battle')button('暫時離開任務戰鬥',async()=>{stopped=true;cancelAnimationFrame(raf);await controller.interrupt();exit();},foot,false);
  const loop=async t=>{if(disposed||stopped)return;if(epoch!==visibilitySerial){last=null;epoch=visibilitySerial;}if(document.hidden){last=null;raf=requestAnimationFrame(loop);return;}if(last===null){last=t;raf=requestAnimationFrame(loop);return;}const dt=Math.min(100,t-last);last=t;
   try{const next=await controller.tickBattle(dt);if(disposed||stopped)return;const live=next?.activity??controller.getView()?.activity;draw(next??controller.getView(),dt);if(!live){localResult=result(next);await waitVisible(600);battleBridge?.dispose();battleCleanup?.();battleBridge=null;battleCleanup=null;if(!disposed)showResult(next);return;}}catch(e){announce(e.message);return;}raf=requestAnimationFrame(loop);};raf=requestAnimationFrame(loop);
 }
 async function draw(v=controller.getView()){
  if(type==='task-quiz')return renderQuiz(v);
  if(type==='task-challenge')return renderChallenge(v);
  if(type==='task-narrative')return renderNarrative(v);
  if(type==='contest'&&v.activity)return playContest(v);
  if(['offcampus','off-campus','taskBattle','task-battle'].includes(type)&&v.activity)return playBattle(v);
  entry();
 }
 async function startAndDraw(params=ctx){localResult=null;seenActive=false;qKey='';await start(params);await draw();}
 function entry(){
  reset();let params=ctx;
  if(ctx.dialogue){const d=mk('div','exploration-opening');if(ctx.npcName)d.append(mk('strong','',ctx.npcName));d.append(mk('p','',ctx.dialogue));area.append(d);}
  if(type==='contest'){
   const select=mk('select','exploration-contest-select');select.setAttribute('aria-label','選擇競賽');
   OFFICIAL_CONTESTS.forEach(e=>{const o=mk('option','',e.name);o.value=String(e.id);select.append(o);});
   if(ctx.contestId!=null)select.value=String(ctx.contestId);
   area.append(mk('p','','依目前研習能力及今日參賽資格挑戰，結果於入場後鎖定。'),select);
   button('參加競賽',()=>startAndDraw({...params,contestId:select.value}));
  }else{
   const desc={'task-quiz':'十題四選一，每題10秒，至少答對六題通過。中止或離開分頁後將重新抽題。','task-challenge':'翻轉燈格以復原指定圖樣，依正式挑戰核心判定成功後才扣故事額度。','task-narrative':'體驗現有共用劇情演出。完成整段才保存成果。',offcampus:'隔離代表性參戰配置，以既有正式戰鬥引擎驗證每日突破及生命週期。','off-campus':'隔離代表性參戰配置，以既有正式戰鬥引擎驗證每日突破及生命週期。',taskBattle:'依實際戰鬥結果驗證任務支點及同步結算。','task-battle':'依實際戰鬥結果驗證任務支點及同步結算。'};
   area.append(mk('p','',desc[type]??'準備開始'));
   button('開始'+names[type],()=>startAndDraw(params));
  }
  back();
 }
 const visibility=()=>{visibilitySerial++;for(const audio of [contestAudio,battleAudio]){if(!audio)continue;if(document.hidden)void audio.pause();else void audio.resume();}};
 document.addEventListener('visibilitychange',visibility);
 cleanup=()=>{document.removeEventListener('visibilitychange',visibility);storyView?.dispose();contestScene?.dispose();contestPrefsUnsub?.();battleBridge?.dispose();battleCleanup?.();};
 if(type==='task-quiz')poll=setInterval(()=>{if(!disposed&&!busy&&seenActive)void renderQuiz(controller.getView()).catch(e=>announce(e.message));},150);
 if(initial?.activity){void run(()=>draw(initial));}else entry();
 return {getStats:()=>({type,activity:controller.getView()?.activity?.id,seenActive,children:storyView?.getStats()??null,audio:(contestAudio??battleAudio)?.getStatus()??null,battle:battleBridge?.getStatus()??null}),dispose(){if(disposed)return;disposed=true;abort.abort();clearInterval(poll);cancelAnimationFrame(raf);cleanup();root.remove();}};
}
