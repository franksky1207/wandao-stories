import {resolveExternalConfig,assertFixtureShape} from '../shared/external-config.mjs';
/** R08 representative C08/C17 runtime. Fixed 120 Hz active time, no score/puzzle solver in browser. */
export const STEP=1/120;
const W=480,H=390,TAU=Math.PI*2,EPS=1e-7;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const deep=x=>JSON.parse(JSON.stringify(x));
export const LANE_FIXTURES=Object.freeze({
 'C08-1':{
  id:'15:15C28',academyId:'15',name:'塔腳冰車・凳腳試道',adjacent:true,period:240,
  obstacles:[[2],[1,2],[0],[0,1],[1],[0]],tokens:[],quota:null,
  goal:'冰車通過6輪路障、完全沒撞到就贏。每次只能選自己或旁邊一條路。',
  object:'凳腳',theme:'ice',
 },
 'C08-2':{
  id:'05:05C11',academyId:'05',name:'石幕缺口・岩片試道',adjacent:false,period:240,
  obstacles:[[2],[0],[0,1],[1],[0,2],[2],[0,1]],
  tokens:[{0:'△',1:'◇'},{1:'◇',2:'△'},{2:'◇'},{0:'△',2:'◇'},{1:'△'},{0:'◇'},{2:'◇'}],
  quota:{'◇':3,'△':3},goal:'通過7輪路障，並收集至少3枚菱形岩片、3枚三角岩片。可直接選左、中、右任一條路。',
  object:'試岩石塊',theme:'rock'
 }
});
export const SURVIVAL_FIXTURES=Object.freeze({
 'C08-3:05':{id:'05:05C10',academyId:'05',name:'老闆的爛球又來了',adjacent:false,period:216,obstacles:[[0],[1],[2],[0,1],[1,2],[0,2],[0],[2]],tokens:[],quota:null,goal:'滾球安全通過8輪岩片障礙即可過關。可直接選任一線，不必收集物件。',object:'岩片',theme:'rock'},
 'C08-3:28':{id:'28:28C09',academyId:'28',name:'屋頂曬衣不要撞到',adjacent:false,period:216,obstacles:[[0],[1],[2],[0,2],[1],[0],[1,2],[2]],tokens:[],quota:null,goal:'穿過8輪曬衣架，完全沒撞到就贏。可直接選任一線，不必收集物件。',object:'曬衣架',theme:'roof'}
});
export function createLaneState(config){
 return {tick:0,beat:0,x:1,from:1,to:1,moveStart:0,moveEnd:0,accepted:false,
  collected:{'◇':0,'△':0},resolved:[],outcome:null,collision:null,lastEvent:null,config};
}
export function laneChoose(s,target){
 if(laneInputReason(s,target))return false;
 s.accepted=true;s.from=s.x;s.to=target;s.moveStart=s.tick;
 s.moveEnd=s.tick+Math.ceil(0.18*Math.max(1,Math.abs(target-s.x))/STEP);
 return true;
}

const laneName=i=>['左線','中線','右線'][i]??'路線間';
export function laneInputReason(s,target){
 if(s.outcome)return '這次挑戰已結束，可以免費重試。';
 if(s.accepted)return '這一輪已經選定路線，要等障礙通過才能再選。';
 if(!Number.isInteger(target)||target<0||target>2)return '請選左、中、右其中一條路。';
 if(s.config.adjacent&&Math.abs(target-s.to)>1)return '這版冰車每一輪只能轉到旁邊一條路，不能直接跨過中線。';
 return '';
}
export function laneFeedback(s){
 const e=s.lastEvent;
 if(!e)return '';
 if(e.collision!==null){
  const moving=Math.abs(e.x-e.chosen)>0.001;
  const why=!e.input?'這輪沒有選新路，仍停在原路。':moving?'到達障礙時車還在轉線，沒有完全離開被封住的路。':'車選到被封住的路。';
  return `第 ${e.beat} 輪撞到${laneName(e.collision)}的障礙！${why} 下次先看這輪和下一輪的路障、提早選線。`;
 }
 if(s.outcome==='failure'&&s.config.quota){
  const short=Object.entries(s.config.quota).filter(([k,n])=>s.collected[k]<n).map(([k,n])=>`${k} 少 ${n-s.collected[k]} 枚`);
  return `已安全抵達終點，但岩片不足：${short.join('、')}。下次選線時兼顧兩種岩片的數量。`;
 }
 if(s.outcome==='success')return s.config.quota?'成功！安全抵達終點，兩種岩片都足夠。':(s.config.obstacles.length===8?'成功！八輪路障都安全通過。':'成功！六輪路障都安全通過。');
 return `第 ${e.beat} 輪安全通過${e.token?'，收集 '+e.token+' 1 枚':''}。`;
}
export function laneStep(s){
 if(s.outcome)return;
 s.tick++;
 if(s.tick<s.moveEnd&&s.moveEnd>s.moveStart){
  const f=(s.tick-s.moveStart)/(s.moveEnd-s.moveStart);s.x=s.from+(s.to-s.from)*f;
 }else s.x=s.to;
 if(s.tick!==(s.beat+1)*s.config.period)return;
 const i=s.beat, blocked=s.config.obstacles[i], hit=blocked.find(slot=>Math.abs(slot-s.x)<=0.55);
 const event={beat:i+1,tick:s.tick,x:s.x,chosen:s.to,input:s.accepted,collision:hit??null,token:null};
 if(hit!==undefined){s.collision=hit;s.outcome='failure';}
 else{
  const lane=Math.round(s.x);
  const token=Math.abs(s.x-lane)<=0.22?s.config.tokens[i]?.[lane]:null;
  if(token){s.collected[token]++;event.token=token;}
  s.beat++;s.accepted=false;
  if(s.beat===s.config.obstacles.length){const q=s.config.quota;s.outcome=!q||Object.entries(q).every(([k,n])=>s.collected[k]>=n)?'success':'failure';}
 }
 s.resolved.push(event);s.lastEvent=event;
}

