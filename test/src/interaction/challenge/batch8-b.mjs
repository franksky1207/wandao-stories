import {resolveLateVersion} from './external-config-late.mjs';
/** C31-3 finite periodic event planning: independently phased tracks, windows,
 * shared capacity including continuation across cycle boundary. No solver/answer. */
const clone=x=>structuredClone(x),mod=(x,n)=>((x%n)+n)%n;
const fixtures={
 'C31-3:02':{label:'天文學院｜白環夜市的三路燈號',kind:'star',beats:24,
  tracks:[{id:'A',name:'銀環星燈',period:3,duration:1,icon:'✦'},{id:'B',name:'彩輪亮燈',period:4,duration:1,icon:'◉'},{id:'C',name:'街口旗燈',period:6,duration:1,icon:'⚑'}],
  windows:[{id:'joint1',label:'銀環與彩輪合亮①',kind:'joint',ids:['A','B'],range:[8,10]},{id:'joint2',label:'銀環與彩輪合亮②',kind:'joint',ids:['A','B'],range:[20,22]},{id:'solo',label:'彩輪單獨服務',kind:'solo',ids:['B','A'],range:[4,6]},{id:'flag1',label:'旗燈服務①',kind:'start',ids:['C'],range:[6,8]},{id:'flag2',label:'旗燈服務②',kind:'start',ids:['C'],range:[18,20]}],shared:['B','C']},
 'C31-3:34':{label:'文學學院｜一座很會打哈欠的城',kind:'city',beats:24,
  tracks:[{id:'A',name:'兩扇窗開合',period:3,duration:1,icon:'▣'},{id:'B',name:'時鐘嘴張開',period:4,duration:2,icon:'◉'},{id:'C',name:'屋簷展旗',period:8,duration:2,icon:'⚑'}],
  windows:[{id:'joint1',label:'窗與嘴同時起動①',kind:'joint',ids:['A','B'],range:[6,8]},{id:'joint2',label:'窗與嘴同時起動②',kind:'joint',ids:['A','B'],range:[18,20]},{id:'flag1',label:'屋簷展旗①',kind:'start',ids:['C'],range:[2,4]},{id:'flag2',label:'屋簷展旗②',kind:'start',ids:['C'],range:[10,12]},{id:'flag3',label:'屋簷展旗③',kind:'start',ids:['C'],range:[18,20]}],shared:['B','C']}
};
export const fixtureKeys=Object.freeze(Object.keys(fixtures));
export function resolveConfig({versionId,academyId,config}){return resolveLateVersion({versionId,academyId,config,fixtures:fixtures});}
export function fixture(k,config){if(config!==undefined){const data=resolveConfig({versionId:k.split(':')[0],academyId:k.split(':')[1],config});return {...data,key:k};}const f=fixtures[k];if(!f)throw Error('未知題材 '+k);return clone({...f,key:k});}
export function initialPhase(f){return {phases:{A:1,B:1,C:1},previewBeat:0,moves:0,status:'active',feedback:'先調整各軌第一次起動拍，查看整段24拍的預排紀錄及各時間窗。'};}
export function evaluatePhase(f,phases){
 if(f.tracks.some(t=>!Number.isInteger(phases[t.id])||phases[t.id]<1||phases[t.id]>t.period))throw Error('非法週期起相');
 const timeline=Array.from({length:f.beats},(_,i)=>{const beat=i+1,tracks={};
  for(const t of f.tracks){const offset=mod(beat-phases[t.id],t.period);tracks[t.id]={start:offset===0,active:offset<t.duration,offset};}
  const conflicts=f.shared.every(k=>tracks[k].active);
  return {beat,tracks,conflict:conflicts};
 });
 const windows=f.windows.map(w=>{const matches=timeline.filter(t=>t.beat>=w.range[0]&&t.beat<=w.range[1]&&(w.kind==='joint'?w.ids.every(k=>t.tracks[k].start):w.kind==='solo'?t.tracks[w.ids[0]].start&&!t.tracks[w.ids[1]].start:t.tracks[w.ids[0]].start)).map(t=>t.beat);
  return {...w,matches,success:matches.length>0};
 });
 const conflicts=timeline.filter(t=>t.conflict).map(t=>t.beat);
 return {timeline,windows,conflicts,success:!conflicts.length&&windows.every(w=>w.success)};
}
const info=(s,feedback,type='info')=>({...s,feedback,type});
export function reducePhase(f,s,a){
 if(s.status!=='active')return s;
 if(a.type==='phase'){
  const track=f.tracks.find(t=>t.id===a.track);
  if(!track||!Number.isInteger(a.value)||a.value<1||a.value>track.period)return info(s,'起動拍必須在這一軌的週期範圍內。','error');
  if(s.phases[track.id]===a.value)return info(s,track.id+' 已設定為第 '+a.value+' 拍第一次起動。');
  return info({...s,phases:{...s.phases,[track.id]:a.value},previewBeat:0,moves:s.moves+1},track.id+' 第 '+a.value+' 拍起動；每 '+track.period+' 拍重複一次，已重新預排。');
 }
 if(a.type==='preview'){
  const beat=s.previewBeat%f.beats+1,e=evaluatePhase(f,s.phases),t=e.timeline[beat-1],on=f.tracks.filter(k=>t.tracks[k.id].start).map(k=>k.id+' 起動'),hold=f.tracks.filter(k=>t.tracks[k.id].active&&!t.tracks[k.id].start).map(k=>k.id+' 持續占用');
  return info({...s,previewBeat:beat},'預演第 '+beat+' 拍：'+([...on,...hold].join('、')||'沒有事件')+(t.conflict?'；B/C 同時占用共用場！':'。'),t.conflict?'error':'info');
 }
 if(a.type==='check'){
  const e=evaluatePhase(f,s.phases);if(e.success)return {...s,status:'complete',result:{success:true},verified:e,type:'ok',feedback:'成功！24拍完整週期內所有服務窗口達成，B/C共用場全程無衝突。'};
  const w=e.windows.filter(w=>!w.success).map(w=>w.label+'（'+w.range.join('～')+'拍）'),detail=[e.conflicts.length?'B/C共用場衝突於第 '+e.conflicts.join('、')+' 拍':null,w.length?'未完成 '+w.join('；'):null].filter(Boolean).join('；');
  return info(s,'尚未通過：'+detail+'。可繼續修改起動拍，再試演全週期。','error');
 }
 return s;
}
const el=(t,c='',v='')=>{const e=document.createElement(t);e.className=c;e.textContent=v;return e;};
const btn=(t,a,v)=>{const e=el('button','',t);e.type='button';e.dataset.action=a;if(v!==undefined)e.dataset.value=v;return e;};
function guide(f){return {goal:'提前安排三個獨立循環的起動拍，讓指定事件在各時間窗發生，同時避開B／C共用場衝突。',controls:'每軌選一個第一次起動拍，之後按固定週期自動重複。不用實時按鍵；可直接查看完整24拍預排表。●起動、▰持續占用、×共用場衝突。',success:'所有指定窗口至少有一次要求的起動事件，且24拍內沒有B/C同時占用。'+(f.kind==='city'?'嘴與旗各占用連續兩拍，第二拍也不能同時占用。':''),failure:'任一窗口沒有需要的起動，或B/C同一拍都在共用場，即不能通過。試演未達可自由重排，不扣手速、不改難度。',rules:['起動拍是第一個事件的位置：選第2拍且週期4，會在2、6、10…拍起動。','持續占用跨週期末也保留，例如24拍起動且占2拍，下一輪第1拍仍占用。','同時起動的窗口只認兩軌同拍起動，不認單純持續占用。'],demo:'例如兩軌在同拍都出現 ●，就是同時起動；若共用場同拍有 ● 或 ▰ 同時占用，就是衝突。',hint:'先看必須同時起動的時間窗，再看另一軌的服務窗；最後確認共用場一整輪都沒有×，不要只看第一個交會點。'};}
const css=`.b8b{display:grid;gap:8px;background:linear-gradient(145deg,#263b59,#192735);border:1px solid #bfa06b;border-radius:13px;padding:10px;color:#f4ecd9}.b8b[data-kind=city]{background:linear-gradient(145deg,#514453,#2b303e)}.b8b h3,.b8b p{margin:0}.b8b h3{font-size:1.1rem;color:#ffe0a0}.b8b .status{font-weight:bold;font-size:.94rem}.b8b .board,.b8b .controls{display:grid;gap:6px;min-width:0}.b8b .board{border:1px solid #af9b75;background:#172b3b;border-radius:10px;padding:6px}.b8b .phase-row{display:grid;gap:4px;border:1px solid #778d92;border-radius:7px;padding:5px;background:#263f4d}.b8b .phase-label{font-weight:bold;font-size:.86rem;color:#f4ddb0}.b8b .phase-buttons{display:flex;gap:3px}.b8b button{font:inherit;background:#365160;color:#f8ead0;border:1px solid #ada180;min-height:40px;border-radius:7px;cursor:pointer;flex:1;touch-action:manipulation}.b8b .phase-buttons button{padding:2px;min-width:0;min-height:37px}.b8b button.chosen{background:#e4c68b;color:#273033;font-weight:bold;box-shadow:0 0 0 1px #ffebba}.b8b button:disabled{opacity:.52;cursor:default}.b8b .segment{display:grid;grid-template-columns:33px repeat(8,minmax(0,1fr));gap:2px;border:1px solid #778c96;padding:4px;border-radius:8px;background:linear-gradient(145deg,#203d53,#22313d)}.b8b .label{display:grid;place-items:center;font-size:.73rem;font-weight:bold}.b8b .beat,.b8b .event{min-width:0;display:grid;place-items:center;min-height:23px;border-radius:4px;font-size:.75rem;color:#deebdf;background:#253a49}.b8b .beat{font-weight:bold;color:#f4dfb1;background:#3c4751}.b8b .event.start{background:linear-gradient(135deg,#f1d49a,#9c8156);color:#252823;font-weight:bold}.b8b .event.hold{background:repeating-linear-gradient(45deg,#527978 0 4px,#365a60 4px 8px);color:#dff9ef}.b8b .event.conflict,.b8b .beat.conflict{background:#823f4c;color:#ffe3d0;border:1px solid #ffb8a5}.b8b .event.highlight,.b8b .beat.highlight{outline:2px solid #ffedb2;outline-offset:-2px}.b8b .window-list{display:grid;gap:4px}.b8b .window{display:flex;gap:5px;align-items:center;color:#e7dfd3;font-size:.79rem;border:1px solid #86949a;border-radius:6px;padding:3px 5px;line-height:1.35}.b8b .window.ok{border-color:#9de0c0;background:#254e4c}.b8b .window .tick{font-weight:bold;min-width:1em;color:#bbf0d7}.b8b .window .bad{color:#ffb9a7}.b8b .legend{font-size:.79rem;color:#e1d6b7;line-height:1.35}.b8b .feedback{font-size:.94rem;line-height:1.4;min-height:2.5em}.b8b .feedback[data-type=error]{color:#ffd0be}.b8b .feedback[data-type=ok]{color:#b9f2d5}.b8b .nav{display:flex;gap:4px}@media(min-width:900px){.b8b{grid-template-columns:1fr minmax(225px,.85fr)}.b8b h3,.b8b .status{grid-column:1/-1}.b8b .controls{grid-column:2;grid-row:3}.b8b .board{grid-column:1;grid-row:3/7}.b8b .window-list{grid-column:2;grid-row:4}.b8b .nav{grid-column:2;grid-row:5}.b8b .feedback{grid-column:2;grid-row:6}}@media(orientation:landscape) and (max-height:550px){.b8b{grid-template-columns:1fr minmax(220px,.8fr);align-items:start}.b8b h3,.b8b .status{grid-column:1/-1}.b8b .board{grid-column:1;grid-row:3/8}.b8b .controls{grid-column:2;grid-row:3}.b8b .window-list{grid-column:2;grid-row:4}.b8b .nav{grid-column:2;grid-row:5}.b8b .feedback{grid-column:2;grid-row:6}.b8b .beat,.b8b .event{min-height:20px}.b8b .phase-buttons button{min-height:33px}.b8b .feedback{min-height:0}} .b8b .decision{display:contents} @media (max-width:640px) and (orientation:portrait){.b8b .decision{display:grid;gap:4px;position:sticky;top:0;z-index:2;background:#203746;box-shadow:0 3px 8px #0e222677;border-radius:8px;padding:5px}.b8b .decision .phase-row{padding:3px;gap:2px}.b8b .decision .controls{gap:3px}.b8b .decision .phase-buttons button{min-height:37px}.b8b .decision .nav button{min-height:40px}.b8b .decision .feedback{min-height:0;font-size:.85rem}}`;
function mount(key,{container,config,onResult=()=>{},onReset=()=>{},playSound=()=>{}}){
 const f=fixture(key,config);let s=initialPhase(f),disposed=false,reported=false;
 const root=el('section','b8b'),style=el('style','',css),status=el('p','status'),controls=el('div','controls'),board=el('div','board'),windows=el('div','window-list'),feedback=el('p','feedback'),nav=el('div','nav');
 root.dataset.version='C31-3';root.dataset.academy=key.split(':')[1];root.dataset.kind=f.kind;feedback.setAttribute('aria-live','polite');nav.append(btn('預演下一拍','preview'),btn('試演全部','check'),btn('重試','reset'));const decision=el('div','decision');decision.append(status,controls,nav,feedback);root.append(style,el('h3','',f.label),decision,board,windows);container.append(root);
 function render(){
  if(disposed)return;const e=evaluatePhase(f,s.phases);status.textContent='服務窗 '+e.windows.filter(w=>w.success).length+'/'+e.windows.length+'｜共用場衝突 '+e.conflicts.length+'拍'+(s.previewBeat?'｜預演第'+s.previewBeat+'拍':'');
  controls.replaceChildren(el('p','legend','各軌選第一次起動拍（之後週期固定）：'));for(const t of f.tracks){const r=el('div','phase-row'),buttons=el('div','phase-buttons');r.append(el('p','phase-label',t.id+' '+t.icon+' '+t.name+'｜每 '+t.period+' 拍起動，佔 '+t.duration+' 拍'));buttons.setAttribute('aria-label',t.id+' 第一次起動拍');for(let i=1;i<=t.period;i++){const b=btn(String(i),'phase',t.id+':'+i);b.dataset.track=t.id;b.dataset.phase=String(i);b.classList.toggle('chosen',s.phases[t.id]===i);b.setAttribute('aria-pressed',String(s.phases[t.id]===i));buttons.append(b);}r.append(buttons);controls.append(r);}
  board.replaceChildren(el('p','legend','● 起動　▰ 持續占用　× B/C共用場衝突　金色底線＝服務窗（含所需軌）。以下已算完整24拍（第24→下一輪第1拍也算占用）。'));
  for(let k=0;k<3;k++){const g=el('div','segment'),part=e.timeline.slice(k*8,k*8+8);g.append(el('span','label','拍'));for(const t of part){const n=el('span','beat'+(e.windows.some(w=>t.beat>=w.range[0]&&t.beat<=w.range[1])?' window-beat':'')+(t.conflict?' conflict':'')+(s.previewBeat===t.beat?' highlight':''),String(t.beat));n.dataset.beat=t.beat;const w=e.windows.filter(w=>t.beat>=w.range[0]&&t.beat<=w.range[1]);n.title=w.map(w=>w.label).join('、');if(w.length){n.dataset.windowIds=w.map(x=>x.id).join(',');n.style.borderBottom='3px solid #e8c575';}g.append(n);}
   for(const track of f.tracks){g.append(el('span','label',track.id+' '+track.icon));for(const t of part){const ev=t.tracks[track.id],isConflict=t.conflict&&f.shared.includes(track.id),n=el('span','event'+(ev.start?' start':ev.active?' hold':'')+(isConflict?' conflict':'')+(s.previewBeat===t.beat?' highlight':''),isConflict?(ev.start?'●×':'▰×'):ev.start?'●':ev.active?'▰':'·');const windowsHere=e.windows.filter(w=>w.ids.includes(track.id)&&t.beat>=w.range[0]&&t.beat<=w.range[1]);if(windowsHere.length){n.style.boxShadow='inset 0 -3px #d8b979';n.dataset.windowTracks=windowsHere.map(x=>x.id).join(',');}n.dataset.beat=t.beat;n.dataset.track=track.id;n.dataset.start=String(ev.start);n.dataset.active=String(ev.active);n.setAttribute('aria-label',track.id+'第'+t.beat+'拍 '+(ev.start?'起動':ev.active?'持續占用':'無事件')+(isConflict?'，共用場衝突':''));g.append(n);}}
   board.append(g);}
  windows.replaceChildren(el('p','legend','各時間窗（包含首尾拍）至少命中一次指定起動：'));
  for(const w of e.windows){const r=el('div','window'+(w.success?' ok':''));r.append(el('span',w.success?'tick':'tick bad',w.success?'✓':'○'),el('span','',w.label+'・第'+w.range.join('～')+'拍｜'+(w.matches.length?'已在 '+w.matches.join('、')+' 拍起動':'尚未達成')));windows.append(r);}
  if(e.conflicts.length)windows.append(el('p','legend','共用場B/C衝突：第 '+e.conflicts.join('、')+' 拍。'));else windows.append(el('p','legend','✓ 全週期 B/C 共用場沒有衝突。'));
  feedback.textContent=s.feedback;feedback.dataset.type=s.type??'info';if(s.status==='complete')for(const b of root.querySelectorAll('button'))if(b.dataset.action!=='reset')b.disabled=true;
 }
 function restart(){s=initialPhase(f);reported=false;onReset();render();for(const b of nav.querySelectorAll('button'))b.disabled=false;}
 const ac=new AbortController();root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const type=b.dataset.action;if(type==='reset'){restart();return;}const old=s;s=reducePhase(f,s,{type,track:b.dataset.track,value:Number(b.dataset.phase)});if(s!==old){if(s.status==='complete'&&!reported){reported=true;playSound('success');onResult({...s.result,reason:s.feedback});}else playSound(s.type==='error'?'error':'interaction');render();}},{signal:ac.signal});render();
 return {reset:restart,dispose(){if(disposed)return;disposed=true;ac.abort();root.remove();},getState(){return clone(s);}};
}
export const games=[{id:'C31',name:'時序排演',versions:[{id:'C31-3',name:'循環相位',themes:['02','34'].map(academyId=>{const f=fixture('C31-3:'+academyId);return {academyId,label:f.label,playerGuide:guide(f)};})}],mount:options=>mount(options.versionId+':'+options.academyId,options)}];

for(const descriptor of games){descriptor.resolveConfig=resolveConfig;descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+':'+academyId,f=fixture(key,config);return guide(f);};}
