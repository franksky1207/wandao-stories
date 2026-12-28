// Batch 1: P10/P12, bounded model exhibits (not real fluid/elastic physics).
// All effects are isolated, deterministic, and do not gate participation completion.
const W=7,H=5,DIRS=Object.freeze([{x:1,y:0,name:'東',arrow:'→'},{x:0,y:1,name:'南',arrow:'↓'},{x:-1,y:0,name:'西',arrow:'←'},{x:0,y:-1,name:'北',arrow:'↑'}]);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const whole=(v,a,b)=>clamp(Number.isFinite(Number(v))?Math.round(Number(v)):a,a,b);
const point=(x,y)=>({x,y}),key=p=>p.x+','+p.y;
const inside=p=>p.x>=0&&p.x<W&&p.y>=0&&p.y<H;
const copy=x=>JSON.parse(JSON.stringify(x));
const same=(a,b)=>a.x===b.x&&a.y===b.y;
const distance=(p,a)=>Math.hypot(p.x-a.x,p.y-a.y);
const stepPos=(p,v)=>point(clamp(p.x+Math.sign(v.x),0,W-1),clamp(p.y+Math.sign(v.y),0,H-1));
const flowThemes={
 '07':{version:'P10-2',label:'氣象學院｜空心糕碎屑',source:'07:07P07',mode:'wind',headline:'風向桌上的碎屑隊伍',desc:'移動兩個獨立風圈、改變各自方向；共同區內同向疊加、反向分列，相等處靜止。接屑小盤只是收納。',supply:12,sourceA:point(2,2),sourceB:point(4,2),colors:['#9ae9d9','#f1d397'],badge:'氣象局部風向模型'},
 '22':{version:'P10-2',label:'魔法學院｜淺盤帶航',source:'22:22P21',mode:'water',headline:'冰杯的救生圈',desc:'每股水各六份。沿各自箭向流過淺盤，漂木所在格同時接到兩份才可依合力移動。對向抵消，單股不推木。',supply:6,sourceA:point(2,0),sourceB:point(0,2),colors:['#7be2fd','#f7d398'],badge:'魔法淺盤・有界水模型'},
 '21':{version:'P10-1',label:'鍊金學院｜雙滴結殼',source:'21:21P13',mode:'deposit',headline:'相遇的兩滴才能長出薄殼',desc:'每股各六滴。兩條離散流線同一拍到同一格才沉積，單股或錯拍不結殼；已有薄殼暫留局內，可繼續改兩邊方向。',supply:6,sourceA:point(0,2),sourceB:point(2,0),colors:['#ffce9a','#9be1be'],badge:'鍊金展件・交界沉積'}
};
const linkThemes={
 '35':{version:'P12-1',label:'表演學院｜長耳怪偶',source:'35:35P20',mode:'ears',headline:'長耳怪的兩邊都很忙',desc:'左右共用三格牽引。拉長本端時，另一端若超額便退到剩餘格數；共用支點會偏移，也能扣住橫桿。',badge:'承場布偶・有限牽量'},
 '23':{version:'P12-2',label:'建築學院｜桌棚連桿',source:'23:23P08',mode:'awning',headline:'小棚一邊開，另一邊也縮',desc:'拉一端的實材連桿，另一端依導槽同向或反向改變。兩側到限位就同停；換導槽只改後續牽引關係。',badge:'桌上棚架・固定導槽'},
 '09':{version:'P12-2',label:'醫學學院｜紙手指',source:'09:09P11',mode:'finger',headline:'紙手指拒絕比愛心',desc:'共用中線每格同牽兩節；各節受自己的固定扣限位。放回索可退，改扣不會自動跳動，須下一次牽引。',badge:'無生命紙偶・固定扣模型'}
};
export const themeCatalog=Object.freeze({flow:flowThemes,link:linkThemes});
export function newFlow(academyId){
 const t=flowThemes[academyId];if(!t)throw Error('P10未實證院別: '+academyId);
 const particles=t.mode==='wind'?[[1,1],[2,1],[3,1],[4,1],[5,1],[1,2],[2,2],[3,2],[4,2],[5,2],[2,3],[4,3]].map(([x,y],id)=>({id,x,y,held:false,trace:[]})):t.mode==='water'?[{id:0,x:2,y:2,held:false,trace:[]}]:[];
 return {id:'P10',versionId:t.version,academyId,mode:t.mode,status:'active',tick:0,maxTicks:t.supply,selected:0,dirs:t.mode==='wind'?[0,0]:t.mode==='water'?[1,0]:[0,1],anchors:[copy(t.sourceA),copy(t.sourceB)],remaining:[t.supply,t.supply],particles,deposits:{},collect:false,heldCount:0,feedback:'兩股流各有獨立箭向。試著調整後前進一拍。',junction:null};
}
// The rendered field is computed from the very same bounded authority.
export function ray(anchor,dir,range=6){
 const d=DIRS[dir],out=[];
 for(let i=0;i<=range;i++){const p=point(anchor.x+i*d.x,anchor.y+i*d.y);if(!inside(p))break;out.push({...p,arrival:i});}
 return out;
}
export function coverage(s,index,p){
 if(s.remaining[index]<=0)return false;
 return s.mode==='wind'?distance(p,s.anchors[index])<=2.01:ray(s.anchors[index],s.dirs[index]).some(q=>same(q,p));
}
export function forces(s,p){
 const active=[0,1].filter(i=>coverage(s,i,p));
 let x=active.reduce((n,i)=>n+DIRS[s.dirs[i]].x,0),y=active.reduce((n,i)=>n+DIRS[s.dirs[i]].y,0);
 // Wind-only opposing local zones split by nearer source; exact midline stays.
 let split=false;
 if(s.mode==='wind'&&active.length===2&&x===0&&y===0){
   const a=distance(p,s.anchors[0]),b=distance(p,s.anchors[1]);
   if(Math.abs(a-b)>1e-7){const d=DIRS[s.dirs[a<b?0:1]];x=d.x;y=d.y;split=true;}
 }
 return {x,y,active,split};
}
export function simultaneousJunction(s){
 if(s.remaining.some(n=>n<=0))return [];
 const a=ray(s.anchors[0],s.dirs[0]),b=ray(s.anchors[1],s.dirs[1]);
 return a.filter(p=>b.some(q=>same(p,q)&&p.arrival===q.arrival)).slice(0,1); // each pair consumes at most one deposit
}
export function flowReduce(state,action){
 if(state.status!=='active')return state;
 const s=copy(state);
 switch(action.type){
  case 'finish':s.status='complete';return s;
  case 'select':s.selected=whole(action.source,0,1);return s;
  case 'turn':{const i=whole(action.source??s.selected,0,1);s.dirs[i]=whole(action.dir,0,3);s.feedback='已調整 '+(i===0?'甲':'乙')+' 源方向；另一股保持原樣。';return s;}
  case 'anchor':{const i=whole(action.source??s.selected,0,1);s.anchors[i]=point(whole(action.x,0,W-1),whole(action.y,0,H-1));s.feedback='獨立錨點已移動；只有真正交會的區域會共同作用。';return s;}
  case 'collect':if(s.mode==='wind'){s.collect=!!action.value;s.feedback=s.collect?'接屑小盤已開：經過右下格的碎屑會留在盤上。':'接屑小盤已關；已收納的碎屑仍保留。';}return s;
  case 'returnCrumbs':if(s.mode==='wind'){s.particles.forEach(p=>{if(p.held){p.x=0;p.y=4;p.held=false;p.trace=[]}});s.heldCount=0;s.feedback='已將盤中有限碎屑倒回桌角。';}return s;
  case 'step':break;
  default:return state;
 }
 if(s.tick>=s.maxTicks)return state;
 s.tick++;
 if(s.mode==='deposit'){
   const js=simultaneousJunction(s),a=DIRS[s.dirs[0]],b=DIRS[s.dirs[1]];
   const cross=a.x*b.y-a.y*b.x;
   s.junction=js.map(p=>({...p,type:cross===0?(a.x+b.x===0&&a.y+b.y===0?'opposite':'parallel'):'cross'}));
   js.forEach(p=>{const k=key(p);s.deposits[k]=(s.deposits[k]??0)+1});
   s.feedback=js.length?'同拍交會：局內殼厚 +1（位置×到達時間均相同）。':'兩滴錯位或錯拍：無新增薄殼；既有殼不消失。';
 }else{
   let both=0,cancel=0,split=0,moved=0,singles=0;
   for(const p of s.particles){
    if(p.held)continue;
    const f=forces(s,p),prev=point(p.x,p.y);
    if(f.active.length===2)both++;
    if(f.active.length===2&&!f.x&&!f.y)cancel++;
    if(f.split)split++;
    if(f.active.length===1)singles++;
    // Water takes two simultaneous portions. Wind can carry with one.
    if((s.mode==='wind'&&f.active.length)||(s.mode==='water'&&f.active.length===2)){
     const next=stepPos(p,f);
     if(!same(prev,next)){p.trace=[...p.trace.slice(-5),prev];p.x=next.x;p.y=next.y;moved++;}
    }
    if(s.mode==='wind'&&s.collect&&p.x>=5&&p.y>=3&&!p.held){p.held=true;s.heldCount++;}
   }
   s.junction={both,cancel,split,moved,singles};
   s.feedback=s.mode==='wind'?'共同區 '+both+' 枚／分線 '+split+'／相消 '+cancel+'／移動 '+moved+'。碎屑總數始終12。':
    both?(cancel?'兩份對向合力為零：漂木停留。':'兩份同抵：依合成箭向移動 '+moved+' 格（盤緣限位）。'):singles?'只有一份抵達：不足兩份，漂木留在原位。':'流線沒有同抵漂木，保留位置。';
 }
 s.remaining=s.remaining.map(x=>Math.max(0,x-1));
 return s;
}
export function newLink(academyId){
 const t=linkThemes[academyId];if(!t)throw Error('P12未實證院別 '+academyId);
 return {id:'P12',versionId:t.version,academyId,mode:t.mode,status:'active',left:t.mode==='awning'?1:0,right:t.mode==='awning'?1:0,lock:false,guide:'opposite',center:0,stops:[1,2],requested:null,feedback:'選一端牽引，觀察另一端的真實連動。'};
}
export function linkReduce(state,action){
 if(state.status!=='active')return state;
 const s=copy(state);
 if(action.type==='finish'){s.status='complete';return s;}
 if(s.mode==='ears'){
  if(action.type==='lock'){s.lock=!!action.value;s.feedback=s.lock?'共用支點扣住橫桿；三格總量保持。':'共用支點恢復偏移。';return s;}
  if(action.type==='pull'&&['left','right'].includes(action.side)){
   const a=action.side,b=a==='left'?'right':'left',q=whole(action.value,0,3),old=s[b];
   s[a]=q;s[b]=Math.min(old,3-q);s.requested=q;s.feedback=s[b]<old?'共享限量：另一端退回 '+(old-s[b])+' 格。':'剩餘牽量 '+(3-s.left-s.right)+' 格；未超額。';return s;
  }
 }else if(s.mode==='awning'){
  if(action.type==='guide'&&['opposite','same'].includes(action.value)){s.guide=action.value;s.feedback='導槽改為'+(s.guide==='same'?'同向':'反向')+'，目前棚面不跳動。';return s;}
  if(action.type==='pull'&&['left','right'].includes(action.side)){
   const a=action.side,b=a==='left'?'right':'left',q=whole(action.value,0,2),desired=q-s[a],dir=Math.sign(desired);
   const otherDir=dir*(s.guide==='same'?1:-1);
   const capacity=(value,d)=>d>0?2-value:d<0?value:0;
   const count=Math.min(Math.abs(desired),capacity(s[a],dir),capacity(s[b],otherDir));
   s[a]+=dir*count;s[b]+=otherDir*count;s.requested=q;
   s.feedback=count<Math.abs(desired)?'最早限位截止：兩端均停止，再拉也不穿架。':'實材連桿'+(s.guide==='same'?'同向展開':'一伸一縮')+' '+count+' 檔。';return s;
  }
 }else if(s.mode==='finger'){
  if(action.type==='stop'&&[0,1].includes(action.index)){
   // A fixed stop cannot be inserted inside an occupied segment: it clips
   // the requested stop to its reachable position, rather than teleporting.
   const a=action.index===0?'left':'right',q=whole(action.value,0,3);
   s.stops[action.index]=Math.max(q,s[a]);s.feedback=q<s[a]?'扣孔被現有節段占用；停在可插入的最近位置。':'固定扣改位，手指不自動跳動；下一次拉索才生效。';return s;
  }
  if(action.type==='pull'&&action.side==='center'){
   const q=whole(action.value,0,3),delta=q-s.center;
   for(let i=0;i<Math.abs(delta);i++){const dir=Math.sign(delta);s.left=clamp(s.left+dir,0,s.stops[0]);s.right=clamp(s.right+dir,0,s.stops[1]);}
   s.center=q;s.requested=q;s.feedback='共中索 '+q+' 格；兩節依固定扣停在 '+s.left+'／'+s.right+'，不穿限位。';return s;
  }
  if(action.type==='pull'&&['left','right'].includes(action.side)){
   const i=action.side==='left'?0:1;s[action.side]=Math.min(whole(action.value,0,3),s.stops[i]);s.feedback='單側索牽動該節，直到固定扣；共中索仍在原格。';return s;
  }
 }
 return state;
}
// Pose derived from state rather than independent decorative movement.
export function linkPose(s){
 if(s.mode==='ears')return {pivot:s.lock?0:(s.right-s.left)*9,leftAngle:-46+s.left*22,rightAngle:46-s.right*22,remaining:3-s.left-s.right};
 if(s.mode==='awning')return {leftEdge:230-s.left*65,rightEdge:490+s.right*65,leftCupCovered:s.left>=1,rightCupCovered:s.right>=1,guide:s.guide};
 return {leftAngle:s.left*18,rightAngle:-(s.right*18),leftLimit:s.stops[0],rightLimit:s.stops[1]};
}
const X=x=>94+x*84,Y=y=>64+y*69;
let sceneSequence=0;
function svgDefs(suffix,palette){
 const [a,b]=palette;
 return `<defs>
 <linearGradient id="fboard-${suffix}" x2=".9" y2="1"><stop stop-color="#172d40"/><stop offset=".44" stop-color="#233c49"/><stop offset="1" stop-color="#071724"/></linearGradient>
 <radialGradient id="fglow-${suffix}"><stop stop-color="#faf1c9" stop-opacity=".8"/><stop offset="1" stop-color="#dce3a8" stop-opacity="0"/></radialGradient>
 <linearGradient id="fbrass-${suffix}" x2=".8" y2="1"><stop stop-color="#f7e6aa"/><stop offset=".35" stop-color="#ab8052"/><stop offset=".55" stop-color="#e5c47d"/><stop offset="1" stop-color="#604934"/></linearGradient>
 <linearGradient id="fcloth-${suffix}" x2=".4" y2="1"><stop stop-color="#dc9f92"/><stop offset=".25" stop-color="#934c68"/><stop offset=".8" stop-color="#482b51"/><stop offset="1" stop-color="#251e35"/></linearGradient>
 <linearGradient id="fpaper-${suffix}" x2=".5" y2="1"><stop stop-color="#ffefd8"/><stop offset=".55" stop-color="#e9c8a6"/><stop offset="1" stop-color="#95705d"/></linearGradient>
 <linearGradient id="fsrc0-${suffix}" x2="1" y2="1"><stop stop-color="${a}" stop-opacity=".96"/><stop offset="1" stop-color="#163e51" stop-opacity=".86"/></linearGradient>
 <linearGradient id="fsrc1-${suffix}" x2="1" y2="1"><stop stop-color="${b}" stop-opacity=".96"/><stop offset="1" stop-color="#68452b" stop-opacity=".9"/></linearGradient>
 <pattern id="fpattern-${suffix}" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M0 11H22M11 0V22" stroke="#e9dab9" opacity=".045"/><circle cx="11" cy="11" r="1.3" fill="#fff" opacity=".06"/></pattern>
 <filter id="fshadow-${suffix}" x="-50%" y="-50%" width="200%" height="220%"><feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#02091a" flood-opacity=".6"/></filter>
 <filter id="fhalo-${suffix}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4"/></filter></defs>`;
}
function skinFrame(n){
 return `<rect x="4" y="4" width="692" height="390" rx="25" fill="url(#fboard-${n})" stroke="#93784a" stroke-width="2"/>
 <rect x="11" y="11" width="678" height="376" rx="20" fill="url(#fpattern-${n})" stroke="#d8b377" stroke-opacity=".34"/>
 <path d="M23 80V28H87M613 28H677V80M23 316V370H87M613 370H677V316" fill="none" stroke="url(#fbrass-${n})" stroke-width="3"/>
 <g fill="#d4b886"><path d="M24 24l5 6-5 6-5-6zm652 0 5 6-5 6-5-6zM24 364l5 6-5 6-5-6zm652 0 5 6-5 6-5-6z"/></g>`;
}
function arrow(x,y,dir,color,width=3,length=28,tip=9){
 const ang=dir*90;
 return `<g transform="translate(${x} ${y}) rotate(${ang})" stroke="${color}" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="${width}"><path d="M${-length/2} 0H${length/2}m${-tip} ${-tip*.7}L${length/2} 0 ${length/2-tip} ${tip*.7}"/></g>`;
}
function carrier(s,p,n){
 const x=X(p.x),y=Y(p.y);
 if(p.held)return '';
 if(s.mode==='water'){
  return `<g transform="translate(${x} ${y})" filter="url(#fshadow-${n})"><ellipse cy="9" rx="22" ry="8" fill="#041e2b" opacity=".52"/><path d="M-20-7 Q0-15 20-7L15 7Q0 14-15 7Z" fill="#a7744b" stroke="#f3d8a1" stroke-width="1.5"/><path d="M-16-7 Q0-13 15-7M-12-1 Q-4-5 11-2M-14 4H13" stroke="#f1d192" stroke-width="2" fill="none"/><path d="M-24 10q8 4 17 0m15 0q9 4 17 0" stroke="#7ed5e8" stroke-width="2" fill="none"/><circle r="4" fill="#fee8ad" stroke="#513f33"/></g>`;
 }
 return `<g transform="translate(${x+(p.id%3-1)*7} ${y+(Math.floor(p.id/3)%3-1)*7}) rotate(${p.id*43})" filter="url(#fshadow-${n})"><path d="M-6-4Q-3-8 1-6L7-2 5 5-2 7-7 2Z" fill="#f3ce8a" stroke="#9a583a" stroke-width="1.4"/><path d="M-3-2L2-3 3 1" stroke="#fff3c7" stroke-width="1.3" opacity=".8"/></g>`;
}
function flowSvg(s,n){
 const theme=flowThemes[s.academyId],[a,b]=theme.colors;
 let h=svgDefs(n,theme.colors)+skinFrame(n);
 // Exact discrete tile layout, subtle enamel marks.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)h+=`<rect x="${X(x)-36}" y="${Y(y)-29}" width="72" height="58" rx="11" fill="#071827" fill-opacity=".32" stroke="#afc5c7" stroke-opacity=".14"/><path d="M${X(x)-27} ${Y(y)}H${X(x)+27}" stroke="#adc0ad" opacity=".055"/>`;
 // Independent source ray/circle and actual field cells. Dash and double rings
 // distinguish both sources without colour reliance.
 s.anchors.forEach((p,i)=>{
 const c=theme.colors[i],d=s.dirs[i],v=DIRS[d],available=s.remaining[i]>0;
 if(s.mode==='wind'){
  h+=`<g opacity="${available?1:.25}"><ellipse cx="${X(p.x)}" cy="${Y(p.y)}" rx="169" ry="139" fill="${c}" fill-opacity=".075" stroke="${c}" stroke-width="2" stroke-dasharray="${i?'4 7':'12 6'}"/>
  <ellipse cx="${X(p.x)}" cy="${Y(p.y)}" rx="161" ry="131" fill="none" stroke="${c}" stroke-opacity=".25" stroke-width="1.5"/></g>`;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(coverage(s,i,point(x,y)))h+=arrow(X(x),Y(y)+(i?9:-9),d,c,2,23,6);
 }else{
  const path=ray(p,d),last=path.at(-1);
  if(last){h+=`<path d="M${X(p.x)} ${Y(p.y)}L${X(last.x)} ${Y(last.y)}" stroke="${c}" stroke-width="21" opacity="${available?.13:.04}" stroke-linecap="round"/>
  <path d="M${X(p.x)} ${Y(p.y)}L${X(last.x)} ${Y(last.y)}" stroke="${c}" stroke-width="3" opacity="${available?.8:.2}" stroke-dasharray="${i?'4 9':'14 8'}" stroke-linecap="round"/>`;
  if(available)path.slice(1).forEach(q=>{h+=arrow(X(q.x)+v.y*(i?-9:9),Y(q.y)-v.x*(i?-9:9),d,c,2.2,28,8);if(s.mode==='deposit')h+=`<text x="${X(q.x)+(i?12:-12)}" y="${Y(q.y)+23}" fill="${c}" font-size="11" text-anchor="middle">${i?'乙':'甲'}·${q.arrival}</text>`;});}
 }
 });
 // Actual joint zone and instantaneous intended vector, independent of particles.
 if(s.mode!=='deposit'){
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const f=forces(s,point(x,y));if(f.active.length!==2)continue;
 h+=`<rect x="${X(x)-32}" y="${Y(y)-25}" width="64" height="50" rx="9" fill="#e9fbe0" fill-opacity=".075" stroke="#f5e4b7" stroke-opacity=".5" stroke-dasharray="2 4"/>`;
 if(!f.x&&!f.y)h+=`<path d="M${X(x)-5} ${Y(y)-5}l10 10m0-10-10 10" stroke="#f7eed5" stroke-width="2"/>`;
 else {const rad=Math.atan2(f.y,f.x)*180/Math.PI;h+=`<g transform="translate(${X(x)} ${Y(y)}) rotate(${rad})"><path d="M-15 0H15m-7-6L15 0 8 6" stroke="#fff2bf" stroke-width="2.5" fill="none"/></g>`;}
 }
 }
 if(s.mode==='deposit'){
  simultaneousJunction(s).forEach(p=>h+=`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="23" fill="none" stroke="#f9d7ae" stroke-width="3" stroke-dasharray="4 4"/>`);
  Object.entries(s.deposits).forEach(([k,v])=>{const [x,y]=k.split(',').map(Number);
  h+=`<g transform="translate(${X(x)} ${Y(y)})" filter="url(#fshadow-${n})"><ellipse cy="13" rx="27" ry="9" fill="#06141a" opacity=".7"/>
  <path d="M-24 9L-17-2-9-20 0-12 10-23 23-5 26 10Z" fill="#6a9073" stroke="#ddedc0" stroke-width="1.5"/>
  <path d="M-22 8L-13-4 0 6 13-7 24 8" fill="none" stroke="#fce8b2" stroke-width="2"/><text y="24" fill="#ffedbe" font-size="13" text-anchor="middle">殼厚 ${v}</text></g>`;});
 }
 if(s.mode==='wind'&&s.collect)h+=`<g transform="translate(${X(5.5)} ${Y(3.5)})" filter="url(#fshadow-${n})"><ellipse rx="68" ry="42" fill="#18463e" stroke="#d6b77c" stroke-width="3"/><ellipse rx="56" ry="32" fill="none" stroke="#79bda0" stroke-width="2"/><text y="4" text-anchor="middle" fill="#ecdeaf" font-size="13">接屑 ${s.heldCount}</text></g>`;
 s.particles.forEach(p=>{if(p.trace.length){const pts=[...p.trace,point(p.x,p.y)].map(q=>X(q.x)+','+Y(q.y)).join(' ');
 h+=`<polyline points="${pts}" fill="none" stroke="#def4d5" stroke-width="2.2" opacity=".43" stroke-dasharray="4 6" stroke-linecap="round"/>`; }h+=carrier(s,p,n);});
 // On top: brass flow control compass with handle and label. Drag or button.
 s.anchors.forEach((p,i)=>{const x=X(p.x),y=Y(p.y),c=theme.colors[i],selected=s.selected===i;
 h+=`<g transform="translate(${x} ${y})" data-source="${i}" role="button" aria-label="${i?'乙':'甲'}源錨點" class="ig-source" tabindex="0">
 <circle r="${selected?29:25}" fill="none" stroke="${selected?'#fff2bc':c}" stroke-width="${selected?2.5:1}" opacity=".89"/>
 <circle r="20" fill="url(#fsrc${i}-${n})" stroke="url(#fbrass-${n})" stroke-width="3" filter="url(#fshadow-${n})"/>
 <circle r="12" fill="#0d2335" opacity=".6"/>${arrow(0,0,s.dirs[i],'#fff7cf',3,24,7)}
 <rect x="-22" y="-34" width="44" height="15" rx="7" fill="#111b29" stroke="${c}" stroke-width="1"/><text y="-23" font-size="10" fill="#fff0c5" font-weight="700" text-anchor="middle">${i?'乙':'甲'}源</text>
 </g>`;});
 return h;
}
function cable(x1,y1,x2,y2,n,{slack=false,accent='#d9b97a'}={}){
 const path=slack?`M${x1} ${y1}Q${(x1+x2)/2+23} ${(y1+y2)/2+15} ${x2} ${y2}`:`M${x1} ${y1}L${x2} ${y2}`;
 return `<path d="${path}" stroke="#100d16" stroke-width="7" fill="none"/><path d="${path}" stroke="${accent}" stroke-width="3.4" ${slack?'stroke-dasharray="7 5"':''} fill="none" stroke-linecap="round"/>`;
}
function joint(x,y,n,label='',locked=false){return `<g transform="translate(${x} ${y})" filter="url(#fshadow-${n})"><circle r="12" fill="#1c2b37" stroke="#b28d58" stroke-width="2"/><circle r="7" fill="url(#fbrass-${n})"/><circle r="2.6" fill="#302620"/>${locked?'<rect x="-8" y="-8" width="16" height="16" rx="2" fill="none" stroke="#fff0b8" stroke-width="2"/>':''}${label?`<text y="-18" text-anchor="middle" fill="#f6ddae" font-size="13">${label}</text>`:''}</g>`;}
function handle(x,y,n,label,side,locked=false){return `<g data-link="${side}" class="ig-link-drag">${joint(x,y,n,label,locked)}<circle cx="${x}" cy="${y}" r="22" fill="transparent"/></g>`;}
function stitch(path){return `<path d="${path}" fill="none" stroke="#dbc8a5" opacity=".75" stroke-dasharray="3 4" stroke-width="1.3"/>`;}
function earModel(s,n){
 const p=linkPose(s),headX=350+p.pivot;
 // Build a theatrical puppet from separate, visibly hinged vector fabric panels.
 function ear(side,angle,tension){
   const x=headX+side*41,y=164,dir=side===-1?'左':'右';
   const a=angle*Math.PI/180,tip=point(x+Math.sin(a)*94,y-Math.cos(a)*94);
   return cable(side===-1?188:512,55,tip.x,tip.y,n,{slack:tension===0})+
   `<g transform="translate(${x} ${y}) rotate(${angle})" filter="url(#fshadow-${n})"><path d="M-17 0C-29-31-24-78-8-102Q5-115 15-98C29-77 22-29 17 0Z" fill="url(#fcloth-${n})" stroke="#dabb8e" stroke-width="2"/><path d="M-9-3Q-16-39-10-76Q-1-96 8-77Q17-43 9-2Z" fill="#d2919d" opacity=".65"/>${stitch('M-13-4Q-24-40-13-84M14-3Q22-39 16-83')}${joint(0,-94,n)}${joint(0,0,n)}</g>`;
 }
 return `<g><rect x="40" y="24" width="620" height="340" rx="12" fill="#332337" fill-opacity=".55" stroke="#a8885e"/>
 <path d="M44 28Q117 143 76 321L44 344ZM656 28Q583 143 624 321L656 344Z" fill="url(#fcloth-${n})" stroke="#a57d72"/>
 <path d="M53 28Q110 110 75 278M63 28Q129 140 93 311M647 28Q590 110 625 278M637 28Q571 140 607 311" fill="none" stroke="#ca8e91" stroke-opacity=".35" stroke-width="3"/>
 <ellipse cx="350" cy="343" rx="158" ry="22" fill="#0f1722" opacity=".55"/>
 <path d="M120 48H580" stroke="#4f332a" stroke-width="18" stroke-linecap="round"/><path d="M120 44H580" stroke="url(#fbrass-${n})" stroke-width="10" stroke-linecap="round"/>
 ${cable(350,48,headX,189,n,{slack:!s.lock&&p.pivot!==0})}
 ${ear(-1,p.leftAngle,s.left)}${ear(1,p.rightAngle,s.right)}
 <g transform="translate(${headX} 220)" filter="url(#fshadow-${n})"><path d="M-54 46Q-78 50-73 80L-40 76-29 111H29L40 76 73 80Q78 50 54 46Z" fill="url(#fcloth-${n})" stroke="#bbab83" stroke-width="2"/><path d="M-36 49L0 100 36 49" fill="#e0b97f" opacity=".82"/><ellipse cy="-3" rx="63" ry="61" fill="url(#fpaper-${n})" stroke="#e4cda5" stroke-width="2.4"/>
 <path d="M-56-14Q-44-48 0-53Q44-48 56-14" fill="none" stroke="#ad855c" stroke-width="2"/>${stitch('M-53 10Q-40 45 0 54Q40 45 53 10')}${stitch('M-52 49L-38 74M52 49L38 74')}
 <ellipse cx="-20" cy="-6" rx="8" ry="11" fill="#33212c" stroke="#bf975f" stroke-width="2"/><ellipse cx="20" cy="-6" rx="8" ry="11" fill="#33212c" stroke="#bf975f" stroke-width="2"/><circle cx="-22" cy="-9" r="2.6" fill="#fff6d5"/><circle cx="18" cy="-9" r="2.6" fill="#fff6d5"/><path d="M-8 16Q0 23 8 16" stroke="#76565f" stroke-width="2.5" fill="none"/><path d="M-6 8Q0 16 6 8Z" fill="#a76771"/>
 <path d="M-18 53l18 12 18-12-4 17-14-5-14 5Z" fill="#7f6a95" stroke="#cfbb9c"/><circle cy="66" r="4" fill="url(#fbrass-${n})"/></g>
 ${joint(headX,189,n,'',s.lock)}
 ${handle(188,55,n,'左索','left')}${handle(512,55,n,'右索','right')}
 <g transform="translate(350 357)"><rect x="-83" y="-12" width="166" height="24" rx="12" fill="#182b34" stroke="#ae9664"/><text fill="#fff1c1" text-anchor="middle" y="4" font-size="14">牽量 ${s.left}＋${s.right}／3・餘 ${p.remaining}</text></g></g>`;
}
function awningModel(s,n){
 const p=linkPose(s);
 function cup(x,covered){
  return `<g transform="translate(${x} 290)" filter="url(#fshadow-${n})"><ellipse cy="29" rx="29" ry="7" fill="#071a20" opacity=".5"/>
 <path d="M-16-2L-12 24Q0 28 12 24L16-2Z" fill="url(#fpaper-${n})" stroke="#d6c39b"/><ellipse cy="-2" rx="16" ry="5" fill="#594838" stroke="#f3dba1"/><path d="M15 4q18-4 17 10q0 9-18 6" stroke="#c7b075" fill="none" stroke-width="3"/><text y="49" fill="${covered?'#bbf3d0':'#f2dba4'}" text-anchor="middle" font-size="12">${covered?'棚下':'棚外'}</text></g>`;
 }
 return `<g><path d="M66 318l64-25h504l-64 25z" fill="#c49367" stroke="#d1b990"/><path d="M66 318H570V345H66Z" fill="#513c32" stroke="#94734d"/><path d="M570 318l64-25v27l-64 25Z" fill="#3c3027"/>
 <path d="M130 293H634M100 307H601M230 293l-65 25M340 293l-65 25M450 293l-65 25M560 293l-65 25" stroke="#73523b" opacity=".6"/>
 <path d="M242 298V109H261V298M466 109H484V298" fill="#7d5739" stroke="#cfaf75" stroke-width="1.6"/>
 <path d="M238 109H487V125H238Z" fill="#d4b07b" stroke="#806347"/><path d="M253 298l83-168m139 168-83-168" stroke="#68472e" stroke-width="8" opacity=".8"/>
 <path d="M263 298l78-168m125 168-78-168" stroke="#c09963" stroke-width="2"/>
 <path d="M${p.leftEdge} 121H350L367 168H${p.leftEdge+17}Z" fill="#72857b" stroke="#c6bd8d" stroke-width="2"/>
 <path d="M350 121H${p.rightEdge}L${p.rightEdge+17} 168H367Z" fill="#927957" stroke="#d9c498" stroke-width="2"/>
 ${Array.from({length:Math.max(1,s.left+1)},(_,i)=>`<path d="M${p.leftEdge+i*(350-p.leftEdge)/(s.left+1)} 121l17 47" stroke="#d0cba6" opacity=".72"/>`).join('')}
 ${Array.from({length:Math.max(1,s.right+1)},(_,i)=>`<path d="M${350+i*(p.rightEdge-350)/(s.right+1)} 121l17 47" stroke="#e0cc9e" opacity=".72"/>`).join('')}
 <path d="M${p.leftEdge+17} 168H367L${p.rightEdge+17} 168" stroke="url(#fbrass-${n})" stroke-width="4"/>
 <path d="M${p.leftEdge+20} 171L${p.leftEdge+35} 189H${p.rightEdge+35}L${p.rightEdge+20} 171" fill="#0e2028" opacity=".27"/>
 <path d="M350 64V100M320 64h60M320 100h60" stroke="#b8a576" stroke-width="6" stroke-linecap="round"/>
 ${joint(350,s.guide==='same'?64:100,n,s.guide==='same'?'同向導槽':'反向導槽',true)}
 ${cable(350,s.guide==='same'?64:100,p.leftEdge,121,n)}${cable(350,s.guide==='same'?64:100,p.rightEdge,121,n)}
 ${handle(p.leftEdge,121,n,'左 '+s.left,'left')}${handle(p.rightEdge,121,n,'右 '+s.right,'right')}
 ${cup(201,p.leftCupCovered)}${cup(527,p.rightCupCovered)}
 <text x="350" y="373" fill="#ead9a8" font-size="13" text-anchor="middle">實材模型・支柱固定・兩端 0～2 檔</text></g>`;
}
function fingerModel(s,n){
 const p=linkPose(s),rad=a=>a*Math.PI/180,tip=(x,a)=>point(x+67*Math.sin(rad(a)),227-67*Math.cos(rad(a))),leftTip=tip(278,p.leftAngle),rightTip=tip(422,p.rightAngle);
 function finger(x,side,angle,amount,stop){return `<g transform="translate(${x} 227) rotate(${angle})" filter="url(#fshadow-${n})">
 <path d="M-16 0Q-20-26-16-63Q-15-79 0-80Q15-79 16-63Q20-26 16 0Z" fill="url(#fpaper-${n})" stroke="#bbad87" stroke-width="2"/>
 <path d="M-10-58Q0-66 10-58M-10-26Q0-33 10-26" fill="none" stroke="#977e68" stroke-width="2"/>
 <path d="M-12-72l24 0" stroke="#f9e1c2" stroke-width="3" opacity=".67"/>${joint(0,0,n)}${joint(0,-67,n)}</g>
 <path d="M${x-55} 245A55 55 0 0 1 ${x+55} 245" fill="none" stroke="#928f74" stroke-dasharray="3 5"/>
 ${Array.from({length:4},(_,i)=>{const ax=x-side*40*Math.sin(i*.32),ay=227-40*Math.cos(i*.32);return `<circle cx="${ax}" cy="${ay}" r="${i===stop?6:3}" fill="${i===stop?'#f3ce85':'#557f75'}" stroke="#eacbab"/>`;}).join('')}
 <text x="${x}" y="116" text-anchor="middle" fill="#f4dfad" font-size="12">節 ${amount}／扣 ${stop}</text>`;}
 return `<g><rect x="110" y="42" width="480" height="316" rx="24" fill="#254840" fill-opacity=".7" stroke="#9aaa83"/>
 <path d="M208 315l46-82q23-32 52-3l32-12q20-19 39 0l34 12q30-28 53 3l28 82q-145 49-284 0Z" fill="url(#fpaper-${n})" stroke="#c4a280" stroke-width="2"/><path d="M242 290Q350 317 459 288M257 265Q351 280 444 265" fill="none" stroke="#a98d70" stroke-width="2" opacity=".65"/>
 ${finger(278,-1,p.leftAngle,s.left,s.stops[0])}${finger(422,1,p.rightAngle,s.right,s.stops[1])}
 ${cable(350,64,leftTip.x,leftTip.y,n,{slack:s.center===0})}${cable(350,64,rightTip.x,rightTip.y,n,{slack:s.center===0})}
 ${cable(159,93,leftTip.x,leftTip.y,n,{slack:s.left===0})}${cable(541,93,rightTip.x,rightTip.y,n,{slack:s.right===0})}
 ${handle(350,64,n,'共中索 '+s.center,'center',true)}
 ${handle(159,93,n,'側索','left')}${handle(541,93,n,'側索','right')}
 <text x="350" y="374" text-anchor="middle" font-size="13" fill="#e5dcae">紙偶展示／不代表真實人體或醫療操作</text></g>`;
}
function linkSvg(s,n){return svgDefs(n,['#a6d8a2','#dbbd8f'])+skinFrame(n)+(s.mode==='ears'?earModel(s,n):s.mode==='awning'?awningModel(s,n):fingerModel(s,n));}