export const BRICK_FIXTURES=Object.freeze({
 'C17-1':{id:'17:HC19',academyId:'17',name:'浪珠拆掉假碼頭',theme:'harbor',balls:4,
  goal:'用4球的機會清掉8塊假碼頭木磚；接住球，別讓球掉出底線。',
  bricks:Array.from({length:8},(_,i)=>({id:i,x:66+(i%4)*88,y:77+Math.floor(i/4)*41,w:84,h:35,zone:'dock'}))},
 'C17-2':{id:'12:蝴蝶結市場水平球桌',academyId:'12',name:'蝴蝶結市場・雙島彈板桌',theme:'market',balls:4,
  goal:'用4球的機會清掉左、右兩座紙磚島，一共6塊。',
  bricks:[
    {id:0,x:21,y:68,w:94,h:36,zone:'left'},{id:1,x:117,y:68,w:94,h:36,zone:'left'},
    {id:2,x:21,y:108,w:94,h:36,zone:'left'},
    {id:3,x:269,y:68,w:94,h:36,zone:'right'},{id:4,x:365,y:68,w:94,h:36,zone:'right'},
    {id:5,x:365,y:108,w:94,h:36,zone:'right'}
  ]}
});
export const BREAKER=Object.freeze({width:W,height:H,r:7,paddleY:345,paddleWidth:116,speed:280,paddleSpeed:1100});
export function createBrickState(config){
 return {config,tick:0,ball:{x:W/2,y:BREAKER.paddleY-BREAKER.r-0.01,vx:0,vy:0},bricks:config.bricks.map(b=>({...b,alive:true})),paddle:W/2,target:W/2,ballsLeft:config.balls,waiting:true,outcome:null,events:[],contactCount:0,lastEvent:null};
}
export function brickTarget(s,x){
 if(s.outcome||!Number.isFinite(x))return false;
 s.target=clamp(x,BREAKER.paddleWidth/2,W-BREAKER.paddleWidth/2);return true;
}
export function brickServe(s){
 if(s.outcome||!s.waiting)return false;
 const dir=(s.config.balls-s.ballsLeft)%2===0?-1:1;
 const angle=dir*0.46;
 s.ball={x:s.paddle,y:BREAKER.paddleY-BREAKER.r-0.02,vx:Math.sin(angle)*BREAKER.speed,vy:-Math.cos(angle)*BREAKER.speed};
 s.waiting=false;return true;
}
/** Exact swept circle/AABB faces and rounded corners, not an expanded-corner square. */
export function circleRectTOI(x,y,vx,vy,r,b,maxT){
 let hits=[];
 function add(t,nx,ny){
  if(Number.isFinite(t)&&t>=-EPS&&t<=maxT+EPS&&vx*nx+vy*ny<-EPS)hits.push({t:Math.max(0,t),nx,ny});
 }
 if(vx>EPS){let t=(b.x-r-x)/vx,cy=y+vy*t;if(cy>=b.y-EPS&&cy<=b.y+b.h+EPS)add(t,-1,0);}
 if(vx<-EPS){let t=(b.x+b.w+r-x)/vx,cy=y+vy*t;if(cy>=b.y-EPS&&cy<=b.y+b.h+EPS)add(t,1,0);}
 if(vy>EPS){let t=(b.y-r-y)/vy,cx=x+vx*t;if(cx>=b.x-EPS&&cx<=b.x+b.w+EPS)add(t,0,-1);}
 if(vy<-EPS){let t=(b.y+b.h+r-y)/vy,cx=x+vx*t;if(cx>=b.x-EPS&&cx<=b.x+b.w+EPS)add(t,0,1);}
 const aa=vx*vx+vy*vy;
 if(aa>EPS)for(const [cx,cy,sx,sy] of [[b.x,b.y,-1,-1],[b.x+b.w,b.y,1,-1],[b.x,b.y+b.h,-1,1],[b.x+b.w,b.y+b.h,1,1]]){
  const dx=x-cx,dy=y-cy,bb=2*(dx*vx+dy*vy),cc=dx*dx+dy*dy-r*r,disc=bb*bb-4*aa*cc;
  if(disc<0)continue;
  const t=(-bb-Math.sqrt(disc))/(2*aa);
  const hx=x+vx*t-cx,hy=y+vy*t-cy;
  if(sx*hx>=-EPS&&sy*hy>=-EPS)add(t,hx/r,hy/r);
 }
 hits.sort((a,b)=>a.t-b.t);
 return hits[0]??null;
}
function logBrick(s,e){
 const event={...e,tick:s.tick};s.events.push(event);if(s.events.length>128)s.events.shift();s.lastEvent=event;s.contactCount++;
}
export function brickFeedback(s){
 const remaining=s.bricks.filter(b=>b.alive);
 if(s.outcome==='success')return '成功！所有磚塊都打掉了。';
 const e=s.lastEvent;if(!e)return '點球桌或拖曳底板，按發球開始。球碰到底線就會用掉一球。';
 if(e.type==='miss'){
  const side=e.x<W/3?'左側':e.x>2*W/3?'右側':'中央附近';
  const message=`底板沒有接到球，球掉在畫面${side}的底線。`;
  const hint='下一次看球往哪裡落，提前將底板移到附近接住它。';
  return s.outcome==='failure'?`${message} 四球已用完，還有 ${remaining.length} 塊磚。頁面保留落球點。 ${hint}`:`${message} 還剩 ${s.ballsLeft} 球，可移板再發球。 ${hint}`;
 }
 if(e.type==='brick')return `打破一塊${e.zone==='left'?'左島':e.zone==='right'?'右島':'碼頭'}磚，剩 ${remaining.length} 塊。`;
 if(e.type==='paddle')return `接到球！這球從底板${e.offset < -.15?'偏左':e.offset>.15?'偏右':'中間附近'}彈向${e.vx<0?'左上方':'右上方'}。`;
 return '';
}
function reflectMany(ball,hits){
 // At a true simultaneous contact, perpendicular constraints reflect both components.
 // Equal normals collapse; order is fixed by angle and independent of array ordering.
 const norms=[];
 for(const h of hits){if(!norms.some(n=>Math.abs(n.nx-h.nx)<1e-5&&Math.abs(n.ny-h.ny)<1e-5))norms.push(h);}
 norms.sort((a,b)=>Math.atan2(a.ny,a.nx)-Math.atan2(b.ny,b.nx));
 for(const n of norms){const dot=ball.vx*n.nx+ball.vy*n.ny;if(dot<-EPS){ball.vx-=2*dot*n.nx;ball.vy-=2*dot*n.ny;}}
 // Avoid pathological tangential travel. Physics is declared as a light tabletop ball,
 // constant speed and lower bound on vertical travel after a glancing round corner.
 const speed=Math.hypot(ball.vx,ball.vy);
 if(speed>EPS){let vy=ball.vy/speed;if(Math.abs(vy)<0.18)vy=(vy<0?-1:1)*0.18;
 ball.vy=vy*BREAKER.speed;ball.vx=(ball.vx<0?-1:1)*Math.sqrt(1-vy*vy)*BREAKER.speed;}
}
export function brickStep(s){
 if(s.outcome)return;
 s.tick++;
 const {r,paddleY,paddleWidth,speed,paddleSpeed}=BREAKER;
 const p0=s.paddle;
 s.paddle+=clamp(s.target-s.paddle,-paddleSpeed*STEP,paddleSpeed*STEP);
 const pv=(s.paddle-p0)/STEP;
 if(s.waiting){s.ball.x=s.paddle;s.ball.y=paddleY-r-0.02;return;}
 const b=s.ball;
 let remain=STEP,used=0;
 for(let iter=0;iter<12&&remain>EPS;iter++){
  const hits=[];
  const add=(t,nx,ny,type,id)=>{if(t>=-EPS&&t<=remain+EPS)hits.push({t:Math.max(0,t),nx,ny,type,id});};
  if(b.vx<-EPS)add((r-b.x)/b.vx,1,0,'wall','left');
  if(b.vx>EPS)add((W-r-b.x)/b.vx,-1,0,'wall','right');
  if(b.vy<-EPS)add((r-b.y)/b.vy,0,1,'wall','top');
  if(b.vy>EPS){
   const t=(paddleY-r-b.y)/b.vy;
   const bx=b.x+b.vx*t,center=p0+pv*(used+t);
   if(Math.abs(bx-center)<=paddleWidth/2+r*.25)add(t,0,-1,'paddle',null);
   add((H+r-b.y)/b.vy,0,-1,'miss',null);
  }
  for(const br of s.bricks)if(br.alive){const hit=circleRectTOI(b.x,b.y,b.vx,b.vy,r,br,remain);if(hit)add(hit.t,hit.nx,hit.ny,'brick',br.id);}
  if(!hits.length){b.x+=b.vx*remain;b.y+=b.vy*remain;break;}
  hits.sort((a,b)=>a.t-b.t);const time=hits[0].t, simultaneous=hits.filter(h=>Math.abs(h.t-time)<=1e-7);
  b.x+=b.vx*time;b.y+=b.vy*time;remain-=time;used+=time;
  if(simultaneous.some(h=>h.type==='miss')&&!simultaneous.some(h=>h.type==='paddle')){
   s.ballsLeft--;logBrick(s,{type:'miss',x:b.x,y:b.y});
   if(s.ballsLeft<=0)s.outcome='failure';
   else{s.waiting=true;b.x=s.paddle;b.y=paddleY-r-0.02;b.vx=0;b.vy=0;}return;
  }
  const struck=simultaneous.filter(h=>h.type==='brick').sort((a,b)=>a.id-b.id);
  for(const h of struck){const br=s.bricks.find(o=>o.id===h.id);if(br.alive){br.alive=false;logBrick(s,{type:'brick',id:br.id,zone:br.zone,x:b.x,y:b.y,normal:[h.nx,h.ny]});}}
  if(!s.bricks.some(br=>br.alive)){s.outcome='success';return;}
  if(simultaneous.some(h=>h.type==='paddle')){
   const center=p0+pv*used;
   const off=clamp((b.x-center)/(paddleWidth/2),-1,1);
   const a=off*Math.PI/3;
   b.vx=Math.sin(a)*speed;b.vy=-Math.cos(a)*speed;b.y=paddleY-r-0.001;
   // If exactly centered, tiny deterministic bias avoids an indefinite vertical loop.
   if(Math.abs(b.vx)<speed*.08){b.vx=(off<0?-1:1)*speed*.08;b.vy=-Math.sqrt(speed*speed-b.vx*b.vx);}
   logBrick(s,{type:'paddle',x:b.x,y:b.y,offset:off,vx:b.vx,vy:b.vy});
   for(const h of simultaneous.filter(x=>x.type==='wall'))if(b.vx*h.nx+b.vy*h.ny<0)reflectMany(b,[h]);
  }else{
   reflectMany(b,simultaneous);
   if(simultaneous.some(h=>h.type==='wall'))logBrick(s,{type:'wall',x:b.x,y:b.y,walls:simultaneous.filter(h=>h.type==='wall').map(h=>h.id)});
  }
  b.x=clamp(b.x,r,W-r);b.y=Math.max(r,b.y);
  const nudge=Math.min(remain,1e-5);b.x+=b.vx*nudge;b.y+=b.vy*nudge;used+=nudge;remain-=nudge;
 }
}

