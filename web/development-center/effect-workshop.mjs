// Dynamic skill catalogue. Playback is presentation-only; formal resources and
// the shared renderer/audio engine remain the sole source for sights and sounds.
import {BattlePresentation} from '../../src/battle/presentation/renderer.mjs';
import {profiles} from '../../src/battle/presentation/fixtures.mjs';
import {buildStudioFixture} from '../../src/battle/presentation/studio-fixture.mjs';
import {createAudioEngine} from '../../src/audio/audio-engine.mjs';
import {presentationPreferences} from '../../src/audio/preferences.mjs';
import {loadVisualPrototype,prototypeCoverage} from './prototype.mjs';
import {formalEffects,legalVariants,legalVariant,effectQueue,randomEffects,combinationLimit,createPlaybackTransport} from './effect-playback.mjs';

const formal=formalEffects(profiles),byID=new Map(profiles.map(p=>[p.id,p]));
const tiers=['I','II','III','IV'],systems=profiles.filter(p=>p.category==='system');
const isSystem=p=>p?.category==='system';
const ability=p=>p?.skillId||p?.id;
const school=p=>isSystem(p)?null:p?.id.slice(0,2);
const cnTier=t=>['一','二','三','四'][tiers.indexOf(t)]+'階';
const variantLabels={default:'標準',miss:'未命中',boss:'魔王／免疫',solo:'單一目標',wall:'邊界阻擋',earlyDeath:'召喚物提早退場',fullHp:'生命全滿'};
const modeNames={simultaneous:'同時發動',sequential:'依序發動',random:'隨機交錯'};
const scopeNames={single:'單一效果',tiers:'四階連播',school:'全院連播',all:'全校連播',combo:'組合特效'};
function el(tag,cls,text){const node=document.createElement(tag);if(cls)node.className=cls;if(text!=null)node.textContent=text;return node;}
function btn(text,action,cls='fx-btn',name){const b=el('button',cls,text);b.type='button';if(name)b.setAttribute('aria-label',name);b.onclick=action;return b;}
function pressed(node,on){node.setAttribute('aria-pressed',String(on));}
// A presentation-workshop preference only, separate from player saves and audio.
const randomCountKey='wandao.development-center.effects.random-count.v1';
function rememberedRandomCount(){
  try{const n=Number(globalThis.localStorage?.getItem(randomCountKey));if(Number.isInteger(n)&&n>=2&&n<=combinationLimit)return n;}catch{}
  return combinationLimit;
}
function rememberRandomCount(n){try{globalThis.localStorage?.setItem(randomCountKey,String(n));}catch{}}

