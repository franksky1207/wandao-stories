// C66-1: fictional, local rehearsal models; no real-world security procedures.
// All timing is atomic player-issued turns. Geometry and view indicators use the exact same ray function.
const clone=x=>structuredClone(x);
const key=([x,y])=>x+','+y;
const eq=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const g=(x,y,dx,dy,r)=>({p:[x,y],d:[dx,dy],r});
const guide=(goal,controls,success,failure)=>({goal,controls,success,failure});
const boards={
 '23':{w:5,h:4,start:[1,2],exit:[5,2],marks:[[3,4]],walls:[[2,1],[4,3]],route:[g(3,1,0,1,2),g(4,1,0,1,2),g(4,2,-1,0,2),g(3,2,0,-1,2)],
 title:'無牆城・遮棚試光',label:'建築學院｜遮棚試光',tag:'共享屋面示教',motif:'canopy',markName:'棚布印記',exitName:'驗收臺',scene:'23/23-02.webp',playerGuide:guide('在無牆城的縮尺遮棚示教臺，取回棚布印記，再走到驗收臺。','點相鄰格或方向鍵走一格，也可以按等一拍。每步後，巡光模型沿公開四拍路線前進並轉向。實線光紋是本拍，虛線為下一拍；棚壁擋光也擋路。','取到棚布印記且未被照見、沒有與巡光模型相撞，最後到驗收臺。','每步後會檢查下一拍視線、同格及換位相撞；失敗可免費重試。不能穿棚壁或跳格，無倒數。')},
 '35':{w:6,h:4,start:[1,4],exit:[6,1],marks:[[3,3],[5,4]],walls:[[2,2],[2,1],[4,4]],route:[g(3,1,1,0,2),g(4,1,0,1,2),g(4,2,-1,0,3),g(3,2,0,1,2)],
 title:'下場城・暗幕換景',label:'表演學院｜暗幕換景',tag:'舞臺燈眼排練',motif:'stage',markName:'換景印記',exitName:'下場臺',scene:'35/35-02.webp',playerGuide:guide('替排練道具收齊兩枚換景印記，從場邊安全退到下場臺。','點相鄰格或方向鍵走一格，等一拍可以等燈眼轉開。燈眼走四拍循環，每步換相位；兩枚道具位置不同，布幕遮斷視域。','兩枚印記都取到且從未被燈眼照見、也沒相撞，最後走到下場臺。','被照見、同格或跟燈眼相向換格即中斷排練，可免費重試；非法跨格不走拍。無倒數。')}
};
export const stealthThemes=Object.freeze(Object.fromEntries(Object.entries(boards).map(([academyId,{label,playerGuide}])=>[academyId,{academyId,label,playerGuide}])));
export const boardFor=a=>clone(boards[a]);
const inside=(b,p)=>Number.isInteger(p[0])&&Number.isInteger(p[1])&&p[0]>=1&&p[0]<=b.w&&p[1]>=1&&p[1]<=b.h;
const blocked=(b,p)=>!inside(b,p)||b.walls.some(q=>eq(q,p));
export function visibleCells(b,phase){
 const {p,d,r}=b.route[phase%b.route.length],out=[];
 for(let i=1;i<=r;i++){const q=[p[0]+d[0]*i,p[1]+d[1]*i];if(blocked(b,q))break;out.push(q);}
 return out;
}
export function newStealth(academyId){
 const b=boards[academyId];if(!b)throw Error('未驗證院別');
 return{kind:'challenge',id:'C66',versionId:'C66-1',academyId,pos:[...b.start],phase:0,turn:0,collected:[],status:'active',result:null,feedback:'先讀本拍及下一拍光紋，決定走一步或原地等。'};
}
export function transition(s,action,b=boards[s.academyId]){
 if(s.status!=='active')return s;
 if(!action||!['move','wait'].includes(action.type))return s;
 const p=action.type==='wait'?[...s.pos]:action.pos;
 if(!Array.isArray(p)||p.length!==2||blocked(b,p)||Math.abs(p[0]-s.pos[0])+Math.abs(p[1]-s.pos[1])!==(action.type==='wait'?0:1))return s;
 const phase=(s.phase+1)%b.route.length,old=b.route[s.phase].p,next=b.route[phase].p;
 const n={...s,pos:[...p],phase,turn:s.turn+1};
 const collision=eq(p,next),swap=eq(s.pos,next)&&eq(p,old),exposed=visibleCells(b,phase).some(q=>eq(q,p));
 if(collision||swap||exposed){
  const reason=collision?'collision':swap?'swap':'exposed';
  return{...n,status:'complete',result:{success:false,reason},feedback:collision?'與巡影模型同格，排練中斷。':swap?'和巡影模型在同一邊相向換位，排練中斷。':'下一拍的光紋照到了你，排練中斷。'};
 }
 const mark=b.marks.findIndex(q=>eq(q,p)),collected=mark>=0&&!s.collected.includes(mark)?[...s.collected,mark]:s.collected;
 n.collected=collected;
 if(eq(p,b.exit)&&collected.length===b.marks.length)return{...n,status:'complete',result:{success:true,reason:'exit'},feedback:'印記已收齊，安全抵達出口！'};
 n.feedback=eq(p,b.exit)?'已到出口，但還有印記沒取；繼續排練。':collected!==s.collected?'取到一枚印記，繼續前往下一處。':action.type==='wait'?'原地等了一拍：巡影已換位。':'安全前進：巡影已同步換位。';
 return n;
}
export const stealthReduce=transition;
const esc=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const arrow=([x,y])=>x===1?'→':x===-1?'←':y===1?'↓':'↑';
const icon=(name)=>({player:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l8 14-8 7-8-7z" fill="#efc783"/><path d="M15 22l9 6 9-6 8 18-17 5-17-5z" fill="#80d9db" stroke="#eafaff" stroke-width="1.6"/><path d="M21 11h6" stroke="#172d39" stroke-width="3"/></svg>',guard:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 24Q24 2 40 24Q24 46 8 24z" fill="#f7c16e" stroke="#ffebac" stroke-width="1.8"/><circle cx="24" cy="24" r="10" fill="#4f3545"/><circle cx="24" cy="24" r="4" fill="#fff5d8"/><path d="M24 2v8M24 38v8" stroke="#d3a566" stroke-width="2.5"/></svg>',mark:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l14 10v20L24 44 10 34V14z" fill="#c6a75d" stroke="#fff0b7" stroke-width="2"/><path d="m24 11 8 13-8 13-8-13z" fill="#fff3d9"/></svg>',exit:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 43V15Q24-2 39 15V43z" fill="#24474b" stroke="#98dfc9" stroke-width="3"/><path d="M16 25l8 8 10-14" fill="none" stroke="#e0ffe4" stroke-width="3"/></svg>'}[name]||'');
function mount({container,versionId,academyId,assetURL=p=>p,onResult,onReset=()=>{},playSound=()=>{}}){
 if(versionId!=='C66-1'||!boards[academyId])throw Error('未實作巡探版本／院別');
 const b=boards[academyId];let s=newStealth(academyId),disposed=false,reported=false;
 const root=document.createElement('section');root.className='ig-stealth '+b.motif;root.tabIndex=0;root.style.setProperty('--stealth-bg','url("'+assetURL('assets/backgrounds/'+b.scene)+'")');
 root.innerHTML='<header><div><span class="st-kicker">'+b.tag+'</span><h3>'+b.title+'</h3><p>回合制巡光 · 印記與出口</p></div><button data-act="reset">重新排練 ↻</button></header><div class="st-layout"><div class="st-board-area"><div class="st-board" role="group" aria-label="巡影盤面"></div><div class="st-legend"><span>◆ 實紋：現在</span><span>▧ 虛紋：下一拍</span><span>◉ 巡影</span><span>◈ 印記</span></div></div><aside><div class="st-summary"></div><div class="st-route" aria-label="公開巡影四拍路線"></div><div class="st-buttons"><button data-act="dir" data-d="0,-1" aria-label="上一步">↑</button><button data-act="dir" data-d="-1,0" aria-label="左一步">←</button><button data-act="wait">等一拍</button><button data-act="dir" data-d="1,0" aria-label="右一步">→</button><button data-act="dir" data-d="0,1" aria-label="下一步">↓</button></div><p class="st-feedback" role="status" aria-live="polite"></p></aside></div>';
 container.append(root);const board=root.querySelector('.st-board'),summary=root.querySelector('.st-summary'),route=root.querySelector('.st-route'),feedback=root.querySelector('.st-feedback');
 board.style.gridTemplateColumns='repeat('+b.w+', minmax(0,1fr))';
 function draw(){
  const look=visibleCells(b,s.phase),next=visibleCells(b,s.phase+1),guard=b.route[s.phase],active=s.status==='active';
  board.innerHTML=Array.from({length:b.w*b.h},(_,i)=>{
   const p=[i%b.w+1,Math.floor(i/b.w)+1],k=key(p),wall=blocked(b,p),here=eq(p,s.pos),isGuard=eq(p,guard.p),now=look.some(q=>eq(q,p)),then=next.some(q=>eq(q,p)),mark=b.marks.findIndex(q=>eq(q,p)),hasMark=mark>=0&&!s.collected.includes(mark),exit=eq(p,b.exit),adj=Math.abs(p[0]-s.pos[0])+Math.abs(p[1]-s.pos[1])===1;
   let cls=['st-tile',wall?'wall':'',now?'lit':'',then?'next-lit':'',here?'here':'',isGuard?'guard':'',hasMark?'mark':'',exit?'exit':''].join(' ');
   const label=['第'+p[1]+'列第'+p[0]+'欄',wall?'遮蔽牆':'',here?'玩家':'',isGuard?'巡影':'',now?'目前視域':'',then?'下一拍視域':'',hasMark?b.markName:'',exit?b.exitName:''].filter(Boolean).join('、');
   return '<button type="button" class="'+cls+'" data-act="tile" data-pos="'+k+'" aria-label="'+esc(label)+'" '+(!active||wall||!adj?'disabled':'')+'><small>'+p[0]+','+p[1]+'</small>'+(exit?'<span class="st-exit">'+icon('exit')+'</span>':'')+(hasMark?'<span class="st-mark">'+icon('mark')+'</span>':'')+(isGuard?'<span class="st-guard">'+icon('guard')+'<b>'+arrow(guard.d)+'</b></span>':'')+(here?'<span class="st-player">'+icon('player')+'</span>':'')+'</button>';
  }).join('');
  summary.innerHTML='<strong>第 '+s.turn+' 拍</strong><span>'+b.markName+' '+s.collected.length+' / '+b.marks.length+'</span>';
  route.innerHTML=b.route.map((g,i)=>'<div class="'+(i===s.phase?'current':i===(s.phase+1)%b.route.length?'following':'')+'"><b>'+(i+1)+'</b><span>'+key(g.p)+' '+arrow(g.d)+'</span><small>視距 '+g.r+'</small></div>').join('');
  feedback.textContent=s.feedback;root.dataset.result=active?'active':s.result.success?'success':'failure';
  root.querySelectorAll('.st-buttons button').forEach(btn=>{let d=btn.dataset.d?.split(',').map(Number);btn.disabled=!active||(d&&blocked(b,[s.pos[0]+d[0],s.pos[1]+d[1]]));});
 }
 function dispatch(action){
  if(disposed)return;let n=transition(s,action);if(n===s)return;s=n;draw();
  if(s.status==='complete'&&!reported){reported=true;playSound(s.result.success?'success':'failure');onResult?.({success:s.result.success,status:'complete',kind:'challenge',id:'C66',versionId,academyId});}
  else playSound('interaction');
 }
 function reset(){if(disposed)return;onReset();reported=false;s=newStealth(academyId);draw();}
 function click(e){const d=e.target.closest('[data-act]')?.dataset;if(!d)return;if(d.act==='reset')reset();if(d.act==='tile'){dispatch({type:'move',pos:d.pos.split(',').map(Number)});root.focus({preventScroll:true});}if(d.act==='wait')dispatch({type:'wait'});if(d.act==='dir'){const [x,y]=d.d.split(',').map(Number);dispatch({type:'move',pos:[s.pos[0]+x,s.pos[1]+y]});}}
 function keyboard(e){const dirs={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};if(e.repeat)return;if(dirs[e.key]){e.preventDefault();const d=dirs[e.key];dispatch({type:'move',pos:[s.pos[0]+d[0],s.pos[1]+d[1]]});}else if(e.key===' '&&e.target===root){e.preventDefault();dispatch({type:'wait'});}}
 root.addEventListener('click',click);root.addEventListener('keydown',keyboard);draw();
 return{reset,getState:()=>clone(s),dispose(){if(disposed)return;disposed=true;root.removeEventListener('click',click);root.removeEventListener('keydown',keyboard);root.remove();}};
}
export const games=[{id:'C66',name:'影櫃巡探',versions:[{id:'C66-1',name:'同步巡影',themes:Object.values(stealthThemes)}],mount}];
