// Candidate-only audition; shares audio engine and development-centre volume preferences.
// Selected IDs are local test preferences only, never an official music adoption or player save.
import {createAudioEngine} from '../../src/audio/audio-engine.mjs';
import {presentationPreferences} from '../../src/audio/preferences.mjs';
export const CONTEST_MUSIC_TEST_KEY='wandao.development-center.contest-music.v1';
const categories={light:'輕快・學園與一般競賽',heat:'熱血・競技與決賽'};
const el=(tag,cls='',text=null)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==null)n.textContent=text;return n;};
const button=(text,cls='secondary-button')=>{const b=el('button',cls,text);b.type='button';return b;};
const time=v=>{const n=Math.max(0,Math.floor(Number(v)||0));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');};
function getSelections(index){
 const def={...index.defaults};let saved={};try{saved=JSON.parse(localStorage.getItem(CONTEST_MUSIC_TEST_KEY)||'{}');}catch{}
 const selection={};
 for(const cat of Object.keys(categories)){
 const ids=index.pools['contest-'+cat]||[];
 selection[cat]=ids.includes(saved?.[cat])?saved[cat]:ids.includes(def[cat])?def[cat]:ids[0]||null;
 }
 return selection;
}
function setSelections(selections){try{localStorage.setItem(CONTEST_MUSIC_TEST_KEY,JSON.stringify(selections));}catch{}}
function external(href,text){const a=el('a','',text);a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;}
const stylesheet=`
.contest-music-shell{display:grid;gap:1rem;min-width:0}.contest-music-shell .music-panel{padding:1rem;border:1px solid var(--border,#37445a);border-radius:1rem;background:var(--panel,#172638);min-width:0}.contest-music-shell .music-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}.contest-music-shell h2,.contest-music-shell h3{margin:0 0 .65rem}.contest-music-shell .music-row{display:grid;gap:.45rem;padding:.9rem 0;border-top:1px solid var(--border,#3a4b62);overflow-wrap:anywhere}.contest-music-shell .music-row p{margin:0}.contest-music-shell .music-row[data-playing=true] .music-title{color:#eebc72}.contest-music-shell .music-row[data-picked=true]{border-left:3px solid #e1ba71;padding-left:.65rem}.contest-music-shell .music-title{font-size:1.02rem}.contest-music-shell .music-row small,.contest-music-shell .music-subtle{opacity:.8}.contest-music-shell .music-actions{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem}.contest-music-shell .music-control{display:grid;grid-template-columns:max-content minmax(80px,1fr) max-content;gap:.5rem;align-items:center}.contest-music-shell input[type=range]{width:100%;min-width:0}.contest-music-shell label{display:flex;gap:.4rem;align-items:center}.contest-music-shell .music-choice{padding:.65rem;border-radius:.6rem;background:rgba(120,140,160,.15);overflow-wrap:anywhere}.contest-music-shell a{color:inherit;text-decoration:underline}.contest-music-shell .music-status{min-height:1.4em}.contest-music-shell .music-scroll{min-width:0}
@media(max-width:760px){.contest-music-shell .music-grid{grid-template-columns:1fr}.contest-music-shell .music-panel{padding:.75rem}.contest-music-shell .music-actions>*{min-height:40px}.contest-music-shell .music-control{grid-template-columns:max-content minmax(50px,1fr) max-content}}
`;
export async function createContestMusicWorkshop({container,repoBase,assetBase,releaseInfo}={}){
 if(!container||!repoBase)throw new TypeError('contest music workshop requires container and repoBase');
 const shell=el('section','contest-music-shell'),loading=el('p','','讀取校內競賽候選音樂…');container.replaceChildren(shell);shell.append(loading);
 const res=await fetch(new URL('assets/music/contest-candidates/index.json',repoBase));
 if(!res.ok)throw new Error('候選音樂清冊無法載入：'+res.status);
 const index=await res.json();
 const tracks=index.tracks||[];
 if(tracks.length!==12||!tracks.every(t=>['light','heat'].includes(t.category)&&t.license==='CC0-1.0'&&t.path?.startsWith('assets/music/contest-candidates/')))throw new Error('競賽候選音樂清冊不完整或授權不符');
 const byId=new Map(tracks.map(t=>[t.id,t])),prefs=presentationPreferences(),chosen=getSelections(index);
 const initial=prefs.get();
 const engine=createAudioEngine({musicIndex:index,soundIndex:{sounds:[]},assetBase:String(assetBase||repoBase),cacheLimitBytes:32*1024*1024,settings:{musicVolume:initial.music/100,muted:initial.muted}});
 let disposed=false,serial=0,selected=null,seekDragging=false;
 shell.replaceChildren();
 const css=el('style');css.textContent=stylesheet;shell.append(css);
 const header=el('section','music-panel');
 header.append(el('h2','','競賽音樂候選｜十二選二'),el('p','music-subtle','輕快與熱血各六首。選為測試音樂只會記在本裝置，不是正式選曲；試聽候選不混入正式音樂索引。'));
 const selection=el('p','music-choice');header.append(selection);
 const selectedText=()=>{selection.textContent='目前測試偏好：輕快 '+(byId.get(chosen.light)?.title||'未選')+' ／ 熱血 '+(byId.get(chosen.heat)?.title||'未選');};
 selectedText();const restorePick=button('恢復候選預設');restorePick.addEventListener('click',()=>{for(const cat of Object.keys(categories))chosen[cat]=index.defaults[cat];setSelections(chosen);renderSelection();});header.append(restorePick);
 const transport=el('section','music-panel');
 const nowTitle=el('h3','','尚未播放'),status=el('p','music-status','選取任一曲目的試聽。'),timeline=el('div','music-control');
 status.setAttribute('role','status');
 const current=el('span','','0:00'),seek=el('input'),duration=el('span','','0:00');seek.type='range';seek.min='0';seek.max='1';seek.step='.1';seek.value='0';seek.disabled=true;seek.setAttribute('aria-label','試聽進度');timeline.append(current,seek,duration);
 const actions=el('div','music-actions'),play=button('播放／繼續','primary-button'),pause=button('暫停'),stop=button('停止'),loopLabel=el('label'),loop=el('input');loop.type='checkbox';loopLabel.append(loop,document.createTextNode('循環試聽'));actions.append(play,pause,stop,loopLabel);
 const mixer=el('div','music-control'),volume=el('input'),volOut=el('output','',initial.music+'%');volume.type='range';volume.min='0';volume.max='100';volume.value=String(initial.music);volume.setAttribute('aria-label','全工作室音樂音量');mixer.append(el('span','','音樂音量'),volume,volOut);
 const muteLabel=el('label'),mute=el('input');mute.type='checkbox';mute.checked=initial.muted;muteLabel.append(mute,document.createTextNode('全域靜音'));
 transport.append(nowTitle,timeline,actions,mixer,muteLabel,status);
 const grid=el('div','music-grid');const cards=new Map();
 for(const [cat,label] of Object.entries(categories)){
  const section=el('section','music-panel music-scroll');section.append(el('h3','',label));
  for(const track of tracks.filter(t=>t.category===cat)){
   const row=el('article','music-row');row.dataset.musicId=track.id;
   const title=el('strong','music-title',track.id+'｜'+track.title);
   const info=el('small','',track.author+' ・ '+time(track.durationSeconds)+' ・ '+track.license);
   const style=el('p','',track.style);
   const use=el('p','music-subtle','推薦：'+track.usage);
   const notes=el('small','music-subtle',track.loopEvidence+'；試聽待使用者裁決');
   const controls=el('div','music-actions'),audition=button('▶ 試聽','primary-button'),pick=button('設為測試偏好');
   const source=external(track.sourcePage,'原始素材頁'),lic=external(track.licenseURL,'授權');
   audition.addEventListener('click',()=>void start(track.id));pick.addEventListener('click',()=>{chosen[cat]=track.id;setSelections(chosen);renderSelection();});
   controls.append(audition,pick,source,lic);row.append(title,info,style,use,notes,controls);section.append(row);
   cards.set(track.id,{row,pick});
  }
  grid.append(section);
 }
 shell.append(header,transport,grid);
 function renderSelection(){selectedText();for(const [id,{row,pick}] of cards){const yes=chosen[byId.get(id).category]===id;row.dataset.picked=String(yes);pick.setAttribute('aria-pressed',String(yes));pick.textContent=yes?'✓ 測試偏好':'設為測試偏好';}}
 renderSelection();
 function refresh(){
  if(disposed)return;const s=engine.getStatus(),track=byId.get(s.trackId);
  nowTitle.textContent=track?track.id+'｜'+track.title:'尚未播放';
  current.textContent=time(s.position);duration.textContent=time(s.duration);
  seek.disabled=!track;seek.max=String(s.duration||1);if(!seekDragging)seek.value=String(s.position||0);
  for(const [id,{row}] of cards)row.dataset.playing=String(id===s.trackId&&s.playing);
 }
 async function start(id){
  if(disposed||!byId.has(id))return;const token=++serial;selected=id;
  status.textContent='讀取 '+byId.get(id).title+'…';
  await engine.unlock();if(disposed||token!==serial)return;
  const ok=await engine.playTrack(id,{loop:loop.checked});if(disposed||token!==serial)return;
  status.textContent=ok?'播放中':engine.getStatus().muted?'已靜音，取消全域靜音可播放。':'音樂無法啟動，請確認裝置音訊權限及網路。';refresh();
 }
 play.addEventListener('click',async()=>{if(disposed)return;const state=engine.getStatus();if(state.trackId&&state.position>=state.duration-.05&&state.duration>0){void start(state.trackId);return;}if(state.trackId){await engine.unlock();await engine.resume();status.textContent=engine.getStatus().muted?'目前全域靜音。':'播放中';refresh();}else if(selected||chosen.light){void start(selected||chosen.light);}});
 pause.addEventListener('click',()=>{engine.pause();status.textContent='已暫停。';refresh();});
 stop.addEventListener('click',()=>{++serial;engine.stop();status.textContent='已停止。';refresh();});
 seek.addEventListener('input',()=>{seekDragging=true;current.textContent=time(seek.value);});seek.addEventListener('change',()=>{engine.seek(Number(seek.value));seekDragging=false;refresh();});
 volume.addEventListener('input',()=>{const p=prefs.set({music:Number(volume.value)});volOut.textContent=p.music+'%';engine.setMusicVolume(p.music/100);});
 mute.addEventListener('change',()=>{const p=prefs.set({muted:mute.checked});engine.setMuted(p.muted);refresh();});
 loop.addEventListener('change',()=>{status.textContent='循環設定將於下一次試聽生效。';});
 const hide=()=>{if(document.hidden){++serial;engine.stop();status.textContent='切換至背景，試聽已停止。';refresh();}};
 document.addEventListener('visibilitychange',hide);
 const interval=setInterval(refresh,150);const unsub=engine.subscribe(refresh);
 return {dispose(){if(disposed)return;disposed=true;++serial;clearInterval(interval);unsub();document.removeEventListener('visibilitychange',hide);void engine.dispose();shell.remove();}};
}
