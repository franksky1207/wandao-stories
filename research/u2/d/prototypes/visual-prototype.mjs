import {normalizeSphereScene,sphereViewport} from '/src/panorama/sphere.mjs';
import {createSphereRenderer} from '/src/panorama/warp-renderer.mjs';
const $=s=>document.querySelector(s),canvas=$('#field'),c=canvas.getContext('2d'),pan=$('#pan'),pc=pan.getContext('2d');
if(new URL(location.href).searchParams.get('round')!=='2') $('#compact').style.display='none';
const data=await (await fetch('/evidence/summon-frames.json')).json(),index=await (await fetch('/assets/backgrounds/scene-index.json')).json();
let mode='base',images=new Map(),sphere=null,busy=0,status={};
const load=p=>images.has(p)?images.get(p):(()=>{const q=new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error(p));im.src='/'+p});images.set(p,q);return q;})();
const clip=e=>Math.max(0,Math.min(1,e));
let names={'10A':'幻獸','14B':'夢境','18A':'神話','20A':'機械','35A':'表演'};
function sprite(a,p,S,img){const b=a.body;if(!b||!img)return;c.save();c.fillStyle='#0a171c4d';c.beginPath();c.ellipse(p.x*S,p.y*S,Math.max(2,(b.r-b.l)*S*.44),Math.max(1,(b.b-b.t)*S*.055),0,0,Math.PI*2);c.fill();c.drawImage(img,(p.x-b.anchor.x*b.dw)*S,(p.y-b.anchor.y*b.dh)*S,b.dw*S,b.dh*S);c.restore();}
function marker(p,n=1,stroke='#f2d89e'){const S=canvas.width;c.save();c.strokeStyle=stroke;c.fillStyle='#102730c0';c.lineWidth=2;c.beginPath();c.ellipse(p.x*S,p.y*S,8,5,0,0,Math.PI*2);c.fill();c.stroke();if(n>1){c.font='bold 15px sans-serif';c.textAlign='center';c.strokeStyle='#081a1e';c.lineWidth=4;c.strokeText(String(n),p.x*S,p.y*S+18);c.fillStyle='#f4deb0';c.fillText(String(n),p.x*S,p.y*S+18)}c.restore()}
function size(){const bar=$('#top').getBoundingClientRect().height;document.documentElement.style.setProperty('--bar',bar+'px');
 const f=innerWidth<=530&&innerHeight>innerWidth?Math.min(innerWidth-16,innerHeight-bar-170):Math.min(innerHeight-bar-16,Math.floor(innerWidth*.68));
 document.documentElement.style.setProperty('--field',Math.max(160,f)+'px');return f}
