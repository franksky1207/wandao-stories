/** C18 visual rhythm: public fixed scores; 120 Hz active clock, physical input dedup.
 * No timing assistance/answer solver in player runtime. */
import {STEP,createFixedClock} from './batch1-realtime.mjs';
import {resolveLateVersion} from './external-config-late.mjs';
const ticks=s=>Math.round(s/STEP),time=t=>(t*STEP).toFixed(2),clone=x=>structuredClone(x);
const scores={
 'C18-1:37':{source:'37:37C05',label:'競技學院｜反拍收傘',theme:'sport',keys:['A','B','C'],events:['A','B',null,'C','A',null,'B','C','A'].map((k,i)=>[1.5*(i+1),k]),window:.55,min:6,errors:0,required:[4,7],preRoll:0},
 'C18-1:28':{source:'28:28C16',label:'歷史學院｜一張門板等過場',theme:'history',keys:['L','M','R'],events:[[2,'M'],[4,'L'],[6,null],[8,'M'],[10,'R'],[12,null],[14,null],[16,'L'],[18,'R']],window:.65,min:5,errors:0,required:[],preRoll:0},
 'C18-2:28':{source:'28:28C17',label:'歷史學院｜兩家茶攤不同時開門',theme:'tea',keys:['L','M','R'],events:[[2,'L'],[3.6,'R'],[5.2,'L'],[7,'M'],[9.4,'M'],[11,'R'],[13.4,'L'],[15,'M']],window:.65,min:7,errors:1,each:2,required:[],preRoll:0},
 'C18-2:05':{source:'05:05C20',label:'大地學院｜春福左腳右腳不要打架',theme:'earth',keys:['L','R'],events:[[2,'L'],[3.1,'R'],[4.2,'R'],[5.3,'L'],[7,'L'],[8.1,'R'],[9.2,'L'],[10.3,'R']],window:.30,min:6,errors:1,required:[],preRoll:3}
};
export const fixtureKeys=Object.freeze(Object.keys(scores));
export function resolveConfig({versionId,academyId,config}){return resolveLateVersion({versionId,academyId,config,fixtures:scores});}
export function fixture(key,config){const f=config===undefined?clone(scores[key]):resolveConfig({versionId:key.split(':')[0],academyId:key.split(':')[1],config});if(!f)throw Error('未知視覺節奏題材');f.beats=f.events.map(([t,k],i)=>({index:i+1,key:k,center:ticks(t),start:ticks(t-f.window),end:ticks(t+f.window)}));f.end=f.beats.at(-1).end;f.real=f.beats.filter(b=>b.key!==null).length;return f;}
export function initialRhythm(f){return {tick:-ticks(f.preRoll),hits:0,errors:0,perKey:Object.fromEntries(f.keys.map(k=>[k,0])),marks:f.beats.map(b=>b.key===null?'rest':'pending'),events:[],outcome:null,feedback:'先看譜面，再按開始。方塊進入亮框時才按對應大鍵。'};}
const current=(f,s)=>f.beats.find(b=>s.tick>=b.start&&s.tick<=b.end);
function record(s,e){s.events.push({tick:s.tick,...e});}
export function rhythmPress(f,s,key){
 if(s.outcome||s.tick<0||!f.keys.includes(key))return false;
 const b=current(f,s);
 if(!b||b.key===null){s.errors++;record(s,{type:b?'rest-press':'outside',beat:b?.index??null,key});s.feedback=b?'第 '+b.index+' 拍是休止，不該按鍵。':'現在沒有有效拍，請等符號進入亮框。';return true;}
 const i=b.index-1;
 if(s.marks[i]!=='pending'){s.errors++;record(s,{type:'extra',beat:b.index,key});s.feedback='第 '+b.index+' 拍已判定，再按不會補救，額外誤按 +1。';return true;}
 if(b.key===key){s.marks[i]='hit';s.hits++;s.perKey[key]++;record(s,{type:'hit',beat:b.index,key});s.feedback='第 '+b.index+' 拍 '+key+' 命中！';}
 else{s.marks[i]='wrong';s.errors++;record(s,{type:'wrong',beat:b.index,key,expected:b.key});s.feedback='第 '+b.index+' 拍需要 '+b.key+'，你按 '+key+'；本拍已鎖定，不能補按。';}
 return true;
}
export function rhythmStep(f,s){
 if(s.outcome)return;
 s.tick++;
 for(const b of f.beats){if(s.tick>b.end&&s.marks[b.index-1]==='pending'){s.marks[b.index-1]='miss';record(s,{type:'miss',beat:b.index,key:b.key,tick:b.end});s.feedback='第 '+b.index+' 拍 '+b.key+' 已過，漏拍不算誤按。';}}
 if(s.tick<=f.end)return;
 s.tick=f.end;
 const missing=f.required.filter(i=>s.marks[i-1]!=='hit'),keyMiss=f.keys.filter(k=>f.each&&s.perKey[k]<f.each);
 const why=[];if(s.hits<f.min)why.push('命中還差 '+(f.min-s.hits)+' 拍');if(s.errors>f.errors)why.push('誤按 '+s.errors+' 次，超過 '+f.errors+' 次上限');if(missing.length)why.push('第 '+missing.join('、')+' 拍必須命中');if(keyMiss.length)why.push(keyMiss.map(k=>k+' 鍵還差 '+(f.each-s.perKey[k])+' 拍').join('、'));
 s.outcome=why.length?'failure':'success';s.feedback=why.length?'未通過：'+why.join('；')+'。下方譜面保留各拍結果，可免費重試。':'成功！譜面結束，命中與誤按條件全部達成。';
}
const name=k=>({L:'左',M:'中',R:'右',A:'A',B:'B',C:'C'}[k]??'休止');
const keyText=k=>name(k)===k?k:name(k)+' '+k;
function constraints(f){return '命中至少 '+f.min+'／'+f.real+' 拍，誤按最多 '+f.errors+' 次'+(f.required.length?'，第 '+f.required.join('、')+' 拍必須命中':'')+(f.each?'，每個鍵至少命中 '+f.each+' 拍':'')+'。';}
function guide(f){return {goal:'依畫面節奏命中指定鍵，完成整首可見譜面。',controls:'按開始後，符號往下移進入金色亮框時，按相同字母／位置的大鍵；休止不要按。'+(f.preRoll?'先倒數 3 秒，這段按鍵不計；倒數完才開始有效計時，其後窗外按鍵算誤按。':''),success:constraints(f),failure:'窗內首次按鍵鎖定該拍：錯鍵與同拍多按都算誤按，無法補救；窗外按也算誤按。漏拍只少一次命中。譜面結束後一次判定，免費重試同譜。',rules:['每拍有效時間為標記中心前後 '+f.window+' 秒（含兩端）。休止沒有可命中鍵。暫停及背景時鐘凍結。','聲音不提供必要資訊，靜音仍可操作。'],demo:'例如符號標有 '+f.keys[0]+'，等它進亮框便按 '+f.keys[0]+' 一次，不要連按。',hint:'先留意下一個符號或休止，再在符號進亮框時出手；錯鍵已鎖定就停手，等下一拍。若有必要拍或每鍵最低命中，查看下方進度。'};}
const el=(tag,cls='',t='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=t;return e;};
const button=(t,a)=>{const e=el('button','',t);e.type='button';e.dataset.control=a;return e;};
const css=`.rhythm{color:#f6ead2;background:linear-gradient(135deg,#1b3442,#101e32);border:1px solid #ac9461;padding:10px;border-radius:14px;display:grid;gap:7px}.rhythm[data-theme=history]{background:linear-gradient(135deg,#493b35,#282c3b)}.rhythm[data-theme=tea]{background:linear-gradient(135deg,#18423c,#172a2f)}.rhythm[data-theme=earth]{background:linear-gradient(135deg,#55412d,#282a29)}.rhythm h3,.rhythm p{margin:0}.rhythm h3{font-size:1.12rem;color:#ffe09a}.rhythm .hud{font-weight:bold;line-height:1.5}.rhythm .stage{position:relative;isolation:isolate;height:220px;display:grid;overflow:hidden;border:1px solid #bc9c66;border-radius:12px;background:radial-gradient(ellipse at center,#32536388,#071823)}.rhythm .track{position:relative;border-right:1px solid #9da9aa55;background:repeating-linear-gradient(0deg,transparent 0 31px,#aaa5 32px);overflow:hidden}.rhythm .track:last-of-type{border-right:0}.rhythm .track-name{position:absolute;left:0;right:0;top:5px;text-align:center;font-weight:bold;color:#fff4b4;text-shadow:0 1px 4px #000;z-index:2}.rhythm .window{position:absolute;left:2%;width:96%;border:2px solid #ffe39e;border-radius:9px;background:#ffd18118;box-sizing:border-box;z-index:1;pointer-events:none}.rhythm .note{position:absolute;left:10%;width:80%;height:30px;display:grid;place-items:center;border-radius:9px;background:linear-gradient(#e7c48a,#977246);color:#211a15;box-shadow:inset 0 0 0 2px #fff5b477,0 2px 6px #0009;font-size:19px;font-weight:bold;z-index:3;transform:translateY(-50%);pointer-events:none}.rhythm[data-theme=history] .note{background:linear-gradient(90deg,#a57b54 0 10%,#e7c496 11% 89%,#a57b54 90%);border:1px solid #8c5e41}.rhythm[data-theme=tea] .note{background:linear-gradient(135deg,#97ddbb,#d5e7aa);border:1px solid #d8eed0;border-radius:16px 16px 5px 5px}.rhythm[data-theme=earth] .note{background:linear-gradient(135deg,#d8bd80,#c49354);border:1px solid #e7c88b;clip-path:polygon(5% 0,94% 0,100% 23%,96% 100%,4% 100%,0 70%)}.rhythm .track .note.active{background:#ffe29c;box-shadow:0 0 16px #ffe29ca0}.rhythm .track .note.rest{background:#2b394b;color:#e2e9eb;border:1px dashed #cad6df;box-shadow:none}.rhythm .track .note.hit{background:#8ed3b4}.rhythm .track .note.wrong{background:#df9b91}.rhythm .rest-banner{position:absolute;z-index:4;inset:0;display:grid;place-items:center;pointer-events:none;font-size:18px;font-weight:bold;text-shadow:0 0 8px #000;color:#dce9f4;background:#0a172247}.rhythm .rest-banner[hidden]{display:none}.rhythm .key-row,.rhythm .nav{display:flex;gap:6px}.rhythm button{min-height:43px;flex:1;background:#304859;color:#fff5d8;border:1px solid #b5a578;border-radius:9px;touch-action:none;cursor:pointer;font-weight:bold}.rhythm button[data-key]{font-size:1.15rem;min-height:56px;background:linear-gradient(#537482,#294553)}.rhythm button[data-key].pressed{background:#f0ca89;color:#171f25}.rhythm button:disabled{opacity:.45;cursor:default}.rhythm .score{display:flex;gap:4px;flex-wrap:wrap}.rhythm .beat-chip{border:1px solid #8c9ea2;border-radius:6px;padding:3px 6px;font-size:.83rem;background:#182d3a}.rhythm .beat-chip.hit{background:#235b53;color:#d9fbea}.rhythm .beat-chip.wrong,.rhythm .beat-chip.miss{background:#6a3641;color:#ffe7df}.rhythm .beat-chip.required{border:2px solid #f8c96e}.rhythm .beat-chip.active{outline:2px solid #fff2bb}.rhythm .feedback{min-height:2.4em;font-size:.95rem;line-height:1.35}.rhythm .paused{opacity:.75}@media(orientation:landscape) and (max-height:550px){.rhythm{grid-template-columns:1fr minmax(175px, .78fr);align-items:start}.rhythm h3,.rhythm .hud,.rhythm .score{grid-column:1/-1}.rhythm .stage{grid-column:1;grid-row:3/7;height:185px}.rhythm .key-row,.rhythm .nav,.rhythm .feedback{grid-column:2}.rhythm .key-row button[data-key]{min-height:46px}.rhythm .feedback{min-height:0}}`;
function mount(key,{container,config,playSound=()=>{},onResult=()=>{},onReset=()=>{}}){
 const f=fixture(key,config),root=el('section','rhythm');root.dataset.theme=f.theme;root.dataset.version=key.split(':')[0];root.dataset.academy=key.split(':')[1];
 const style=el('style','',css);root.append(style,el('h3','',f.label));
 const hud=el('p','hud'),stage=el('div','stage'),keys=el('div','key-row'),nav=el('div','nav'),feedback=el('p','feedback'),score=el('div','score'),banner=el('div','rest-banner');
 stage.style.gridTemplateColumns='repeat('+f.keys.length+',1fr)';feedback.setAttribute('aria-live','polite');stage.setAttribute('aria-label','視覺譜窗口');const tracks={},windows={};
 for(const k of f.keys){const track=el('div','track'),w=el('div','window');tracks[k]=track;windows[k]=w;track.append(el('span','track-name',keyText(k)),w);stage.append(track);}
 stage.append(banner);
 const notes=f.beats.map(b=>{const n=el('div','note',b.key===null?'休止':keyText(b.key));n.hidden=true;(tracks[b.key??f.keys[0]]).append(n);return n;});
 const chips=f.beats.map(b=>{const c=el('span','beat-chip',b.index+' '+(b.key??'休'));score.append(c);return c;});
 const controls={};for(const k of f.keys){const b=button(keyText(k),'key-'+k);b.dataset.key=k;keys.append(b);controls[k]=b;}
 const start=button('開始','start'),pause=button('暫停','pause'),resetButton=button('重試','reset');nav.append(start,pause,resetButton);
 root.append(hud,stage,keys,nav,feedback,score);container.append(root);
 let s=initialRhythm(f),started=false,paused=false,disposed=false,retired=false,raf=0,lastEventCount=0;const abort=new AbortController(),signal=abort.signal;
 const listen=(node,type,fn)=>node.addEventListener(type,fn,{signal});const down=new Set(),pressed=new Set();
 const clock=createFixedClock(()=>{const old=s.events.length;rhythmStep(f,s);if(s.events.length!==old)lastEventCount=s.events.length;if(s.outcome&&!retired){retired=true;clock.pause();playSound(s.outcome==='success'?'success':'failure');onResult({success:s.outcome==='success',outcome:s.outcome,tick:s.tick,reason:s.feedback});}},render);
 function render(){
  if(disposed)return;
  const t=s.tick*STEP,h=stage.clientHeight||220,center=h-48,approach=(center-28)/2,active=s.outcome?null:current(f,s);
  for(const w of Object.values(windows)){w.style.top=(center-f.window*approach)+'px';w.style.height=(f.window*approach*2)+'px';}
  f.beats.forEach((b,i)=>{const n=notes[i],dt=(b.center-s.tick)*STEP;
    n.hidden=!started||dt>2||dt<-f.window||!!s.outcome;n.style.display=n.hidden?'none':'grid';n.style.top=(center-dt*approach)+'px';n.className='note '+(b.key===null?'rest ': '')+(active===b?'active ':'')+s.marks[i];
    const c=chips[i];c.className='beat-chip '+s.marks[i]+(f.required.includes(b.index)?' required':'')+(active===b?' active':'');c.textContent=b.index+' '+(b.key??'休')+(f.required.includes(b.index)?' ★':'')+({hit:' ✓',wrong:' ×',miss:' −'}[s.marks[i]]??'');
  });
  banner.hidden=!(paused||!started||s.tick<0||active?.key===null||!!s.outcome);
  banner.textContent=paused?'已暫停':!started?'先看譜面，準備後按開始':s.outcome?(s.outcome==='success'?'達成目標！':'本次未達標'):s.tick<0?'準備 '+Math.ceil(-t):'休止・不要按';
  hud.textContent='命中 '+s.hits+'／'+f.real+'（需 '+f.min+'）｜誤按 '+s.errors+'（最多 '+f.errors+'）｜'+Math.max(0,t).toFixed(2)+'／'+(f.end*STEP).toFixed(2)+' 秒'+(f.each?'｜'+f.keys.map(k=>k+' '+s.perKey[k]+'/'+f.each).join('　'):'')+(f.required.length?'｜必要拍 '+f.required.map(i=>i+(s.marks[i-1]==='hit'?'✓':s.marks[i-1]==='pending'?'待':'×')).join('、'):'');
  // Phase labels are presentation only: don't repeat the idle instruction after Start.
  const phaseMessage=s.outcome?s.feedback:paused?'已暫停。繼續後從目前拍點接續。':!started?s.feedback:s.tick<0?'倒數 '+Math.ceil(-t)+' 秒；此時按鍵不計。':s.feedback.startsWith('先看譜面')?'已開始。符號進入金色亮框時按對應鍵；遇休止不要按。':s.feedback;
  if(feedback.textContent!==phaseMessage)feedback.textContent=phaseMessage;
  start.disabled=started;pause.disabled=!started||!!s.outcome;pause.textContent=paused?'繼續':'暫停';
  for(const k of f.keys){const b=controls[k];b.disabled=!started||paused||s.tick<0||!!s.outcome;b.classList.toggle('pressed',pressed.has(k));}
 }
 function sync(){if(started&&!paused&&!s.outcome)clock.advance(performance.now());}
 function loop(t){raf=0;if(started&&!paused&&!s.outcome&&!disposed){clock.advance(t);if(!s.outcome)raf=requestAnimationFrame(loop);}}
 function run(){if(!raf)raf=requestAnimationFrame(loop);}
 function setPause(v){if(!started||s.outcome||paused===v)return;if(v){sync();if(s.outcome)return;paused=true;clock.pause();if(raf)cancelAnimationFrame(raf);raf=0;pressed.clear();down.clear();}else{if(document.hidden)return;paused=false;clock.start(performance.now());run();}render();}
 function launch(){if(started||disposed)return;started=true;clock.start(performance.now());run();render();}
 function reset(){if(raf)cancelAnimationFrame(raf);raf=0;clock.reset();s=initialRhythm(f);started=paused=retired=false;lastEventCount=0;down.clear();pressed.clear();onReset();render();}
 function press(k){if(!started||paused||s.outcome)return;sync();const old=s.errors;if(rhythmPress(f,s,k)){playSound(s.errors>old?'error':'interaction');render();}}
 for(const k of f.keys){const b=controls[k];listen(b,'pointerdown',e=>{if(e.isPrimary===false||e.button!==0||down.has(e.pointerId)||b.disabled)return;e.preventDefault();down.add(e.pointerId);pressed.add(k);try{b.setPointerCapture(e.pointerId);}catch{}press(k);});for(const n of ['pointerup','pointercancel','lostpointercapture'])listen(b,n,e=>{down.delete(e.pointerId);pressed.delete(k);render();});listen(b,'click',e=>{if(e.detail===0&&!b.disabled)press(k);});}
 const held=new Set();listen(root,'keydown',e=>{const k=({ArrowLeft:f.keys[0],ArrowUp:f.keys.length===3?f.keys[1]:undefined,ArrowRight:f.keys.at(-1)}[e.key]??e.key.toUpperCase());if(!f.keys.includes(k)||e.repeat||held.has(k)||e.altKey||e.ctrlKey)return;e.preventDefault();held.add(k);pressed.add(k);press(k);});listen(window,'keyup',e=>{const k=({ArrowLeft:f.keys[0],ArrowUp:f.keys.length===3?f.keys[1]:undefined,ArrowRight:f.keys.at(-1)}[e.key]??e.key.toUpperCase());held.delete(k);pressed.delete(k);render();});
 listen(start,'click',()=>{launch();start.blur();root.tabIndex=0;root.focus({preventScroll:true});});listen(pause,'click',()=>{setPause(!paused);held.clear();});listen(resetButton,'click',()=>{reset();held.clear();});listen(window,'blur',()=>{held.clear();setPause(true);});listen(document,'visibilitychange',()=>{if(document.hidden){held.clear();setPause(true);}});
 const ro=new ResizeObserver(render);ro.observe(stage);render();
 return {reset(){reset();held.clear();},dispose(){if(disposed)return;disposed=true;clock.reset();if(raf)cancelAnimationFrame(raf);abort.abort();ro.disconnect();root.remove();},getState(){return clone({...s,started,paused,versionId:key.split(':')[0],academyId:key.split(':')[1]});}};
}
export const games=[{id:'C18',name:'視覺節奏',versions:[['C18-1','休止與連拍',['37','28']],['C18-2','多鍵分區',['28','05']]].map(([id,name,ac])=>({id,name,themes:ac.map(academyId=>{const f=fixture(id+':'+academyId);return {academyId,label:f.label,playerGuide:guide(f)};})})),mount:options=>mount(options.versionId+':'+options.academyId,options)}];

for(const descriptor of games){descriptor.resolveConfig=resolveConfig;descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+':'+academyId,f=fixture(key,config);return guide(f);};}
