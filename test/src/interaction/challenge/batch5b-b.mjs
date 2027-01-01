/** C45 friction and equal-mass stone contact; C48 fictional tabletop curve/drift.
 * Only game units, no real vehicle or driving model. All authority runs at 120 Hz. */
import {STEP,createFixedClock} from './batch1-realtime.mjs';
import {resolveLateVersion} from './external-config-late.mjs';
const E=1e-8,clone=x=>structuredClone(x),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),inside=(x,[a,b])=>x>=a-E&&x<=b+E;
const stones={
 'C45-1:05':{label:'大地學院｜滾石棚・單石停圈',theme:'earth',a:1,start:[0],r:.1,targets:[[3.8,4.2]],choices:[2.4,2.6,2.8,2.9,3,3.5],end:5.5},
 'C45-1:20':{label:'機械學院｜摩擦定位工作桌',theme:'machine',a:.8,start:[0],r:.12,targets:[[5,5.4]],choices:[2.55,2.7,2.75,2.9,3.05,3.2],end:6.3,safety:{x:2.6,maxV:2.17},surfaces:[{id:'near',label:'近段粗面',from:1,to:2.2,a:1.25},{id:'late',label:'遠段粗面',from:3.6,to:4.8,a:1.25},{id:'smooth',label:'遠段滑面',from:3.6,to:4.8,a:.45}]},
 'C45-2:05':{label:'大地學院｜雙石碰珠',theme:'earth',a:1,start:[0,2],r:.1,targets:[[1.7,1.9],[3.7,4.3]],choices:[2,2.4,2.6,2.7,2.8,3.1],end:5.4},
 'C45-2:20':{label:'機械學院｜雙滑件停位',theme:'machine',a:.8,start:[0,2.7],r:.15,targets:[[2.3,2.5],[4.4,4.9]],choices:[2.1,2.4,2.55,2.6,2.65,2.9],end:6}
};
const curves={
 'C48-1:20':{label:'機械學院｜百幕機城曲軌試跑',theme:'machine',length:10,r:2,grip:2,brake:1,speed:3,choices:[1.5,2,2.5,3],sign:1,half:.25},
 'C48-1:37':{label:'競技學院｜並走木輪逆彎',theme:'sport',length:9,r:2.5,grip:2.4,brake:1.2,speed:3.4,choices:[1.8,2.2,2.8,3.4],sign:-1,half:.32}
};
const drifts={
 'C48-2:06':{label:'海洋學院｜白砂港模型船回正',theme:'sea',start:0,drift:1,force:1,longitudinal:1,time:2,half:.75,target:[-.6,.6]},
 'C48-2:07':{label:'氣象學院｜紙車側風回正',theme:'wind',start:.2,drift:-1.5,force:1,longitudinal:1.2,time:3,half:1.2,target:[-1.05,-.55]}
};
export const fixtureKeys=Object.freeze([...Object.keys(stones),...Object.keys(curves),...Object.keys(drifts)]);
export function resolveConfig({versionId,academyId,config}){return resolveLateVersion({versionId,academyId,config,fixtures:{...stones,...curves,...drifts}});}
export function fixture(key,config){if(config!==undefined){const data=resolveConfig({versionId:key.split(':')[0],academyId:key.split(':')[1],config});return {...data,key};}const f=stones[key]??curves[key]??drifts[key];if(!f)throw Error('未知題材');return clone({...f,key});}
const conclude=(s,ok,text)=>{s.outcome=ok?'success':'failure';s.phase='complete';s.feedback=text;};
export function initialStone(f){return {tick:0,x:[...f.start],v:f.start.map(()=>0),phase:'ready',outcome:null,chosen:f.choices[0],surface:f.surfaces?.[0].id??null,safetyCross:null,contacts:[],events:[],feedback:'選擇初速，再放手推石。摩擦會令石頭逐漸停止。'};}
export function choosePower(f,s,p){if(s.phase!=='ready'||!f.choices.includes(p)){s.feedback='正在滑行或已結算，不能再次發射／改力；可免費重試。';return false;}s.chosen=p;s.feedback='已選初速 '+p+'，按放手推石開始。';return true;}
export function chooseSurface(f,s,id){if(s.phase!=='ready'||!f.surfaces?.some(p=>p.id===id))return false;s.surface=id;s.feedback='已換上 '+f.surfaces.find(p=>p.id===id).label+'，可再選初速。';return true;}
export function launchStone(f,s){if(s.phase!=='ready'){s.feedback='本次石頭已發射，不能中途加力。';return false;}s.phase='running';s.v[0]=s.chosen;s.feedback='石頭已放手，觀察減速及碰觸。';return true;}
const distance=(v,a,t)=>{const u=Math.min(t,v/a);return v*u-a*u*u/2;};
function advanceStone(f,s,t){for(let i=0;i<s.x.length;i++){s.x[i]+=distance(s.v[i],f.a,t);s.v[i]=Math.max(0,s.v[i]-f.a*t);}}
/** A single sliding stone can cross a surface edge and a safety line inside one
 * fixed tick. Solve travel-to-boundary analytically, retain momentum and continue. */
