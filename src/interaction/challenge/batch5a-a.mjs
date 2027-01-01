/** C07: fixed effective-time integer grid, collision-checked path and finite supply. */
import {createSession} from '../shared/session.mjs';
import {resolveLateVersion} from './external-config-late.mjs';
const clone=structuredClone;
export const STEP_MS=50,GRAVITY_TICKS=16;
const shape={
 I:[[0,0],[1,0],[2,0],[3,0]],
 O:[[0,0],[1,0],[0,1],[1,1]],
 T:[[0,0],[0,1],[0,2],[1,1]],
 L:[[0,0],[0,1],[0,2],[1,2]]
};
const fixture=(label,look,w,h,base,pieces,target)=>({label,look,w,h,base,pieces,target});
const fixtures={
'C07-1:01':fixture('萬形原野・三層格碑','math',6,9,['010110','011100','011101'],['I','T','I','L'],4),
'C07-1:20':fixture('百幕機城・三層機件','mechanical',8,10,['10011000','11011111','11000111'],['L','L','T','I'],3),
'C07-2:27':fixture('有縫城・平整拼板','craft',6,10,[],['O','I','I','O','O','O'],4),
'C07-2:31':fixture('千流城・整列貨架','market',7,12,[],['I','O','I','I','O','I','I'],4)
};
export const listFixtures=()=>Object.keys(fixtures);
export function resolveConfig({versionId,academyId,config}){return resolveLateVersion({versionId,academyId,config,fixtures:fixtures});}
export function getFixture(key,config){if(config!==undefined){const data=resolveConfig({versionId:key.split(':')[0],academyId:key.split(':')[1],config});return {...data,key};}if(!fixtures[key])throw Error('未知題材');return clone({...fixtures[key],key});}
export const dimensions=cells=>({w:Math.max(...cells.map(c=>c[0]))+1,h:Math.max(...cells.map(c=>c[1]))+1});
export function rotateCells(cells){const {h}=dimensions(cells);return cells.map(([x,y])=>[h-1-y,x]);}
const newBoard=f=>Array.from({length:f.h},(_,y)=>y<f.h-f.base.length?Array(f.w).fill(null):[...f.base[y-(f.h-f.base.length)]].map(v=>v==='1'?'base':null));
export function fits(f,board,p){
 return p.cells.every(([dx,dy])=>{const x=p.x+dx,y=p.y+dy;return x>=0&&x<f.w&&y>=0&&y<f.h&&!board[y][x];});
}
function spawn(f,board,index){
 if(index>=f.pieces.length)return null;
 const kind=f.pieces[index],cells=clone(shape[kind]),x=Math.floor((f.w-dimensions(cells).w)/2);
 return {kind,cells,x,y:0,index};
}
export function initialState(f){const board=newBoard(f);return {status:'active',started:false,board,piece:spawn(f,board,0),placed:0,lines:0,tick:0,nextFall:GRAVITY_TICKS,eventId:0,last:null,result:null};}
const feedback=(s,accepted,text,type='move')=>({...s,eventId:s.eventId+1,last:{accepted,text,type}});
function end(s,success,reason){return {...s,status:'complete',result:{success,reason}};}
function lock(f,s){
 const board=s.board.map(r=>r.slice()),p=s.piece;
 for(const [dx,dy]of p.cells)board[p.y+dy][p.x+dx]=p.kind;
 const remaining=board.filter(r=>!r.every(Boolean)),cleared=f.h-remaining.length;
 while(remaining.length<f.h)remaining.unshift(Array(f.w).fill(null));
 let n={...s,board:remaining,placed:s.placed+1,lines:s.lines+cleared,piece:null,nextFall:s.tick+GRAVITY_TICKS};
 n=feedback(n,true,cleared?'落定並消去 '+cleared+' 行！累計 '+n.lines+'/'+f.target+' 行。':'方塊已落定，累計 '+n.lines+'/'+f.target+' 行。',cleared?'clear':'lock');
 if(n.lines>=f.target)return end(n,true,'成功消除 '+n.lines+' 行，使用 '+n.placed+'/'+f.pieces.length+' 塊。');
 if(n.placed>=f.pieces.length)return end(n,false,'供件已用完，尚差 '+(f.target-n.lines)+' 行；保留最後盤面，可免費重試。');
 const next=spawn(f,n.board,n.placed);
 if(!fits(f,n.board,next))return end({...n,piece:null},false,'下一塊在頂端出生位置被已堆積的方塊擋住；尚差 '+(f.target-n.lines)+' 行，可免費重試。');
 return {...n,piece:next};
}
function fall(f,s){
 const next={...s.piece,y:s.piece.y+1};
 return fits(f,s.board,next)?{...s,piece:next}:lock(f,s);
}
export function advance(f,s,target){
 if(!s.started||s.status!=='active'||!Number.isInteger(target)||target<=s.tick)return s;
 let n={...s};
 while(n.status==='active'&&n.nextFall<=target){
  n={...n,tick:n.nextFall,nextFall:n.nextFall+GRAVITY_TICKS};
  n=fall(f,n);
 }
 return n.status==='active'?{...n,tick:target}:n;
}
export function reduce(f,s,a){
 if(s.status!=='active')return s;
 if(a.type==='start')return s.started?s:{...s,started:true};
 if(a.type==='advance')return advance(f,s,a.tick);
 if(!s.started||!s.piece)return s;
 if(a.type==='drop'){
  let p={...s.piece};
  while(fits(f,s.board,{...p,y:p.y+1}))p={...p,y:p.y+1};
  return lock(f,{...s,piece:p});
 }
 if(a.type==='down')return fall(f,s);
 if(!['left','right','rotate'].includes(a.type))return s;
 const p=a.type==='rotate'?{...s.piece,cells:rotateCells(s.piece.cells)}:{...s.piece,x:s.piece.x+(a.type==='left'?-1:1)};
 if(!fits(f,s.board,p))return feedback(s,false,a.type==='rotate'?'目前旋轉會撞到盤邊或已落定方塊，位置保持不變。':'那側有盤邊或已落定方塊，不能橫移。','refuse');
 return feedback({...s,piece:p},true,a.type==='rotate'?'已順時針旋轉。':'已橫移一格。','move');
}
const tileColors={base:['#566e73','#a0bac0','#354a51'],I:['#477f91','#b7f0ee','#265566'],O:['#ac7743','#f1cd84','#754b2b'],T:['#795598','#e4bbf5','#4a356d'],L:['#4b8666','#b5e0a2','#2f5d45']};
function block(type,x,y,active=false){const [fill,hi,lo]=tileColors[type];return '<g transform="translate('+x*32+' '+y*32+')"><rect x="1" y="1" width="30" height="30" rx="3" fill="'+fill+'" stroke="'+lo+'" stroke-width="2"/><path d="M5 26V6Q5 5 6 5H26" stroke="'+hi+'" stroke-width="2" fill="none"/><path d="M7 27H27V9" stroke="'+lo+'" stroke-width="2" fill="none"/><path d="M11 15L16 10 21 15 16 20Z" fill="'+hi+'" opacity=".28"/>'+(active?'<rect x="2.5" y="2.5" width="27" height="27" fill="none" stroke="#fff5bb" stroke-width="1.5" rx="3"/>':'')+'</g>';}
function boardSvg(f,s){
 const cells=s.board.flatMap((row,y)=>row.map((type,x)=>type?block(type,x,y):'')).join('');
 const active=s.piece?s.piece.cells.map(([x,y])=>block(s.piece.kind,s.piece.x+x,s.piece.y+y,true)).join(''):'';
 let grid='';for(let x=1;x<f.w;x++)grid+='<path d="M'+x*32+' 0V'+f.h*32+'"/>';for(let y=1;y<f.h;y++)grid+='<path d="M0 '+y*32+'H'+f.w*32+'"/>';
 return '<rect width="'+f.w*32+'" height="'+f.h*32+'" fill="#1c2b36"/><g stroke="#405661" stroke-width=".8">'+grid+'</g>'+cells+active;
}
function pieceSvg(kind){
 if(!kind)return '<span class="next-none">無</span>';
 const d=dimensions(shape[kind]);return '<svg width="'+d.w*32+'" height="'+d.h*32+'" viewBox="0 0 '+d.w*32+' '+d.h*32+'" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+kind+'形方塊">'+shape[kind].map(([x,y])=>block(kind,x,y)).join('')+'</svg>';
}
const css=`.b5a7{--gold:#efd59a;color:#fff0ce;background:radial-gradient(ellipse at top,#405957,#1d313a 72%);border:1px solid #ab9569;border-radius:12px;padding:8px;font:14px system-ui;box-sizing:border-box}.b5a7 *{box-sizing:border-box}.b5a7 [hidden]{display:none!important}.b5a7 h3,.b5a7 p{margin:5px 0}.b5a7 header{display:flex;align-items:center;justify-content:space-between;gap:5px;border-bottom:1px solid #ad9560;padding:4px 0 8px;color:var(--gold)}.b5a7 header strong{font-size:17px}.b5a7-stage{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;align-items:start;margin-top:8px}.b5a7-frame{background:linear-gradient(120deg,#a78859,#4a4e49 40%,#b5a078);border:1px solid #d9c38d;border-radius:8px;padding:5px;width:min(100%,calc(var(--board-desk-w) + 12px));justify-self:center}.b5a7-board{display:block;width:100%;height:auto;aspect-ratio:var(--ratio);border:1px solid #d4b682;border-radius:4px}.b5a7-panel{display:grid;gap:6px}.b5a7-next{display:flex;gap:10px;align-items:center;background:#263e42;border:1px solid #b29d6188;border-radius:7px;padding:8px}.b5a7-next svg{display:block;flex:none;width:56px;height:40px;max-width:100%;max-height:none}.b5a7-next{flex-wrap:wrap}.b5a7-future{display:flex;flex-wrap:wrap;gap:4px;align-items:center;width:100%}.b5a7-future span{display:grid;justify-items:center;gap:1px;padding:3px;border:1px solid #b29d6188;border-radius:5px;font-size:.68rem}.b5a7-future svg{width:38px;height:30px;max-width:100%;max-height:none}.b5a7-status{min-height:46px;padding:7px;background:#182c35;border-left:4px solid #84bc98;border-radius:6px;margin:0!important;line-height:1.4}.b5a7-status.bad{border-color:#f09684;color:#ffd8cc}.b5a7-status.good{border-color:#b4db83;color:#efffca}.b5a7-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}.b5a7 button{min-height:42px;border:1px solid #a58e60;border-radius:7px;background:linear-gradient(#50675e,#263f45);color:#fff0d0;font:700 14px system-ui;cursor:pointer;touch-action:manipulation}.b5a7 button:focus-visible{outline:2px solid #ffde99}.b5a7 button:disabled{opacity:.58}.b5a7 button[data-action=drop],.b5a7 button[data-action=start]{background:linear-gradient(#bf9a64,#75532b);border-color:#ebca8b}.b5a7 .wide{grid-column:span 3}.b5a7-controls{display:flex;gap:4px}.b5a7-controls button{flex:1}.b5a7-stat{color:#f9d998;font-weight:bold}.b5a7-progress{height:6px;background:#152a34;border-radius:3px;overflow:hidden}.b5a7-progress i{display:block;background:#d9be7a;height:100%}.b5a7-tip{line-height:1.4;color:#e1dfc8;font-size:12px}.b5a7 .next-none{color:#e1dcc1}@media(max-width:590px) and (orientation:portrait){.b5a7-stage{grid-template-columns:minmax(0,1fr) 100px;gap:6px}.b5a7-frame{grid-column:1;grid-row:2;width:min(100%,calc(var(--board-phone-w) + 12px))}.b5a7-board{width:100%;height:auto}.b5a7-panel{display:contents}.b5a7-stat{grid-row:1;grid-column:1/-1}.b5a7-progress{display:none}.b5a7-next{grid-column:2;grid-row:2;display:grid;justify-items:center;align-content:start;gap:4px;padding:5px;font-size:12px;min-width:0}.b5a7-next svg{width:60px;height:40px}.b5a7-next small{text-align:center}.b5a7-future{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3px}.b5a7-future>b{grid-column:1/-1}.b5a7-future span{min-width:0;padding:2px}.b5a7-future svg{width:30px;height:24px}.b5a7-status,.b5a7-actions,.b5a7-controls,.b5a7-tip{grid-column:1/-1}.b5a7-actions{grid-row:3}.b5a7-status{grid-row:4;min-height:0}.b5a7 button{min-height:44px}}@media(max-height:580px) and (orientation:landscape){.b5a7-frame{width:min(100%,calc(var(--board-land-w) + 12px))}.b5a7-board{width:100%;height:auto}.b5a7-panel{gap:4px}.b5a7-next{padding:4px}.b5a7-next svg{height:34px}.b5a7-future svg{height:24px}.b5a7 button{min-height:36px}.b5a7-stage{gap:7px}}`;
const btn=(id,label,extra='')=>'<button type="button" data-action="'+id+'" '+extra+'>'+label+'</button>';
function mountGame({container,config,versionId,academyId,playSound=()=>{},onResult=()=>{},onReset=()=>{}}){
 const f=getFixture(versionId+':'+academyId,config),el=document.createElement('section');el.className='b5a7';el.tabIndex=0;el.style.setProperty('--ratio',f.w+'/'+f.h);el.style.setProperty('--board-desk-w',Math.min(310,480*f.w/f.h)+'px');el.style.setProperty('--board-phone-w',330*f.w/f.h+'px');el.style.setProperty('--board-land-w',250*f.w/f.h+'px');
 el.innerHTML='<style>'+css+'</style><header><strong>'+f.label+'</strong><span data-stat="time">0.0 秒</span></header><div class="b5a7-stage"><div class="b5a7-frame"><svg class="b5a7-board" viewBox="0 0 '+f.w*32+' '+f.h*32+'" role="img" tabindex="0" aria-label="落塊盤面；方向鍵操控"></svg></div><div class="b5a7-panel"><div class="b5a7-stat"></div><div class="b5a7-progress"><i></i></div><div class="b5a7-next"></div><p class="b5a7-status" role="status" aria-live="polite"></p><div class="b5a7-actions">'+btn('start','開始落塊','class="wide"')+btn('left','← 左移')+btn('rotate','↻ 旋轉')+btn('right','右移 →')+btn('down','↓ 下一格')+btn('drop','⇊ 直接落下','style="grid-column:span 2"')+'</div><div class="b5a7-controls">'+btn('reset','免費重試')+btn('pause','暫停')+btn('resume','繼續','hidden')+'</div><p class="b5a7-tip">亮框方塊正在下落，每 0.8 秒自然下一格。直接落下沿目前欄位逐格檢查，遇到阻擋即落定；轉向不能穿牆或穿塊。</p></div></div>';
 container.append(el);let announced=false,previousEvent=0,startElapsed=null,renderKey='',nextKey='',raf=null,disposed=false;
 const board=el.querySelector('.b5a7-board'),status=el.querySelector('.b5a7-status'),act=id=>el.querySelector('[data-action='+id+']');
 function render(s){if(s.status==='idle')return;
  const done=s.status==='complete',blocked=done||s.paused,key=JSON.stringify([s.board,s.piece]);if(key!==renderKey){board.innerHTML=boardSvg(f,s);renderKey=key;}
  el.querySelector('[data-stat=time]').textContent=(s.tick*STEP_MS/1000).toFixed(1)+' 秒';
  el.querySelector('.b5a7-stat').textContent='消行 '+s.lines+'/'+f.target+'｜已用 '+s.placed+'/'+f.pieces.length+' 塊';
  el.querySelector('.b5a7-progress i').style.width=Math.min(100,s.lines/f.target*100)+'%';
  const supplyKey=s.placed+':'+(done?'complete':'active');
  if(nextKey!==supplyKey){
   nextKey=supplyKey;
   const waiting=done?[]:f.pieces.slice(s.piece.index+1);
   const remaining=f.pieces.length-s.placed;
   el.querySelector('.b5a7-next').innerHTML='<b>下一塊</b>'+(waiting.length?'<span class="b5a7-next-piece" data-supply-index="'+(s.piece.index+1)+'">'+pieceSvg(waiting[0])+'</span>':'<span class="next-none">無</span>')+
     '<small>'+(done?(remaining?'本局結束，'+remaining+' 塊未使用':'供件已用完'):'固定供件，剩 '+waiting.length+' 塊等候')+'</small>'+
     (waiting.length>1?'<div class="b5a7-future" aria-label="後續固定方塊"><b>後續：</b>'+waiting.slice(1).map((k,i)=>'<span data-supply-index="'+(s.piece.index+i+2)+'" title="第'+(s.piece.index+i+3)+'塊 '+k+'形">'+pieceSvg(k)+'<small>'+(s.piece.index+i+3)+'・'+k+'</small></span>').join('')+'</div>':'');
  }
  act('start').hidden=s.started||done;
  for(const id of ['left','rotate','right','down','drop'])act(id).disabled=blocked||!s.started;
  act('pause').hidden=done||s.paused;act('pause').disabled=!s.started;act('resume').hidden=!s.paused;
  status.className='b5a7-status '+(done?(s.result.success?'good':'bad'):s.last?.accepted===false?'bad':'');
  const message=s.paused?'已暫停，方塊不會下落。':done?(s.result.success?'成功！':'未通過。')+s.result.reason:s.last?.text??(s.started?'正在下落：移動、旋轉，或直接落下。':'先看底盤與下一塊，準備好再開始。');if(status.textContent!==message)status.textContent=message;
  if(s.eventId!==previousEvent){previousEvent=s.eventId;if(!done&&s.last)playSound(s.last.accepted?(s.last.type==='clear'?'interaction':'interaction'):'error');}
  if(done&&!announced){announced=true;playSound(s.result.success?'success':'failure');onResult({...s.result,gameId:'C07',versionId,academyId});}
 }
 const session=createSession({prototype:{kind:'challenge',canPause:true,initial:()=>initialState(f),reduce:(s,a)=>reduce(f,s,a)},context:{gameplayId:'C07',versionId,academyId},onChange:render});
 const sync=()=>{const s=session.getState();if(s.started&&!s.paused&&s.status==='active'&&startElapsed!==null){const tick=Math.floor((s.elapsedMs-startElapsed)/STEP_MS);if(tick>s.tick)session.dispatch({type:'advance',tick});}};
 function step(){if(disposed)return;sync();if(session.getState().status!=='complete')raf=requestAnimationFrame(step);else raf=null;}
 const run=()=>{if(raf===null)raf=requestAnimationFrame(step);};
 function reset(){if(raf!==null)cancelAnimationFrame(raf);raf=null;startElapsed=null;announced=false;previousEvent=0;renderKey='';nextKey='';onReset();session.reset();run();}
 function handle(id){
  if(id==='reset'){reset();return;}
  if(id==='pause'){sync();session.pause();return;}
  if(id==='resume'){session.resume();return;}
  if(id==='start'){const s=session.getState();if(s.started||s.paused)return;startElapsed=s.elapsedMs;session.dispatch({type:'start'});if(innerWidth<=600||innerHeight<=580)el.scrollIntoView({block:'start',behavior:'instant'});board.focus({preventScroll:true});run();return;}
  sync();session.dispatch({type:id});
 }
 session.listen(el,'click',e=>{const b=e.target.closest('[data-action]');if(b&&!b.disabled)handle(b.dataset.action);});
 session.listen(el,'keydown',e=>{const mapping={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'rotate',ArrowDown:'down',' ':'drop'};if(!mapping[e.key]||e.target.tagName==='BUTTON'&&e.key===' ')return;e.preventDefault();if(!e.repeat)handle(mapping[e.key]);});
 session.start();session.bindFocus(document,window);run();
 return {getState:()=>session.getState(),reset,dispose(){disposed=true;if(raf!==null)cancelAnimationFrame(raf);raf=null;session.leave();el.remove();}};
}
function guide(f){return {goal:'操控正在落下的固定方塊，消除 '+f.target+' 橫行。'+(f.base.length?'底層已有不平整的缺口，要從上方填進。':'盤面從空盤開始，前一塊落點會影響下一塊。'),controls:'先按開始落塊；用左移、右移、順時針旋轉、下一格或直接落下。亦可聚焦盤面用方向鍵、空白鍵。',success:'任何合法落片方式累計消除 '+f.target+' 行且沒有堆到頂端即通關。',failure:'供件用完仍未達標，或下一片出生被堵住即未通過；非法移動與旋轉會拒絕，盤面不變，免費同難度重試。',rules:['每0.8秒往下一格，若下一格不能進入便落定；沒有另外的倒數限制。','旋轉以方塊左上為基準，沒有穿牆或自動移位；直接落下逐格檢查碰撞，不可跨過阻擋。','完整橫行同時消除，上方所有剩餘行整體下移。下一塊與全部剩餘固定供件依序公開；供件次序固定，重試相同。','可以暫停，視窗切到背景會凍結有效時間。'],demo:['例（不是本關盤面）：一橫行六格已有四格，落下兩格寬且不碰阻擋的方塊，補足後整行消去；上方的塊隨剩餘行下降。'],hint:'想一想下一塊需要的寬與高；不要把洞的入口封死。留下可從上方進入的空位，比只追求眼前堆得低更有用。'};}
export const games=[{id:'C07',name:'落塊消行',versions:[['C07-1','預填缺口旋落',['01','20']],['C07-2','空盤連續造勢',['27','31']]].map(([id,name,aa])=>({id,name,themes:aa.map(academyId=>{const f=getFixture(id+':'+academyId);return {academyId,label:f.label,playerGuide:guide(f)};})})),mount:mountGame}];

for(const descriptor of games){descriptor.resolveConfig=resolveConfig;descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+':'+academyId,f=getFixture(key,config);return guide(f);};}