function mountGame({container,versionId,academyId,onResult,playSound,onReset=()=>{}},id){
 const links=id==='P12',dict=links?linkThemes:flowThemes,t=dict[academyId];
 if(!t||t.version!==versionId)throw Error('尚未施工的正式版本／院別選項');
 const create=()=>links?newLink(academyId):newFlow(academyId),reduce=links?linkReduce:flowReduce;
 let state=create(),disposed=false,timer=null,drag=null,resultSent=false;
 const n='flow'+(++sceneSequence),root=document.createElement('section');
 root.className='ig-flow '+(links?'ig-flow-link':'ig-flow-field');
 root.innerHTML=`<header class="ig-flow-head"><div><span class="ig-flow-kicker">${t.badge}</span><h3>${t.headline}</h3><p>${t.desc}</p></div><button type="button" class="ig-flow-finish" data-act="finish">完成體驗 <span>✦</span></button></header>
 <div class="ig-flow-layout"><figure class="ig-flow-stage"><svg viewBox="0 0 700 398" aria-label="${links?'可動牽引模型':'獨立流源與有限載體'}" class="ig-flow-board" role="img"></svg><figcaption><span class="ig-flow-legend">${links?'實線：牽引作用　虛線：鬆索':'甲、乙：各自方向｜點線格：共同作用'}</span><span data-summary></span></figcaption></figure>
 <aside class="ig-flow-controls" aria-label="玩法操作"></aside></div>
 <div class="ig-flow-feedback" role="status" aria-live="polite"><strong>局內狀態</strong><span data-feedback></span></div>
 <footer class="ig-flow-footer"><button type="button" class="ig-flow-secondary" data-act="reset">重置試玩</button><p>參與型從進場即可完成，無成功門檻、不計分、不必等待演出。</p></footer>`;
 container.replaceChildren(root);
 const controls=root.querySelector('.ig-flow-controls'),svg=root.querySelector('svg'),feedback=root.querySelector('[data-feedback]'),summary=root.querySelector('[data-summary]');
 const sound=type=>{if(disposed)return;try{playSound?.(type);}catch{}};
 function stopTimer(){if(timer!==null){clearInterval(timer);timer=null;}}
 function redraw(){
  if(disposed)return;
  svg.innerHTML=links?linkSvg(state,n):flowSvg(state,n);
  feedback.textContent=state.status==='complete'?'已自由完成；不要求等待、對齊、沉積或指定結果。':state.feedback;
  summary.textContent=links?state.mode==='ears'?'共享 '+(state.left+state.right)+'／3':state.mode==='awning'?'左 '+state.left+'／右 '+state.right:'中索 '+state.center+'／3':'第 '+state.tick+'／'+state.maxTicks+' 拍 · 甲 '+state.remaining[0]+'／乙 '+state.remaining[1];
  const fin=root.querySelector('[data-act=finish]');fin.disabled=state.status==='complete';fin.textContent=state.status==='complete'?'已完成 ✓':'完成體驗 ✦';
  const active=state.status==='active';
  controls.querySelectorAll('button,input').forEach(el=>{el.disabled=!active;});
  if(links){
   controls.querySelectorAll('[data-range]').forEach(el=>{
    const k=el.dataset.range;
    el.value=k.startsWith('stop')?state.stops[Number(k.at(-1))]:state[k];
    const out=controls.querySelector('[data-out="'+k+'"]');if(out)out.textContent=el.value;
   });
   const lock=controls.querySelector('[data-act=lock]');if(lock){lock.textContent=state.lock?'解除支點固定':'扣住共用支點';lock.setAttribute('aria-pressed',String(state.lock));}
   controls.querySelectorAll('[data-guide]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.guide===state.guide)));
  }else{
   controls.querySelectorAll('[data-source-button]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.sourceButton)===state.selected)));
   controls.querySelectorAll('[data-dir]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.dir)===state.dirs[state.selected])));
   const anchor=controls.querySelector('[data-current-anchor]');if(anchor)anchor.textContent='錨點 '+(state.anchors[state.selected].x+1)+'／'+(state.anchors[state.selected].y+1);
   const play=controls.querySelector('[data-act=play]'),step=controls.querySelector('[data-act=step]');
   if(play){play.textContent=timer!==null?'暫停連續':'連續演示';play.disabled=!active||state.tick>=state.maxTicks;play.setAttribute('aria-pressed',String(timer!==null));}
   if(step)step.disabled=!active||state.tick>=state.maxTicks||timer!==null;
   const collect=controls.querySelector('[data-act=collect]');if(collect){collect.textContent=state.collect?'關閉接屑盤':'開啟接屑盤';collect.setAttribute('aria-pressed',String(state.collect));}
  }
 }
 function range(key,label,max){
 return `<label class="ig-flow-range"><span>${label} <output data-out="${key}">0</output>／${max}</span><input data-range="${key}" type="range" min="0" max="${max}" step="1" value="0" aria-label="${label}"></label>`;
 }
 if(links){
  controls.innerHTML='<p class="ig-flow-drag-note">可直接拖舞台的金色牽引柄，或使用下列滑桿。</p>'+ (state.mode==='ears'?`<h4>牽帶台</h4>${range('left','左耳牽量',3)}${range('right','右耳牽量',3)}<button type="button" class="ig-flow-secondary" data-act="lock">扣住共用支點</button><p>左右總量不可超過三格；滑桿退回即代表真實競用。</p>`:
   state.mode==='awning'?`<h4>導槽與連桿</h4><div class="ig-flow-dual"><button type="button" data-guide="opposite">⇄ 反向</button><button type="button" data-guide="same">→→ 同向</button></div>${range('left','左棚牽量',2)}${range('right','右棚牽量',2)}<p>先改導槽再拉任一端。另一端同步回饋，碰最早限位即停。</p>`:
   `<h4>紙偶扣孔</h4>${range('center','共中牽量',3)}${range('left','左側牽量',3)}${range('right','右側牽量',3)}${range('stop0','左固定扣',3)}${range('stop1','右固定扣',3)}<p>改扣不使節段跳動，下一次牽引才更新。</p>`);
 }else{
  controls.innerHTML=`<h4>雙流操控</h4><div class="ig-flow-dual"><button type="button" data-source-button="0">甲源 ◈</button><button type="button" data-source-button="1">乙源 ◇</button></div>
  <span class="ig-flow-label">箭向（只改選取源）</span><div class="ig-flow-quad">${DIRS.map((d,i)=>`<button type="button" data-dir="${i}" aria-label="改向${d.name}">${d.arrow}</button>`).join('')}</div>
  <span class="ig-flow-label" data-current-anchor></span><div class="ig-flow-quad">${DIRS.map((d,i)=>`<button type="button" data-move="${i}" aria-label="移錨向${d.name}">${d.arrow}</button>`).join('')}</div>
  <div class="ig-flow-dual"><button type="button" data-act="step">下一拍</button><button type="button" data-act="play">連續演示</button></div>
  ${state.mode==='wind'?'<div class="ig-flow-dual"><button type="button" data-act="collect">開啟接屑盤</button><button type="button" data-act="returnCrumbs">倒回碎屑</button></div>':''}
  <p>可直接單指拖源，也可用大箭鈕離散移動。兩源獨立、有限步數，無時間與音效要求。</p>`;
 }
 function releaseDrag(){if(drag!==null){const pid=drag.pid;drag=null;try{if(svg.hasPointerCapture(pid))svg.releasePointerCapture(pid);}catch{}}}
 function dispatch(action,withSound=false){
  if(disposed||state.status!=='active')return;
  state=reduce(state,action);
  if(state.status==='complete'){
   stopTimer();releaseDrag();if(!resultSent){resultSent=true;sound('success');onResult?.({success:true,status:'complete',kind:'participation',id,versionId,academyId});}
  }else{if(!links&&state.tick>=state.maxTicks)stopTimer();if(withSound)sound('interaction');}
  redraw();
 }
 function reset(){if(disposed)return;onReset();stopTimer();releaseDrag();resultSent=false;state=create();redraw();}
 const click=e=>{
  const b=e.target.closest('button');if(!b||!root.contains(b)||disposed)return;
  const a=b.dataset;
  if(a.act==='reset'){reset();return;}
  if(state.status!=='active')return;
  if(a.act==='finish'){dispatch({type:'finish'});return;}
  if(links){
   if(a.act==='lock')dispatch({type:'lock',value:!state.lock},true);
   if(a.guide)dispatch({type:'guide',value:a.guide},true);
   return;
  }
  if(a.sourceButton!==undefined){dispatch({type:'select',source:Number(a.sourceButton)});return;}
  if(a.dir!==undefined){dispatch({type:'turn',dir:Number(a.dir)},true);return;}
  if(a.move!==undefined){const p=state.anchors[state.selected],d=DIRS[Number(a.move)];dispatch({type:'anchor',x:p.x+d.x,y:p.y+d.y},true);return;}
  if(a.act==='step'){dispatch({type:'step'},true);return;}
  if(a.act==='play'){
   if(timer!==null){stopTimer();redraw();return;}
   if(state.tick<state.maxTicks){timer=setInterval(()=>dispatch({type:'step'}),610);redraw();}return;
  }
  if(a.act==='collect')dispatch({type:'collect',value:!state.collect},true);
  if(a.act==='returnCrumbs')dispatch({type:'returnCrumbs'},true);
 };
 const input=e=>{
  const k=e.target.dataset.range;if(!k||disposed||state.status!=='active')return;
  if(k.startsWith('stop'))dispatch({type:'stop',index:Number(k.at(-1)),value:Number(e.target.value)});
  else dispatch({type:'pull',side:k,value:Number(e.target.value)});
 };
 const viewPoint=e=>{
  const rect=svg.getBoundingClientRect();
  // Default SVG xMidYMid meet letterboxing accounted for.
  const scale=Math.min(rect.width/700,rect.height/398),padX=(rect.width-700*scale)/2,padY=(rect.height-398*scale)/2;
  return point(whole((e.clientX-rect.left-padX)/scale/84-94/84,0,W-1),whole((e.clientY-rect.top-padY)/scale/69-64/69,0,H-1));
 };
 const pointerDown=e=>{
  if(disposed||state.status!=='active'||drag!==null||e.button>0)return;
  if(links){const hit=e.target.closest('[data-link]');if(!hit)return;const side=hit.dataset.link;e.preventDefault();const r=svg.getBoundingClientRect(),scale=Math.min(r.width/700,r.height/398);drag={pid:e.pointerId,side,startX:e.clientX,startY:e.clientY,scale,initial:state[side],last:state[side]};try{svg.setPointerCapture(e.pointerId);}catch{}return;}
  const hit=e.target.closest('[data-source]');if(!hit)return;
  const source=Number(hit.dataset.source);e.preventDefault();
  drag={pid:e.pointerId,source};try{svg.setPointerCapture(e.pointerId);}catch{}
  dispatch({type:'select',source});
 };
 const pointerMove=e=>{
  if(!drag||e.pointerId!==drag.pid||disposed||state.status!=='active')return;
  if(links){const delta=state.mode==='awning'?(e.clientX-drag.startX)*(drag.side==='left'?-1:1):e.clientY-drag.startY;const value=whole(drag.initial+delta/(drag.scale*35),0,state.mode==='awning'?2:3);if(value!==drag.last){drag.last=value;dispatch({type:'pull',side:drag.side,value});}return;}
  const p=viewPoint(e);if(!same(p,state.anchors[drag.source]))dispatch({type:'anchor',source:drag.source,x:p.x,y:p.y});
 };
 const pointerUp=e=>{if(drag&&e.pointerId===drag.pid)releaseDrag();};
 const hidden=()=>{if(document.hidden){stopTimer();releaseDrag();redraw();}};
 root.addEventListener('click',click);root.addEventListener('input',input);
 svg.addEventListener('pointerdown',pointerDown);svg.addEventListener('pointermove',pointerMove);svg.addEventListener('pointerup',pointerUp);svg.addEventListener('pointercancel',pointerUp);svg.addEventListener('lostpointercapture',pointerUp);
 document.addEventListener('visibilitychange',hidden);
 redraw();
 return {reset,getState:()=>({...copy(state),playing:timer!==null}),dispose(){if(disposed)return;disposed=true;stopTimer();releaseDrag();root.removeEventListener('click',click);root.removeEventListener('input',input);svg.removeEventListener('pointerdown',pointerDown);svg.removeEventListener('pointermove',pointerMove);svg.removeEventListener('pointerup',pointerUp);svg.removeEventListener('pointercancel',pointerUp);svg.removeEventListener('lostpointercapture',pointerUp);document.removeEventListener('visibilitychange',hidden);root.remove();}};
}
const version=(id,name,dict)=>({id,name,themes:Object.entries(dict).filter(([,t])=>t.version===id).map(([academyId,t])=>({academyId,label:t.label}))});
export const games=[
 {id:'P10',name:'流場交會',versions:[version('P10-1','交界成形',flowThemes),version('P10-2','合流帶航',flowThemes)],mount:opts=>mountGame(opts,'P10')},
 {id:'P12',name:'牽線連動',versions:[version('P12-1','有限牽引量競用',linkThemes),version('P12-2','連桿與支點耦合',linkThemes)],mount:opts=>mountGame(opts,'P12')}
];