function advanceSurface(f,s,dt){
 const p=f.surfaces.find(p=>p.id===s.surface);let x=s.x[0],v=s.v[0];
 while(dt>E&&v>E){
  const a=x>=p.from-E&&x<p.to-E?p.a:f.a;
  const limits=[p.from,p.to,...(s.safetyCross===null?[f.safety.x]:[])].filter(z=>z>x+E);
  const edge=Math.min(...limits),d=edge-x;
  if(distance(v,a,dt)+E>=d){
   const after=Math.sqrt(Math.max(0,v*v-2*a*d));const used=2*d/(v+after);
   x=edge;v=after;dt=Math.max(0,dt-used);
   if(Math.abs(x-f.safety.x)<E&&s.safetyCross===null){
    s.safetyCross={x,v,ok:v<=f.safety.maxV+E};s.events.push({type:'safety',...s.safetyCross});
    s.feedback=s.safetyCross.ok?'通過安全線，速度合格，繼續觀察停圈。':'通過安全線時過快，記錄不合格，繼續觀察最終停點。';
   }
  }else{x+=distance(v,a,dt);v=Math.max(0,v-a*dt);dt=0;}
 }
 s.x[0]=x;s.v[0]=v;
}
/** Exact within-step first contact by monotonic separation root for a faster following stone.
 * Both stones have same constant friction and equal mass; exchange speed at exact first contact. */
