import {resolveExternalConfig} from '../shared/external-config.mjs';
// C66-1: fictional, local rehearsal models; no real-world security procedures.
// All timing is atomic player-issued turns. Geometry and view indicators use the exact same ray function.
const clone=x=>structuredClone(x);
const key=([x,y])=>x+','+y;
const eq=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const g=(x,y,dx,dy,r)=>({p:[x,y],d:[dx,dy],r});
const guide=(goal,controls,success,failure,hint)=>({goal,controls,success,failure,hint});
const boards={
 '23':{w:5,h:4,start:[1,2],exit:[5,2],marks:[[3,4]],walls:[[2,1],[4,3]],route:[g(3,1,0,1,2),g(4,1,0,1,2),g(4,2,-1,0,2),g(3,2,0,-1,2)],
 title:'無牆城・遮棚試光',label:'建築學院｜遮棚試光',tag:'共享屋面示教',motif:'canopy',markName:'棚布印記',exitName:'驗收臺',scene:'23/23-02.webp',playerGuide:guide('拿到一枚棚布印記，再走到出口，全程不要被巡光照到或撞到。','點旁邊有框的格子就走一步，也可用方向鍵或「等一拍」。你一動，巡光模型就向下一格移動並轉向。虛線光區和虛線眼睛框表示它下一拍的位置。棚壁能擋光也擋路。','收齊印記、沒有被照到或撞到巡光模型，最後走到出口。','下一拍被照到、走到同一格，或雙方迎面交換位置，全都會失敗；可免費重試，無倒數。','走之前先看下一拍的燈眼位置與照光範圍；有時原地等一拍比急著前進更適合。')},
 '35':{w:6,h:4,start:[1,4],exit:[6,1],marks:[[5,4]],walls:[[2,2],[2,1],[4,4]],route:[g(3,1,1,0,2),g(4,1,0,1,2),g(4,2,-1,0,3),g(3,2,0,1,2)],
 title:'下場城・暗幕換景',label:'表演學院｜暗幕換景',tag:'舞臺燈眼排練',motif:'stage',markName:'換景印記',exitName:'下場臺',scene:'35/35-02.webp',playerGuide:guide('替舞臺道具取到一枚換景印記，再從場邊安全走到出口。','點旁邊有框的格子走一步，或等一拍。每走一步或等一次，燈眼都換位置和方向；虛線光區和虛線眼睛框顯示下一拍。布幕能擋光也擋路。','拿到一枚印記，而且全程沒被燈光照到、沒有撞上燈眼，最後走到出口。','被照到、停在同一格或跟燈眼迎面交換位置就會失敗；不能穿牆、斜走或跳格，免費重試且無倒數。','注意燈眼下一拍的位置和照到哪些格子，也可以原地等它轉向。印記沒收齊就到出口，還不能成功。')}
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
export function newStealth(academyId,b=boards[academyId]){
 if(!b)throw Error('未驗證院別');
 return{kind:'challenge',id:'C66',versionId:'C66-1',academyId,pos:[...b.start],phase:0,turn:0,collected:[],status:'active',result:null,feedback:'先看虛線標出的下一拍燈光和燈眼位置。點旁邊的格子走一步，或原地等一拍。'};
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
  return{...n,status:'complete',result:{success:false,reason},feedback:`第 ${n.turn} 拍（第 ${p[1]} 列、第 ${p[0]} 欄）：`+(collision?'你與燈眼走進了同一格。下次留意虛線眼睛框，別跟它走到同一格。':swap?'你和燈眼迎面交換位置，途中相撞。下次看燈眼目前和下一拍的位置，避免迎面走過。':'下一拍的燈光照到你了。下次先看虛線光區，試著改方向或等待。')};
 }
 const mark=b.marks.findIndex(q=>eq(q,p)),collected=mark>=0&&!s.collected.includes(mark)?[...s.collected,mark]:s.collected;
 n.collected=collected;
 if(eq(p,b.exit)&&collected.length===b.marks.length)return{...n,status:'complete',result:{success:true,reason:'exit'},feedback:'印記已收齊，安全抵達出口！'};
 n.feedback=eq(p,b.exit)?'已到出口，但還有印記沒取；繼續排練。':collected!==s.collected?'取到一枚印記，繼續前往下一處。':action.type==='wait'?'原地等了一拍：燈眼已換位。':'安全前進：燈眼也移動一格。';
 return n;
}
export const stealthReduce=transition;
export function resolveConfig({versionId,academyId,config}){
 if(versionId!=='C66-1')throw Error('未實作巡探版本');
 return resolveExternalConfig({config,fallback:()=>boardFor(academyId),validate:b=>{
  if(![b.w,b.h].every(n=>Number.isInteger(n)&&n>=3&&n<=9)||!Array.isArray(b.walls)||!Array.isArray(b.marks)||!Array.isArray(b.route)||b.route.length<2||b.route.length>12||b.marks.length<1||b.marks.length>5)throw Error('巡探盤面尺寸、印記或巡相不合法');
  const coord=p=>Array.isArray(p)&&p.length===2&&inside(b,p);
  if(![b.start,b.exit,...b.walls,...b.marks].every(coord)||new Set(b.walls.map(key)).size!==b.walls.length||new Set([b.start,b.exit,...b.marks].map(key)).size!==b.marks.length+2||[b.start,b.exit,...b.marks].some(p=>blocked(b,p)))throw Error('巡探座標、印記或牆重疊');
  if(!b.route.every((g,i)=>coord(g.p)&&!blocked(b,g.p)&&Array.isArray(g.d)&&g.d.length===2&&g.d.every(Number.isInteger)&&Math.abs(g.d[0])+Math.abs(g.d[1])===1&&Number.isInteger(g.r)&&g.r>=1&&g.r<=9&&Math.abs(g.p[0]-b.route[(i+1)%b.route.length].p[0])+Math.abs(g.p[1]-b.route[(i+1)%b.route.length].p[1])<=1))throw Error('巡相非法位置、方向或移動');
  if(eq(b.start,b.route[0].p)||visibleCells(b,0).some(p=>eq(p,b.start)))throw Error('初態被捕捉');
  if(!['title','label','tag','markName','exitName'].every(k=>typeof b[k]==='string'&&b[k])||!['canopy','stage'].includes(b.motif)||typeof b.scene!=='string'||!/^\d{2}\/\d{2}-0[1-3]\.webp$/.test(b.scene)||!b.scene.startsWith(academyId+'/'+academyId+'-'))throw Error('巡探素材或標示不合法');
  const queue=[newStealth(academyId,b)],seen=new Set();let ok=false;
  for(let i=0;i<queue.length&&!ok;i++){const s=queue[i],k=[...s.pos,s.phase,[...s.collected].sort()].join(',');if(seen.has(k))continue;seen.add(k);if(seen.size>100000)throw Error('巡探超出可驗解界限');
    for(const [x,y] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const n=transition(s,x||y?{type:'move',pos:[s.pos[0]+x,s.pos[1]+y]}:{type:'wait'},b);if(n===s)continue;if(n.result?.success){ok=true;break;}if(n.status==='active')queue.push(n);}}
  if(!ok)throw Error('巡探不可解');
 }});
}

