/** C66-2: fantasy moving lamp-eye tabletop. No real-world security or evasion. */
import {createFixedClock} from './batch1-realtime.mjs';
import {resolveLateVersion} from './external-config-late.mjs';
const fixtures={
 '08':{academyId:'08',label:'背光城・晶岩燈影模型',start:[.45,2.4],exit:[6,2.4],period:480,on:240,guardY:.65,walls:[[1.4,1.6,2,1.95],[4.9,3,5.6,3.6]],limit:60,color:'#c1ace6',skin:'crystal'},
 '35':{academyId:'35',label:'下場城・暗幕換景模型',start:[.55,3.1],exit:[5.9,3.1],period:600,on:288,guardY:.7,walls:[[2.5,1.6,3,2.6],[4.9,1.0,5.5,1.8]],limit:78,color:'#e2b78a',skin:'curtain'}
};
const W=6.4,H=4,V=2,STEP=1/120,R=.15,GR=.24,DEG=Math.PI/180,FOV=33*DEG,RANGE=3.6,EPS=1e-9;
const clone=x=>JSON.parse(JSON.stringify(x)),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function resolveConfig({versionId,academyId,config}){return resolveLateVersion({versionId,academyId,config,fixtures:fixtures,singleVersion:'C66-2'});}
export const getShadowFixture=(id,config)=>config===undefined?clone(fixtures[id]):resolveConfig({versionId:'C66-2',academyId:id,config});
export function lampAt(f,tick){let phase=((tick%f.period)+f.period)%f.period;return {p:[3.2+.25*Math.sin(phase*2*Math.PI/f.period),f.guardY],angle:phase<f.on?Math.PI/2:-Math.PI/2,down:phase<f.on,phase};}
// Segment slab clipping. Null = no intersection; otherwise earliest parameter in [0,1].
export function rectHit(a,b,r){let lo=0,hi=1;for(let k=0;k<2;k++){let d=b[k]-a[k],min=r[k],max=r[k+2];if(Math.abs(d)<EPS){if(a[k]<min||a[k]>max)return null;continue;}let t1=(min-a[k])/d,t2=(max-a[k])/d;if(t1>t2)[t1,t2]=[t2,t1];lo=Math.max(lo,t1);hi=Math.min(hi,t2);if(lo>hi)return null;}return lo;}
function wallHit(f,a,b,pad=0){let t=null;for(const w of f.walls){const r=[w[0]-pad,w[1]-pad,w[2]+pad,w[3]+pad],u=rectHit(a,b,r);if(u!==null&&(t===null||u<t))t=u;}return t;}
export function lit(f,p,tick){let lamp=lampAt(f,tick),dx=p[0]-lamp.p[0],dy=p[1]-lamp.p[1],mag=Math.hypot(dx,dy);if(mag>RANGE+EPS||mag<EPS)return false;let dot=(dx*Math.cos(lamp.angle)+dy*Math.sin(lamp.angle))/mag;if(dot<Math.cos(FOV)-EPS)return false;return wallHit(f,lamp.p,p)===null;}
function blocked(f,p){return p[0]<R||p[0]>W-R||p[1]<R||p[1]>H-R||f.walls.some(w=>p[0]>=w[0]-R&&p[0]<=w[2]+R&&p[1]>=w[1]-R&&p[1]<=w[3]+R);}
function relativeContact(a,b,g0,g1){let u=[a[0]-g0[0],a[1]-g0[1]],v=[b[0]-g1[0]-u[0],b[1]-g1[1]-u[1]],t=clamp(-(u[0]*v[0]+u[1]*v[1])/Math.max(EPS,v[0]*v[0]+v[1]*v[1]),0,1);return Math.hypot(u[0]+t*v[0],u[1]+t*v[1])<=R+GR+EPS;}
export function createShadow(f){return {p:[...f.start],tick:0,exposure:0,lit:false,target:null,direction:null,status:'ready',result:null,last:'先看燈眼的週期及光區，再開始。',travel:0,wallStops:0,collision:false};}
export function shadowStart(s){if(s.status!=='ready')return false;s.status='active';s.last='開始！點空地讓模型走過去，或等待燈眼轉向。';return true;}
export function shadowTarget(f,s,p){if(s.status!=='active')return false;if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||blocked(f,p)){s.last='這裡是遮蔽物或場外，不能前往。請點可走空地。';return false;}s.target=[...p];s.direction=null;s.last='朝選定位置固定速度移動。';return true;}
export function shadowDirection(s,d){if(s.status!=='active'||!Array.isArray(d)||d.length!==2||Math.hypot(...d)<EPS)return false;let m=Math.hypot(...d);s.direction=d.map(x=>x/m);s.target=null;s.last='持續向所選方向走，按停止可原地等。';return true;}
export function shadowStop(s){s.target=null;s.direction=null;if(s.status==='active')s.last='已停止移動；燈眼仍照原週期巡移、曝光仍按所在光區計算。';}
function finish(s,ok,reason){s.status=ok?'success':'failure';s.target=null;s.direction=null;s.result={success:ok,reason};s.last=reason;}
export function shadowStep(f,s){
 if(s.status!=='active')return false;const old=[...s.p],oldTick=s.tick;s.tick++;
 let next=[...old];if(s.target){let d=dist(old,s.target);next=d<=V*STEP?[...s.target]:mix(old,s.target,V*STEP/d);}else if(s.direction)next=[old[0]+s.direction[0]*V*STEP,old[1]+s.direction[1]*V*STEP];
 if(blocked(f,next)||wallHit(f,old,next,R)!==null){s.wallStops++;s.target=null;s.direction=null;s.last='遇到遮蔽物或場邊，已停住，不能穿過。';next=old;}
 s.travel+=dist(old,next);s.p=next;if(s.target&&dist(next,s.target)<EPS)s.target=null;
 const guard0=lampAt(f,oldTick).p,guard1=lampAt(f,s.tick).p;
 // Fixed midpoint integrates each actual 1/120s interval, not frame or wall time.
 if(lit(f,mix(old,next,.5),oldTick+.5))s.exposure++;s.lit=lit(f,next,s.tick);
 if(relativeContact(old,next,guard0,guard1)){s.collision=true;finish(s,false,'模型撞到燈眼！碰撞失敗，可免費重試。');return true;}
 if(s.exposure>=f.limit){finish(s,false,'警戒已累滿 '+(f.limit/120).toFixed(2)+' 秒：被光照到的時間超過上限。下次先看光線並在安全處等待。');return true;}
 if(dist(next,f.exit)<=.23){finish(s,true,'成功！實際抵達出口，累積照光 '+(s.exposure/120).toFixed(3)+' 秒，未碰撞燈眼。');return true;}
 return false;
}
const guide=f=>({goal:'控制舞臺小模型走到出口，避開巡移燈眼。短暫照到可以，但累積照光達 '+(f.limit/120).toFixed(2)+' 秒便失敗，沒有回落。',controls:'先按開始，點空地移動；也可按四向或方向鍵。「停止」讓模型原地等待，燈眼會繼續巡移。模型每秒固定走2格長，不能點一下就瞬移。燈眼每 '+f.period/120+' 秒一輪，前 '+f.on/120+' 秒向下，其後向上。',success:'實際走到出口，未撞到燈眼且累計被光照時間少於上限；等待多久不是通關條件。',failure:'警戒條達上限或模型撞到燈眼就失敗。遮蔽物擋光也擋路，試圖穿越時停住；免費重試同一模型和光週期。',rules:['金色光區是目前實際可見範圍；藍色虛線是0.125及0.25秒後光區，遮蔽物會阻斷視線。','警戒只在被光照到的時間增加，離開停止累加但不歸零，暫停與切背景凍結全部時間。','方向鍵、點目標、手機單指均同一固定速度及判定；光照和碰撞先算，再確認是否到出口。'],demo:['短暫進光區再退出，警戒仍保留剛才累積量；不會因退出重新歸零。'],hint:'注意燈眼目前的方向及警戒條，遮蔽物後可能不被照到；不必急著一直走。'});
const CSS='.d662{display:grid;gap:6px;color:#f5e6c6;min-width:0}.d662 h3,.d662 p{margin:0}.d662 h3{font-size:1rem;color:#ffe3ab}.d662-hud{display:flex;flex-wrap:wrap;gap:5px}.d662-hud b{border:1px solid #b49f6d;border-radius:7px;padding:5px;background:#253d48;font-size:.84rem}.d662-board{--sh:min(48vh,400px);display:block;width:min(100%,calc(var(--sh)*1.6));height:auto;max-height:var(--sh);margin:auto;border:1px solid #baa777;border-radius:11px;touch-action:none;background:#182e3d}.d662 progress{width:100%;height:14px;accent-color:#e3b574}.d662-status{background:#233944;border-radius:7px;border-left:3px solid #c5a56f;padding:6px;font-size:.87rem;min-height:2em}.d662-status[data-fail=true]{color:#ffd5ca;border-color:#f39082}.d662 small{color:#e0cea7;font-size:.82rem}.d662-actions{display:flex;flex-wrap:wrap;gap:5px;justify-content:center}.d662 button{min-height:44px;min-width:48px;touch-action:manipulation;color:#ffedc7;background:#344c55;border:1px solid #b99b68;border-radius:8px;font-weight:650}.d662 button:disabled{opacity:.55}@media(max-height:500px) and (orientation:landscape){.d662-board{--sh:43vh}}';
function rayEnd(f,l,a){const end=[l.p[0]+Math.cos(a)*RANGE,l.p[1]+Math.sin(a)*RANGE];let t=1,u=wallHit(f,l.p,end);if(u!==null)t=Math.min(t,u);for(let k=0;k<2;k++){let d=end[k]-l.p[k],max=k?H:W;if(d>0)t=Math.min(t,(max-l.p[k])/d);if(d<0)t=Math.min(t,-l.p[k]/d);}return mix(l.p,end,clamp(t,0,1));}
function beam(f,l){let angles=[];for(let i=0;i<=44;i++)angles.push(l.angle-FOV+i*FOV*2/44);for(const w of f.walls)for(const x of [w[0],w[2]])for(const y of [w[1],w[3]]){let a=Math.atan2(y-l.p[1],x-l.p[0]),d=Math.atan2(Math.sin(a-l.angle),Math.cos(a-l.angle));if(Math.abs(d)<FOV)angles.push(l.angle+d-1e-5,l.angle+d+1e-5);}angles.sort((a,b)=>a-b);return [l.p,...angles.map(a=>rayEnd(f,l,a))].map(p=>p.map(v=>v*100).join(',')).join(' ');}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function mount({container,config,versionId,academyId,playSound,onResult,onReset}){
 const f=resolveConfig({versionId,academyId,config});if(!f||versionId!=='C66-2')throw Error('C66-2 fixture');const root=document.createElement('section');root.className='d662';
 root.innerHTML='<style>'+CSS+'</style><h3>'+esc(f.label)+'</h3><div class="d662-hud"><b data-time></b><b data-phase></b><b data-exposure></b><b data-light></b></div><progress max="'+f.limit+'" value="0" aria-label="警戒累計"></progress><svg class="d662-board" viewBox="0 0 640 400" aria-label="幻想舞臺燈眼、實際光區與模型"></svg><small>金色＝當前光區；藍色虛線＝0.125、0.25秒後光區（兩個取樣，非安全路徑）。實物牆會擋光也擋路。出口以綠色門標示，藍色小模型為玩家。</small><p class="d662-status" aria-live="polite"></p><div class="d662-actions"><button type="button" data-d662-dir="0,-1">↑ 上</button><button type="button" data-d662-dir="-1,0">← 左</button><button type="button" data-d662-stop>停止移動</button><button type="button" data-d662-dir="1,0">→ 右</button><button type="button" data-d662-dir="0,1">↓ 下</button></div><div class="d662-actions"><button type="button" data-d662-start>開始</button><button type="button" data-d662-pause>暫停</button><button type="button" data-d662-reset>重新挑戰</button></div>';container.append(root);
 const q=x=>root.querySelector(x),svg=q('svg'),ac=new AbortController(),on=(el,t,fn)=>el.addEventListener(t,fn,{signal:ac.signal});let s=createShadow(f),paused=false,disposed=false,retired=false,raf=0,pid=null,keyDir=null;
 const clock=createFixedClock(()=>{shadowStep(f,s);if(s.result&&!retired){retired=true;clock.pause();playSound?.(s.result.success?'success':'failure');onResult(s.result);}},render);
 function render(){
  const l=lampAt(f,s.tick),turn=(l.down?f.on-l.phase:f.period-l.phase)/120,[x,y]=s.p.map(v=>v*100),[gx,gy]=l.p.map(v=>v*100),[ex,ey]=f.exit.map(v=>v*100);
  root.dataset.state=s.status;root.dataset.paused=String(paused);q('[data-time]').textContent='有效時間 '+(s.tick/120).toFixed(1)+'秒';q('[data-phase]').textContent='燈眼向'+(l.down?'下':'上')+'・'+turn.toFixed(1)+'秒後轉向';q('[data-exposure]').textContent='警戒 '+(s.exposure/120).toFixed(3)+'／'+(f.limit/120).toFixed(3)+'秒；剩 '+(Math.max(0,f.limit-s.exposure)/120).toFixed(3)+'秒';q('[data-light]').textContent=s.lit?'目前被照到':'目前未被照到';q('progress').value=s.exposure;q('.d662-status').textContent=paused?'已暫停，時間與警戒保持。':s.last;q('.d662-status').dataset.fail=String(s.status==='failure');
  let h='<defs><radialGradient id="s66-floor"><stop stop-color="#385461"/><stop offset="1" stop-color="#142a39"/></radialGradient><linearGradient id="s66-block" x2="0" y2="1"><stop stop-color="'+f.color+'"/><stop offset="1" stop-color="#536078"/></linearGradient></defs><rect width="640" height="400" fill="url(#s66-floor)"/>';
  for(let a=100;a<640;a+=100)h+='<path d="M'+a+' 0V400" stroke="#a0c0c322"/>';for(let a=100;a<400;a+=100)h+='<path d="M0 '+a+'H640" stroke="#a0c0c322"/>';
  h+='<polygon points="'+beam(f,l)+'" fill="#f4d281" opacity=".36" stroke="#f9de9a" stroke-width="1.3"/>';
  for(const dt of [15,30]){const future=lampAt(f,s.tick+dt);h+='<polygon data-future-ticks="'+dt+'" points="'+beam(f,future)+'" fill="none" stroke="#84dbea" opacity=".8" stroke-width="2" stroke-dasharray="'+(dt===15?'4 5':'10 6')+'"/>';}
  for(const w of f.walls){let [a,b,c,d]=w.map(v=>v*100);h+='<rect x="'+a+'" y="'+b+'" width="'+(c-a)+'" height="'+(d-b)+'" rx="3" fill="url(#s66-block)" stroke="#e9dcb9" stroke-width="2"/>'+(f.skin==='curtain'?'<path d="M'+(a+6)+' '+b+'V'+d+'m8 '+(b-d)+'V'+d+'m8 '+(b-d)+'V'+d+'" stroke="#bea8a2" opacity=".6"/>':'<path d="M'+a+' '+b+'l'+(c-a)+' '+(d-b)+'m0 '+(b-d)+'l-'+(c-a)+' '+(d-b)+'" stroke="#e5dcf2" opacity=".6"/>');}
  h+='<g transform="translate('+ex+' '+ey+')"><path d="M-23 25V-8Q0 -39 23 -8V25Z" fill="#3e7163" stroke="#ccf0b1" stroke-width="3"/><text x="0" y="7" text-anchor="middle" font-size="17" fill="#e9ffd1">出口</text></g><g transform="translate('+gx+' '+gy+') rotate('+l.angle/DEG+')"><path d="M-24 -18Q0 -29 22 -13L30 0 22 13Q0 29 -24 18Z" fill="#bd9868" stroke="#f8e1af" stroke-width="3"/><circle cx="11" cy="0" r="10" fill="#493b51"/><circle cx="13" cy="0" r="5" fill="#fff3ab"/></g>';
  if(s.target){h+='<circle cx="'+s.target[0]*100+'" cy="'+s.target[1]*100+'" r="10" fill="none" stroke="#addbd8" stroke-width="2" stroke-dasharray="3 3"/>';}
  h+='<g transform="translate('+x+' '+y+')"><circle r="17" fill="#7dc7cc" stroke="#e4f7ec" stroke-width="2"/><path d="M-11 7L0 -13 11 7 0 3Z" fill="#284b5e"/><circle cy="-1" r="3" fill="#f1dab0"/></g>';if(s.status==='failure')h+='<circle cx="'+x+'" cy="'+y+'" r="26" stroke="#ff9880" stroke-width="4" fill="none"/>';svg.innerHTML=h;
  for(const b of root.querySelectorAll('[data-d662-dir],[data-d662-stop]'))b.disabled=s.status!=='active'||paused;q('[data-d662-start]').disabled=s.status!=='ready';q('[data-d662-pause]').disabled=s.status!=='active';q('[data-d662-pause]').textContent=paused?'繼續':'暫停';
 }
 function sync(){if(!disposed&&!paused&&s.status==='active')clock.advance(performance.now());}
 function run(){if(!raf&&!disposed&&!paused&&s.status==='active')raf=requestAnimationFrame(frame);}
 function frame(t){raf=0;if(!disposed&&!paused&&s.status==='active')clock.advance(t);run();}
 function clearPointer(){if(pid!==null&&svg.hasPointerCapture?.(pid))svg.releasePointerCapture(pid);pid=null;keyDir=null;}
 function stop(){if(disposed||paused)return;sync();shadowStop(s);keyDir=null;render();}
 function pause(v){if(disposed||s.status!=='active'||v===paused)return;if(v){sync();if(s.result)return;paused=true;clock.pause();if(raf)cancelAnimationFrame(raf);raf=0;shadowStop(s);clearPointer();}else{if(document.hidden)return;paused=false;clock.start(performance.now());run();}render();}
 function reset(){if(disposed)return;clock.reset();if(raf)cancelAnimationFrame(raf);raf=0;clearPointer();s=createShadow(f);paused=false;retired=false;onReset();render();}
 function aim(p){if(disposed||paused||document.hidden||s.status!=='active')return;sync();shadowTarget(f,s,p);render();}
 function go(d){if(disposed||paused||document.hidden||s.status!=='active')return;sync();shadowDirection(s,d);render();}
 function pointer(e){let m=svg.getScreenCTM();if(!m)return;let p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());aim([p.x/100,p.y/100]);}
 on(svg,'pointerdown',e=>{if(e.isPrimary===false||e.button>0||paused||s.status!=='active')return;pid=e.pointerId;svg.setPointerCapture?.(pid);pointer(e);});on(svg,'pointermove',e=>{if(pid===e.pointerId)pointer(e);});on(svg,'pointerup',e=>{if(pid===e.pointerId){if(svg.hasPointerCapture?.(pid))svg.releasePointerCapture(pid);pid=null;}});on(svg,'pointercancel',e=>{if(pid===e.pointerId){clearPointer();stop();}});
 for(const b of root.querySelectorAll('[data-d662-dir]'))on(b,'click',()=>go(b.dataset.d662Dir.split(',').map(Number)));on(q('[data-d662-stop]'),'click',stop);on(q('[data-d662-start]'),'click',()=>{if(!document.hidden&&shadowStart(s)){clock.start(performance.now());render();run();}});on(q('[data-d662-pause]'),'click',()=>pause(!paused));on(q('[data-d662-reset]'),'click',reset);const keys={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};on(window,'keydown',e=>{if(!keys[e.key]||e.repeat||paused||s.status!=='active'||/INPUT|SELECT|TEXTAREA/.test(e.target?.tagName))return;e.preventDefault();keyDir=e.key;go(keys[e.key]);});on(window,'keyup',e=>{if(e.key===keyDir)stop();});on(document,'visibilitychange',()=>{if(document.hidden)pause(true);});on(window,'blur',()=>pause(true));
 render();return {getState:()=>clone({...s,paused,disposed,versionId,academyId}),reset,dispose(){if(disposed)return;disposed=true;clock.reset();if(raf)cancelAnimationFrame(raf);raf=0;clearPointer();ac.abort();root.remove();}};
}
export const games=[{id:'C66',name:'影櫃巡探',versions:[{id:'C66-2',name:'連續影窗',themes:Object.entries(fixtures).map(([academyId,f])=>({academyId,label:f.label,playerGuide:guide(f)}))}],mount}];

for(const descriptor of games){descriptor.resolveConfig=resolveConfig;descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+':'+academyId,f=getShadowFixture(academyId,config);return guide(f);};}
