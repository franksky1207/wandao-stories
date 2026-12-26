/* Isolated visual study. No gameplay imports, state persistence, damage or victory calculation. */
"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const controls = Object.fromEntries(["gender","outfit","playerHeight","background","density","rank","debug","effects"].map(k=>[k,$(k)]));
  const canvas = $("field"), ctx = canvas.getContext("2d", {alpha:false});
  const repo = new URL("../../../", document.baseURI);
  const indexURL = new URL("assets/battle/battle-index.json", repo);
  const RANKS = Object.freeze({
    small:{height:.09,radius:.021},medium:{height:.13,radius:.030},
    large:{height:.18,radius:.041},boss:{height:.27,radius:.062}
  }); // Deliberately provisional normalized ground-size examples.
  const assets = [], pictures = new Map();
  let player, background, enemies=[], bosses=[], actors=[], running=true, ready=false, error=null;
  let S=1,dpr=1,now=0,last=null,hitAt=-100,frameCount=0,lastStats=0,drawOrder=[];
  let times=[],drawTimes=[],debugSnapshot=[];
  const mod = (n,m) => ((n%m)+m)%m;
  const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
  const sorted = (a,b) => a.y-b.y || a.x-b.x || a.uid.localeCompare(b.uid);
  function err(message){
    error=String(message); ready=false;
    $("error").hidden=false; $("error").textContent=error;
    $("status").textContent="載入失敗；請確認正式索引與素材路徑。";
  }
  function assetURL(path){
    if(typeof path!=="string" || !/^assets\//.test(path) || path.includes("..")) throw Error("無效的素材路徑："+path);
    return new URL(path,repo).href;
  }
  function finite(v,label){
    if(!Number.isFinite(Number(v))) throw Error("索引數值不完整："+label);
    return Number(v);
  }
  function normalise(row){
    if(!row || !["player","enemy","boss","background"].includes(row.type)) throw Error("不明素材型別");
    assetURL(row.path);
    const result={...row,width:finite(row.width,row.id+" width"),height:finite(row.height,row.id+" height")};
    if(row.type!=="background"){
      if(!Array.isArray(row.visible_bbox)||row.visible_bbox.length!==4||!row.anchor||!row.shadow) throw Error("缺少立繪幾何："+row.id);
      const [l,t,r,b]=row.visible_bbox.map((n,i)=>finite(n,row.id+" bbox "+i));
      if(l<0||t<0||r<=l||b<=t||r>result.width||b>result.height) throw Error("立繪bbox無效："+row.id);
      const ax=finite(row.anchor.x,row.id+" anchor.x"),ay=finite(row.anchor.y,row.id+" anchor.y");
      if(ax<0||ay<0||ax>result.width||ay>result.height) throw Error("錨點超出原生畫布："+row.id);
      result.bbox={l,t,r,b,w:r-l,h:b-t};result.anchor={x:ax,y:ay};
      result.shadow=Object.fromEntries(["width","height","offset_x","offset_y"].map(k=>[k,finite(row.shadow[k],row.id+" shadow "+k)]));
      result.floating_offset=finite(row.floating_offset??0,row.id+" floating_offset");
      result.contact_points=Array.isArray(row.contact_points)?row.contact_points.map(q=>{
        if(!Array.isArray(q)||q.length!==2)throw Error("足部接觸點格式異常："+row.id);
        return q.map(v=>finite(v,row.id+" contact point"));
      }):[];
    }
    return result;
  }
  function loadImage(row){
    return new Promise((resolve,reject)=>{
      const img=new Image();
      img.onload=()=>{
        if(img.naturalWidth!==row.width||img.naturalHeight!==row.height) return reject(Error("原生尺寸不符："+row.path));
        pictures.set(row.id,img);resolve();
      };
      img.onerror=()=>reject(Error("素材無法解碼："+row.path));
      img.src=assetURL(row.path);
    });
  }
  function findPlayer(){
    const gender=controls.gender.value, outfit=controls.outfit.value;
    const path=outfit==="00" ? "assets/outfits/00/"+gender+"-battle.webp" : "assets/outfits/20/"+outfit+"/"+gender+"-battle.webp";
    return assets.find(a=>a.type==="player"&&a.path===path);
  }
  function findBackground(){
    const no=controls.background.value;
    return assets.find(a=>a.type==="background"&&a.path.split("/").at(-1)===no+".webp");
  }
  function label(){
    $("sceneLabel").textContent=controls.background.value==="01"?"淺色石草原":"深色晶岩地";
    $("playerLabel").textContent="玩家可見高度 "+controls.playerHeight.value+"%";
    const e=actors.filter(a=>a.meta.type==="enemy").length;
    const b=actors.filter(a=>a.meta.type==="boss").length;
    $("densityLabel").textContent=e+"一般＋"+b+"Boss";
    $("canvasSize").textContent=Math.round(S)+"×"+Math.round(S)+" CSS px｜DPR "+dpr.toFixed(2);
  }
  function selectArt(){
    player=findPlayer();background=findBackground();
    if(!player||!background) throw Error("找不到控制選項對應的正式素材。");
    label();
  }
  function makeActors(){
    const density=controls.density.value, rank=controls.rank.value;
    const normal = density==="normal", n=rank==="boss"?0:(normal?12:64);
    const nb=rank==="mixed"?(normal?1:2):(rank==="boss"?(normal?4:8):0);
    actors=[];
    for(let i=0;i<n;i++){
      const col=i%(normal?4:8), row=Math.floor(i/(normal?4:8)), columns=normal?4:8, rows=normal?3:8;
      const x=(col+1)/(columns+1)+.014*Math.sin(i*12.541);
      const y=.10+row*(normal?.17:.049)+.021*Math.sin(i*7.8);
      const meta=enemies[(i+row*3)%enemies.length];
      const category=rank==="mixed"?(RANKS[meta.size_class]?meta.size_class:"medium"):rank;
      actors.push({uid:"enemy-"+String(i).padStart(3,"0"),meta,rank:category,
        baseX:x,baseY:clamp(y,.08,.66),phase:i*.81});
    }
    for(let i=0;i<nb;i++){
      actors.push({uid:"boss-"+String(i).padStart(2,"0"),meta:bosses[i%bosses.length],rank:"boss",
        baseX:(i%4+1)/(Math.min(nb,4)+1),baseY:.19+Math.floor(i/4)*.23,phase:i*.3+1.9});
    }
    label();
  }
  function resize(){
    const rect=canvas.getBoundingClientRect();
    S=Math.max(1,Math.floor(rect.width));
    dpr=Math.min(2,window.devicePixelRatio||1);
    const n=Math.max(1,Math.round(S*dpr));
    if(canvas.width!==n||canvas.height!==n){canvas.width=n;canvas.height=n;}
    label();
    if(ready) draw(now);
  }
  function sceneAt(t){
    // Purely scripted paths on a normalized projected ground plane. Never determine game results.
    const targets=actors.map(a=>{
      const progress=(1-Math.cos((t*.29+a.phase*.06)*Math.PI*2))/2;
      // Never approach from behind the player's fixed y=.85.
      const shift=.15*progress;
      const m=a.meta,b=m.bbox,k=RANKS[a.rank].height/b.h;
      const farX=Math.max(m.anchor.x-b.l,b.r-m.anchor.x)*k;
      const minY=(m.anchor.y-b.t)*k*1.013+(m.locomotion==="float"?RANKS[a.rank].height*(m.floating_offset+.015):.003)+.015;
      const x=clamp(a.baseX+(0.5-a.baseX)*shift+.024*Math.sin(t*.9+a.phase),Math.max(.12,farX+.015),Math.min(.88,1-farX-.015));
      const y=clamp(a.baseY+shift*.92,Math.max(.08,minY),.72);
      const facing=m.mirror_allowed===true && x>.51;
      return {...a,x,y,mirror:facing,isPlayer:false};
    });
    targets.push({uid:"player",meta:player,rank:"player",x:.50,y:.85,phase:0,mirror:false,isPlayer:true});
    return targets.sort(sorted);
  }
  function geometry(a,t){
    // Visible height excludes the source transparent canvas margins; the native anchor stays fixed.
    const m=a.meta,b=m.bbox,hFraction=a.isPlayer?Number(controls.playerHeight.value)/100:RANKS[a.rank].height;
    const k=S*hFraction/b.h;
    const isFloat=m.locomotion==="float";
    const breathing=1+.010*Math.sin(t*3.2+a.phase);
    const drift=isFloat?S*hFraction*Math.max(0,m.floating_offset+.012*Math.sin(t*2.8+a.phase)):0;
    const stepping=(!a.isPlayer&&!isFloat)?S*.0015*Math.sin(t*4+a.phase):0;
    const impact=(!a.isPlayer&&t-hitAt>=0&&t-hitAt<.24);
    return {x:a.x*S,y:a.y*S,sx:k,sy:k*breathing,lift:drift+stepping,
      nominalVisible:hFraction*S,visualVisible:hFraction*S*breathing,
      opacity:impact?.92:1,hit:impact};
  }
  function shadow(a,g){
    const m=a.meta,b=m.bbox,r=m.shadow;
    const x=g.x+r.offset_x*b.w*g.sx*(a.mirror?-1:1), y=g.y+r.offset_y*b.h*g.sx;
    const rx=Math.max(1,b.w*g.sx*r.width/2),ry=Math.max(1,b.h*g.sx*r.height/2);
    ctx.save();ctx.globalAlpha=m.locomotion==="float"?.23:.32;
    // A radial gradient fades into the ground, separate from image alpha and visual lift.
    ctx.translate(x,y);ctx.scale(rx,ry);const grad=ctx.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,"rgba(8,16,25,.96)");grad.addColorStop(.6,"rgba(10,18,26,.55)");grad.addColorStop(1,"rgba(8,16,25,0)");
    ctx.fillStyle=grad;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();ctx.restore();
    // Explicit visible foot/multi-foot contacts receive restrained, separate ground shadows.
    if(m.locomotion!=="float")for(const [px,py] of m.contact_points){
      const fx=g.x+(px-m.anchor.x)*g.sx*(a.mirror?-1:1), fy=g.y+(py-m.anchor.y)*g.sx;
      ctx.save();ctx.globalAlpha=.18;ctx.fillStyle="#08131e";ctx.beginPath();
      ctx.ellipse(fx,fy,Math.max(1,b.w*g.sx*.095),Math.max(1,b.h*g.sx*.016),0,0,Math.PI*2);ctx.fill();ctx.restore();
    }
  }
  function sprite(a,g){
    const m=a.meta,img=pictures.get(m.id);
    ctx.save();ctx.translate(g.x,g.y-g.lift);ctx.scale(a.mirror?-g.sx:g.sx,g.sy);
    ctx.globalAlpha=g.opacity;
    if(g.hit) ctx.filter="brightness(1.32) saturate(.86)";
    ctx.drawImage(img,-m.anchor.x,-m.anchor.y,m.width,m.height);
    ctx.restore();
  }
  function labelAnchor(a,g){
    const radius=S*(a.isPlayer?.038:RANKS[a.rank].radius);
    ctx.save();ctx.strokeStyle=a.isPlayer?"#efcc84":"#81e1f5";ctx.fillStyle=ctx.strokeStyle;
    ctx.lineWidth=Math.max(1,S*.002);ctx.globalAlpha=.85;
    ctx.beginPath();ctx.ellipse(g.x,g.y,radius,radius*.54,0,0,Math.PI*2);ctx.stroke();
    ctx.beginPath();ctx.moveTo(g.x-4,g.y);ctx.lineTo(g.x+4,g.y);ctx.moveTo(g.x,g.y-4);ctx.lineTo(g.x,g.y+4);ctx.stroke();
    if(a.isPlayer||a.meta.locomotion==="float"){ctx.font=Math.max(10,S*.018)+"px system-ui";ctx.fillText(a.isPlayer?"玩家錨點":"浮游投影點",g.x+5,g.y+14);}
    if(a.meta.locomotion==="float"){ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(g.x,g.y);ctx.lineTo(g.x,g.y-g.lift);ctx.stroke();}
    for(const [px,py] of a.meta.contact_points){
      const fx=g.x+(px-a.meta.anchor.x)*g.sx*(a.mirror?-1:1),fy=g.y+(py-a.meta.anchor.y)*g.sx;
      ctx.beginPath();ctx.arc(fx,fy,Math.max(1.7,S*.003),0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
  }
  function projectiles(t,entities){
    if(!controls.effects.checked)return;
    const origin={x:.5*S,y:.785*S};
    const target=entities.filter(x=>!x.isPlayer);
    if(!target.length)return;
    const count=Math.min(7,target.length);
    for(let i=0;i<count;i++){
      const a=target[(i*5)%target.length], u=mod(t*.70+i/count,1), tail=Math.max(0,u-.105);
      const end={x:a.x*S,y:(a.y-.055)*S};
      const p=q=>({x:origin.x+(end.x-origin.x)*q,y:origin.y+(end.y-origin.y)*q-.035*S*Math.sin(q*Math.PI)});
      const p1=p(u),p0=p(tail);
      ctx.save();ctx.lineCap="round";ctx.lineWidth=Math.max(1,S*.0042);
      ctx.strokeStyle="rgba(85,207,235,.6)";ctx.beginPath();ctx.moveTo(p0.x,p0.y);ctx.lineTo(p1.x,p1.y);ctx.stroke();
      ctx.lineWidth=Math.max(1,S*.0019);ctx.strokeStyle="#f4ffff";ctx.stroke();ctx.fillStyle="#e7ffff";ctx.beginPath();ctx.arc(p1.x,p1.y,Math.max(1.4,S*.0035),0,Math.PI*2);ctx.fill();ctx.restore();
    }
  }
  function draw(t){
    if(!ready)return;
    const began=performance.now();
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
    ctx.drawImage(pictures.get(background.id),0,0,S,S);
    const list=sceneAt(t).map(a=>({a,g:geometry(a,t)}));
    // All ground shadows first; foreground character sprites ordered by ground contact Y, not visible hem.
    for(const {a,g} of list)shadow(a,g);
    for(const {a,g} of list)sprite(a,g);
    projectiles(t,list.map(x=>x.a));
    if(controls.debug.checked)for(const {a,g} of list)labelAnchor(a,g);
    drawOrder=list.map(({a,g})=>({uid:a.uid,id:a.meta.id,type:a.meta.type,x:a.x,y:a.y,
      rank:a.rank,mirror:a.mirror,nominalVisible:g.nominalVisible,visualVisible:g.visualVisible,lift:g.lift,
      footScreen:[g.x,g.y],groundAnchor:[a.meta.anchor.x,a.meta.anchor.y],contactCount:a.meta.contact_points.length}));
    debugSnapshot={drawOrder,player:drawOrder.find(x=>x.uid==="player"),background:background.id,
      assetCount:pictures.size,canvas:[S,S],dpr,playing:running,normalizedPlayerHeight:Number(controls.playerHeight.value)/100};
    drawTimes.push(performance.now()-began);if(drawTimes.length>120)drawTimes.shift();
    frameCount++;
  }
  function quantile(arr,p){if(!arr.length)return null;const v=arr.slice().sort((a,b)=>a-b);return v[Math.min(v.length-1,Math.floor(v.length*p))];}
  function metrics(){
    const avg=times.length?times.reduce((a,b)=>a+b,0)/times.length:0;
    const avgDraw=drawTimes.length?drawTimes.reduce((a,b)=>a+b,0)/drawTimes.length:0;
    return {fps:avg?1000/avg:0,avgFrameMs:avg,p95FrameMs:quantile(times,.95),avgDrawMs:avgDraw,p95DrawMs:quantile(drawTimes,.95),samples:times.length,drawSamples:drawTimes.length,frameCount};
  }
  function printStats(){
    if(!ready)return;const m=metrics(),p=debugSnapshot.player;
    $("stats").innerHTML="已解碼 <b>"+pictures.size+"</b> / "+assets.length+" 素材<br>畫面角色 <b>"+drawOrder.length+"</b> 個<br>玩家可見高度 <b>"+(p?p.nominalVisible.toFixed(1):"—")+"</b> CSS px<br>測試平均 FPS <b>"+(running&&m.samples>0?m.fps.toFixed(1):"暫停")+"</b><br>平均幀距 / 繪製 CPU <b>"+m.avgFrameMs.toFixed(2)+" / "+m.avgDrawMs.toFixed(2)+" ms</b>";
  }
  function loop(ts){
    if(last===null)last=ts;
    const elapsed=ts-last;last=ts;
    if(running&&ready){
      if(elapsed>0 && elapsed<2000){times.push(elapsed);if(times.length>120)times.shift();}
      now+=Math.min(.08,elapsed/1000);draw(now);
    }
    if(ts-lastStats>500){printStats();lastStats=ts;}
    requestAnimationFrame(loop);
  }
  function runChange(callback){
    try{if(ready){callback();draw(now);printStats();}}
    catch(e){err(e.message);}
  }
  for(const name of ["gender","outfit","background"])controls[name].addEventListener("change",()=>runChange(selectArt));
  for(const name of ["density","rank"])controls[name].addEventListener("change",()=>runChange(()=>{makeActors();times=[];drawTimes=[];}));
  controls.playerHeight.addEventListener("change",()=>runChange(label));
  for(const name of ["debug","effects"])controls[name].addEventListener("change",()=>runChange(()=>{}));
  $("pause").addEventListener("click",()=>runChange(()=>{running=!running;$("pause").textContent=running?"暫停":"繼續";times=[];drawTimes=[];}));
  $("hit").addEventListener("click",()=>runChange(()=>{hitAt=now;if(!running){running=true;$("pause").textContent="暫停";}}));
  $("reset").addEventListener("click",()=>runChange(()=>{now=0;hitAt=-100;times=[];drawTimes=[];}));
  new ResizeObserver(resize).observe(canvas);
  // Read-only probes for this research page's automated visual verification, not a game API.
  window.battleArtProbe=Object.freeze({
    snapshot:()=>JSON.parse(JSON.stringify({ready,error,...debugSnapshot,...metrics()}))
  });
  async function init(){
    try {
      const resp=await fetch(indexURL,{cache:"no-cache"});
      if(!resp.ok)throw Error("素材索引 HTTP "+resp.status);
      const index=await resp.json();
      if(!Array.isArray(index.assets))throw Error("素材索引缺少 assets 陣列");
      for(const r of index.assets.filter(x=>x.status==="complete"))assets.push(normalise(r));
      if(new Set(assets.map(x=>x.id)).size!==assets.length)throw Error("已完成素材ID重複");
      // This isolated prototype intentionally uses only the 18 authorized trial assets.
      const supports=assets.filter(x=>x.type==="player"&&(x.path.startsWith("assets/outfits/00/")||x.path.startsWith("assets/outfits/20/")));
      const trialEnemies=assets.filter(x=>x.type==="enemy").sort((a,b)=>a.path.localeCompare(b.path)).slice(0,4);
      const trialBosses=assets.filter(x=>x.type==="boss").sort((a,b)=>a.path.localeCompare(b.path)).slice(0,4);
      const trialBackgrounds=assets.filter(x=>x.type==="background"&&/\/(01|11)\.webp$/.test(x.path));
      assets.splice(0,assets.length,...supports,...trialEnemies,...trialBosses,...trialBackgrounds);
      if(supports.length!==8||trialEnemies.length!==4||trialBosses.length!==4||trialBackgrounds.length!==2)throw Error("18張試作素材的型別數量不齊（玩家8、一般4、Boss4、背景2）。");
      enemies=trialEnemies;bosses=trialBosses;
      await Promise.all(assets.map(loadImage));
      selectArt();makeActors();ready=true;resize();
      $("status").textContent="正式索引18張全部載入及原生尺寸核對通過。此頁不作戰鬥規則判定。";
      requestAnimationFrame(loop);
    }catch(e){err(e.message);}
  }
  init();
})();
