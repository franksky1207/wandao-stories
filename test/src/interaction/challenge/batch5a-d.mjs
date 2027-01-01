/** C20: R08 fixed-clock snake. All boards and food order are public; no solver in runtime. */
import {createFixedClock} from './batch1-realtime.mjs';
import {resolveLateVersion} from './external-config-late.mjs';
const V={U:[-1,0],R:[0,1],D:[1,0],L:[0,-1]},op={U:'D',D:'U',L:'R',R:'L'},labels={U:'↑ 上',R:'→ 右',D:'↓ 下',L:'← 左'},eq=(a,b)=>a[0]===b[0]&&a[1]===b[1],clone=x=>JSON.parse(JSON.stringify(x));
const fixtures={
 'C20-1:11':{academyId:'11',label:'小銀魚・紙魚試道',source:'11:11C17',rows:5,cols:5,body:[[2,2],[2,1],[2,0]],foods:[[2,3],[1,3],[1,2],[0,2]],walls:[],period:96,window:72,object:'露珠',snake:'紙魚',color:'#6ebbb3',trim:'#eaf6cf',bg:'11-03'},
 'C20-1:22':{academyId:'22',label:'木珠長尾蛇・撤尾格試道',source:'22:22C13',rows:6,cols:6,body:[[2,1],[2,0]],foods:[[2,2],[3,2],[3,5],[3,4],[0,2]],walls:[],period:144,window:144,object:'魔光珠',snake:'木珠蛇',color:'#ae9adf',trim:'#fff0cb',bg:'22-02'},
 'C20-2:25':{academyId:'25',label:'沿著低星岸繞回去',source:'25:25C21',rows:5,cols:5,body:[[2,2],[2,1],[2,0]],foods:[[1,2],[1,3],[2,3],[0,3]],walls:[[1,1],[3,3]],period:144,window:144,object:'光格果',snake:'光鳥長隊',color:'#e3ae76',trim:'#fff1cb',bg:'25-03'},
 'C20-2:06':{academyId:'06',label:'巨鵝巡隊越排越長・港灣狹道',source:'06:OC17',rows:4,cols:7,body:[[1,2],[1,1],[1,0]],foods:[[1,3],[1,2],[3,5],[0,6]],walls:[[1,4],[2,4]],period:144,window:144,object:'貝珠',snake:'紙鵝隊',color:'#8bc5db',trim:'#f9e8b1',bg:'06-01'}
};
export function resolveConfig({versionId,academyId,config}){return resolveLateVersion({versionId,academyId,config,fixtures:fixtures});}
export const getSnakeFixture=(k,config)=>config===undefined?clone(fixtures[k]):resolveConfig({versionId:k.split(':')[0],academyId:k.split(':')[1],config});
export function createSnake(f){return {body:clone(f.body),dir:'R',pending:null,tick:0,beat:0,eaten:0,waiting:false,status:'ready',result:null,last:'先看食物順序及蛇身，再開始。',events:[],rejected:0,collision:null};}
export function startSnake(s){if(s.status==='ready'){s.status='active';s.last='開始！選下一步的方向。';return true;}return false;}
export function snakeInput(f,s,d){
 let reason='';
 if(s.status!=='active')return false;
 if(!V[d])reason='請選四個方向之一。';
 else if(s.pending!==null)reason='這拍已有方向，下一拍才能再選。';
 else if(s.tick%f.period>=f.window)reason='這拍方向選擇時間已過，下一拍再選。';
 else if(d===op[s.dir])reason='不能直接掉頭撞向自己的身體；可轉向旁邊。';
 if(reason){s.last=reason;s.rejected++;return false;}
 s.pending=d;s.last='下一步：'+labels[d];return true;
}
export function snakeStep(f,s){
 if(s.status!=='active')return false;
 s.tick++;if(s.tick%f.period)return false;
 const dir=s.pending??s.dir,[dr,dc]=V[dir],head=[s.body[0][0]+dr,s.body[0][1]+dc],target=f.foods[s.eaten],eating=!s.waiting&&eq(head,target),occupied=eating?s.body:s.body.slice(0,-1);
 s.dir=dir;s.pending=null;s.beat++;
 let cause=head[0]<0||head[0]>=f.rows||head[1]<0||head[1]>=f.cols?'撞到盤面外框':f.walls.some(x=>eq(x,head))?'撞到固定障礙':occupied.some(x=>eq(x,head))?'撞到自己的身體':'';
 if(cause){s.collision=head;s.status='failure';s.last=cause+'！第 '+s.beat+' 步，還差 '+(f.foods.length-s.eaten)+' 件食物。請免費重試同一盤。';s.result={success:false,reason:s.last};}
 else {
  s.body.unshift(head);if(eating){s.eaten++;if(s.eaten===f.foods.length){s.status='success';s.last='成功！依序吃完全部 '+s.eaten+' 件食物，蛇身沒有碰撞。';s.result={success:true,reason:s.last};}else{s.waiting=s.body.some(x=>eq(x,f.foods[s.eaten]));s.last=s.waiting?'下一件食物位置仍被身體占住；繞行讓尾巴離開，才會出現。':'已吃第 '+s.eaten+' 件，蛇身長一格。';}}
  else{ s.body.pop();if(s.waiting&&!s.body.some(x=>eq(x,f.foods[s.eaten]))){s.waiting=false;s.last='尾巴已離開食格，下一件食物出現！';}else s.last=s.waiting?'食物仍在等待尾巴離開。':'安全前進一格。';}
 }
 s.events.push({beat:s.beat,dir,head,eating:eating&&!cause,eaten:s.eaten,waiting:s.waiting,status:s.status});if(s.events.length>100)s.events.shift();return true;
}
const guide=f=>({goal:'控制'+f.snake+'，依序吃完圖上標示的 '+f.foods.length+' 件'+f.object+'，全程不可撞牆、障礙或自己的身體。後續食位若被蛇身蓋住，尾巴離開才會出現（不是故障）。',controls:'先看盤面再按開始。以方向鍵或下方四個箭頭操作；每 '+(f.period/120)+' 秒前進一格，每拍第一個合法方向才算，不能直接反向；沒選就沿原方向。'+(f.window<f.period?'每拍前 '+f.window/120+' 秒可選方向。':''),success:'所有食物依序確實吃完即成功；未吃完不算通關。',failure:'撞到邊界、固定障礙或未離開的蛇身就失敗；畫面指出碰撞位置及缺少件數。可免費重試相同盤。',rules:['金色實心圈是當前食物；未出現的後續位置用虛線編號表示，不可提前吃。','吃到食物尾巴不動，身體長一格；沒吃則尾巴離開，當拍撤走的尾格可通過。','下一件食格若被蛇身占據，只等蛇身離開後生成，不跳過、不因時間等待而生成。','暫停與背景切換會凍結。無額外總倒數。'],demo:['例如離尾格若本拍沒有食物，頭可進去；若吃到食物則尾巴留在原處，不能把該格當空格。'],hint:'轉彎前先看蛇身最後一格的位置和下一件食物；留出回頭空間。狹道中不要只盯當前食物。'});
const css='.d20{display:grid;gap:7px;color:#f8eed8;min-width:0}.d20 h3,.d20 p{margin:0}.d20 h3{font-size:1rem;color:#ffe3a4}.d20 .d20-board{--d20-height:min(49vh,425px);width:min(100%, calc(var(--d20-height) * var(--d20-ratio)));height:auto;max-height:var(--d20-height);margin-inline:auto;display:block;filter:drop-shadow(0 6px 12px #0008);border:1px solid #a99766;border-radius:12px;background:#152d39;touch-action:none}.d20-hud{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.d20-hud b{border:1px solid #bca46b;background:#263f48;border-radius:7px;padding:5px 8px}.d20-nav,.d20-dir{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}.d20 button{min-height:44px;min-width:48px;touch-action:manipulation;border:1px solid #bd9d68;background:#334b56;color:#fff0c9;border-radius:8px;font-weight:650}.d20 button[aria-pressed=true]{background:#c59f61;color:#172e39}.d20 button:disabled{opacity:.55}.d20-progress{width:100%;height:12px;accent-color:#79c5b8}.d20-status{font-size:.86rem;min-height:2.3em;background:#203541;padding:6px;border-radius:7px;border-left:3px solid #bb9d6b}.d20-status[data-fail=true]{border-color:#e78e84;color:#ffd3ca}.d20-legend{font-size:.8rem;color:#e6d8b8}.d20-controls{display:grid;grid-template-columns:1fr;gap:5px}@media(max-height:500px) and (orientation:landscape){.d20 .d20-board{--d20-height:42vh}.d20-controls{grid-template-columns:1fr 1fr}.d20 button{min-height:44px}}';
const esc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function mount({container,config,versionId,academyId,assetURL,playSound,onReset,onResult}){
 const f=resolveConfig({versionId,academyId,config});if(!f)throw Error('C20 fixture');
 const root=document.createElement('section');root.className='d20';
 root.innerHTML='<style>'+css+'</style><h3>'+esc(f.label)+'</h3><div class="d20-hud"><b data-eaten></b><b data-length></b><b data-direction></b><b data-wait></b></div><svg class="d20-board" role="img" aria-label="蛇身格盤" viewBox="0 0 '+(f.cols*64)+' '+(f.rows*64)+'"></svg><p class="d20-legend">金色實心＝現在可吃；虛線號碼＝稍後的固定食位；紅磚＝障礙。食位被蛇身占住時，尾巴離開才會出現。</p><progress class="d20-progress" max="'+f.period+'" value="0" aria-label="下一步倒數"></progress><p class="d20-status" aria-live="polite"></p><div class="d20-controls"><div class="d20-dir">'+Object.keys(V).map(d=>'<button type="button" data-d20-dir="'+d+'">'+labels[d]+'</button>').join('')+'</div><div class="d20-nav"><button type="button" data-d20-start>開始</button><button type="button" data-d20-pause disabled>暫停</button><button type="button" data-d20-reset>重新挑戰</button></div></div>';
 container.append(root);const q=x=>root.querySelector(x),board=q('svg'),meter=q('progress'),status=q('.d20-status'),ac=new AbortController(),listen=(el,t,fn)=>el.addEventListener(t,fn,{signal:ac.signal});
 board.style.setProperty('--d20-ratio',String(f.cols/f.rows));
 let s=createSnake(f),paused=false,disposed=false,raf=0,retired=false;
 const clock=createFixedClock(()=>{const before=s.eaten;if(snakeStep(f,s)){if(s.eaten>before)playSound?.('interaction');render();if(s.result&&!retired){retired=true;clock.pause();playSound?.(s.result.success?'success':'failure');onResult(s.result);}}},()=>{meter.value=s.tick%f.period;});
 function render(){
  const pos=a=>[a[1]*64+32,a[0]*64+32],xy=a=>pos(a).join(','),rect=(a,w,fill,stroke)=>'<rect x="'+(a[1]*64+(64-w)/2)+'" y="'+(a[0]*64+(64-w)/2)+'" width="'+w+'" height="'+w+'" rx="7" fill="'+fill+'" stroke="'+stroke+'"/>';
  let html='<defs><linearGradient id="d20-water" x2="1" y2="1"><stop stop-color="#305d65"/><stop offset="1" stop-color="#142b36"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#d20-water)"/>';
  for(let r=0;r<f.rows;r++)for(let c=0;c<f.cols;c++)html+=rect([r,c],61,'#19343d99','#8ab2ad55');
  for(const a of f.walls){html+=rect(a,56,'#683b42','#f0a493');let [x,y]=pos(a);html+='<path d="M'+(x-21)+' '+(y-12)+'h42m-42 15h42m-20-30v15m-10 0v15m20 0v15" stroke="#df9689" fill="none" stroke-width="3"/>';}
  for(let i=s.eaten;i<f.foods.length;i++){let [x,y]=pos(f.foods[i]),active=i===s.eaten&&!s.waiting;html+='<g><circle cx="'+x+'" cy="'+y+'" r="21" fill="'+(active?'#eebf67':'#17313900')+'" stroke="'+(active?'#ffefac':'#e2cf98')+'" stroke-width="3" '+(active?'':'stroke-dasharray="5 4"')+'/><text x="'+x+'" y="'+(y+7)+'" fill="'+(active?'#40301b':'#f4e6b7')+'" font-size="21" font-weight="bold" text-anchor="middle">'+(i+1)+'</text></g>';}
  if(s.body.length>1)html+='<polyline points="'+s.body.map(xy).join(' ')+'" stroke="#17343b" stroke-width="42" fill="none" stroke-linejoin="round" stroke-linecap="round"/><polyline points="'+s.body.map(xy).join(' ')+'" stroke="'+f.color+'" stroke-width="34" fill="none" stroke-linejoin="round" stroke-linecap="round"/>';
  for(let i=s.body.length-1;i>0;i--){let [x,y]=pos(s.body[i]);html+='<circle cx="'+x+'" cy="'+y+'" r="'+(i===s.body.length-1?12:13)+'" fill="'+f.trim+'" opacity=".62"/>';}
  const [x,y]=pos(s.body[0]),[dy,dx]=V[s.dir];html+='<g transform="translate('+x+' '+y+') rotate('+({R:0,D:90,L:180,U:270}[s.dir])+')"><path d="M-24 -18Q-8 -29 12 -23L28 -7Q31 0 28 7L12 23Q-8 29 -24 18Z" fill="'+f.color+'" stroke="'+f.trim+'" stroke-width="3"/><circle cx="10" cy="-10" r="5" fill="#182e36"/><circle cx="10" cy="10" r="5" fill="#182e36"/><path d="M23 -5l7 5-7 5" fill="#ffce75"/></g>';
  for(let i=s.eaten+1;i<f.foods.length;i++){if(s.body.some(a=>eq(a,f.foods[i]))){let [fx,fy]=pos(f.foods[i]);html+='<g><circle cx="'+(fx+19)+'" cy="'+(fy-19)+'" r="11" fill="#173139" stroke="#ead7a2" stroke-dasharray="3 2"/><text x="'+(fx+19)+'" y="'+(fy-14)+'" font-size="14" font-weight="bold" fill="#fff3c0" text-anchor="middle">'+(i+1)+'</text></g>';}}
  if(s.waiting&&s.eaten<f.foods.length){let [tx,ty]=pos(f.foods[s.eaten]);html+='<circle cx="'+tx+'" cy="'+ty+'" r="26" fill="none" stroke="#ffd174" stroke-width="3" stroke-dasharray="4 4"/><text x="'+tx+'" y="'+(ty+7)+'" fill="#fff7cc" font-size="18" font-weight="bold" text-anchor="middle">等</text>';}
  if(s.collision){let [cx,cy]=pos([Math.max(0,Math.min(f.rows-1,s.collision[0])),Math.max(0,Math.min(f.cols-1,s.collision[1]))]);html+='<path d="M'+(cx-25)+' '+(cy-25)+'l50 50m0 -50l-50 50" stroke="#ff8278" stroke-width="7" stroke-linecap="round"/>';}
  board.innerHTML=html;q('[data-eaten]').textContent='食物 '+s.eaten+'／'+f.foods.length;q('[data-length]').textContent='身長 '+s.body.length+' 格';q('[data-direction]').textContent='朝向 '+labels[s.dir]+(s.pending?'・下一步 '+labels[s.pending]:'');q('[data-wait]').textContent=s.waiting?'第 '+(s.eaten+1)+' 件等待尾巴離開':'第 '+Math.min(s.eaten+1,f.foods.length)+' 件'+(s.result?.success?'已收齊':'可吃');status.textContent=paused?'已暫停。繼續後由同一拍接續。':s.last;status.dataset.fail=String(s.status==='failure');root.dataset.state=s.status;root.dataset.paused=String(paused);q('[data-d20-start]').disabled=s.status!=='ready';q('[data-d20-pause]').disabled=s.status!=='active';q('[data-d20-pause]').textContent=paused?'繼續':'暫停';for(const b of root.querySelectorAll('[data-d20-dir]')){b.disabled=s.status!=='active'||paused;b.setAttribute('aria-pressed',String(s.pending===b.dataset.d20Dir));}meter.value=s.tick%f.period;
 }
 function sync(){if(!paused&&!disposed&&s.status==='active')clock.advance(performance.now());}
 function run(){if(!raf&&!disposed&&!paused&&s.status==='active')raf=requestAnimationFrame(frame);}
 function frame(t){raf=0;if(!disposed&&!paused&&s.status==='active')clock.advance(t);run();}
 function setPause(v){if(disposed||s.status!=='active'||v===paused)return;if(v){sync();if(s.status!=='active')return;paused=true;clock.pause();if(raf)cancelAnimationFrame(raf);raf=0;}else{if(document.hidden)return;paused=false;clock.start(performance.now());run();}render();}
 function reset(){if(disposed)return;clock.reset();if(raf)cancelAnimationFrame(raf);raf=0;s=createSnake(f);paused=false;retired=false;onReset();render();}
 function choose(d){if(disposed||paused||document.hidden||s.status!=='active')return;sync();if(s.status==='active'){snakeInput(f,s,d);render();}}
 listen(q('[data-d20-start]'),'click',()=>{if(!document.hidden&&startSnake(s)){clock.start(performance.now());render();run();}});
 listen(q('[data-d20-pause]'),'click',()=>setPause(!paused));listen(q('[data-d20-reset]'),'click',reset);
 for(const b of root.querySelectorAll('[data-d20-dir]'))listen(b,'click',()=>choose(b.dataset.d20Dir));
 listen(window,'keydown',e=>{const d={ArrowUp:'U',ArrowRight:'R',ArrowDown:'D',ArrowLeft:'L',w:'U',d:'R',s:'D',a:'L'}[e.key];if(!d||e.repeat||e.altKey||e.ctrlKey||e.metaKey||s.status!=='active'||paused||/INPUT|TEXTAREA|SELECT/.test(e.target?.tagName))return;e.preventDefault();choose(d);});
 listen(document,'visibilitychange',()=>{if(document.hidden)setPause(true);});listen(window,'blur',()=>setPause(true));
 render();return {getState:()=>clone({...s,paused,disposed,versionId,academyId}),reset,dispose(){if(disposed)return;disposed=true;clock.reset();if(raf)cancelAnimationFrame(raf);raf=0;ac.abort();root.remove();}};
}
export const games=[{id:'C20',name:'貪食蛇',versions:[{id:'C20-1',name:'有限食序'},{id:'C20-2',name:'狹道與等待'}].map(v=>({...v,themes:Object.entries(fixtures).filter(([k])=>k.startsWith(v.id+':')).map(([k,f])=>({academyId:f.academyId,label:f.label,playerGuide:guide(f)}))})),mount}];

for(const descriptor of games){descriptor.resolveConfig=resolveConfig;descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+':'+academyId,f=getSnakeFixture(key,config);return guide(f);};}