export function stoneStep(f,s){
 if(s.phase!=='running')return;s.tick++;let dt=STEP;
 if(s.x.length===2&&s.v[0]>s.v[1]+E){
  const separation=t=>s.x[1]+distance(s.v[1],f.a,t)-s.x[0]-distance(s.v[0],f.a,t)-2*f.r;
  if(separation(dt)<=E){let lo=0,hi=dt;for(let i=0;i<26;i++){let m=(lo+hi)/2;if(separation(m)>0)lo=m;else hi=m;}const used=hi;advanceStone(f,s,used);s.x[0]=s.x[1]-2*f.r;const before=[...s.v];[s.v[0],s.v[1]]=[s.v[1],s.v[0]];const c={tick:s.tick,time:(s.tick-1)*STEP+used,x:[...s.x],before,after:[...s.v]};s.contacts.push(c);s.events.push({type:'contact',...c});s.feedback='兩石真正接觸並交換速度，接下來仍受摩擦減速。';dt-=used;}
 }
 if(f.surfaces)advanceSurface(f,s,dt);else advanceStone(f,s,dt);
 if(s.x.some(x=>x+f.r>f.end+E)){conclude(s,false,'失敗：石頭撞到試桌的末端禁區，途中穿過停圈不算停穩。');return;}
 if(s.v.every(v=>v<E)){s.v=s.v.map(()=>0);const miss=s.x.map((x,i)=>inside(x,f.targets[i])?null:i).filter(x=>x!==null);
   const safe=!f.safety||s.safetyCross?.ok===true;
   const missText=miss.map(i=>(i?'B':'A')+' 石停在 '+s.x[i].toFixed(2)+'，圈在 '+f.targets[i].join('～')).join('；');
   const safetyText=!safe?'安全線'+(s.safetyCross?'速度 '+s.safetyCross.v.toFixed(2)+' 超過 '+f.safety.maxV:'未通過'):'';
   conclude(s,!miss.length&&safe,!miss.length&&safe?'成功！'+(s.x.length===2?'兩枚石都':'滑石已')+'停穩在各自允許圈'+(f.safety?'，且安全線速度合格':'')+'。':'失敗：'+[missText,safetyText].filter(Boolean).join('；')+'。可免費重試、調整'+(f.surfaces?'材質與初速':'初速')+'。');}
}
export function initialCurve(f){return {tick:0,x:-f.length,y:0,v:f.speed,target:f.speed,heading:0,steer:0,phase:'ready',outcome:null,gates:[],trace:[],events:[],feedback:'先選速度，再開動玩具車。入口黃線會保留車速並停表，讓你選轉向。'};}
export function curveCommand(f,s,kind,value){
 if(s.outcome)return false;
 if(kind==='speed'&&f.choices.includes(value)){s.target=value;s.feedback='已選目標速度 '+value+'，車動起來才會逐漸加減速。';return true;}
 if(kind==='steer'&&[-1,0,1].includes(value)&&['gate','curve'].includes(s.phase)){s.steer=value;s.feedback='已選'+(value===-1?'向上彎':value===1?'向下彎':'直行')+'，方向會受抓地限制。';return true;}
 if(kind==='go'&&s.phase==='ready'){s.phase='straight';s.feedback='沿直道朝入口移動，注意過彎前的速度。';return true;}
 if(kind==='go'&&s.phase==='gate'){s.phase='curve';s.feedback='已進彎！保持在曲道內，依序穿過中門與終門。';return true;}
 s.feedback='這個階段不能使用該操作；入口停表不會自動減速。';return false;
}
function nextV(f,s,dt){return s.v+clamp(s.target-s.v,-f.brake*dt,f.brake*dt);}
export function curveStep(f,s){
 if(!['straight','curve'].includes(s.phase))return;s.tick++;
 const v0=s.v,v1=nextV(f,s,STEP),v=(v0+v1)/2,dist=v*STEP;
 if(s.phase==='straight'){
  if(s.x+dist>=0){const dt=Math.min(STEP,-s.x/Math.max(v,E));s.v=nextV(f,s,dt);s.x=0;s.gates.push('入口');s.events.push({type:'gate',name:'入口',tick:s.tick,v:s.v});s.phase='gate';s.feedback='已抵入口黃線，停表但速度 '+s.v.toFixed(2)+' 保留。選舵與速度後按「進彎」。';return;}
  s.x+=dist;s.v=v1;
 }else{
  const yaw=s.steer* Math.min(v/f.r,f.grip/Math.max(v,E)),d=yaw*STEP,old=s.heading;
  if(Math.abs(yaw)<E){s.x+=dist*Math.cos(old);s.y+=dist*Math.sin(old);}
  else{s.x+=v/yaw*(Math.sin(old+d)-Math.sin(old));s.y-=v/yaw*(Math.cos(old+d)-Math.cos(old));}
  s.heading=old+d;s.v=v1;
  const cy=f.sign*f.r,rad=Math.hypot(s.x,s.y-cy),angle=Math.atan2(s.x, f.sign*(cy-s.y));
  s.last={rad,angle,yaw,gripNeed:v*v/f.r};
  if(Math.abs(rad-f.r)>f.half+E||angle<-.03){conclude(s,false,'失敗：玩具車離開曲道邊界。'+(v*v/f.r>f.grip?'當前速度太高，抓地力不足以跟上彎道。':'轉向與彎道不符或太遲回正。')+'可免費重試。');return;}
  if(angle>=Math.PI/4&&!s.gates.includes('中門')){s.gates.push('中門');s.events.push({type:'gate',name:'中門',tick:s.tick,v:s.v});s.feedback='已通過中門，仍須留在曲道內抵終線。';}
  if(angle>=Math.PI/2){const ok=s.gates.includes('中門')&&Math.abs(s.heading-f.sign*Math.PI/2)<.22;
   if(ok){s.gates.push('終門');s.events.push({type:'gate',name:'終門',tick:s.tick,v:s.v});}
   conclude(s,ok,ok?'成功！依序穿過入口、中門、終門，車體沿途未越界且方向合法。':'失敗：抵達終線時車身方向不合法或未完整通過路標。');}
  if(s.tick%6===0){s.trace.push([s.x,s.y]);if(s.trace.length>100)s.trace.shift();}
 }
}
export function initialDrift(f){return {tick:0,x:0,y:f.start,w:f.drift,heading:Math.atan2(f.drift,f.longitudinal),force:0,duration:.5,endSegment:0,phase:'ready',outcome:null,events:[],trace:[],feedback:'看目前側滑方向，選一段校正力及作用時間。每段結束可再調整，停表時位置與速度不變。'};}
export function driftCommand(f,s,kind,value){
 if(s.outcome)return false;
 if(s.phase==='running'){s.feedback='這段校正正在進行，不能重複出力；可暫停整體。';return false;}
 if(kind==='force'&&[-1,0,1].includes(value)){s.force=value;s.feedback='已選'+(value===-1?'向上校正':value===1?'向下校正':'不施力')+'，開始後才產生加速度。';return true;}
 if(kind==='duration'&&[.5,1,1.5].includes(value)){s.duration=value;return true;}
 if(kind==='go'){s.phase='running';s.endSegment=Math.min(Math.round(f.time/STEP),s.tick+Math.round(s.duration/STEP));s.events.push({type:'command',tick:s.tick,force:s.force,duration:(s.endSegment-s.tick)*STEP});s.feedback='作用中；側滑速度與位置會持續變化。';return true;}
 return false;
}
export function driftStep(f,s){
 if(s.phase!=='running')return;s.tick++;
 const a=s.force*f.force;const old=s.w;s.w+=a*STEP;if(Math.abs(s.w)<E)s.w=0;
 s.y+=(old+s.w)/2*STEP;s.x=s.tick*STEP*f.longitudinal;s.heading=Math.atan2(s.w,f.longitudinal);
 if(s.tick%5===0){s.trace.push([s.x,s.y]);if(s.trace.length>100)s.trace.shift();}
 if(Math.abs(s.y)>f.half+E){conclude(s,false,'失敗：側滑超過曲道有效邊界，已實際越界。可免費重試。');return;}
 if(s.tick>=Math.round(f.time/STEP)){const ok=inside(s.y,f.target)&&Math.abs(s.w)<E;
 conclude(s,ok,ok?'成功！玩具載具安全抵回正門，位於允許區且側滑速度為零。':'失敗：抵回正門時'+(!inside(s.y,f.target)?'位置 '+s.y.toFixed(2)+' 不在 '+f.target.join('～')+'；':'')+(Math.abs(s.w)>=E?'仍有側滑速度 '+s.w.toFixed(2)+'，尚未回正。':'')+'可免費重試。');return;}
 if(s.tick===s.endSegment){s.phase='gate';s.feedback='校正段結束，位置 '+s.y.toFixed(2)+'、側滑速度 '+s.w.toFixed(2)+' 保留；可規劃下一段。';}
}
const el=(t,c='',v='')=>{const e=document.createElement(t);e.className=c;e.textContent=v;return e;};
const btn=(t,action,v)=>{const e=el('button','',t);e.type='button';e.dataset.action=action;if(v!==undefined)e.dataset.value=v;return e;};
const fmt=x=>Number(x).toFixed(2);
const range=a=>a.map(fmt).join('～');
function guide(f){
 if(f.surfaces)return {goal:'讓滑石停在 A 停圈，通過安全線時速度不超過 '+f.safety.maxV+'。',controls:'選一片表面材質與初速，再按放手推石。放手後不能換片或加力；減速強弱依石頭所在材質而變。',success:'滑石完整停在圈內，未撞禁區，而且通過安全線時速度合格。',failure:'安全線速度太高、停圈不合或撞禁區都失敗；可免費重試。',rules:'基本桌面減速度 '+f.a+'；材質片的位置及減速度均公開。粗面提早減速；滑面減速較少。先過安全線不代表已通關。',demo:'同樣的初速，粗面在安全線之前或之後會讓通過安全線時的速度不同。',hint:'先看安全線與材質片的位置，再比較停圈和速度兩項條件。'};
 if(f.a)return {goal:'讓'+(f.start.length===2?'兩枚滑石停在各自標記圈':'滑石停在 A 停圈')+'，不是途中經過就算。',controls:'先選初速，再按放手推石。發射後不能改力道；摩擦使石頭減速，'+(f.start.length===2?'兩石碰到會交換速度。':'力太大可能滑過圈。'),success:'所有必要石完全停穩在各自允許圈，未撞末端禁區。',failure:'停在圈外或撞禁區就失敗，免費重試同一桌。不能在滑行中再發射。',rules:'本桌固定摩擦減速度 '+f.a+'；初速、起點與各圈範圍均公開，碰觸前後速度實際變化。',demo:'例如選一個較小初速，放手後石頭先滑動，速度逐漸減到零；只有停止的位置才算。',hint:'如果停止點太近，可提升初速；太遠則降低。雙石版要留足碰觸後的餘速給另一枚石。'};
 if(f.r)return {goal:'讓玩具車沿完整曲道，依序經過入口、中門及終門，不可越界。',controls:'選目標速度再開始，車行進才會逐漸減速。入彎黃線會停表、保留車速，選向上／向下彎或直行再按「進彎」；轉向受抓地力限制。',success:'全程在公開曲道內，依序通過三門，抵終門時方向合法。',failure:'速度過高、轉向不合而離開曲道，或終門方向不合均失敗。免費重試。',rules:'這是玩具物理模型，抓地上限 '+f.grip+'、彎半徑 '+f.r+'；不會因停表而減速或移動。無時間壓力，可暫停。',demo:'例如選較低目標速度後開始，車會逐漸變慢；到了入口選轉向，再按「進彎」。',hint:'直道先留出減速距離，觀察實際速度及彎道方向。進彎後若太快，抓地不足就可能向外滑出。'};
 return {goal:'控制玩具載具的側向滑移，安全抵達回正門。',controls:'先選向上／向下校正或不施力，再選作用時間，按執行；每段結束停表保持當前位置與速度，可再安排下一段。',success:'全程不越界；抵門時側向位置落在 '+range(f.target)+'，側滑速度必須為零。',failure:'滑出邊界、抵門時位置不合或仍在側滑均失敗；免費重試。正在作用時不能重複改力。',rules:'側滑速度正代表向下，負代表向上；校正加速度上限 '+f.force+'。停表不會讓側滑自然消失，最後不足一段的時間會在終門截止。',demo:'有向下側滑時，選向上校正會逐步降低向下速度；若持續太久，可能變成向上側滑。',hint:'同時看偏移位置與側滑速度。可分段調整，速度回正後就不一定需要繼續推。'};
}
const W=640,H=244;
function line(ctx,x1,y1,x2,y2,stroke,width=1){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
function text(ctx,s,x,y,c='#f7ead1',size=13){ctx.font='600 '+(size*(ctx.wandaoLabelScale??1))+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=c;ctx.fillText(s,x,y);}
function fill(ctx,x,y,w,h,r,c,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke();}}
function circle(ctx,x,y,r,c,stroke){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}}
const palette={earth:['#4b3924','#29241f','#bfa67a'],machine:['#243b43','#15252d','#92c3cc'],sport:['#374b35','#1b2e2d','#b9d49a'],sea:['#214d60','#173240','#8ed0d8'],wind:['#44446c','#242b42','#c8c8ed']};
function background(ctx,f){const p=palette[f.theme];const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,p[0]);g.addColorStop(1,p[1]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);for(let i=0;i<18;i++){const x=(i*83+19)%W,y=(i*27+35)%H;line(ctx,x-10,y,x+14,y+6,p[2]+'22',1.4);}fill(ctx,4,4,W-8,H-8,10,'#00000000',p[2]+'88');}
function stoneArt(ctx,x,y,r,i,f){circle(ctx,x,y+4,r+1,'#0007');const g=ctx.createRadialGradient(x-r*.35,y-r*.4,2,x,y,r);g.addColorStop(0,i?'#dbac81':'#b9e6d8');g.addColorStop(.7,i?'#a16244':'#4c8d84');g.addColorStop(1,'#26343a');circle(ctx,x,y,r,g,i?'#f1c497':'#c9e8d3');line(ctx,x-r*.6,y-r*.6,x+r*.18,y-r*.72,'#fff8d9',2);if(ctx.wandaoLabelScale>1.2){circle(ctx,x,y,r+5,'#f7edd212','#fef0cf70');text(ctx,i?'B':'A',x,y-17,'#fff5d9',13);}else text(ctx,i?'B':'A',x,y,'#fff5d9',15);}
function carArt(ctx,x,y,heading,f){ctx.save();ctx.translate(x,y);ctx.rotate(heading);fill(ctx,-16,-9,32,18,4,'#293d45','#f0d499');for(const yy of [-10,6])for(const xx of [-11,7])fill(ctx,xx,yy,7,5,1,'#141d24');const g=ctx.createLinearGradient(-14,-7,14,7);g.addColorStop(0,'#e7c580');g.addColorStop(1,f.theme==='sea'?'#60bfcf':'#aa8150');fill(ctx,-12,-6,25,12,3,g,'#f8e6bc');fill(ctx,-5,-5,10,10,3,'#557d87','#b0d5d4');line(ctx,11,0,21,0,'#fff7d6',2);ctx.restore();}
function drawStone(ctx,f,s){const left=44,usable=W-90,px=x=>left+x/f.end*usable,y=126;
 fill(ctx,left-17,61,usable+24,126,12,'#a88a5440','#d2b683');for(let i=0;i<=Math.floor(f.end);i++){line(ctx,px(i),67,px(i),180,'#e8d5a12b');text(ctx,''+i,px(i),192,'#f3ddba',11);}
 if(f.surfaces){const p=f.surfaces.find(x=>x.id===s.surface);fill(ctx,px(p.from),82,px(p.to)-px(p.from),83,5,p.a>f.a?'#8f745fb0':'#789fbea8','#dfd5aa');for(let j=px(p.from)+4;j<px(p.to);j+=9)line(ctx,j,88,j,158,'#fff2bf39');text(ctx,p.label,(px(p.from)+px(p.to))/2,177,'#fff3ca',12);line(ctx,px(f.safety.x),58,px(f.safety.x),184,s.safetyCross?(s.safetyCross.ok?'#96e5bd':'#ffb0a2'):'#ffdd90',3);text(ctx,'安全線 ≤'+f.safety.maxV,px(f.safety.x),45,'#ffe3a1',12);}
 for(let i=0;i<f.targets.length;i++){const [a,b]=f.targets[i],x=px(a),w=px(b)-x;fill(ctx,x,80,w,86,5,i?'#a46b3d80':'#35796b80',i?'#ffd191':'#9de4d4');text(ctx,(i?'B':'A')+' 停圈',(x+x+w)/2,68,'#fff0c9',12);}
 line(ctx,px(f.end),63,px(f.end),179,'#ffae92',4);text(ctx,'禁區',px(f.end)-5,49,'#ffccb2',12);
 for(let i=0;i<s.x.length;i++){const x=px(s.x[i]);if(s.v[i]>E)line(ctx,x-24,y+9,x-9,y+9,'#ffe7b86b',3);stoneArt(ctx,x,y,Math.max(10,f.r/f.end*usable),i,f);if(ctx.wandaoLabelScale<=1.2)text(ctx,fmt(s.x[i])+'｜速 '+fmt(s.v[i]),clamp(x,55,W-65),i?174:154,'#f7ead1',11);}
 if(s.contacts.length){const c=s.contacts.at(-1);if(s.tick-c.tick<22){circle(ctx,px((c.x[0]+c.x[1])/2),y,25,'#ffe5aa25','#ffe9b4');text(ctx,'碰觸',px(c.x[1]),y-32,'#ffe2a0',12);}}
 text(ctx,(f.surfaces?'基本摩擦 '+f.a+'｜材質 '+f.surfaces.find(p=>p.id===s.surface).a:'固定摩擦 '+f.a)+'　｜　刻度為遊戲單位',W/2,218,'#f7e9c3',14);
}
export function motionForecast(f,s,mode){if(s.outcome)return [];const z={...s,trace:[],events:[],gates:[...(s.gates??[])]};if(mode==='curve'){if(z.phase==='gate')curveCommand(f,z,'go');if(z.phase!=='curve')return [];}else if(z.phase!=='running')driftCommand(f,z,'go');const path=[[z.x,z.y]];for(let i=0;i<30&&!z.outcome;i++){if(mode==='curve'&&z.phase!=='curve'||mode==='drift'&&z.phase!=='running')break;(mode==='curve'?curveStep:driftStep)(f,z);if(i%5===4||z.outcome||z.phase==='gate')path.push([z.x,z.y]);}return path;}
function paintForecast(ctx,path,X,Y){ctx.setLineDash([4,4]);for(let i=1;i<path.length;i++)line(ctx,X(path[i-1][0]),Y(path[i-1][1]),X(path[i][0]),Y(path[i][1]),'#b1f4eb',2.5);ctx.setLineDash([]);if(path.length>1){const [x,y]=path.at(-1);circle(ctx,X(x),Y(y),3,'#b1f4eb');}}
function drawCurve(ctx,f,s){const scale=Math.min((W-70)/(f.length+f.r+1), (H-48)/(f.r+f.half+1)),ox=38+f.length*scale,oy=f.sign>0?43:H-43,X=x=>ox+x*scale,Y=y=>oy+y*scale;
 const drawPath=(width,color)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(X(-f.length),Y(0));ctx.lineTo(X(0),Y(0));for(let i=1;i<=60;i++){const a=i*Math.PI/120;ctx.lineTo(X(f.r*Math.sin(a)),Y(f.sign*f.r*(1-Math.cos(a))));}ctx.stroke();};
 drawPath(2*f.half*scale+7,'#baa77b');drawPath(2*f.half*scale+2,'#283e48');drawPath(2,'#9fb9bd65');ctx.lineCap='butt';
 for(const [a,n] of [[0,'入口'],[Math.PI/4,'中門'],[Math.PI/2,'終門']]){const x=f.r*Math.sin(a),y=f.sign*f.r*(1-Math.cos(a)),dx=f.half*Math.sin(a),dy=-f.sign*f.half*Math.cos(a);line(ctx,X(x-dx),Y(y-dy),X(x+dx),Y(y+dy),s.gates.includes(n)?'#a1efd2':'#ffe5a0',3);text(ctx,n,X(x),clamp(Y(y)+f.sign*(a===0?-20:22),14,H-14),'#ffebac',11);}
 for(let i=1;i<s.trace.length;i++)line(ctx,X(s.trace[i-1][0]),Y(s.trace[i-1][1]),X(s.trace[i][0]),Y(s.trace[i][1]),'#a6e3d27a',2);
 paintForecast(ctx,motionForecast(f,s,'curve'),X,Y);carArt(ctx,X(s.x),Y(s.y),s.heading,f);text(ctx,'抓地 '+f.grip+'｜需求 '+fmt(s.v*s.v/f.r),145,H-18,s.v*s.v/f.r>f.grip?'#ffb09a':'#b9efcf',12);
}
function drawDrift(ctx,f,s){const px=x=>54+x/(f.time*f.longitudinal)*(W-108),mid=H/2,sy=(H-78)/(2*f.half),Y=y=>mid+y*sy;
 fill(ctx,54,Y(-f.half),W-108,2*f.half*sy,9,'#385e7277','#d5c48d');line(ctx,54,mid,W-54,mid,'#cdd8d16b',1.5);for(let i=0;i<=Math.round(f.time*2);i++){const x=px(i*.5*f.longitudinal);line(ctx,x,Y(-f.half),x,Y(f.half),'#c2d8e14a');text(ctx,(i*.5).toFixed(1)+'s',x,20,'#ead9bf',10);}
 fill(ctx,W-66,Y(f.target[0]),15,Y(f.target[1])-Y(f.target[0]),2,'#82ddb1','#bfffcc');text(ctx,'回正門',W-55,H-16,'#e4f5b7',12);
 for(let i=1;i<s.trace.length;i++)line(ctx,px(s.trace[i-1][0]),Y(s.trace[i-1][1]),px(s.trace[i][0]),Y(s.trace[i][1]),'#f3d9a078',3);
 paintForecast(ctx,motionForecast(f,s,'drift'),px,Y);const x=px(s.x),y=Y(s.y);carArt(ctx,x,y,s.heading,f);const dy=clamp(s.w*22,-35,35);if(Math.abs(dy)>1){line(ctx,x,y,x,y+dy,'#ffd39a',3);text(ctx,dy>0?'↓':'↑',x,y+dy*1.3,'#ffe2ae',18);}
 text(ctx,'上界 '+fmt(-f.half),87,39,'#f2d7b6',11);text(ctx,'下界 '+fmt(f.half),87,H-20,'#f2d7b6',11);
}
const css=`.b5bb{background:linear-gradient(145deg,#233945,#14242d);color:#f5ead3;padding:10px;border:1px solid #ab9b70;border-radius:13px;display:grid;gap:7px}.b5bb h3,.b5bb p{margin:0}.b5bb h3{font-size:1.12rem;color:#ffe1a0}.b5bb .board{display:block;width:100%;aspect-ratio:640/244;border:1px solid #b9a578;border-radius:10px;box-sizing:border-box;touch-action:none}.b5bb .hud{font-weight:bold;font-size:.94rem;line-height:1.5}.b5bb .controls{display:grid;gap:5px}.b5bb .row{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.b5bb button{font:inherit;font-weight:bold;color:#f5ebd1;background:#314b59;border:1px solid #aa9d76;min-height:42px;border-radius:8px;flex:1;cursor:pointer;touch-action:manipulation}.b5bb button.selected{background:#dac38f;color:#222a2d;box-shadow:0 0 0 1px #fff0ba}.b5bb button:disabled{opacity:.48;cursor:default}.b5bb .legend{font-size:.82rem;line-height:1.4}.b5bb .feedback{font-size:.94rem;line-height:1.4;min-height:2.5em}.b5bb .nav{display:flex;gap:5px}.b5bb .shade{position:relative}.b5bb .overlay{position:absolute;inset:0;display:grid;place-items:center;background:#10202b8c;font-size:1.2rem;font-weight:bold;border-radius:10px;pointer-events:none}.b5bb [hidden]{display:none!important}@media(orientation:landscape) and (max-height:550px){.b5bb{grid-template-columns:1fr minmax(235px,.75fr);align-items:start}.b5bb h3,.b5bb .hud{grid-column:1/-1}.b5bb .shade{grid-column:1;grid-row:3/7}.b5bb .nav,.b5bb .controls,.b5bb .feedback{grid-column:2}.b5bb .legend{grid-column:1}.b5bb .feedback{min-height:0}}`;
function mount(key,{container,config,playSound=()=>{},onResult=()=>{},onReset=()=>{}}){
 const f=fixture(key,config),type=f.a?'stone':f.r?'curve':'drift',initial=()=>type==='stone'?initialStone(f):type==='curve'?initialCurve(f):initialDrift(f);
 let s=initial(),paused=false,disposed=false,raf=0,retired=false,contactCount=0;const ac=new AbortController(),signal=ac.signal;
 const root=el('section','b5bb'),style=el('style','',css),hud=el('p','hud'),canvas=el('canvas','board'),shade=el('div','shade'),overlay=el('div','overlay'),controls=el('div','controls'),legend=el('p','legend'),feedback=el('p','feedback'),nav=el('div','nav');
 root.dataset.version=key.split(':')[0];root.dataset.academy=key.split(':')[1];canvas.setAttribute('aria-label','遊戲盤面');feedback.setAttribute('aria-live','polite');
 const go=btn(type==='stone'?'放手推石':type==='curve'?'開始':'執行校正段','go'),pause=btn('暫停','pause'),reset=btn('重試','reset');nav.append(go,pause,reset);shade.append(canvas,overlay);overlay.hidden=true;
 function row(label,options,kind){const r=el('div','row');r.setAttribute('aria-label',label);for(const [v,t] of options){const b=btn(t,kind,v);r.append(b);}controls.append(el('p','legend',label),r);}
 if(type==='stone'&&f.surfaces)row('材質片（一次一片）',f.surfaces.map(p=>[p.id,p.label+' '+p.a]),'surface');
 if(type==='stone')row('初速選擇',f.choices.map(v=>[v,String(v)]),'power');
 if(type==='curve'){row('目標速度（行進中逐漸改變）',f.choices.map(v=>[v,String(v)]),'speed');row('入口後可選方向',[[-1,'向上彎'],[0,'直行'],[1,'向下彎']],'steer');}
 if(type==='drift'){row('校正力方向',[[-1,'向上'],[0,'不施力'],[1,'向下']],'force');row('作用時間',[ [.5,'0.5 秒'],[1,'1 秒'],[1.5,'1.5 秒']],'duration');}
 root.append(style,el('h3','',f.label),hud,shade,controls,nav,legend,feedback);container.append(root);
 const ctx=canvas.getContext('2d');let scale=1;
 function resize(){if(disposed)return;scale=(canvas.clientWidth||W)/W*Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);render();}
 function draw(){ctx.wandaoLabelScale=Math.max(1,Math.min(1.5,W/(canvas.clientWidth||W)/1.25));ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,W,H);background(ctx,f);if(type==='stone')drawStone(ctx,f,s);else if(type==='curve')drawCurve(ctx,f,s);else drawDrift(ctx,f,s);}
 const active=()=>type==='curve'?['straight','curve'].includes(s.phase):s.phase==='running';
 const clock=createFixedClock(()=>{if(type==='stone')stoneStep(f,s);else if(type==='curve')curveStep(f,s);else driftStep(f,s);
  if(type==='stone'&&s.contacts.length!==contactCount){contactCount=s.contacts.length;playSound('interaction');}
  if(!active()){clock.pause();if(s.outcome&&!retired){retired=true;playSound(s.outcome==='success'?'success':'failure');onResult({success:s.outcome==='success',outcome:s.outcome,tick:s.tick,reason:s.feedback});}}
 },render);
 function render(){if(disposed)return;draw();feedback.textContent=s.feedback;
  if(type==='stone'){hud.textContent=s.x.map((x,i)=>(i?'B':'A')+'位置 '+fmt(x)+'｜速 '+fmt(s.v[i])).join('　')+(s.contacts.length?'｜碰觸 '+s.contacts.length+' 次':'')+(f.safety?'｜安全線 '+(s.safetyCross?fmt(s.safetyCross.v)+(s.safetyCross.ok?' ✓':' 不合格'):'未通過'):'');legend.textContent='停圈：'+f.targets.map((r,i)=>(i?'B':'A')+' '+range(r)).join('；')+'。摩擦 '+f.a+'，末端 '+f.end+' 是禁區。'+(f.surfaces?'材質片 '+f.surfaces.find(x=>x.id===s.surface).from+'～'+f.surfaces.find(x=>x.id===s.surface).to+'；安全線位置 '+f.safety.x+'，速限 '+f.safety.maxV+'。':'');}
  if(type==='curve'){hud.textContent='實際速度 '+fmt(s.v)+'｜目標 '+fmt(s.target)+'｜已過 '+(s.gates.join('、')||'尚未過門')+'｜'+(s.last?'抓地需求 ':'目前速度入彎需求 ')+fmt(s.v*s.v/f.r)+'／上限 '+f.grip+'｜'+(s.v*s.v/f.r>f.grip?'目前速抓地不足':'目前速抓地足夠');legend.textContent='入口黃線停表不會減速；方向 '+(f.sign===1?'彎道向下':'彎道向上')+'，曲道界線與三門均在盤面。青虛線＝目前選擇0.25秒動向，並非通關預測。';}
  if(type==='drift'){hud.textContent='有效 '+fmt(s.tick*STEP)+'／'+f.time+'秒｜側向位置 '+fmt(s.y)+'｜側滑速度 '+fmt(s.w);legend.textContent='回正門位置 '+range(f.target)+'；側滑速度須為0。金箭＝目前側滑方向；青虛線＝目前校正力0.25秒動向。正值向下、負值向上。';}
  overlay.hidden=!paused;overlay.textContent='已暫停・有效時間凍結';pause.textContent=paused?'繼續':'暫停';pause.disabled=(!active()&&!paused)||!!s.outcome;go.disabled=paused||active()||!!s.outcome;go.textContent=type==='stone'?'放手推石':type==='curve'?(s.phase==='gate'?'進彎':'開始'):'執行校正段';
  for(const b of controls.querySelectorAll('button')){const k=b.dataset.action,v=k==='surface'?b.dataset.value:Number(b.dataset.value),val=k==='surface'?s.surface:k==='power'?s.chosen:k==='speed'?s.target:k==='steer'?s.steer:k==='force'?s.force:s.duration;b.classList.toggle('selected',v===val);b.setAttribute('aria-pressed',String(v===val));b.disabled=!!s.outcome||paused||(type==='stone'&&s.phase!=='ready')||(type==='curve'&&k==='steer'&&!['gate','curve'].includes(s.phase))||(type==='drift'&&active());}
 }
 function sync(){if(active()&&!paused)clock.advance(performance.now());}
 function loop(t){raf=0;if(!disposed&&active()&&!paused){clock.advance(t);if(active()&&!paused)raf=requestAnimationFrame(loop);}}
 function run(){if(!raf&&active()&&!paused)raf=requestAnimationFrame(loop);}
 function action(kind,value){if(disposed||paused)return;sync();const was=active();let ok;
  if(type==='stone')ok=kind==='go'?launchStone(f,s):kind==='surface'?chooseSurface(f,s,value):choosePower(f,s,value);
  else if(type==='curve')ok=curveCommand(f,s,kind,value);else ok=driftCommand(f,s,kind,value);
  if(ok){playSound('interaction');if(!was&&active()){clock.start(performance.now());run();}}render();}
 function setPause(v){if(v===paused||s.outcome||(!active()&&!paused))return;if(v){sync();if(!active())return;paused=true;clock.pause();if(raf)cancelAnimationFrame(raf);raf=0;}else if(!document.hidden){paused=false;clock.start(performance.now());run();}render();}
 function restart(){if(raf)cancelAnimationFrame(raf);raf=0;clock.reset();s=initial();paused=retired=false;contactCount=0;onReset();render();}
 root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.action;if(a==='reset')restart();else if(a==='pause')setPause(!paused);else action(a,a==='surface'?b.dataset.value:Number(b.dataset.value));},{signal});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)setPause(true);},{signal});window.addEventListener('blur',()=>setPause(true),{signal});
 const ro=new ResizeObserver(resize);ro.observe(canvas);resize();
 return {reset:restart,dispose(){if(disposed)return;disposed=true;clock.reset();if(raf)cancelAnimationFrame(raf);ro.disconnect();ac.abort();root.remove();},getState(){return clone({...s,paused,versionId:key.split(':')[0],academyId:key.split(':')[1]});}};
}
const game=(id,name,versions)=>({id,name,versions:versions.map(([vid,n,academies])=>({id:vid,name:n,themes:academies.map(academyId=>{const f=fixture(vid+':'+academyId);return {academyId,label:f.label,playerGuide:guide(f)};})})),mount:opts=>mount(opts.versionId+':'+opts.academyId,opts)});
export const games=[game('C45','勁滑停圈',[['C45-1','精準單石',['05','20']],['C45-2','多石互撞',['05','20']]]),game('C48','曲道競逐',[['C48-1','抓地過彎',['20','37']],['C48-2','側滑回正',['06','07']]])];

for(const descriptor of games){descriptor.resolveConfig=resolveConfig;descriptor.resolveGuide=({versionId,academyId,config})=>{const key=versionId+':'+academyId,f=fixture(key,config);return guide(f);};}