const esc=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const arrow=([x,y])=>x===1?'→':x===-1?'←':y===1?'↓':'↑';
const icon=(name)=>({player:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l8 14-8 7-8-7z" fill="#efc783"/><path d="M15 22l9 6 9-6 8 18-17 5-17-5z" fill="#80d9db" stroke="#eafaff" stroke-width="1.6"/><path d="M21 11h6" stroke="#172d39" stroke-width="3"/></svg>',guard:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 24Q24 2 40 24Q24 46 8 24z" fill="#f7c16e" stroke="#ffebac" stroke-width="1.8"/><circle cx="24" cy="24" r="10" fill="#4f3545"/><circle cx="24" cy="24" r="4" fill="#fff5d8"/><path d="M24 2v8M24 38v8" stroke="#d3a566" stroke-width="2.5"/></svg>',mark:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l14 10v20L24 44 10 34V14z" fill="#c6a75d" stroke="#fff0b7" stroke-width="2"/><path d="m24 11 8 13-8 13-8-13z" fill="#fff3d9"/></svg>',exit:'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 43V15Q24-2 39 15V43z" fill="#24474b" stroke="#98dfc9" stroke-width="3"/><path d="M16 25l8 8 10-14" fill="none" stroke="#e0ffe4" stroke-width="3"/></svg>'}[name]||'');
function mount({container,versionId,academyId,assetURL=p=>p,onResult,onReset=()=>{},playSound=()=>{},config}){
 const b=resolveConfig({versionId,academyId,config});let s=newStealth(academyId,b),disposed=false,reported=false,lightView='both';
 const root=document.createElement('section');root.className='ig-stealth '+b.motif;root.tabIndex=0;root.style.setProperty('--stealth-bg','url("'+assetURL('assets/backgrounds/'+b.scene)+'")');
 root.innerHTML='<header><div><span class="st-kicker">'+b.tag+'</span><h3>'+b.title+'</h3><p>收集印記、躲開燈光、抵達出口</p></div><button data-act="reset">重新排練 ↻</button></header><div class="st-layout"><div class="st-board-area"><div class="st-board" role="group" aria-label="巡影盤面"></div><div class="st-light-toggle" role="group" aria-label="光區顯示"><button data-act="light-view" data-view="both" aria-pressed="true">兩拍</button><button data-act="light-view" data-view="now" aria-pressed="false">現在</button><button data-act="light-view" data-view="next" aria-pressed="false">下一拍</button></div><div class="st-legend"><span>◆ 實紋：現在的燈光</span><span>▧ 虛紋：下一拍的燈光</span><span>◉ 眼睛：現在的燈眼</span><span>◎ 虛線眼睛：下一拍燈眼</span><span>◈ 印記</span></div></div><aside><div class="st-summary"></div><div class="st-route" aria-label="公開巡影四拍路線"></div><div class="st-buttons"><button data-act="dir" data-d="0,-1" aria-label="上一步">↑</button><button data-act="dir" data-d="-1,0" aria-label="左一步">←</button><button data-act="wait">等一拍</button><button data-act="dir" data-d="1,0" aria-label="右一步">→</button><button data-act="dir" data-d="0,1" aria-label="下一步">↓</button></div><p class="st-feedback" role="status" aria-live="polite"></p></aside></div>';
 const style=document.createElement('style');style.textContent='.ig-stealth .st-light-toggle{display:flex;justify-content:center;gap:5px;margin:.35rem 0}.ig-stealth .st-light-toggle button{min-height:36px;padding:3px 8px;font:inherit;color:#f7e8bf;background:#243e4b;border:1px solid #b5ae83;border-radius:5px}.ig-stealth .st-light-toggle button[aria-pressed=true]{background:#577970;outline:2px solid #f2db96}';root.prepend(style);
 container.append(root);const board=root.querySelector('.st-board'),summary=root.querySelector('.st-summary'),route=root.querySelector('.st-route'),feedback=root.querySelector('.st-feedback');
 board.style.gridTemplateColumns='repeat('+b.w+', minmax(0,1fr))';
 function draw(){
  const look=visibleCells(b,s.phase),next=visibleCells(b,s.phase+1),guard=b.route[s.phase],nextGuard=b.route[(s.phase+1)%b.route.length],active=s.status==='active';
  board.innerHTML=Array.from({length:b.w*b.h},(_,i)=>{
   const p=[i%b.w+1,Math.floor(i/b.w)+1],k=key(p),wall=blocked(b,p),here=eq(p,s.pos),isGuard=eq(p,guard.p),isNextGuard=eq(p,nextGuard.p),now=look.some(q=>eq(q,p)),then=next.some(q=>eq(q,p)),mark=b.marks.findIndex(q=>eq(q,p)),hasMark=mark>=0&&!s.collected.includes(mark),exit=eq(p,b.exit),adj=Math.abs(p[0]-s.pos[0])+Math.abs(p[1]-s.pos[1])===1;
   let cls=['st-tile',wall?'wall':'',now&&lightView!=='next'?'lit':'',then&&lightView!=='now'?'next-lit':'',here?'here':'',isGuard?'guard':'',hasMark?'mark':'',exit?'exit':'',isNextGuard?'next-eye':'',active&&!wall&&adj?'movable':'',!active&&!s.result.success&&here?'caught':''].join(' ');
   const label=['第'+p[1]+'列第'+p[0]+'欄',wall?'遮蔽牆':'',here?'玩家':'',isGuard?'現在的燈眼':'',isNextGuard?'下一拍燈眼位置':'',now?'現在燈光':'',then?'下一拍燈光':'',hasMark?b.markName:'',exit?b.exitName:''].filter(Boolean).join('、');
   return '<button type="button" class="'+cls+'" data-act="tile" data-pos="'+k+'" aria-label="'+esc(label)+'" '+(!active||wall||!adj?'disabled':'')+'><small>'+p[0]+','+p[1]+'</small>'+(exit?'<span class="st-exit">'+icon('exit')+'</span>':'')+(hasMark?'<span class="st-mark">'+icon('mark')+'</span>':'')+(isGuard?'<span class="st-guard">'+icon('guard')+'<b>'+arrow(guard.d)+'</b></span>':'')+(isNextGuard?'<span class="st-next-eye" aria-hidden="true">◎</span>':'')+(here?'<span class="st-player">'+icon('player')+'</span>':'')+'</button>';
  }).join('');
  summary.innerHTML='<strong>第 '+s.turn+' 拍</strong><span>印記 '+s.collected.length+' / '+b.marks.length+(s.collected.length===b.marks.length?' ✓':' ○')+'</span><span>'+(eq(s.pos,b.exit)?'✓ 已到出口':'○ 尚未到出口')+'</span><span>'+(!active&&!s.result.success?'! 被發現或相撞':'✓ 目前安全')+'</span>';
  route.innerHTML=b.route.map((g,i)=>'<div class="'+(i===s.phase?'current':i===(s.phase+1)%b.route.length?'following':'')+'"><b>'+(i+1)+'</b><span>'+key(g.p)+' '+arrow(g.d)+'</span><small>視距 '+g.r+'</small></div>').join('');
  root.querySelectorAll('[data-act=light-view]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.view===lightView)));feedback.textContent=s.feedback;root.dataset.result=active?'active':s.result.success?'success':'failure';
  root.querySelectorAll('.st-buttons button').forEach(btn=>{let d=btn.dataset.d?.split(',').map(Number);btn.disabled=!active||(d&&blocked(b,[s.pos[0]+d[0],s.pos[1]+d[1]]));});
 }
 function dispatch(action){
  if(disposed)return;let n=transition(s,action,b);if(n===s){if(s.status==='active'){feedback.textContent='不能走到那裡：請選旁邊未被牆擋住的一格，或按等一拍。不會消耗這一步。';}return;}s=n;draw();
  if(s.status==='complete'&&!reported){reported=true;playSound(s.result.success?'success':'failure');onResult?.({success:s.result.success,status:'complete',kind:'challenge',id:'C66',versionId,academyId,reason:s.feedback,feedback:s.feedback});}
  else playSound('interaction');
 }
 function reset(){if(disposed)return;onReset();reported=false;s=newStealth(academyId,b);draw();}
 function click(e){const d=e.target.closest('[data-act]')?.dataset;if(!d)return;if(d.act==='light-view'){lightView=d.view;draw();return;}if(d.act==='reset')reset();if(d.act==='tile'){dispatch({type:'move',pos:d.pos.split(',').map(Number)});root.focus({preventScroll:true});}if(d.act==='wait')dispatch({type:'wait'});if(d.act==='dir'){const [x,y]=d.d.split(',').map(Number);dispatch({type:'move',pos:[s.pos[0]+x,s.pos[1]+y]});}}
 function keyboard(e){const dirs={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};if(e.repeat)return;if(dirs[e.key]){e.preventDefault();const d=dirs[e.key];dispatch({type:'move',pos:[s.pos[0]+d[0],s.pos[1]+d[1]]});}else if(e.key===' '&&e.target===root){e.preventDefault();dispatch({type:'wait'});}}
 root.addEventListener('click',click);root.addEventListener('keydown',keyboard);draw();
 return{reset,getState:()=>clone(s),dispose(){if(disposed)return;disposed=true;root.removeEventListener('click',click);root.removeEventListener('keydown',keyboard);root.remove();}};
}
export const games=[{id:'C66',name:'影櫃巡探',versions:[{id:'C66-1',name:'同步巡影',themes:Object.values(stealthThemes)}],resolveConfig,mount}];