/** Accumulate actual foreground elapsed time and run fixed steps. Time is never advanced
 by a frame's drawing duration, and explicit pause clears fractional pending time. */
export function createFixedClock(step,draw=()=>{}){
 let frac=0,last=null,active=false;
 return {
  start(now){last=now;active=true;},
  pause(){active=false;last=null;},
  reset(){frac=0;last=null;active=false;},
  advance(now){
   if(!active)return;
   if(last===null){last=now;return;}
   const delta=Math.max(0,(now-last)/1000);last=now;frac+=delta;
   const n=Math.floor((frac+1e-10)/STEP);frac-=n*STEP;
   for(let i=0;i<n;i++)step();draw();
  },
  get active(){return active;},
  get fraction(){return frac;}
 };
}

function el(tag,cls,text){const d=document.createElement(tag);if(cls)d.className=cls;if(text!==undefined)d.textContent=text;return d;}
function btn(label,code){const b=el('button','igr-button',label);b.type='button';if(code)b.dataset.control=code;return b;}
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function fillR(ctx,x,y,w,h,r,color,stroke){rr(ctx,x,y,w,h,r);ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.3;ctx.stroke();}}
function line(ctx,x,y,x2,y2,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.stroke();}
function circle(ctx,x,y,r,c,stroke){ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=c;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.4;ctx.stroke();}}
function label(ctx,t,x,y,color='#fff0d0',size=14,align='center'){ctx.fillStyle=color;ctx.font='600 '+size+'px system-ui, sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(t,x,y);}
function shade(ctx,x,y,w,h,a,b){const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(x,y,w,h);}
function shipWheel(ctx,x,y,r){circle(ctx,x,y,r,'#1e2430','#c0925d');circle(ctx,x,y,r*.48,'#8f6650','#d8b485');for(let k=0;k<8;k++){let a=k*TAU/8;line(ctx,x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,x+Math.cos(a)*r*.87,y+Math.sin(a)*r*.87,'#d1a877',2);}}
function laneBackdrop(ctx,ice){
 shade(ctx,0,0,W,H,ice?'#132938':'#493b26',ice?'#0a1924':'#211b18');
 // The three actual legal corridors stay parallel; relief at sides conveys material, not collision.
 for(let x of [15,W-15]){for(let i=0;i<6;i++){const y=38+i*59;
  fillR(ctx,x-9,y-20,18,46,5,ice?'#385466':'#756047',ice?'#8ccbd0':'#c6a46d');
  line(ctx,x-7,y-16,x+7,y-16,ice?'#c9e7e0':'#e3c584',1.5);
 }}
 for(let i=0;i<3;i++){
  const x=40+i*135;
  const g=ctx.createLinearGradient(x,0,x+130,0);g.addColorStop(0,ice?'#233e4e':'#776143');g.addColorStop(.5,ice?'#365967':'#9f8459');g.addColorStop(1,ice?'#203747':'#5f4b37');
  fillR(ctx,x,25,130,340,9,g,ice?'#608f96':'#9d8052');
  for(let y=47;y<360;y+=35){
   line(ctx,x+3,y,x+127,y,ice?'#6c8b8b66':'#dcc0944b');
   line(ctx,x+15,y+4,x+43,y+10,ice?'#b9ebf32e':'#dfb77935');
  }
  label(ctx,['左','中','右'][i],x+65,18,ice?'#b8e5e6':'#f0cb8c',13);
 }
 for(let j=0;j<3;j++){let y=326+j*7;line(ctx,41,y,W-41,y,j===1?'#ffe3a7':'#d6a86877',j===1?2:1);}
}
function benchLeg(ctx,x,y,ice){
 const side=ice?'#845b40':'#887661';
 circle(ctx,x,y+15,23,'#0a172955');
 fillR(ctx,x-26,y-17,52,30,5,ice?'#a47c58':'#847866','#dbba88');
 for(let i=0;i<3;i++)line(ctx,x-23,y-11+i*7,x+23,y-11+i*7,ice?'#584632':'#bda988',1.7);
 for(let i of [-1,1])fillR(ctx,x+i*17-5,y+9,10,17,2,side,'#d4a971');
 if(!ice){ctx.fillStyle='#635748';ctx.beginPath();ctx.moveTo(x-23,y+7);ctx.lineTo(x-15,y-15);ctx.lineTo(x+5,y-23);ctx.lineTo(x+22,y-9);ctx.lineTo(x+28,y+9);ctx.closePath();ctx.fill();ctx.strokeStyle='#d0bc92';ctx.stroke();line(ctx,x-7,y-16,x+1,y+1,'#cbb894');}
 label(ctx,'×',x,y-25,'#ffc5a4',17);
}
function cart(ctx,x,y,ice){
 ctx.save();ctx.translate(x,y);
 circle(ctx,0,14,29,'#0006');
 for(let i of [-1,1])for(let j of [-1,1])shipWheel(ctx,i*22,j*11+3,9);
 fillR(ctx,-24,-18,48,36,8,ice?'#526e81':'#966c35','#f3cd8a');
 fillR(ctx,-18,-13,36,24,4,ice?'#9bd2e1':'#caa771','#fff0c2');
 if(ice){for(let k=0;k<4;k++){line(ctx,-15+k*7,-7,-10+k*7,5,'#e1f8ff',2);}}
 else{circle(ctx,0,-2,9,'#57482b','#efda9d');line(ctx,-9,-2,9,-2,'#f1d9a0',2);line(ctx,0,-11,0,7,'#f1d9a0',2);}
 label(ctx,'▰',0,23,'#ffe0a4',10);ctx.restore();
}
function tokenArt(ctx,x,y,t){
 circle(ctx,x,y,17,'#1a3342','#f7d98e');
 ctx.beginPath();if(t==='◇'){ctx.moveTo(x,y-11);ctx.lineTo(x+9,y);ctx.lineTo(x,y+11);ctx.lineTo(x-9,y);}else{ctx.moveTo(x,y-11);ctx.lineTo(x+10,y+9);ctx.lineTo(x-10,y+9);}ctx.closePath();ctx.fillStyle=t==='◇'?'#75e4d9':'#ffcf77';ctx.fill();ctx.strokeStyle='#fff6cc';ctx.lineWidth=1.5;ctx.stroke();
}
function drawLane(ctx,s,started){
 const ice=s.config.theme==='ice';laneBackdrop(ctx,ice);
 const p=s.config.period, phase=s.tick-s.beat*p, y=(s.config.obstacles.length===8?84:53)+(clamp(phase/p,0,1))*(s.config.obstacles.length===8?250:281);
 const slots=s.config.obstacles[s.beat]||[], tokens=s.config.tokens[s.beat]||{};
 for(let i=0;i<3;i++){
  const x=105+135*i;
  if(slots.includes(i)){fillR(ctx,x-54,32,108,25,5,'#692c2fac','#ecb27c');label(ctx,'封道 ×',x,45,'#ffe5c2',12);if(s.config.theme==='roof'){fillR(ctx,x-27,y-18,54,33,3,'#8e5961','#f5ceab');line(ctx,x-31,y-20,x+31,y-20,'#e6c59d',4);line(ctx,x-25,y-18,x-25,y+20,'#cbb39a',3);line(ctx,x+25,y-18,x+25,y+20,'#cbb39a',3);label(ctx,'×',x,y-26,'#ffc5a4',17);}else benchLeg(ctx,x,y,ice);}
  else if(tokens[i]){fillR(ctx,x-54,32,108,25,5,'#275850af','#d8cf9b');label(ctx,'岩片 '+tokens[i],x,45,'#e4f6e1',12);tokenArt(ctx,x,y,tokens[i]);}
  else{fillR(ctx,x-54,32,108,25,5,'#2a554f77','#708c70');label(ctx,'通路',x,45,'#c8e9d4',12);}
 }
 const cx=105+135*s.x;fillR(ctx,cx-47,307,94,54,9,'#e7c68a16','#e7c68a82');
 if(s.config.id==='05:05C10'){const g=ctx.createRadialGradient(cx-8,324,3,cx,334,26);g.addColorStop(0,'#f8db9e');g.addColorStop(1,'#85704e');circle(ctx,cx,334,24,g,'#f1ce8f');line(ctx,cx-14,323,cx+10,345,'#bc945b',2);}else cart(ctx,cx,334,ice);
 if(s.outcome==='failure'&&s.lastEvent?.collision!==null){
  const x=105+135*s.lastEvent.collision;
  ctx.save();ctx.setLineDash([7,4]);ctx.strokeStyle='#ffb1a0';ctx.lineWidth=4;ctx.strokeRect(x-58,300,116,60);ctx.restore();
  label(ctx,'撞到這裡',x,292,'#ffd1bc',14);
 }
 if(!started)label(ctx,'按開始，留意前方哪條路封住',W/2,380,'#f5dfab',13);
 else label(ctx,s.outcome?(s.outcome==='success'?'成功通過':'這次未達標'):(s.tick<s.moveEnd?'車正在轉線（金框是目前位置）':s.accepted?'已選路，等這輪路障通過':'請選這輪要走的路'),W/2,380,'#f5dfab',13);
}
function brickBackdrop(ctx,market){
 shade(ctx,0,0,W,H,market?'#15352f':'#143642',market?'#183329':'#15313a');
 if(market){
  for(let i=0;i<16;i++){const x=(i*79+17)%W,y=(i*41+50)%H;ctx.strokeStyle='#94b27928';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,18,5,(i%3)*.5,0,TAU);ctx.stroke();}
  for(let j=0;j<7;j++)line(ctx,5,j*58,W-5,j*58,'#adc58e14',1);
 }else{
  for(let i=0;i<7;i++){const yy=i*52+42;for(let x=6;x<W-25;x+=68){ctx.beginPath();ctx.moveTo(x,yy);ctx.quadraticCurveTo(x+13,yy-7,x+27,yy);ctx.strokeStyle='#9ccfd329';ctx.stroke();}}
 }
 fillR(ctx,1,1,W-2,11,3,market?'#625b3d':'#795737','#e5bb77');
 for(let x=12;x<W;x+=38)circle(ctx,x,5,2,'#3b3a2b','#edd09a');
 for(let x of [0,W-5]){fillR(ctx,x,12,5,H-23,2,market?'#655936':'#684b34','#ae8655');for(let y=32;y<H-20;y+=43)line(ctx,x+1,y,x+4,y,'#f3d0a26b');}
 line(ctx,16,BREAKER.paddleY+2,W-16,BREAKER.paddleY+2,'#edc77978',2);
 line(ctx,15,H-2,W-15,H-2,'#e9b07b77',3);
}
function brickArt(ctx,b,market){
 const g=ctx.createLinearGradient(b.x,b.y,b.x,b.y+b.h);g.addColorStop(0,market?(b.zone==='left'?'#caab68':'#9abaab'):'#ad8555');g.addColorStop(1,market?(b.zone==='left'?'#857143':'#475f53'):'#6d4830');
 fillR(ctx,b.x,b.y,b.w,b.h,5,g,'#e3c68a');
 fillR(ctx,b.x+4,b.y+4,b.w-8,b.h-9,3,'#c8d1a81f','#efdeac66');
 if(!market){for(let i=1;i<4;i++)line(ctx,b.x+5,b.y+i*b.h/4,b.x+b.w-5,b.y+i*b.h/4,'#573c2a80',1.5);for(let x of [b.x+8,b.x+b.w-8])for(let y of [b.y+6,b.y+b.h-6])circle(ctx,x,y,2.5,'#423b2d','#dfba7b');}
 else{const x=b.x+b.w/2,y=b.y+b.h/2;for(let j of [-1,1]){ctx.beginPath();ctx.ellipse(x+j*9,y,13,5,j*.6,0,TAU);ctx.fillStyle='#d9deac';ctx.fill();ctx.strokeStyle='#5d684e';ctx.stroke();}line(ctx,x-18,y+8,x+18,y-8,'#d2e0a5',1.4);label(ctx,b.zone==='left'?'Ⅰ':'Ⅱ',b.x+11,y,'#fcf0c5',11);}
}
function drawBrick(ctx,s,fx,nowTick,lastMiss){
 const market=s.config.theme==='market';brickBackdrop(ctx,market);
 for(const b of s.bricks)if(b.alive)brickArt(ctx,b,market);
 for(const f of fx){const a=Math.max(0,1-(nowTick-f.tick)/30);ctx.save();ctx.globalAlpha=a;for(let i=0;i<8;i++){
  const k=(nowTick-f.tick+1)*.85,ang=i*TAU/8;const x=f.x+Math.cos(ang)*k,y=f.y+Math.sin(ang)*k;
  fillR(ctx,x-3,y-2,6,4,1,f.type==='brick'?'#fedfa1':'#a4e4e1');
 }ctx.restore();}
 const {paddleWidth,paddleY,r}=BREAKER;
 const x=s.paddle;
 fillR(ctx,x-paddleWidth/2,paddleY,paddleWidth,16,6,market?'#4c755b':'#926239','#ffe0a4');
 fillR(ctx,x-paddleWidth/2+4,paddleY,paddleWidth-8,9,4,'#e7c990','#fff1b8');
 for(let k=-2;k<=2;k++)line(ctx,x+k*22,paddleY+6,x+k*22,paddleY+13,'#fff0c26b');
 label(ctx,'←',x-38,paddleY+25,'#dcc797',13);label(ctx,'•',x,paddleY+25,'#dcc797',13);label(ctx,'→',x+38,paddleY+25,'#dcc797',13);
 const b=s.ball;const l=ctx.createRadialGradient(b.x-2,b.y-3,1,b.x,b.y,r+5);l.addColorStop(0,'#ffffff');l.addColorStop(.55,'#c3e2f0');l.addColorStop(1,'#a2e9ed00');circle(ctx,b.x,b.y,r+5,l);circle(ctx,b.x,b.y,r,'#c1e8e8','#fff3d5');circle(ctx,b.x-2,b.y-2,2,'#fff');
 if(lastMiss&&(s.waiting||s.outcome==='failure')){
  const x=clamp(lastMiss.x,13,W-13);
  ctx.save();ctx.setLineDash([6,4]);line(ctx,x,346,x,H-6,'#ffc1ad',3);ctx.restore();
  label(ctx,'上次落球點',clamp(x,60,W-60),332,'#ffd2bb',13);
 }
 if(s.waiting&&!s.outcome)label(ctx,'移板後按「發球」',W/2,244,'#f8deac',18);
 if(s.outcome)label(ctx,s.outcome==='success'?'全部清除！':'球數用完',W/2,243,'#f8deac',20);
}
function createMount(type,options){
 const {container,versionId,academyId,onResult=()=>{},onReset=()=>{},playSound=()=>{}}=options;
 const fixtures=type==='lane'?{...LANE_FIXTURES,...SURVIVAL_FIXTURES}:BRICK_FIXTURES;
 const config=resolveConfig({versionId,academyId,config:options.config});
 if(!config||academyId&&String(academyId)!==config.academyId)throw Error('尚未實證此版本／學院組合');
 const root=el('section','ig-realtime igr-'+type);root.dataset.version=versionId;root.dataset.academy=config.academyId;
 const banner=el('div','igr-banner');banner.append(el('span','igr-badge',type==='lane'?'閃避挑戰':'打磚挑戰'),el('h3','igr-title',config.name));
 const goal=el('p','igr-rule',config.goal),hud=el('div','igr-hud'),canvas=el('canvas','igr-board');
 canvas.tabIndex=0;canvas.setAttribute('aria-label',type==='lane'?'左、中、右三條路，點一條路就能選擇路線':'點或拖曳球桌，移動底板接住球');
 const field=el('div','igr-field');field.append(canvas);
 const veil=el('div','igr-veil');veil.hidden=true;veil.append(el('strong','', '已暫停'),el('span','','時間與盤面凍結，按繼續恢復。'));field.append(veil);
 const live=el('p','igr-live');live.setAttribute('aria-live','polite');
 const next=el('div','igr-preview');
 const ops=el('div','igr-ops');
 const start=btn(type==='lane'?'開始試道':'發球','start');start.classList.add('igr-gold');
 const pause=btn('暫停','pause'),resetButton=btn('重試','reset');
 let lanes=[];
 if(type==='lane'){
  const controls=el('div','igr-lanes');
  for(let i=0;i<3;i++){const b=btn(['← 左線','◆ 中線','右線 →'][i],'lane'+i);lanes.push(b);controls.append(b);}ops.append(controls);
 }
 const nav=el('div','igr-nav');nav.append(start,pause,resetButton);ops.append(nav);
 const note=el('p','igr-hint',type==='lane'?(versionId==='C08-3'?'先看本輪封道路線與盤面紅色 ×，避開這些路再選線；下一輪預告只是提前準備。左／中／右任一線可選，每輪只接受第一次合法選線。':'開始後點路線或按左／中／右按鈕。每輪只有第一次合法選線有效，不選就保持原路。看下一輪預告，盡早選線。'):'點球桌或用手指拖曳移動底板，再發球；球碰左端偏左、碰右端偏右，中央附近往上。');
 root.append(banner,goal,note,hud,next,field,ops,live);container.append(root);
 const ctx=canvas.getContext('2d'),ac=new AbortController(),signal=ac.signal;
 let state,started=false,paused=false,disposed=false,retired=false,raf=0,scale=1,fx=[],lastCount=0,activePointer=null,lastMiss=null;
 function makeState(){return type==='lane'?createLaneState(config):createBrickState(config);}
 function resize(){const width=canvas.clientWidth||W;scale=width/W*Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);render();}
 const clock=createFixedClock(()=>{
  if(!state||state.outcome||paused)return;
  if(type==='lane')laneStep(state);else brickStep(state);
  if(type==='lane'){
   if(state.resolved.length!==lastCount){lastCount=state.resolved.length;const e=state.lastEvent;
    live.textContent=laneFeedback(state);
    if(!state.outcome)playSound(e.collision!==null?'error':'interaction');}
  }else if(state.contactCount!==lastCount){const e=state.lastEvent;lastCount=state.contactCount;
   if(e?.type==='brick'||e?.type==='paddle')fx.push(e);
   if(!state.outcome&&e?.type!=='wall')playSound(e?.type==='miss'?'error':'interaction');
   if(e?.type==='miss')lastMiss=e;
   if(e?.type!=='wall')live.textContent=brickFeedback(state);
  }
  if(state.outcome&&!retired){retired=true;clock.pause();playSound(state.outcome==='success'?'success':'failure');
   const result={success:state.outcome==='success',outcome:state.outcome,tick:state.tick};
   live.textContent=type==='lane'?laneFeedback(state):brickFeedback(state);
   live.classList.toggle('igr-failed',!result.success);result.reason=live.textContent;onResult(result);
  }
 },()=>render());
 function render(){
  if(!state||disposed)return;
  ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,W,H);
  if(type==='lane'){
   drawLane(ctx,state,started);
   const p=state.config.period,t=Math.max(0,(p-state.tick%p)*STEP);
   hud.textContent='已通過 '+state.beat+'／'+config.obstacles.length+' 輪｜'+(state.outcome?'結束':'本輪剩 '+t.toFixed(1)+' 秒')+'｜'+(config.quota?'◇ '+state.collected['◇']+'／3　△ '+state.collected['△']+'／3':'不能撞到任何障礙');
   const i=state.beat+1;next.textContent=versionId==='C08-3'&&!state.outcome?'本輪封道 ×：'+config.obstacles[state.beat].map(j=>['左','中','右'][j]).join('、')+'　｜　下一輪預告（尚未到）：'+(i<config.obstacles.length?config.obstacles[i].map(j=>['左','中','右'][j]).join('、'):'終點'):i<config.obstacles.length?'下一輪封路：'+config.obstacles[i].map(j=>['左','中','右'][j]).join('、')+(config.tokens[i]?'　岩片：'+Object.entries(config.tokens[i]).map(([j,k])=>['左','中','右'][j]+k).join(' '):''):'下一輪：終點';
   lanes.forEach((b,i)=>{const legal=!config.adjacent||Math.abs(i-state.to)<=1;
    b.disabled=!started||paused||!!state.outcome;
    b.classList.toggle('igr-unavailable',started&&(!legal||state.accepted));b.setAttribute('aria-pressed',String(!paused&&i===state.to));
    b.textContent=['← 左線','◆ 中線','右線 →'][i]+(!legal?'（太遠）':state.accepted&&i===state.to?'（已選）':'');
    b.title=!legal?'只能移到旁邊一條線':state.accepted?'這輪已選好':'選這條路';});
   if(state.outcome)next.textContent=state.outcome==='failure'?'本次未通過，可查看下方原因。':'已達所有目標。';
   start.disabled=started||paused||!!state.outcome;
  }else{
   fx=fx.filter(e=>state.tick-e.tick<30);drawBrick(ctx,state,fx,state.tick,lastMiss);
   const left=state.bricks.filter(b=>b.alive&&b.zone==='left').length,right=state.bricks.filter(b=>b.alive&&b.zone==='right').length;
   hud.textContent='已打掉 '+(config.bricks.length-state.bricks.filter(b=>b.alive).length)+'／'+config.bricks.length+' 塊｜剩 '+state.ballsLeft+'／'+config.balls+' 球'+(config.theme==='market'?'｜左島剩 '+left+'、右島剩 '+right:'');
   next.textContent=state.outcome?'挑戰結束':state.waiting?'先移到底板想發球的位置，再按發球。':'正在回球，移動底板接球。';
   start.disabled=!state.waiting||paused||!!state.outcome;
  }
  if(paused){hud.textContent='已暫停・有效時間不變';next.textContent='繼續後顯示預告與目前進度';}
  veil.hidden=!paused;pause.textContent=paused?'繼續':'暫停';pause.disabled=!started||!!state.outcome;
 }
 function sync(){if(started&&!paused&&!state.outcome)clock.advance(performance.now());}
 function frame(t){raf=0;if(disposed)return;if(started&&!paused&&!state.outcome)clock.advance(t);if(started&&!paused&&!state.outcome)raf=requestAnimationFrame(frame);}
 function run(){if(!raf&&!disposed&&started&&!paused&&!state.outcome)raf=requestAnimationFrame(frame);}
 function setPaused(v){
  if(disposed||!started||state.outcome||v===paused)return;
  if(v){sync();if(state.outcome)return;paused=true;clock.pause();if(raf)cancelAnimationFrame(raf);raf=0;activePointer=null;}
  else{if(document.hidden)return;paused=false;clock.start(performance.now());run();}
  render();
 }
 function reset(){
  if(disposed)return;onReset();clock.reset();if(raf)cancelAnimationFrame(raf);raf=0;state=makeState();started=false;paused=false;retired=false;lastCount=0;fx=[];activePointer=null;lastMiss=null;live.classList.remove('igr-failed');live.textContent=type==='lane'?'按「開始試道」，選擇不會撞到障礙的路。':'先移動底板，再按「發球」。';render();
 }
 function launch(){
  if(disposed||paused||state.outcome)return;
  if(type==='brick'){if(!state.waiting)return;brickServe(state);lastMiss=null;live.textContent='已發球，請移動底板接球。';}
  if(!started){started=true;clock.start(performance.now());run();}
  render();
 }
 function choose(i){if(!started||paused||state.outcome)return;sync();if(state.outcome)return;if(laneChoose(state,i)){live.textContent=`已選${laneName(i)}，這輪只能選一次。`;playSound('interaction');render();}else{live.textContent=laneInputReason(state,i);render();}}
 function aim(e){
  if(paused||state.outcome)return;
  const r=canvas.getBoundingClientRect();if(r.width<=0)return;
  sync();brickTarget(state,(e.clientX-r.left)/r.width*W);
  if(!started||state.waiting){state.paddle=state.target;state.ball.x=state.paddle;render();}
 }
 const listen=(node,type,fn)=>node.addEventListener(type,fn,{signal});
 // Some touch browsers suppress the synthesized click after a preceding drag.
 // Treat a stationary primary touch/pen release as the same button gesture;
 // suppress only its own compatibility click, never keyboard or subsequent mouse actions.
 function bindButton(button,handler){
  let press=null,suppressUntil=0;
  listen(button,'pointerdown',e=>{
   if(e.pointerType==='mouse'){suppressUntil=0;press=null;return;}
   if(e.isPrimary!==false&&!button.disabled)press={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  listen(button,'pointermove',e=>{if(press&&e.pointerId===press.id&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>12)press=null;});
  listen(button,'pointercancel',()=>{press=null;});
  listen(button,'pointerup',e=>{
   if(!press||e.pointerId!==press.id)return;
   const r=button.getBoundingClientRect(),valid=!button.disabled&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<=12&&
    e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
   press=null;if(valid){suppressUntil=performance.now()+600;handler();}
  });
  listen(button,'click',e=>{if(button.disabled)return;if(e.detail!==0&&performance.now()<suppressUntil){e.preventDefault();return;}handler();});
 }
 bindButton(start,launch);bindButton(resetButton,reset);bindButton(pause,()=>setPaused(!paused));
 if(type==='lane'){
  lanes.forEach((b,i)=>bindButton(b,()=>choose(i)));
  listen(canvas,'pointerdown',e=>{if(e.isPrimary!==false&&(!e.button||e.pointerType==='touch')&&!paused){const r=canvas.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*W;choose(clamp(Math.floor((x-37.5)/135),0,2));}});
 }else{
  listen(canvas,'pointerdown',e=>{if(e.isPrimary===false||e.button>0)return;activePointer=e.pointerId;try{canvas.setPointerCapture(e.pointerId);}catch{}aim(e);});
  listen(canvas,'pointermove',e=>{if(e.isPrimary!==false&&(e.pointerType==='mouse'||activePointer===e.pointerId))aim(e);});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])listen(canvas,name,()=>{activePointer=null;});
 }
 listen(canvas,'keydown',e=>{
  if(e.repeat||paused||e.altKey||e.ctrlKey)return;
  if(type==='lane'){
   const i={'ArrowLeft':0,'ArrowUp':1,'ArrowRight':2}[e.key];if(i!==undefined){e.preventDefault();choose(i);}
  }else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();sync();brickTarget(state,state.target+(e.key==='ArrowLeft'?-1:1)*45);if(!started){state.paddle=state.target;state.ball.x=state.paddle;render();}}
 });
 listen(document,'visibilitychange',()=>{if(document.hidden)setPaused(true);});
 listen(window,'blur',()=>setPaused(true));
 const observer=new ResizeObserver(resize);observer.observe(canvas);reset();resize();
 return {dispose(){if(disposed)return;disposed=true;clock.reset();if(raf)cancelAnimationFrame(raf);observer.disconnect();ac.abort();root.remove();},reset,getState(){return deep({...state,paused,started,versionId,academyId:config.academyId});}};
}
const survivalGuide=(actor,obstacle)=>({goal:'操控'+actor+'，安全穿過八輪'+obstacle+'。',controls:'先看「本輪封道 ×」與盤面紅色標記，避開當輪障礙再選路；「下一輪預告」只供提前準備。按開始後點左／中／右任一線，每輪首次合法選線有效，不選就留原線。',success:'八輪全部安全通過、不碰障礙，不必收集物件。',failure:'碰到封道障礙就失敗；太晚選線、未移出危險路線也可能相撞。免費重試同一試道。',hint:'看本輪封道標誌決定這一輪的路；下一輪預告只用來準備之後的移動，不是本輪障礙。跨兩線需要更多移動時間。',demo:['若前方封住左、中，右線才是安全路；按下後小車會移動，並不會瞬移。']});
export const games=[
 {id:'C08',name:'三線閃避',versions:[
  {id:'C08-1',name:'鄰線過渡',themes:[{academyId:'15',label:'記憶學院｜塔腳冰車・凳腳試道'}]},
  {id:'C08-2',name:'自由切線與收集',themes:[{academyId:'05',label:'大地學院｜石幕缺口・岩片試道'}]},
  {id:'C08-3',name:'任線純存活',themes:[{academyId:'05',label:'大地學院｜老闆的爛球又來了',playerGuide:survivalGuide('滾球','岩片')},{academyId:'28',label:'歷史學院｜屋頂曬衣不要撞到',playerGuide:survivalGuide('小車','曬衣架')}]}
 ],resolveConfig,mount(options){return createMount('lane',options);}},
 {id:'C17',name:'彈牆打磚',versions:[
  {id:'C17-1',name:'側縫背面連撞',themes:[{academyId:'17',label:'心靈學院｜浪珠拆掉假碼頭'}]},
  {id:'C17-2',name:'分區轉場回球',themes:[{academyId:'12',label:'植物學院｜蝴蝶結市場水平球桌'}]}
 ],resolveConfig,mount(options){return createMount('brick',options);}}
];