export async function createEffectWorkshop({container,repoBase,assetBase=repoBase.href,isCurrent=()=>true,publicScenario=false,sharedControls=false}={}){
  const getJson=async p=>{const r=await fetch(new URL(p,repoBase));if(!r.ok)throw Error(p+' HTTP '+r.status);return r.json();};
  const assetURL=p=>typeof p==='string'&&!/^(https?:|blob:|data:)/i.test(p)?new URL(p.replace(/^\/+/,''),assetBase.endsWith('/')?assetBase:assetBase+'/').href:p;
  const [manifest,academyIndex,iconIndex,battleIndex,soundIndex,musicIndex]=await Promise.all([
    loadVisualPrototype(repoBase),getJson('world/academies/academy-index.json'),getJson('assets/ui/icons/icon-index.json'),getJson('assets/battle/battle-index.json'),getJson('assets/sound-effects/sound-index.json'),getJson('assets/music/music-index.json')
  ]);
  const academies=academyIndex.academies;
  const icons=new Map(iconIndex.items.filter(x=>x.type==='skill-icon'||x.type==='item-icon').map(x=>[x.abilitySourceKey+(x.tier?'|'+tiers[x.tier-1]:''),x]));
  const iconFor=p=>icons.get(ability(p)+(p.tier?'|'+p.tier:''));
  if(academies.length!==40||formal.length!==296||systems.length!==2||formal.some(p=>!iconFor(p)||iconFor(p).abilityName!==p.name))throw Error('正式學院／圖示／296效果索引不一致');
  const coverage=prototypeCoverage(manifest);
  if(formal.some(p=>!coverage.get(p.id)?.complete))throw Error('正式特效配置未完整接線');
  const preferences=presentationPreferences(),initial=preferences.get();
  if(!isCurrent())return null;
  const audio=createAudioEngine({ownerId:'effect-workshop',musicIndex,soundIndex,assetURL,settings:{musicVolume:initial.music/100,sfxVolume:initial.sfx/100,muted:initial.muted}});
  const assetGroups={};for(const a of battleIndex.assets)(assetGroups[a.type]??=[]).push(a);
  const defaultPlayer=assetGroups.player.find(a=>a.id==='battle-player-00-male')||assetGroups.player[0];
  const enemies=assetGroups.enemy;
  const background=assetGroups.background[0];
  const state={mode:'single',active:formal[0].id,school:academies[0].number,variant:'default',combo:[],randomCount:publicScenario?combinationLimit:rememberedRandomCount(),style:'simultaneous',scope:'single',loop:false,fixture:null,disposed:false,ready:false,audioCursor:0,audioEvents:[],clipToken:null,seed:314159,played:[],raf:null};

  container.replaceChildren();
  const root=el('section','fx-workshop');root.setAttribute('aria-label','動態技能圖鑑');
  root.innerHTML=`
    <header class="fx-header"><div><span class="eyebrow">BATTLE · EFFECT COLLECTION</span><h1>戰鬥特效工作室</h1></div><span class="fx-sealed">296 正式效果</span></header>
    <div class="fx-grid">
      <section class="fx-stage" aria-label="效果演出區">
        <div class="fx-now"><div><strong id="fx-current-title">載入效果</strong><small id="fx-current-school"></small></div><span id="fx-play-status" role="status">準備播放</span></div>
        <div class="fx-field"><canvas id="battle-canvas" width="700" height="700" aria-label="標準戰鬥特效場景"></canvas><div class="fx-loading" id="fx-loading" hidden>載入正式素材…</div></div>
        <div class="fx-timeline"><span id="fx-time">0.0 秒</span><progress id="fx-progress" max="1" value="0" aria-label="效果播放進度"></progress><span id="fx-sequence"></span></div>
        <div class="fx-transport" id="fx-transport"></div>
        <div class="fx-volume"><label>音效 <input id="fx-sfx" type="range" min="0" max="100" aria-label="音效音量"><output id="fx-sfx-value"></output></label><button class="fx-btn" id="fx-mute" type="button">靜音</button></div>
        <p id="fx-message" class="fx-message" role="status">隔離演出 · 不計算實際勝負或玩家進度</p>
      </section>
      <section class="fx-control" aria-label="效果選擇區">
        <div class="fx-mode" aria-label="檢閱模式"></div>
        <div class="fx-school-row"></div>
        <div class="fx-school-panel" id="fx-academies" hidden aria-label="40院快速選擇"></div>
        <div class="fx-icons" id="fx-icons" aria-label="正式技能與道具"></div>
        <div class="fx-tier" id="fx-tiers" aria-label="技能階級"></div>
        <div class="fx-branches" id="fx-branches" aria-label="專屬演出分支" hidden></div>
        <p class="fx-description" id="fx-description"></p>
        <section class="fx-sequences" id="fx-sequences" aria-label="連播方式"></section>
        <section class="fx-combo" id="fx-combo" hidden aria-label="組合特效"></section>
        <div class="fx-systems" id="fx-systems" aria-label="系統演出樣本"></div>
      </section>
    </div>`;
  container.append(root);
  const $=id=>root.querySelector('#'+id),q=s=>root.querySelector(s);
  const renderer=new BattlePresentation($('battle-canvas'),{quality:'full',speed:1,damageMode:'off',shakeStrength:initial.shake,assetResolver:assetURL,autoStart:false});
  renderer.setProfiles(profiles);renderer.setVisualManifest(manifest);renderer.setVisualMode('rebuild');
  function decorateActor(actor){
    const kind=actor.kind;
    let a;
    if(kind==='player')a=defaultPlayer;
    else if(kind==='boss')a=assetGroups.boss[0];
    else if(kind==='enemy'){
      // Stable representative images by the standardized scene's slot, not the effect.
      const i=Number(String(actor.id).match(/(\d+)$/)?.[1]??0);
      const group=enemies.filter(e=>e.size_class===(actor.sizeClass||'medium'));
      a=group[(Math.max(i-1,0))%group.length]||enemies[(Math.max(i-1,0))%enemies.length];
    }
    if(!a)return {...actor};
    const r={...actor,image:a.path,name:a.name,sizeClass:a.size_class||actor.sizeClass,shadow:a.shadow,locomotion:a.locomotion,floatingOffset:a.floating_offset,mirrorAllowed:a.mirror_allowed};
    if(a.anchor&&a.width&&a.height)r.anchor={x:a.anchor.x/a.width,y:a.anchor.y/a.height};
    if(a.visible_bbox&&a.width&&a.height){const [x1,y1,x2,y2]=a.visible_bbox;r.visibleBounds={x:x1/a.width,y:y1/a.height,width:(x2-x1)/a.width,height:(y2-y1)/a.height};}
    return r;
  }
  function decorate(f){return {...f,scene:{...f.scene,background:background.path,actors:f.scene.actors.map(decorateActor)},events:f.events.map(e=>e.actor?{...e,actor:decorateActor(e.actor)}:{...e})};}
  function current(){return byID.get(state.active);}
  function unlock(){void audio.unlock();}
  function msg(text){$('fx-message').textContent=text;}
  function updateVolumes(){
    const p=preferences.get();$('fx-sfx').value=String(p.sfx);$('fx-sfx-value').textContent=p.sfx+'%';pressed($('fx-mute'),p.muted);$('fx-mute').textContent=p.muted?'取消靜音':'靜音';
    audio.setMusicVolume(p.music/100);audio.setSfxVolume(p.sfx/100);audio.setMuted(p.muted);renderer.setShakeStrength(p.shake);
  }
  $('fx-sfx').oninput=()=>{preferences.set({sfx:Number($('fx-sfx').value)});updateVolumes();};
  $('fx-mute').onclick=()=>{preferences.set({muted:!preferences.get().muted});updateVolumes();unlock();};
  updateVolumes();
  function syncActive(id){
    const p=byID.get(id);
    if(!p)return;
    if(state.active!==id)state.variant='default';
    state.active=id;state.school=school(p)||state.school;
  }
  function icon(p,cls='fx-icon'){
    const a=iconFor(p);if(!a)return el('span','fx-system-icon','✦');
    const img=el('img',cls);img.src=assetURL(a.path);img.alt='';img.loading='lazy';img.decoding='async';img.width=64;img.height=64;return img;
  }
  function rowChoice(p){
    const n=el('button','fx-ability');n.type='button';n.dataset.ability=ability(p);n.dataset.effectId=p.id;
    const active=ability(current())===ability(p);
    pressed(n,active);n.append(icon(p),el('span','fx-ability-name',p.name),el('small','fx-ability-kind',p.category==='item'?'道具':'技能'));
    n.onclick=()=>{
      const previous=current();const rank=ability(previous)===ability(p)?previous.tier:'I';
      selectEffect(p.category==='item'?p.id:(byID.get(ability(p)+'-'+rank)?.id||p.id));
    };
    return n;
  }
  function renderHeading(){
    if(state.mode==='combo'){
      $('fx-current-title').textContent='組合特效・'+state.combo.length+'項';
      $('fx-current-school').textContent=state.combo.length?modeNames[state.style]:'尚未選取效果';
    }else{
      const p=current(),academy=academies.find(a=>a.number===school(p));
      $('fx-current-title').textContent=p?.name+(p?.tier?'・'+cnTier(p.tier):'');
      $('fx-current-school').textContent=isSystem(p)?'系統演出':academy?.name||'';
    }
  }
  function renderSelection(){
    const p=current(),academy=academies.find(a=>a.number===state.school);
    const schoolName=academy?.name||'';
    $('fx-school-button').textContent=schoolName+' ▾';
    pressed($('fx-school-button'),!$('fx-academies').hidden);
    for(const b of $('fx-academies').children)pressed(b,b.dataset.school===state.school);
    const list=formal.filter(x=>school(x)===state.school&&(x.category==='item'||x.tier==='I'));
    $('fx-icons').replaceChildren(...list.map(rowChoice));
    // Show the selected rank's actual icon on the selected ability card.
    if(p?.tier&&school(p)===state.school){
      const b=[...$('fx-icons').children].find(x=>x.dataset.ability===ability(p));if(b)b.replaceChild(icon(p),b.firstChild);
    }
    const tierBox=$('fx-tiers');
    tierBox.hidden=!p?.tier;
    tierBox.replaceChildren(...(p?.tier?tiers.map(t=>{
      const b=btn(cnTier(t),()=>selectEffect(ability(p)+'-'+t),'fx-btn fx-tier-button');b.dataset.tier=t;pressed(b,t===p.tier);return b;
    }):[]));
    const vars=legalVariants(p),vb=$('fx-branches');vb.hidden=vars.length<=1||state.mode!=='single';
    vb.replaceChildren(...(vb.hidden?[]:vars.map(v=>{
      const b=btn(variantLabels[v]||v,()=>{state.variant=v;start('single');},'fx-btn fx-branch');b.dataset.variant=v;pressed(b,v===state.variant);return b;
    })));
    $('fx-description').textContent=p?.description||p?.motif||'';
    $('fx-sequences').hidden=state.mode!=='single';
    $('fx-combo').hidden=state.mode!=='combo';
    $('fx-systems').hidden=state.mode!=='single';
    $('fx-tier-sequence').disabled=!p?.tier;
    $('fx-school-sequence').disabled=isSystem(p);
    renderCombo();
  }
  function selectEffect(id){
    if(!byID.has(id))return;
    unlock();transport.stop();state.variant='default';syncActive(id);renderSelection();
    if(state.mode==='single')start('single');else msg('選好階級後即可加入組合。');
  }
  function changeSchool(number){
    const rows=formal.filter(p=>school(p)===number);
    if(rows.length){$('fx-academies').hidden=true;$('fx-school-button').setAttribute('aria-expanded','false');selectEffect(rows[0].id);}
  }
  function navigateSchool(delta){
    const i=academies.findIndex(x=>x.number===state.school),n=academies[(i+delta+academies.length)%academies.length];changeSchool(n.number);
  }
  function setMode(mode){
    if(state.mode===mode)return;
    unlock();transport.stop();state.mode=mode;state.scope=mode==='single'?'single':'combo';
    if(isSystem(current()))syncActive(formal.find(x=>school(x)===state.school).id);
    for(const b of q('.fx-mode').children)pressed(b,b.dataset.mode===mode);
    renderSelection();prev.hidden=next.hidden=mode!=='single';
    if(mode==='single')start('single');else msg('跨院挑選技能、階級和道具，建立自己的效果組合。');
  }
  for(const [mode,label] of [['single','單一特效'],['combo','組合特效']]){
    const b=btn(label,()=>setMode(mode),'fx-btn fx-mode-button');b.dataset.mode=mode;pressed(b,mode===state.mode);q('.fx-mode').append(b);
  }
  const prevSchool=btn('‹',()=>navigateSchool(-1),'fx-btn fx-arrow','上一院');prevSchool.id='fx-prev-school';
  const schoolButton=btn('',()=>{const box=$('fx-academies');box.hidden=!box.hidden;schoolButton.setAttribute('aria-expanded',String(!box.hidden));pressed(schoolButton,!box.hidden);},'fx-btn fx-school-button');schoolButton.id='fx-school-button';schoolButton.setAttribute('aria-controls','fx-academies');schoolButton.setAttribute('aria-expanded','false');
  const nextSchool=btn('›',()=>navigateSchool(1),'fx-btn fx-arrow','下一院');nextSchool.id='fx-next-school';
  q('.fx-school-row').append(prevSchool,schoolButton,nextSchool);
  for(const a of academies){const b=btn(a.name,()=>changeSchool(a.number),'fx-btn fx-academy');b.dataset.school=a.number;$('fx-academies').append(b);}
  const seq=$('fx-sequences');seq.append(el('strong','fx-label','連續檢閱'));
  for(const [scope,label,id] of [['tiers','四階連播','fx-tier-sequence'],['school','全院連播','fx-school-sequence'],['all','全校連播','fx-all-sequence']]){
    const b=btn(label,()=>start(scope),'fx-btn fx-sequence-button');b.id=id;b.dataset.scope=scope;seq.append(b);
  }
  $('fx-systems').append(el('span','fx-label','系統演出'));
  for(const p of systems){const b=btn(p.name,()=>selectEffect(p.id),'fx-btn');b.dataset.system=p.id;$('fx-systems').append(b);}
  const combo=$('fx-combo');
  combo.innerHTML='<div class="fx-combo-heading"><strong id="fx-combo-count">已選 0 / 8</strong><div id="fx-combo-actions"></div></div><div class="fx-random-row" aria-label="隨機組合數量"><div id="fx-random-count" class="fx-random-count" role="group" aria-label="選擇隨機組合項數"></div></div><div id="fx-combo-list" class="fx-combo-list"></div><div id="fx-combo-styles" class="fx-combo-styles"></div>';
  const add=btn('＋ 加入選取效果',()=>{
    if(state.combo.includes(state.active)||state.combo.length>=combinationLimit||isSystem(current()))return;
    transport.stop();state.combo.push(state.active);renderCombo();
  },'fx-btn fx-add');add.id='fx-add';
  const random=btn('隨機組合',()=>{transport.stop();state.combo=randomEffects(profiles,state.randomCount);renderCombo();msg('已建立隨機組合，按播放即可檢閱。');},'fx-btn');random.id='fx-random';
  const clear=btn('全部清除',()=>{transport.stop();state.combo=[];renderCombo();},'fx-btn');clear.id='fx-clear';
  $('fx-combo-actions').append(add,clear);
  for(let n=2;n<=combinationLimit;n++){
    const button=btn(String(n),()=>{
      state.randomCount=n;if(!publicScenario)rememberRandomCount(n);
      for(const b of $('fx-random-count').children)pressed(b,Number(b.dataset.randomCount)===n);
    },'fx-btn fx-count-button','隨機組合 '+n+' 項');
    button.dataset.randomCount=String(n);pressed(button,n===state.randomCount);$('fx-random-count').append(button);
  }
  q('.fx-random-row').append(random);
  for(const [style,name] of Object.entries(modeNames)){
    const b=btn(name,()=>{if(style!==state.style){transport.stop();state.style=style;renderCombo();}},'fx-btn');b.dataset.style=style;pressed(b,style===state.style);$('fx-combo-styles').append(b);
  }
  function renderCombo(){
    renderHeading();
    $('fx-combo-count').textContent='已選 '+state.combo.length+' / '+combinationLimit;
    const box=$('fx-combo-list');box.replaceChildren();
    if(!state.combo.length)box.append(el('span','fx-empty','尚未加入效果'));
    for(const id of state.combo){
      const p=byID.get(id),item=el('div','fx-combo-item');item.dataset.effectId=id;item.append(icon(p),el('span','',p.name+(p.tier?' '+cnTier(p.tier):'')));
      const remove=btn('×',()=>{transport.stop();state.combo=state.combo.filter(x=>x!==id);renderCombo();},'fx-remove','移除 '+p.name+(p.tier?' '+cnTier(p.tier):''));item.append(remove);box.append(item);
    }
    add.disabled=state.combo.length>=combinationLimit||state.combo.includes(state.active)||isSystem(current());
    clear.disabled=!state.combo.length;
    replay.disabled=state.mode==='combo'&&!state.combo.length;
    loop.disabled=state.mode==='combo'&&!state.combo.length;
    for(const b of $('fx-combo-styles').children)pressed(b,b.dataset.style===state.style);
    $('fx-play').disabled=state.mode==='combo'&&!state.combo.length;
  }
  const play=btn('▶ 播放',()=>start(state.mode==='combo'?'combo':'single'),'fx-btn fx-primary');play.id='fx-play';
  const pause=btn('Ⅱ 暫停',()=>{unlock();if(transport.getState().status==='paused')transport.resume();else transport.pause();},'fx-btn');pause.id='fx-pause';
  const replay=btn('↻ 重播',()=>{unlock();const previous=transport.getState().queue;const same=state.mode==='combo'&&previous.length===1&&previous[0].mode===state.style&&JSON.stringify(previous[0].ids)===JSON.stringify(state.combo);if(state.mode==='combo'&&!same)start('combo');else if(previous.length)void transport.replay();else start('single');},'fx-btn');replay.id='fx-replay';
  const loop=btn('循環',()=>{state.loop=!state.loop;transport.setLoop(state.loop);pressed(loop,state.loop);if(state.loop&&['idle','finished','error'].includes(transport.getState().status))start(state.mode==='combo'?'combo':'single');},'fx-btn');loop.id='fx-loop';pressed(loop,false);
  const stop=btn('■ 停止',()=>{transport.stop();msg('播放已停止。');},'fx-btn');stop.id='fx-stop';
  function neighbor(delta){const i=formal.findIndex(p=>p.id===state.active);selectEffect(formal[(Math.max(i,0)+delta+formal.length)%formal.length].id);}
  const prev=btn('‹ 上一個',()=>neighbor(-1),'fx-btn','上一個效果');prev.id='fx-prev-effect';
  const next=btn('下一個 ›',()=>neighbor(1),'fx-btn','下一個效果');next.id='fx-next-effect';
  $('fx-transport').append(prev,play,pause,replay,loop,stop,next);
  function start(scope){
    if(state.disposed)return;
    unlock();state.scope=scope;if(scope==='combo'&&state.style==='random')state.seed++;
    const queue=effectQueue(profiles,{scope,effectId:state.active,ids:state.combo,mode:state.style});
    if(!queue.length)return;
    msg('隔離展演 · 不計算實際勝負或玩家進度');
    void transport.start(queue,{loop:state.loop});
  }
  const transport=createPlaybackTransport({
    onChange(s){
      const busy=['loading','playing','paused'].includes(s.status);
      $('fx-play-status').textContent={loading:'載入中',playing:s.loop?'循環中':'播放中',paused:'暫停',finished:'播放完成',idle:'待播放',error:'載入失敗'}[s.status]||'';
      $('fx-loading').hidden=s.status!=='loading';
      pause.disabled=!busy;pause.textContent=s.status==='paused'?'▶ 繼續':'Ⅱ 暫停';stop.disabled=!busy;
      replay.disabled=state.mode==='combo'&&!state.combo.length;
      prev.hidden=next.hidden=state.mode!=='single';
      $('fx-sequence').textContent=state.mode==='single'&&s.step&&s.queue.length>1?scopeNames[state.scope]+' '+Math.max(1,s.index+1)+' / '+s.queue.length:'';
      if(s.step&&state.mode==='single'){
        syncActive(s.step.ids[0]);renderSelection();
      }
      renderHeading();
    },
    onStop({reason}){
      renderer.stop();audio.stop();state.clipToken=null;state.ready=false;state.audioEvents=[];state.audioCursor=0;
      if(reason!=='finished'){renderer.clear();renderer.render();}
    },
    onPause(){renderer.stop();audio.pause();},
    onResume(){renderer.start();void audio.resume();},
    onPlay:async(step,ctx)=>{
      // Each clip shares one canonical scene; the fixture builder owns all
      // hit locations, legal roles, trigger witnesses and timings.
      if(state.disposed||!ctx.isCurrent())return;
      const fixture=decorate(await buildStudioFixture(step.ids,{mode:step.mode,variant:step.ids.length===1?legalVariant(byID.get(step.ids[0]),state.variant):'default',seed:step.mode==='random'?state.seed:314159}));
      if(state.disposed||!ctx.isCurrent())return;
      state.fixture=fixture;state.clipToken=ctx.token;state.audioEvents=fixture.events.map((e,i)=>({...e,eventId:'preview-'+ctx.token+'-'+i})).sort((a,b)=>a.t-b.t);state.audioCursor=0;
      await renderer.setScene(fixture.scene);
      if(state.disposed||!ctx.isCurrent())return;
      renderer.preloadVisualEffects?.([...new Set([...step.ids,...fixture.events.map(e=>e.effectId).filter(Boolean)])]);
      if(state.disposed||!ctx.isCurrent())return;
      renderer.play(fixture.events,{duration:fixture.duration,loop:false});
      if(ctx.isPaused())renderer.stop();else renderer.start();
      state.ready=true;state.played.push(...step.ids);if(state.played.length>400)state.played.splice(0,state.played.length-400);
      if(fixture.fixtureNote)msg(fixture.fixtureNote);
    },
    onError(error){msg('播放失敗：'+error.message);console.error(error);}
  });
  function frame(){
    if(state.disposed)return;
    const s=transport.getState(),r=renderer.getStats();
    if(state.ready&&state.clipToken===s.token&&s.status==='playing'){
      while(state.audioCursor<state.audioEvents.length&&state.audioEvents[state.audioCursor].t<=r.time+1e-6){
        const e=state.audioEvents[state.audioCursor++];if(e.type!=='move')void audio.handleEvent(e);
      }
      if(r.completed)transport.complete(s.token);
    }
    $('fx-time').textContent=Math.min(r.time,r.duration).toFixed(1)+' / '+r.duration.toFixed(1)+' 秒';
    $('fx-progress').value=r.duration?Math.min(1,r.time/r.duration):0;
    state.raf=requestAnimationFrame(frame);
  }
  const onVisibility=()=>{if(document.hidden)transport.pause();};
  document.addEventListener('visibilitychange',onVisibility);
  $('fx-school-button').setAttribute('aria-expanded','false');renderSelection();
  state.raf=requestAnimationFrame(frame);
  // The initial visual preview may autoplay; browser audio starts after a user gesture.
  void transport.start(effectQueue(profiles,{effectId:state.active,scope:'single'}),{loop:false});
  return {
    applyAudio:updateVolumes,async dispose(){if(state.disposed)return;state.disposed=true;cancelAnimationFrame(state.raf);document.removeEventListener('visibilitychange',onVisibility);transport.stop();renderer.destroy();await audio.dispose();},
    getStats:()=>renderer.getStats(),getFixture:()=>state.fixture,getCoverage:()=>[...coverage.values()],
    getState:()=>({mode:state.mode,active:state.active,school:state.school,variant:state.variant,combo:[...state.combo],randomCount:state.randomCount,style:state.style,scope:state.scope,transport:transport.getState(),played:[...state.played],audio:audio.getStatus(),clipReady:state.ready})
  };
}
