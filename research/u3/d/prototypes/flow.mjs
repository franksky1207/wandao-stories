import {getWorldMap,assertWorldLocation} from '/src/exploration/world.mjs';
import {makeLocation} from '/src/player-state/model.mjs';
import {CHARACTERS} from '/src/main-city/characters.mjs';
import {createBattleSession} from '/src/battle/engine/model.mjs';
import {getLegalProfiles} from '/src/battle/engine/battle-gate.mjs';
import {compileTaskEncounter} from '/src/tasks/domain.mjs';
import {CDV_TASKS} from '/src/tasks/sample.mjs';
import {formalParams,buildFormalEncounter} from '/src/battle/engine/formal-stages.mjs';
import {BattlePresentation} from '/src/battle/presentation/renderer.mjs';
import {profiles} from '/src/battle/presentation/fixtures.mjs';
import {createPresentationBridge} from '/src/battle/runtime/presentation-bridge.mjs';
import {FORMAL_VISUAL} from '/src/battle/presentation/formal-mappings.generated.mjs';
import {normalizeSphereScene,sphereViewport} from '/src/panorama/sphere.mjs';
import {createSphereRenderer} from '/src/panorama/warp-renderer.mjs';
const $=s=>document.querySelector(s),canvas=$('#battle'),outer=$('#outer'),asset=p=>'/'+p;
const [ai,ei,si,peak]=await Promise.all(['/assets/battle/battle-index.json','/assets/battle/effects/index.json','/assets/backgrounds/scene-index.json','/evidence/peak-shots.json'].map(p=>fetch(p).then(r=>r.json())));
const by=new Map(ai.assets.map(a=>[a.id,a])),fx=new Map(ei.assets.map(a=>[a.id,a])),images=new Map();
const load=p=>images.has(p)?images.get(p):(()=>{const q=new Promise((resolve,reject)=>{let im=new Image;im.onload=()=>resolve(im);im.onerror=()=>reject(Error(p));im.src=asset(p)});images.set(p,q);return q;})();
const scene=si.scenes.find(a=>a.id==='bg-01-01');let mode='task',phase='boot',epoch=0,raf=0,session=null,renderer=null,bridge=null,sphere=null,started=null,logical=0,lastResult=null,lastFrame=null,errors=[],motion=null,paused=false,stagePreview=5,returnWitness=assertWorldLocation(makeLocation('academy-01',864,1856,'left')),location=structuredClone(returnWitness);
const status=()=>({mode,phase,shell:document.body.dataset.shell,logical,canvas:canvas.getBoundingClientRect().width,view:[$('#view').clientWidth,$('#view').clientHeight],location,returnWitness,lite,lastResult,buttons:[...$('#actions').querySelectorAll('button')].map(b=>b.textContent),stagePreview,errors,scene:scene.id,resources:{renderer:!!renderer,bridge:!!bridge,session:!!session,sphere:!!sphere},overflow:document.documentElement.scrollWidth>innerWidth});
window.u3d=status;window.u3dFreeze=()=>{paused=true;cancelAnimationFrame(raf)};const button=(text,f)=>{const b=document.createElement('button');b.textContent=text;b.onclick=()=>Promise.resolve(f()).catch(e=>errors.push(e.message));$('#actions').append(b);return b};
function label(text,info='',note=''){$('#label').textContent=text;$('#info').textContent=info;$('#note').textContent=note;$('#actions').replaceChildren();}
function flash(){const e=$('#seal');e.classList.remove('active');void e.offsetWidth;e.classList.add('active');}
function cue(title,sub='',level=''){$('#cue').className='cue '+level;$('#cue').replaceChildren();let t=document.createElement('strong');t.textContent=title;let s=document.createElement('small');s.textContent=sub;$('#cue').append(t,s);$('#cue').hidden=false;}
function clean(){++epoch;cancelAnimationFrame(raf);bridge?.dispose();if(!bridge)renderer?.destroy?.();session?.dispose();sphere?.dispose();bridge=renderer=session=sphere=null;motion=null;$('#cue').hidden=true;$('#scene').hidden=true;canvas.hidden=false;paused=false;logical=0;}
async function shell(){const im=await load(scene.panorama.path),norm=normalizeSphereScene({...scene.panorama,id:scene.id}),w=Math.min(1000,innerWidth),h=Math.max(1,Math.round(w*innerHeight/innerWidth));outer.width=w;outer.height=h;sphere=createSphereRenderer();sphere.draw(outer.getContext('2d'),im,null,sphereViewport(norm,w,h),{yaw:0,pitch:0},w,h);sphere.dispose();sphere=null;}
const task=CDV_TASKS.find(t=>t.id==='cdv-task-01D-1');const clusterRaw={...structuredClone(task.points[0].config),stageBenchmark:60,target:12,waves:[2.5,7.5,12.5,17.5].map(at=>({at,actors:[.25,.5,.75].map(x=>({enemyId:'battle-enemy-05',x,y:.35}))}))};const lite=new URL(window.location.href).searchParams.has('lite');const single=new URL(window.location.href).searchParams.has('single');const tc=compileTaskEncounter(single?task.points[0].config:clusterRaw,task.targetId);
const evidence=await fetch('/evidence/summon-deploy.json').then(r=>r.json());const normal=evidence.high;const candidate=(await import('/isolated/forward-pulse/model.mjs')).createBattleSession;
function artVisual(a){let row=a.kind==='player'?by.get('battle-player-00-male'):by.get(a.enemyId);if(!row)return {};const b=row.visible_bbox;return {image:row.path,name:row.name,shadow:row.shadow,locomotion:row.locomotion,floatingOffset:row.floating_offset,anchor:{x:row.anchor.x/row.width,y:row.anchor.y/row.height},visibleBounds:{x:b[0]/row.width,y:b[1]/row.height,width:(b[2]-b[0])/row.width,height:(b[3]-b[1])/row.height}};}
async function home(){clean();mode='task';phase='loading';location=structuredClone(returnWitness);await shell();const m=getWorldMap(location.mapId),im=await load(m.background),ch=CHARACTERS.male,actor=await load(ch.frames.left.idle[0]),crop=640,ox=Math.max(0,Math.min(m.width-crop,location.x-crop/2)),oy=Math.max(0,Math.min(m.height-crop,location.y-crop/2)),cx=(location.x-ox)/crop*720,cy=(location.y-oy)/crop*720,d=80/ch.visibleHeight*720/crop;canvas.width=canvas.height=720;const c=canvas.getContext('2d');c.drawImage(im,ox,oy,crop,crop,0,0,720,720);c.drawImage(actor,cx-ch.footX*d,cy-ch.footY*d,ch.width*d,ch.height*d);
phase='exploration';label(m.label,'戶外原位置・指定敵人調查','隔離合法位置(864,1856)與朝左；原型不寫正式玩家存檔及任務交易。');button('進入戰鬥子空間',enterTask);}
async function enterTask(){
 clean();mode='task';phase='loading';const gen=epoch;location={...returnWitness,subspace:true};label('準備結界','素材準備完成才開始戰鬥時計');await shell();await load('assets/battle/backgrounds/01.webp');if(gen!==epoch)return;
 session=candidate({player:normal,encounter:tc.encounter,params:formalParams,seed:20270102,emitEvents:true});
 if(!lite){renderer=new BattlePresentation(canvas,{speed:1,quality:'standard',autoStart:false,assetResolver:asset,shakeStrength:'off'});renderer.setProfiles(profiles);renderer.setVisualManifest(ei);
 const req=[...new Set(['assets/battle/backgrounds/01.webp',artVisual({kind:'player'}).image,...tc.encounter.waves.flatMap(w=>w.actors.map(a=>by.get(a.enemyId).path))])];await renderer.preloadSceneAssets(req);if(gen!==epoch)return;
 bridge=createPresentationBridge({renderer,actorVisualResolver:artVisual,onError:e=>errors.push(e.message)});
 bridge.beginBattle('general',{background:req[0],snapshot:session.snapshot()});bridge.consume([],session.snapshot(),{realDeltaSeconds:0});}else await snapDraw(session.snapshot(),await load('assets/battle/backgrounds/01.webp'));phase='transition';label('任務戰鬥','結界開啟中');flash();
 // Nonblocking CSS transition; start on first visible RAF after ready; no added fixed delay.
 started=null;phase='battle';label('任務戰鬥・砂耳調查','0.00 秒　擊倒 0／'+tc.target,'隔離真座標候選1×；場外環景不是可走地形，公式未改但空間影響數值。');button('暫時離開',()=>{phase='return';lastResult={interrupted:true};return home()});
 const step=async t=>{if(gen!==epoch||!session||paused)return;if(started===null||document.hidden){started=t;raf=requestAnimationFrame(step);return}
  const dt=Math.min(.1,(t-started)/1000);started=t;logical+=dt;session.advanceTo(logical);const sn=session.snapshot(),ev=session.drainEvents();if(bridge)bridge.consume(ev,sn,{realDeltaSeconds:dt});else await snapDraw(sn);if(gen!==epoch||!session)return;$('#info').textContent=`${sn.time.toFixed(2)} 秒　擊倒 ${sn.counts.killed}／${tc.target}　HP ${Math.round(sn.playerHp)}`;
  if(session.done){const result=session.result();lastResult={outcome:result.outcome,win:result.win,time:result.time,counts:result.counts,playerHp:result.playerHp,authorityDigest:result.authorityDigest,formation:result.stats.researchFormation??null};const frozen=document.createElement('canvas');frozen.width=frozen.height=720;frozen.getContext('2d').drawImage(canvas,0,0);bridge?.dispose();session.dispose();bridge=renderer=session=null;canvas.getContext('2d').drawImage(frozen,0,0);phase='result';label(lastResult.win?'調查完成':'本次調查未完成',`擊倒 ${lastResult.counts.killed}／${tc.target}　${lastResult.time.toFixed(2)} 秒`,'實際權威結果；原型不發放永久獎勵、不寫玩家檔。');cue(lastResult.win?'結界解除':'可再次挑戰');button('返回原場景',()=>{flash();return home()});return;}raf=requestAnimationFrame(step);
 };raf=requestAnimationFrame(step);
}
function bbox(a){let row=a.kind==='player'?by.get('battle-player-00-male'):by.get(a.enemyId);if(!row)row=fx.get(FORMAL_VISUAL.persistentActor[a.skillId])?.frames[0];if(!row)return null;const b=row.visibleBounds??{x:row.visible_bbox[0]/row.width,y:row.visible_bbox[1]/row.height,width:(row.visible_bbox[2]-row.visible_bbox[0])/row.width,height:(row.visible_bbox[3]-row.visible_bbox[1])/row.height},an=row.visible_bbox?{x:row.anchor.x/row.width,y:row.anchor.y/row.height}:row.anchor;const H={player:.18,small:.09,medium:.15,large:.24,boss:.36,summon:.12,decoy:.18}[a.kind==='summon'||a.kind==='decoy'?a.kind:a.sizeClass]??.15,dh=H/b.height,dw=dh*row.width/row.height;return{row,an,dh,dw};}
let floor=await load('assets/battle/backgrounds/01.webp');
async function snapDraw(snap,background=floor){
 const c=canvas.getContext('2d'),S=720;if(canvas.width!==S||canvas.height!==S)canvas.width=canvas.height=S;c.drawImage(background,0,0,S,S);
 let list=snap.actors.map(a=>({a,b:bbox(a)})).filter(x=>x.b);await Promise.all(list.map(async x=>x.im=await load(x.b.row.path)));
 for(const {a,b,im} of list.sort((x,y)=>x.a.y-y.a.y)){
  c.fillStyle='#13221d6e';c.beginPath();c.ellipse(a.x*S,a.y*S,10,4,0,0,2*Math.PI);c.fill();
  c.drawImage(im,(a.x-b.an.x*b.dw)*S,(a.y-b.an.y*b.dh)*S,b.dw*S,b.dh*S);
 }
}
async function motionMode(policy='forward-pulse'){clean();mode='motion';phase='loading';await shell();let info=peak.find(x=>x.case==='general-high-1'&&x.policy===policy);if(!info)return;await snapDraw(info.snapshot);label('召喚同場・'+({base:'原版',near:'近點',forward:'向前','forward-pulse':'向前＋原撲擊窗口'})[policy],`${info.snapshot.time.toFixed(2)} 秒・${info.snapshot.actors.filter(a=>a.team==='player'&&['summon','decoy'].includes(a.kind)).length} 個協戰實體`,'實際完整戰鬥高峰取樣。角色座標等於引擎座標，無美術偏移。');for(const [x,text] of [['base','原版'],['near','近點分散'],['forward','向前分散'],['forward-pulse','向前＋原撲擊窗口']])button(text,()=>motionMode(x));button('播放前12秒',()=>playTrace(policy));phase='peak';}
async function playTrace(policy){
 const gen=epoch;phase='moving';let rows=await fetch('/evidence/motion-'+policy+'.json').then(r=>r.json());if(gen!==epoch)return;let at=performance.now(),i=0;
 async function step(t){if(gen!==epoch||mode!=='motion')return;const d=(t-at)/1000;while(i+1<rows.length&&rows[i+1].time<=d)i++;const row=rows[i];await snapDraw(row);if(gen!==epoch)return;logical=row.time;$('#info').textContent=row.time.toFixed(2)+' 秒・'+row.actors.filter(a=>a.team==='player'&&['summon','decoy'].includes(a.kind)).length+' 個本方協戰實體';if(i+1<rows.length)raf=requestAnimationFrame(step);else phase='peak';}
 raf=requestAnimationFrame(step);
}
async function milestone(n=5){clean();mode='milestone';phase='loading';stagePreview=n;await shell();const formal=buildFormalEncounter(n),boss=formal.waves.flatMap(w=>w.actors).find(a=>a.enemyId?.includes('boss')),bg=await load('assets/battle/backgrounds/'+String(Math.ceil(n/10)).padStart(2,'0')+'.webp');const actor={...boss,kind:'boss',team:'enemy',sizeClass:'boss',x:.5,y:.36};await snapDraw({actors:[actor,{id:'player',team:'player',kind:'player',sizeClass:'player',x:.5,y:.85}]},bg);const name=by.get(boss.enemyId).name;label('第 '+n+' 關・'+name,'演出研究預覽・實際正式首領與地形素材','只表現真事件的呈現映射；這不是第50/200關的通關證明，也不增加倒數、獎勵或等待。');cue(n===200?'萬道終境':n%50===0?'試煉里程碑':'首領現身',name,n===200?'major':n%50===0?'milestone':'');for(const st of [5,50,200])button('第 '+st+' 關',()=>milestone(st));button('受控結果預覽',()=>cue(n===200?'全部試煉完成':n%50===0?'突破 '+n+' 關':'首領擊倒',name,n===200?'major':n%50===0?'milestone':''));phase='preview';}
$('#shellCompare').onclick=()=>{document.body.dataset.shell=document.body.dataset.shell==='quiet'?'hard':'quiet'};
$('#taskMode').onclick=()=>home();$('#motionMode').onclick=()=>motionMode();$('#milestoneMode').onclick=()=>milestone();addEventListener('pagehide',clean);await home();