export function resolveConfig({versionId,academyId,config}){
 const fs=versionId.startsWith('C08-')?{...LANE_FIXTURES,...SURVIVAL_FIXTURES}:BRICK_FIXTURES, templates=Object.entries(fs).filter(([k])=>k===versionId||k.startsWith(versionId+':')).map(([,f])=>f);
 if(!templates.length)throw Error('未知正式版本');
 return resolveExternalConfig({config,fallback:()=>fs[versionId+':'+academyId]??fs[versionId],validate:f=>{
  assertFixtureShape(f,templates);if(f.academyId!==academyId)throw Error('資料院別不符');
  if(versionId.startsWith('C08-')){
   if(f.adjacent!==(versionId==='C08-1')||Boolean(f.quota)!==(versionId==='C08-2')||!Number.isInteger(f.period)||f.period<90||f.period>720||f.obstacles.length<4||f.obstacles.length>24||!f.obstacles.every(a=>Array.isArray(a)&&a.length>0&&a.length<3&&new Set(a).size===a.length&&a.every(i=>[0,1,2].includes(i)))||(!f.quota&&f.tokens.length))throw Error('路障或版本不符');
   if(f.quota&&(!['◇','△'].every(k=>Number.isInteger(f.quota[k])&&f.quota[k]>0)||f.tokens.length!==f.obstacles.length||f.tokens.some(r=>Object.entries(r).some(([k,v])=>!['0','1','2'].includes(k)||!['◇','△'].includes(v)))))throw Error('收集資料不合法');
   let a=[{lane:1,m:0,t:0}];for(let i=0;i<f.obstacles.length;i++){
    let next=[];for(const q of a)for(let lane=0;lane<3;lane++){if(f.obstacles[i].includes(lane)||f.adjacent&&Math.abs(lane-q.lane)>1)continue;
     const token=f.tokens[i]?.[lane],n={lane,m:q.m+Number(token==='◇'),t:q.t+Number(token==='△')};if(!next.some(x=>x.lane===n.lane&&x.m===n.m&&x.t===n.t))next.push(n);} a=next;
   }
   if(!a.some(q=>!f.quota||q.m>=f.quota['◇']&&q.t>=f.quota['△']))throw Error('試道路障與收集不可解');
  }else{
   if(!Number.isInteger(f.balls)||f.balls<1||f.balls>8||!f.bricks.length||f.bricks.length>24||new Set(f.bricks.map(b=>b.id)).size!==f.bricks.length||f.bricks.some(b=>![b.x,b.y,b.w,b.h].every(Number.isFinite)||b.w<12||b.h<12||b.x<0||b.y<25||b.x+b.w>W||b.y+b.h>BREAKER.paddleY-30))throw Error('磚盤不合法');
   if(f.bricks.some((b,i)=>f.bricks.slice(i+1).some(c=>b.x<c.x+c.w&&c.x<b.x+b.w&&b.y<c.y+c.h&&c.y<b.y+b.h)))throw Error('磚盤重疊');
   if(f.theme!==(versionId==='C17-1'?'harbor':'market')||versionId==='C17-2'&&(!f.bricks.some(b=>b.zone==='left')||!f.bricks.some(b=>b.zone==='right')))throw Error('磚區與版本不符');
  }
 }});
}
// Derive the public numerical rules from the same fixture used by the clock and collider.
for(const descriptor of games)descriptor.resolveGuide=({versionId,academyId,config})=>{
 const f=resolveConfig({versionId,academyId,config});if(f.playerGuide)return f.playerGuide;
 if(versionId.startsWith('C08-')){
  const extra=f.quota?'，並收齊'+Object.entries(f.quota).map(([kind,n])=>kind+' '+n+' 枚').join('、'):'';
  return {goal:'安全通過 '+f.obstacles.length+' 輪路障'+extra+'。',controls:'看當輪封道標記後選線；'+(f.adjacent?'只能移至相鄰線':'可選左、中、右任一線')+'，每輪首次合法選線有效。',success:'全部 '+f.obstacles.length+' 輪安全通過'+extra+'。',failure:'碰到障礙即失敗'+(f.quota?'；未收齊指定物件也失敗':'')+'。免費重試同一試道。',hint:'看當輪封道標記，再觀察下一輪預告；移動需要時間。'};
 }
 return {goal:'用 '+f.balls+' 球的機會清掉 '+f.bricks.length+' 塊磚。',controls:'拖動底板或用方向鍵；調整發球水平位置並按發球，接住回落的球。',success:'剩餘磚塊為零。',failure:'漏接一球扣一球；'+f.balls+' 球用完仍有磚即失敗。免費重試。',hint:versionId==='C17-1'?'用底板左右側改變反彈方向，留意木磚側縫。':'利用不同接球位置調整反彈角度，留意兩個磚區。'};
};
