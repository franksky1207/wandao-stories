// Research-only transformation of the exact HEAD source served to isolated browser.
const fs=require('fs');
const source=()=>fs.readFileSync((process.env.WANDAO_ROOT||'/tmp/wandao-skill')+'/src/main-city/prototype.mjs','utf8');
function patch(){let s=source();const replace=(a,b)=>{if(!s.includes(a))throw Error('source changed: '+a.slice(0,75));s=s.replace(a,b)};
replace("function markerScreen(door,near=movement.nearDoor()){const p=worldScreen(door.x,door.y),hero=worldScreen(movement.pos.x,movement.pos.y);const overlap=Math.abs(p.x-hero.x)<36&&Math.abs((p.y-23)-(hero.y-config.size/2))<config.size/2+20;return {x:p.x,y:p.y-((near?.id===door.id||overlap)?config.size+27:23)}}",`
 let doorPositions=new Map(),priorDoorMap='',priorOffsets=new Map(),hudBoxes=[],hudReadAt=0;
 const overlap=(a,b)=>Math.max(0,Math.min(a.r,b.r)-Math.max(a.l,b.l))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.t,b.t));
 const box=(x,y,w,h)=>({l:x-w/2,r:x+w/2,t:y-h/2,b:y+h/2});
 const actorBox=p=>({l:p.x-23,r:p.x+23,t:p.y-config.size-4,b:p.y+4});
 function layoutDoors(){
  if(map.id!==priorDoorMap){priorOffsets.clear();priorDoorMap=map.id}
  const w=viewport.width,h=viewport.height;
  // DOM measurements are capped at 4Hz in this prototype; production should subscribe to resize/HUD layout events.
  if(performance.now()-hudReadAt>250){hudReadAt=performance.now();const c=canvas.getBoundingClientRect();hudBoxes=[...document.querySelectorAll('[data-imm-shortcut]')].filter(e=>e.getClientRects().length).map(e=>{let b=e.getBoundingClientRect();return{l:b.left-c.left,r:b.right-c.left,t:b.top-c.top,b:b.bottom-c.top}})}
  const actors=[actorBox(worldScreen(movement.pos.x,movement.pos.y)),...worldNpcs.flatMap(n=>{const p=worldScreen(n.x,n.y);return [actorBox(p),box(p.x,p.y-config.size-12,Math.max(45,(n.name||'').length*12+12),24)]})];
  const offsets=[[0,-23],[40,-12],[-40,-12],[0,29],[40,29],[-40,29],[0,-107],[55,-49],[-55,-49]];
  const near=movement.nearDoor(), next=new Map(), occupied=[...hudBoxes];
  const sorted=[...map.doors].sort((a,b)=>(b.id===near?.id)-(a.id===near?.id));
  for(const door of sorted){const p=worldScreen(door.x,door.y);if(p.x<-32||p.x>w+32||p.y<-40||p.y>h+40)continue;
   ctx.font='bold 13px system-ui';const labelW=ctx.measureText(door.label).width+16,isNear=near?.id===door.id,prior=priorOffsets.get(door.id);
   const scored=offsets.map(([dx,dy],i)=>{const x=p.x+dx,y=p.y+dy,labelSide=dy>=0?1:-1,m=box(x,y,32,32),l=isNear?box(x,y+labelSide*32,labelW,22):null;
    let cost=0;for(const a of [m,...(l?[l]:[])]){const o=Math.max(0,a.l<0?-a.l:0)+Math.max(0,a.r-w)+Math.max(0,-a.t)+Math.max(0,a.b-h);cost+=o*500+actors.reduce((sum,b)=>sum+overlap(a,b),0)*12+occupied.reduce((sum,b)=>sum+overlap(a,b),0)*16}
    cost+=i*20+(prior===i?0:40);return {x,y,p,m,l,dx,dy,labelSide,i,cost};
   }).sort((a,b)=>a.cost-b.cost);
   const o=scored[0];priorOffsets.set(door.id,o.i);next.set(door.id,o);occupied.push(o.m,...(o.l?[o.l]:[]));
  }
  doorPositions=next;window.__u3DoorPositions={mapId:map.id,position:{...movement.pos},doors:[...next.entries()].map(([id,v])=>({id,x:v.x,y:v.y,anchor:v.p,offset:v.i,cost:v.cost}))}
 }
 function markerScreen(door){return doorPositions.get(door.id)??worldScreen(door.x,door.y)}
`);
replace("  if(exploration?.sharedControls){for(const r of taskSiteMarkers)","  layoutDoors();\n  if(exploration?.sharedControls){for(const r of taskSiteMarkers)");
replace("const near=movement.nearDoor();for(const door of map.doors){const {x:dx,y:dy}=markerScreen(door,near);","const near=movement.nearDoor();for(const door of [...map.doors].sort((a,b)=>(a.id===near?.id)-(b.id===near?.id))){const {x:dx,y:dy}=markerScreen(door,near);");
replace("ctx.save();ctx.translate(dx,dy);ctx.shadowColor",`const placement=doorPositions.get(door.id);if(placement){ctx.save();ctx.lineWidth=1.5;ctx.strokeStyle='#f5dc9fee';ctx.beginPath();ctx.moveTo(placement.p.x,placement.p.y);ctx.lineTo(dx,dy);ctx.stroke();ctx.beginPath();ctx.ellipse(placement.p.x,placement.p.y,10,4,0,0,Math.PI*2);ctx.stroke();ctx.restore()}ctx.save();ctx.translate(dx,dy);ctx.shadowColor`);
replace("ctx.roundRect(-tw/2,-43,tw,21,6);ctx.fill();ctx.fillStyle='#fff3c8';ctx.fillText(door.label,0,-32)","const ly=(placement?.labelSide??-1)*32;ctx.roundRect(-tw/2,ly-11,tw,21,6);ctx.fill();ctx.fillStyle='#fff3c8';ctx.fillText(door.label,0,ly)");
replace(" const npc=exploration?worldNpcs.map",` const drawnOrder=[...map.doors].sort((a,b)=>(a.id===movement.nearDoor()?.id)-(b.id===movement.nearDoor()?.id));const visibleDoor=drawnOrder.reverse().map(d=>[d.id,doorPositions.get(d.id)]).find(([id,v])=>v&&p.x>=v.m.l&&p.x<=v.m.r&&p.y>=v.m.t&&p.y<=v.m.b);
 if(visibleDoor){const door=map.doors.find(d=>d.id===visibleDoor[0]);if(door){if(!exploration?.onNamedNavigate?.({mapId:map.id,doorId:door.id,label:door.label}))goDoor(door.id);return}}
 const npc=exploration?worldNpcs.map`);
replace("const candidates=[[32,0],[-32,0],[0,32],[0,-32],[24,24],[-24,24],[24,-24],[-24,-24],[26,0],[-26,0],[0,26],[0,-26]].map(([dx,dy])=>({x:n.x+dx,y:n.y+dy})).filter(p=>movement.isLegal(p.x,p.y)&&near(p)).sort((a,b)=>Math.hypot(a.x-movement.pos.x,a.y-movement.pos.y)-Math.hypot(b.x-movement.pos.x,b.y-movement.pos.y));",`
  const offsets=[[32,0],[-32,0],[0,32],[0,-32],[24,24],[-24,24],[24,-24],[-24,-24],[26,0],[-26,0],[0,26],[0,-26],...Array.from({length:16},(_,i)=>[41.5*Math.cos(i*Math.PI/8),41.5*Math.sin(i*Math.PI/8)])];
  const score=p=>{const screen=worldScreen(p.x,p.y),a=actorBox(screen);return worldNpcs.reduce((sum,n)=>sum+overlap(a,actorBox(worldScreen(n.x,n.y))),0)*.9+Math.hypot(p.x-movement.pos.x,p.y-movement.pos.y)};
  const candidates=offsets.map(([dx,dy])=>({x:n.x+dx,y:n.y+dy})).filter(p=>movement.isLegal(p.x,p.y)&&near(p)).sort((a,b)=>score(a)-score(b));
 `);return s}
module.exports={patch};
