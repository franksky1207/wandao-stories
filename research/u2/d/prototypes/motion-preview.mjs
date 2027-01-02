const $=s=>document.querySelector(s),data=await (await fetch('/evidence/motion-samples.json')).json();
let t=0,playing=false,handle=0,last=0,info={};
const all=Object.fromEntries(Object.entries(data.assets).map(([k,v])=>[k,v.map(f=>{let img=new Image();img.src='/'+f.path;return img})]));
await Promise.all(Object.values(all).flat().map(img=>img.decode()));
function paint(){
 const skill=$('#skill').value,frames=data.assets[skill],id=data.actions.find(a=>a.skillId===skill)?.id;
 const tick=data.ticks.filter(x=>x.t<=t+1e-8).at(-1),actor=tick?.actors.find(a=>a.id===id),event=data.actions.filter(a=>a.id===id&&a.t<=t+1e-8).at(-1);
 let use=0;
 if(actor&&event){const age=t-event.t;
  // Trial parameter is independent of authority duration/events. No pretrigger.
  if(age>=0&&age<.24){if(skill==='10A'&&['summon','summonSweep','summonPounce'].includes(event.kind)){const seq=event.kind==='summonPounce'?[4,5,6,7,8,9]:[1,2,3,4,8,10];use=seq[Math.min(seq.length-1,Math.floor(age/.24*seq.length))]}
  if(skill==='35A'&&['summon','summonLash'].includes(event.kind)){const seq=[1,2,3,0];use=seq[Math.min(seq.length-1,Math.floor(age/.24*seq.length))]}}
 }
 $('#old').style.visibility=actor?'visible':'hidden';$('#new').style.visibility=actor?'visible':'hidden';$('#old').src='/'+frames[0].path;$('#new').src='/'+frames[use].path;
 $('#time-label').textContent=t.toFixed(3)+' s';$('#frame').textContent='影格 '+(use+1)+' / '+frames.length+'｜候選局部0.24秒';
 $('#event').textContent=event?'最近已發事件：'+event.kind+'（'+event.t.toFixed(3)+' s）':'尚無該召物相應權威動作';
 $('#position').textContent=actor?'權威仍在 ('+actor.x.toFixed(4)+', '+actor.y.toFixed(4)+')｜'+id:'未出生或已離場：不播放本體';
 info={skill,t,id,frame:use+1,alive:!!actor,event,position:actor?{x:actor.x,y:actor.y}:null};
}
function jumps(){const d=$('#jump');d.replaceChildren();for(const e of data.actions.filter(a=>a.skillId===$('#skill').value&&['summonPounce','summonSweep','summonLash','summon','summonExit'].includes(a.kind)).slice(0,8)){let b=document.createElement('button');b.textContent=e.kind+' '+e.t.toFixed(2);b.onclick=()=>{playing=false;cancelAnimationFrame(handle);t=e.t+.07;$('#time').value=t;paint()};d.append(b)}}
$('#time').oninput=()=>{playing=false;cancelAnimationFrame(handle);t=+$('#time').value;paint()};
$('#skill').onchange=()=>{jumps();paint()};
$('#play').onclick=()=>{if(playing){playing=false;cancelAnimationFrame(handle);$('#play').textContent='1倍速預覽';return}playing=true;last=performance.now();$('#play').textContent='暫停';if(t>=4.5)t=0;function frame(now){if(!playing)return;t=Math.min(4.5,t+(now-last)/1000);last=now;$('#time').value=t;paint();if(t<4.5)handle=requestAnimationFrame(frame);else{playing=false;$('#play').textContent='1倍速預覽'}}handle=requestAnimationFrame(frame)};
window.motionInfo=()=>info;window.motionSample=t0=>{playing=false;cancelAnimationFrame(handle);t=t0;$('#time').value=t;paint();return info};jumps();paint();
