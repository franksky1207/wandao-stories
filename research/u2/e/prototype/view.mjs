/* Pure research UI, not production game. Data from the read-only official
   indexes and pure eligibility/projection functions; no repository/service. */
import {OFFICIAL_CONTESTS,MATERIALS,PLACE_LABELS} from '/game/src/contest/authority.mjs';
import {contestEligibility} from '/game/src/contest/live-authority.mjs';
import {normalizeContestIndex,makeAppearance} from '/game/src/contest/presentation.mjs';
import {ContestScene} from '/game/src/contest/scene.mjs';
import {chooseRacePlan} from '/game/src/contest/race.mjs';
import {layouts} from '/game/src/study/layouts.mjs';
import {AXES,STUDY_MS,playbackAt,actionCounts} from '/game/src/study/session.mjs';
import {createStudyPresentation} from '/game/src/study/presentation.mjs';
const app=document.querySelector('#app'),noMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const asset=p=>'/game/'+p;
const el=(tag,cls='',html='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=html;return e};
const button=(label,fn,cls='')=>{const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b};
const fmt=n=>Number.isInteger(n)?String(n):n.toFixed(2);
let mode='compact',selected='0',fixture='ready',scene=null,raf=0,epoch=0;
function stop(){epoch++;if(raf)cancelAnimationFrame(raf);raf=0;if(scene)scene.dispose();scene=null}
const state=()=>({abilities:Object.fromEntries(AXES.map(x=>[x,fixture==='ready'?80:24])),contest:{used:fixture==='mixed'?['0']:[],q:Object.fromEntries(OFFICIAL_CONTESTS.map(e=>[String(e.id),fixture==='mixed'&&['2','5','7','11'].includes(String(e.id))?30:24]))}});
function chooser(){app.replaceChildren();const s=state(),event=OFFICIAL_CONTESTS.find(e=>String(e.id)===selected),q=contestEligibility(s,event.id);
 const head=el('h1','','校內競賽'),intro=el('p','note','每種競賽每日一次｜先看資格，再選一場');app.append(head,intro);
 const wrap=el('div','chooser '+mode),list=el('section','list'),detail=el('section','detail');wrap.append(detail,list);app.append(wrap);
 const statuses={'ready':'全部可參加樣本','mixed':'已參加／不足樣本'};const toggle=button(statuses[fixture]+'・切換',()=>{fixture=fixture==='ready'?'mixed':'ready';chooser()});toggle.dataset.testFixture='';intro.after(toggle);
 const info=el('div','info');info.append(el('h2','',event.name),el('p','status '+(!q.qualified?'locked':''),q.used?'今日已參加':q.qualified?'符合參賽條件':'能力未達參賽條件'),el('p','note','四項能力各需 '+fmt(q.threshold)));
 if(mode==='hero'){const image=el('img');image.src=asset('assets/contest/backgrounds/'+event.artId+'.webp');image.alt=event.name+'場景預覽';detail.append(image)}
 detail.append(info);
 const axes=el('div','axes');event.axes.forEach((a,i)=>axes.append(el('span',q.stats[i]<q.threshold?'bad':'',a+' '+fmt(q.stats[i])+' / '+fmt(q.threshold))));detail.append(axes,el('p','rewards','獎勵材料：'+MATERIALS[event.material].join('、')+'、金錢'));
 const go=button(q.used?'今日已參加':q.qualified?'參加競賽（演出預覽）':'規劃研習（隔離提示）',()=>{if(q.qualified){switchTo('contest')}else{go.textContent='原型無法啟動正式研習'}},'primary');go.disabled=q.used;go.dataset.cta='';detail.append(go);
 const groups=[['可參加',x=>!x.q.used&&x.q.qualified],['能力不足',x=>!x.q.used&&!x.q.qualified],['今日已參加',x=>x.q.used]],rows=OFFICIAL_CONTESTS.map(e=>({e,q:contestEligibility(s,e.id)}));
 for(const [label,pred] of groups){const entries=rows.filter(pred);if(!entries.length)continue;list.append(el('h3','',label+'（'+entries.length+'）'));const grid=el('div','grid');for(const {e} of entries){const key=String(e.id),b=button('',()=>{selected=key;chooser();document.querySelector('[data-event="'+key+'"]').focus({preventScroll:true})});b.dataset.event=key;b.setAttribute('aria-pressed',String(selected===key));const im=el('img','art');im.src='thumbs/'+e.artId+'-96.webp';im.alt='';im.loading='lazy';b.append(im,el('span','name',e.name));grid.append(b)}list.append(grid)}
}
function template(title){app.replaceChildren();const present=el('div','present'),box=el('article','stage-box'),h=el('h1','',title),canvas=el('canvas'),rail=el('section','rail');canvas.width=canvas.height=900;canvas.setAttribute('aria-label',title+'演出預覽');box.append(h,canvas);present.append(box,rail);app.append(present);return{canvas,rail}}
const observed=await fetch('/evidence/live-flow.json').then(r=>r.json()).catch(()=>null);
async function contest(){
 const local=epoch;const e=OFFICIAL_CONTESTS.find(e=>String(e.id)===selected)||OFFICIAL_CONTESTS[0];
 const real=observed?.contest?.find(x=>x.id===String(e.id)),rounds=real?.result?.rounds??[{label:'八強賽',won:true},{label:'四強賽',won:false}]; // otherwise explicit synthetic display fixture
 const {canvas,rail}=template(e.name);const banner=el('div','result','準備演出'),roundList=el('div','rounds'),prog=el('div','progress'),i=el('i'),sub=el('p','sub',real?'重播實際隔離對局的既定勝敗；不發獎。':'固定合成結果樣本；不發獎。'),ctrl=el('div','controls'),reward=el('p','note');prog.append(i);rail.append(el('h2','',e.name),banner,roundList,prog,sub,reward,ctrl);
 const index=normalizeContestIndex(await fetch(asset('assets/contest/index.json')).then(r=>r.json())),effectIndex=await fetch(asset('assets/battle/effects/index.json')).then(r=>r.json());
 if(epoch!==local)return;scene=new ContestScene({canvas,index,assetURL:asset,effectIndex,reducedMotion:noMotion});
 const player=makeAppearance({index,event:e,player:true,sex:'M',seed:9821}),opp=makeAppearance({index,event:e,player:false,seed:23931});
 await scene.prepare({event:e,player,opponent:opp});if(epoch!==local)return;
 let ix=0,done=false,startedAt=performance.now(),phase='playing',revealed=[];
 const updateRounds=()=>{roundList.replaceChildren();for(let j=0;j<(done?revealed.length:Math.max(revealed.length,ix+1));j++){const a=el('span','',['八強','四強','冠亞'][j]);a.dataset.state=j<revealed.length?(revealed[j]?'won':'lost'):j===ix&&!done?'active':'pending';if(j<revealed.length)a.textContent+='・'+(revealed[j]?'勝':'負');roundList.append(a)}};
 const finish=()=>{done=true;phase='done';banner.textContent=(real?PLACE_LABELS[real.result.place]:'四強')+'｜成果呈現';reward.textContent=real?Object.entries(real.result.rewards).filter(([,n])=>n>0).map(([k,n])=>(k==='gold'?'金錢':k)+' +'+n).join('・'):'合成樣本不展示虛構獎勵';updateRounds();scene.render(1,rounds.at(-1).won?0:1);i.style.width='100%';skip.disabled=true;};
 const reveal=()=>{if(done||phase==='reveal')return;phase='reveal';const r=rounds[ix];revealed.push(r.won);banner.textContent=r.label+'・'+(r.won?'勝出':'落敗');scene.render(1,r.won?0:1);updateRounds();i.style.width='100%';startedAt=performance.now();};
 const next=()=>{if(done)return;if(ix+1>=rounds.length){finish();return}ix++;phase='playing';startedAt=performance.now();banner.textContent=rounds[ix].label+'・進行中';updateRounds();if(e.artId==='12')scene.setRacePlan(chooseRacePlan({won:rounds[ix].won,cosmeticKey:'preview-'+ix,playerStats:real?.result?.stats??[80,80,80,80],opponentStats:Array(4).fill(real?.result?.rounds[ix]?.opponentRaw??24)}));};
 const skip=button('略過本輪（原型）',()=>{if(phase==='playing')reveal();else if(phase==='reveal')next()});
 ctrl.append(skip,button('重播演出',()=>switchTo('contest')),button('選賽',()=>switchTo('compact')));
 banner.textContent=rounds[0].label+'・進行中';updateRounds();
 if(e.artId==='12')scene.setRacePlan(chooseRacePlan({won:rounds[0].won,cosmeticKey:'preview-0',playerStats:real?.result?.stats??[80,80,80,80],opponentStats:Array(4).fill(real?.result?.rounds[0]?.opponentRaw??24)}));
 function draw(t){if(local!==epoch||done)return;let x=t-startedAt;if(phase==='playing'){let p=Math.min(1,x/4000);i.style.width=(p*100)+'%';scene.render(noMotion?(p>=1?1:0):p);if(x>=4000)reveal()}else if(x>=900)next();raf=requestAnimationFrame(draw)}
 window.proof={kind:'contest',get:()=>({phase,ix,shownRounds:[...revealed],done,scene:scene.status}),capture:(progress)=>{scene.render(progress);return canvas.toDataURL('image/jpeg',.78)}};raf=requestAnimationFrame(draw)
}
const loadImage=path=>new Promise((res,rej)=>{const im=new Image;im.onload=()=>res(im);im.onerror=rej;im.src=asset(path)});
async function study(){
 // Fixed nonformal projection fixture only; uses exactly the official playback and read-only projection logic.
 const layout=layouts[0],batch={id:'isolated-preview',academy:layout.id,axes:layout.axes,results:[false,true,false]};
 const projector=createStudyPresentation(batch,null);const {canvas,rail}=template(layout.academy);
 const ctx=canvas.getContext('2d'),local=epoch,bar=el('div','progress'),i=el('i');bar.append(i);const banner=el('div','result','研習第 1／3 次'),axis=el('div','axes'),label=el('p','sub','行程累計成長・僅已完成演出');
 rail.append(el('h2','',layout.activity+'｜'+layout.scene),banner,bar,label,axis,el('p','note','大成功直接反映實際增量；試作只顯示既定樣本，不入帳。'),button('重播研習',()=>switchTo('study')));
 const background=await loadImage(layout.background),frames=new Map();
 for(const a of [layout.action,'H'])await Promise.all(Array.from({length:actionCounts[a]},async(_,n)=>frames.set(a+':'+(n+1),await loadImage('assets/study/male/'+a+'/'+String(n+1).padStart(2,'0')+'.webp'))));
 if(epoch!==local)return;
 const start=performance.now();let lastDone=-1,done=0,gains={};
 function draw(t){if(epoch!==local)return;const elapsed=Math.min(t-start,3*STUDY_MS),floor=Math.min(2,Math.floor(elapsed/STUDY_MS)),p=projector.at(elapsed),a=playbackAt(layout.action,elapsed-floor*STUDY_MS,batch.results[floor]);ctx.drawImage(background,0,0,900,900);
 const h=layout.h*900,x=layout.x*900,y=layout.y*900,im=frames.get(a.action+':'+(noMotion?1:a.frame))||frames.get(layout.action+':1'),scale=h/162;ctx.fillStyle='#12191f40';ctx.beginPath();ctx.ellipse(x,y,h*.18,h*.055,0,0,Math.PI*2);ctx.fill();ctx.drawImage(im,x-96*scale,y-180*scale,im.width*scale,im.height*scale);
 done=p.completedBatch;gains=p.gains;banner.textContent=done===3?'研習完成｜本行程累計':'研習第 '+p.academyNumber+'／'+p.academyTotal+' 次';
 i.style.width=(elapsed/(3*STUDY_MS)*100)+'%';if(lastDone!==done){lastDone=done;axis.replaceChildren(...p.positive.map(({axis,value})=>el('span','',axis+' +'+value)));if(!p.positive.length)axis.append(el('span','','尚未完成單次研習'))}
 if(elapsed<3*STUDY_MS)raf=requestAnimationFrame(draw);
 }
 window.proof={kind:'study',get:()=>({done,gains,elapsedMs:performance.now()-start})};raf=requestAnimationFrame(draw);
}
async function switchTo(next){stop();mode=next;for(const b of document.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset.tab===mode));window.proof=null;
 if(next==='contest')await contest();else if(next==='study')await study();else chooser()}
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>switchTo(b.dataset.tab));
window.addEventListener('pagehide',stop);window.setPreview=(n,id)=>{if(id)selected=String(id);return switchTo(n)};switchTo('compact');