async function render(){const token=++busy,t0=performance.now();size();const sample=data.find(x=>x.caseId===$('#sample').value),arena=$('#arena').value,scene=index.scenes.find(a=>a.id==='bg-'+$('#academy').value),S=canvas.width;
 const allies=sample.actors.filter(a=>a.team==='player'&&['summon','decoy'].includes(a.kind)),all=sample.actors.filter(a=>a.body),player=all.find(a=>a.kind==='player');
 const images0=new Map();await Promise.all(all.map(async a=>images0.set(a.id,await load(a.body.path))));let floorPath='assets/battle/backgrounds/'+String(Math.ceil(sample.stage/10)).padStart(2,'0')+'.webp';
 let bg=await load(arena==='original'?scene.path:floorPath);
 let sphereInfo=null;
 if(arena==='pano'||arena==='shell'){const im=await load(scene.panorama.path);const norm=normalizeSphereScene({...scene.panorama,id:scene.id});
    if(!sphere)sphere=createSphereRenderer();
    if(arena==='pano'){sphere.draw(c,im,null,norm,{yaw:0,pitch:0},S,S);sphereInfo={texture:im.naturalWidth*im.naturalHeight*4,estimated: sphere.bytes};}
    else {const tw=Math.min(1024,innerWidth),th=Math.round(tw*innerHeight/innerWidth);pan.width=tw;pan.height=th;sphere.draw(pc,im,null,sphereViewport(norm,tw,th),{yaw:0,pitch:0},tw,th);sphereInfo={texture:im.naturalWidth*im.naturalHeight*4,estimated:sphere.bytes};}
 }else{pan.width=1;pan.height=1;pc.fillStyle='#102830';pc.fillRect(0,0,1,1)}
 if(arena!=='pano'){c.drawImage(bg,0,0,S,S)}
 if(arena!=='shell'&&(arena==='pano')){pan.width=1;pan.height=1;pc.fillStyle='#102830';pc.fillRect(0,0,1,1)}
 if(token!==busy)return;
 c.fillStyle='#08101c17';c.fillRect(0,0,S,S);
 const place=sample.placements['sticky-wide'];
 const arr=mode==='base'?all:all.filter(a=>!allies.includes(a)||mode==='local'&&place.positions[a.id]);
 if(mode!=='base'){
  const groups=new Map();for(const a of allies){let key=a.x.toFixed(5)+','+a.y.toFixed(5);let g=groups.get(key)??{p:a,n:0};g.n++;groups.set(key,g);}
  for(const g of groups.values())marker(g.p,g.n);
  if(mode==='local')for(const a of allies){const q=place.positions[a.id];if(q&&Math.hypot(q.dx,q.dy)>.001){c.save();c.strokeStyle='#d6d3b8b8';c.lineWidth=1.5;c.setLineDash([5,4]);c.beginPath();c.moveTo(a.x*S,a.y*S);c.lineTo(q.x*S,q.y*S);c.stroke();c.restore();}}
 }
 const pos=a=>mode==='local'?place.positions[a.id]??a:a;
 arr.sort((a,b)=>pos(a).y-pos(b).y||a.id.localeCompare(b.id)).forEach(a=>sprite(a,pos(a),S,images0.get(a.id)));
 // Actual enemy/HP snapshots only; not simulated result. No invented damage VFX.
 if(player){let hp=player.hp/player.maxHp;c.fillStyle='#0b1b207d';c.fillRect(player.x*S-22,player.y*S-player.body.dh*S-8,44,5);c.fillStyle='#a6e8c3';c.fillRect(player.x*S-22,player.y*S-player.body.dh*S-8,44*clip(hp),5)}
 if(arena==='shell'){c.save();c.strokeStyle='#e6d0948f';c.lineWidth=2;c.strokeRect(2,2,S-4,S-4);c.strokeStyle='#f3d99739';c.setLineDash([15,9]);c.strokeRect(9,9,S-18,S-18);c.restore()}
 $('#objective').textContent=arena==='floor'?'第 '+sample.stage+' 關・固定地形真實取樣':scene.name+'・子空間構想（非正式遭遇）';
 $('#stats').replaceChildren(...[sample.t.toFixed(2)+' 秒', '擊倒 '+sample.counts.killed+'/'+sample.counts.planned,'HP '+Math.round(player.hp)].map(x=>{let el=document.createElement('span');el.textContent=x;return el}));
 let tray=mode==='base'?[]:mode==='roster'?allies:allies.filter(a=>place.unplaced.includes(a.id));const roster=$('#roster');roster.replaceChildren();
 for(const [i,a] of tray.entries()){const f=document.createElement('figure'),pic=document.createElement('img'),cap=document.createElement('figcaption');pic.src='/'+a.body.path;pic.alt=names[a.skillId]??a.skillId;cap.textContent=(names[a.skillId]??a.skillId)+'・'+(allies.indexOf(a)+1);f.append(pic,cap);roster.append(f)}
 $('#pending').textContent=mode==='base'?'原樣：同點與輪廓重疊仍存在；不能當作通過':mode==='local'?(tray.length?'場內無位置：'+tray.length+' 實體（研究警示，暫列於外）':'場內有位置，但仍需核對真起點'):'固定陣列：'+allies.length+' 實體；場內圖示為真實錨點';
 $('#note').textContent=arena==='pano'?'直接投影負例：水平場景透視與固定俯視戰場不一致；不得冒充真實可走地形。':mode==='local'?'細虛線為視覺代理與權威座標的偏移；無權威位置、命中、敵人或傷害改動。':mode==='roster'?'完整個別實體保留於陣列；同點錨記合併顯示數量，不能替代所有實體在戰場中合理同隊配置的正式裁決。':'純靜態中立姿勢合成，非完整正式引擎動畫；尺寸、錨點和HP源自真實資料。';
 const r=canvas.getBoundingClientRect(),rail=$('#rail');status={sample:sample.caseId,t:sample.t,mode,arena,allies:allies.length,fieldSize:r.width,fieldHeight:r.height,fieldRatio:r.width*r.height/(innerWidth*innerHeight),compact:document.body.dataset.compact==='true',tray:tray.length,unplaced:mode==='local'?tray.length:0,scrollHeight:rail.scrollHeight,clientHeight:rail.clientHeight,overflow:document.documentElement.scrollWidth>innerWidth,sphere:sphereInfo,elapsedMs:performance.now()-t0};
}
function setMode(x){mode=x;for(const id of ['base','local','roster-mode'])$('#'+id).setAttribute('aria-pressed',String((id==='roster-mode'?'roster':id)===mode));void render().catch(e=>status={error:e.message});}
$('#compact').onclick=()=>{document.body.dataset.compact=document.body.dataset.compact==='true'?'false':'true';$('#compact').textContent=document.body.dataset.compact==='true'?'研究控制':'精簡呈現';void render()};
$('#base').onclick=()=>setMode('base');$('#local').onclick=()=>setMode('local');$('#roster-mode').onclick=()=>setMode('roster');for(const id of ['sample','arena','academy'])$('#'+id).onchange=()=>void render().catch(e=>status={error:e.message});
$('#enter').onclick=()=>{const o=$('#portal');o.className='';void o.offsetWidth;o.className=$('#arena').value==='shell'?'seal':'fade'};
let timeout;addEventListener('resize',()=>{clearTimeout(timeout);timeout=setTimeout(()=>void render(),120)});addEventListener('pagehide',()=>sphere?.dispose());window.u2d=()=>status;
await render();
