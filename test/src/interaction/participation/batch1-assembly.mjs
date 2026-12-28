// P05/P04 representative legal research fixtures, not story or progression data.
// Rules are deterministic and DOM-independent; no puzzle solver or player save dependency.
const clone = x => JSON.parse(JSON.stringify(x));
const part=(id,label,symbol,description,requires={},excludes={})=>({id,label,symbol,description,requires,excludes});
const slot=(id,label,parts)=>({id,label,parts});
export const assemblyThemes={
  "P05-1:01":{label:"醜龍展拒絕領獎",kind:"dragon",academy:"數學學院",source:"01:RP5-1",description:"替展覽小龍換接一種身體部件，按試動觀察搖尾、展翼與滑行的不同。",slots:[slot("drive","背部插槽",[part("tail","彈簧尾","❧","左右搖尾，帶身體左右轉"),part("wing","幾何翼","◇","展翼，身體上下起伏"),part("skid","滑底","⟡","沿桌面平順前行")])]},
  "P05-1:20":{label:"花瓶暴走",kind:"vase",academy:"機械學院",source:"20:MP01",description:"替花瓶裝上底座，再選瓶梗高低；行走形式與擺幅會直接改變。",slots:[slot("drive","底座",[part("feet","碎步","♟","短距離踏步"),part("wheel","滾輪","⊙","快速沿桌滾動"),part("rock","搖擺座","∩","以重心左右晃動")]),slot("stem","瓶梗",[part("low","低瓶梗","˅","短臂，擺幅小"),part("high","高瓶梗","˄","長臂，擺幅較大")])]},
  "P05-2:40":{label:"給照相機一頂偏帽",kind:"camera",academy:"創世學院",source:"40:40P06",description:"圓接口可直裝圓罩；方罩須先加轉接環。拆除環會一併卸下依賴的方罩；觀察投影遮住哪些亮線。",slots:[slot("adapter","接口",[part("ring","圓轉方環","◉","把圓接口變成方接口")]),slot("hood","遮光罩",[part("circle","圓罩","◯","直裝圓接口",{}, {adapter:["ring"]}),part("square","方罩","▣","需圓轉方環", {adapter:["ring"]}),part("tilt","斜角方罩","◪","需圓轉方環；遮光偏左", {adapter:["ring"]})])]},
  "P05-2:32":{label:"請不要修好這扇門",kind:"door",academy:"音樂學院",source:"32:32P07",description:"換鉸鏈、碰片及吸響墊，拖開展覽門看震紋；深型鉸鏈才能安厚墊。薄墊與銅碰片互斥，拆件會即時改聲紋。",slots:[slot("hinge","鉸鏈",[part("flat","平鉸鏈","⟜","一般開度"),part("deep","深鉸鏈","⟝","擴大開度，可裝厚墊")]),slot("strike","碰片",[part("wood","木碰片","▰","短震紋",{hinge:["flat","deep"]}),part("brass","銅碰片","✦","長回響",{hinge:["flat","deep"]},{pad:["thin"]})]),slot("pad","吸響墊",[part("thin","薄柔墊","≈","僅相容木碰片；減弱聲紋",{strike:["wood"]},{strike:["brass"]}),part("thick","厚柔墊","≋","深鉸鏈及任一已裝碰片；消除大部分聲紋",{hinge:["deep"],strike:["wood","brass"]})])]}
};
const findPart=(theme,slotId,id)=>theme.slots.find(s=>s.id===slotId)?.parts.find(p=>p.id===id);
const requirements=(p,parts)=>Object.entries(p.requires).every(([k,ids])=>ids.includes(parts[k]))&&Object.entries(p.excludes).every(([k,ids])=>!ids.includes(parts[k]));
export function changePart(theme,parts,slotId,id){
  if(!theme.slots.some(s=>s.id===slotId))return {parts:{...parts},ok:false,removed:[],reason:"未知插槽"};
  const next={...parts};
  if(id===null)delete next[slotId];
  else {
    const p=findPart(theme,slotId,id);
    if(!p||!requirements(p,next))return {parts:{...parts},ok:false,removed:[],reason:"這個部件需要相容接口／插槽；先調整其他部件。"};
    next[slotId]=id;
  }
  // Remove only genuinely invalid dependents; a replacement may invalidate a downstream slot.
  const removed=[];let changed=true;
  while(changed){
    changed=false;
    for(const [s,pid] of Object.entries(next)){
      const p=findPart(theme,s,pid);
      if(!p||!requirements(p,next)){delete next[s];removed.push(s);changed=true;}
    }
  }
  return {parts:next,ok:true,removed,reason:removed.length?"依賴部件已同步卸下。":id===null?"部件已卸下。":"接合完成，可試動。"};
}
export function probeAssembly(theme,parts,control=50){
  const value=Math.max(0,Math.min(100,Number(control)||0));
  if(theme.kind==="dragon"){
    const mode=parts.drive??"none";
    return {mode,dx:mode==="skid"?150:mode==="tail"?72:mode==="wing"?100:0,dy:mode==="wing"?-45:0,swing:mode==="tail"?20:mode==="wing"?5:0};
  }
  if(theme.kind==="vase"){
    const mode=parts.drive??"none", high=parts.stem==="high";
    return {mode,dx:mode==="wheel"?170:mode==="feet"?86:mode==="rock"?24:0,dy:mode==="feet"?-12:0,swing:mode==="rock"?(high?25:13):mode==="feet"?(high?18:9):mode==="wheel"?(high?6:3):0,height:high?1.22:1};
  }
  if(theme.kind==="camera"){
    const offset=Math.round(value/25)-2,hood=parts.hood;
    // Rays at six discrete fixed positions. Hood's finite angular coverage actually blocks selected rays.
    const center=2.5+offset;
    const blocked=Array.from({length:6},(_,i)=>!!hood&&(hood==="circle"?Math.abs(i-center)<1.1:hood==="square"?Math.abs(i-center)<1.75:Math.abs(i-center+1.05)<1.85));
    return {mode:"light",offset,blocked,visible:blocked.filter(x=>!x).length};
  }
  const max=parts.hinge==="deep"?100:parts.hinge==="flat"?65:0;
  const angle=Math.round(value*max/100);
  const strike=parts.strike;
  const base=angle>=20&&strike==="brass"?10:angle>=20&&strike==="wood"?5:0;
  const amplitude=parts.pad==="thick"?Math.round(base*.18):parts.pad==="thin"?Math.round(base*.42):base;
  return {mode:"door",angle,amplitude,decay:amplitude===0?0:strike==="brass"?Math.ceil(amplitude*1.5):amplitude,limit:max};
}
const action=(id,label,actor=null)=>({id,label,actor});
const paradeActors=["兔子","鵲鳥","小熊"];
const puppets=["方框","紙鶴","燈偶"];
export const stageThemes={
  "P04-1:01":{label:"陛下今天是兔子嗎",kind:"parade",academy:"數學學院",source:"01:RP4-1",description:"逐拍安排主角與動作。冠章真正交給另一位，後續持冠者才能引導儀隊或拋紙花。",tracks:["遊行隊"],beats:6,actions:paradeActors.flatMap((a,i)=>[action("take:"+i,a+"接冠",i),action("bow:"+i,a+"鞠躬",i),action("confetti:"+i,a+"拋紙花",i)])},
  "P04-1:20":{label:"退役道具最後一次合演",kind:"puppet",academy:"機械學院",source:"20:MP06",description:"安排展開、遮幕、接棒；已開啟的框遮蔽舞台直到收起，接棒後才能將燈偶移至可用位置。",tracks:["道具隊"],beats:6,actions:puppets.flatMap((a,i)=>[action("take:"+i,a+"接棒",i),action("open:"+i,a+"展框",i),action("hide:"+i,a+"穿幕",i),action("close:"+i,a+"收框",i)])},
  "P04-2:03":{label:"趕路嶺影子先走秀",kind:"tea",academy:"時間學院",source:"03:P05",description:"影子及本尊雙軌排演，共用一張椅及茶杯；影子軌優先處理同拍爭用，杯與座位會保留到下一拍。",tracks:["先行影子","遲到本尊"],beats:6,actions:[action("sit","佔位"),action("tea","取茶"),action("offer","遞茶"),action("drink","啜飲"),action("leave","離座"),action("wave","揮手")]},
  "P04-2:40":{label:"誰把山上婚禮的傘排歪了",kind:"umbrella",academy:"創世學院",source:"40:40P27",description:"雙軌可分別轉動三把傘；同拍爭用同一把傘時左軌優先。傘面會保留朝向，四個雨滴位置逐拍變動，不需全部遮住。",tracks:["左側傘手","右側傘手"],beats:6,actions:[0,1,2].flatMap((i)=>[-1,0,1].map(a=>action("turn:"+i+":"+a,["紅傘","藍傘","金傘"][i]+(["向左","朝中","向右"][a+1]),i)))}
};
export function initialStage(theme) {
  return {beat:0,holder:null,pose:[0,0,0],cover:false,seat:null,cup:null,sips:0,confetti:0,umbrella:[0,0,0],notes:[]};
}
const rainAt=beat=>[0,1,2,3].map((_,i)=>50+i*170+((beat*17+i*13)%54)-25);
export function umbrellaCoverage(state){
  const centers=[145,320,495].map((x,i)=>x+state.umbrella[i]*56);
  return rainAt(state.beat).map(x=>centers.some(y=>Math.abs(x-y)<=74));
}
export function advanceStage(theme,previous,commands){
  if(previous.beat>=theme.beats)return previous;
  const state=clone(previous), notes=[],claimed=new Set();
  for(let track=0;track<theme.tracks.length;track++){
    const id=commands?.[track];if(!id)continue;
    if(!theme.actions.some(a=>a.id===id)){notes.push("無效動作");continue;}
    const [type,a,b]=id.split(":"), actor=Number(a);
    if(theme.kind==="parade"){
      if(type==="take"){state.holder=actor;notes.push(paradeActors[actor]+"接過冠章。");}
      else if(state.holder!==actor){notes.push(paradeActors[actor]+"尚未持冠，先不發令。");}
      else if(type==="confetti"){state.confetti++;state.pose[actor]+=1;notes.push(paradeActors[actor]+"拋紙花，儀隊跟隨！");}
      else{state.pose[actor]+=1;notes.push(paradeActors[actor]+"鞠躬，儀隊轉向。");}
    }else if(theme.kind==="puppet"){
      if(type==="take"){state.holder=actor;notes.push(puppets[actor]+"接棒。");}
      else if(type==="open"){state.cover=true;state.pose[actor]=1;notes.push(puppets[actor]+"展開框；後續中央被遮。");}
      else if(type==="close"){state.cover=false;state.pose[actor]=0;notes.push("收框，中央再次可用。");}
      else if(state.holder!==actor)notes.push(puppets[actor]+"未接棒，留在原位。");
      else {state.pose[actor]=state.cover?-1:2;notes.push(state.cover?"中央有框，改由側邊穿幕。":"中央無遮擋，穿幕成功。");}
    }else if(theme.kind==="tea"){
      const role=theme.tracks[track], other=1-track;
      if(type==="sit"){if(state.seat===null||state.seat===track){state.seat=track;notes.push(role+"在椅上佔位。");}else notes.push(role+"發現椅上有人，改站旁邊。");}
      else if(type==="tea"){if(state.cup===null||state.cup===track){state.cup=track;notes.push(role+"拿到茶杯。");}else notes.push(role+"沒有空茶杯。");}
      else if(type==="offer"){if(state.cup===track){state.cup=other;notes.push(role+"把杯交給另一軌。");}else notes.push(role+"手上沒有杯。");}
      else if(type==="drink"){if(state.cup===track){state.sips++;notes.push(role+"喝了一口。");}else notes.push(role+"只有空手，不能喝茶。");}
      else if(type==="leave"){if(state.seat===track){state.seat=null;notes.push(role+"讓出椅子。");}else notes.push(role+"仍站在旁邊。");}
      else notes.push(role+"熱情揮手。");
    }else{
      if(claimed.has(actor)){notes.push(theme.tracks[track]+"這拍未轉傘（左軌已動同一把）。");continue;}
      claimed.add(actor);state.umbrella[actor]=Number(b);notes.push(theme.tracks[track]+"調整"+["紅傘","藍傘","金傘"][actor]+"。");
    }
  }
  state.beat++;state.notes=notes.length?notes:["這一拍保留既有狀態。"];
  return state;
}

const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let seq=0;
const star=(x,y,r=5,fill="#f4d78c")=>`<path d="M${x} ${y-r} l${r*.3} ${r*.7} ${r*.7} ${r*.3} -${r*.7} ${r*.3} -${r*.3} ${r*.7} -${r*.3} -${r*.7} -${r*.7} -${r*.3} ${r*.7} -${r*.3}z" fill="${fill}"/>`;
const orbits=Array.from({length:13},(_,i)=>star(35+(i*47)%575,23+(i*29)%110,2+(i%3),"#ffecc8")).join("");
function backdrop(kind,uid){
  const id=uid, rain=kind==="umbrella", tea=kind==="tea", puppet=kind==="puppet";
  const color=rain?"#506d89":tea?"#754e54":puppet?"#383b56":"#384c65";
  return `<defs><linearGradient id="${id}-bg" x2=".8" y2="1"><stop stop-color="${color}"/><stop offset="1" stop-color="#141c31"/></linearGradient><linearGradient id="${id}-floor" x2="0" y2="1"><stop stop-color="#aa8060"/><stop offset="1" stop-color="#4e3545"/></linearGradient><linearGradient id="${id}-gold"><stop stop-color="#f3cb79"/><stop offset="1" stop-color="#a76e42"/></linearGradient><linearGradient id="${id}-jade" x2=".8" y2="1"><stop stop-color="#bde0d7"/><stop offset=".45" stop-color="#80aeb5"/><stop offset="1" stop-color="#4b7181"/></linearGradient><linearGradient id="${id}-ceramic" x2=".9" y2="1"><stop stop-color="#f4ddac"/><stop offset=".45" stop-color="#c7ad85"/><stop offset="1" stop-color="#8d7271"/></linearGradient><linearGradient id="${id}-wood" x2="1" y2=".7"><stop stop-color="#cfb18f"/><stop offset=".42" stop-color="#a17f6d"/><stop offset="1" stop-color="#745563"/></linearGradient><radialGradient id="${id}-light"><stop stop-color="#ffefca" stop-opacity=".3"/><stop offset="1" stop-color="#ffefca" stop-opacity="0"/></radialGradient></defs>
    <rect width="640" height="280" rx="18" fill="url(#${id}-bg)" opacity=".48"/><ellipse cx="320" cy="65" rx="220" ry="180" fill="url(#${id}-light)"/>
    <g opacity=".55">${orbits}</g>
    <path d="M18 188V67 Q18 19 63 19H577Q622 19 622 67V188" stroke="#e4b96c" stroke-width="2" fill="none" opacity=".6"/>
    <g fill="#1a2638" stroke="#9f8b76" stroke-width="1.5" opacity=".18">${[50,138,226,414,502,590].map(x=>`<path d="M${x-20} 176V94Q${x} 56 ${x+20} 94V176z"/><path d="M${x} 74v101"/>`).join("")}</g>
    <path d="M0 192Q320 170 640 192V280H0Z" fill="url(#${id}-floor)"/><path d="M0 212Q320 193 640 212" fill="none" stroke="#e0b678" stroke-width="2" opacity=".65"/>
    <path d="M0 248H640M38 280L236 209M604 280L404 209" stroke="#f2c482" opacity=".15"/>
    <g fill="#d79b62" stroke="#5f3041" stroke-width="2"><path d="M0 0h33v178l-16 30-17-11z"/><path d="M640 0h-33v178l16 30 17-11z"/></g><path d="M25 0q125 36 295 13Q490 36 615 0" fill="none" stroke="#d6ad6f" stroke-width="3" opacity=".75"/>
    <path d="M0 266H640" stroke="#d6ad6f" opacity=".65"/>`;
}
const tag=(x,y,label)=>`<g transform="translate(${x} ${y})"><rect x="-69" y="-13" width="138" height="23" rx="11" fill="#151e30" stroke="#c6a36d" stroke-opacity=".8"/><text text-anchor="middle" y="3" fill="#fbe6bc" font-size="13">${esc(label)}</text></g>`;
function dragon(uid,mode){
  return `<g stroke="#253d4a" stroke-width="2.5" stroke-linejoin="round"><ellipse cx="0" cy="31" rx="68" ry="10" fill="#22283a" opacity=".35" stroke="none"/>
    <path d="M-49 7q-3 20 10 20h15l8-21M24 8q-3 18 9 19h14l5-22" fill="#8abfbd"/><path d="M-48 5Q-65-37 -11-45L37-32Q66-15 52 10Q11 40-48 5Z" fill="url(#${uid}-jade)"/>
    <path d="M-44-3Q-6 1 38-13L45 8Q10 33-44-3Z" fill="#c9dcb7"/>
    <path d="M2-38L10-59 23-39 34-52 43-30" fill="#e0b17e"/><path d="M44-31Q61-57 79-42Q93-22 82-11Q59-7 44-31Z" fill="#8dc9bf"/>
    <path d="M71-43l4-13 10 14" fill="#f0ce9c"/><circle cx="76" cy="-31" r="7" fill="#fff1c7"/><circle cx="78" cy="-31" r="3.4" fill="#14243a"/><path d="M78-16q8-4 11 1" fill="none"/><path d="M-20-34l10 15-18 8M10-38l11 12-12 10M27-20l-13 10 16 6" fill="none" stroke="#608a92"/>
    ${mode==="tail"?`<g><path d="M-43-4Q-82-2-87-21t-24-31q-12 16 6 42t62 20" fill="#d49389"/><path d="M-101-48l14-12-3 24" fill="#e7c189"/><animateTransform attributeName="transform" type="rotate" values="0 -43 -4;20 -43 -4;-20 -43 -4;0 -43 -4" dur=".8s" repeatCount="3"/></g>`:mode==="wing"?`<g><path d="M-12-29Q-41-76 -68-68l8 30 20 3 17 18z" fill="#d8c18c"/><path d="M-61-61l19 26m-5-15 24 22" fill="none" stroke="#ad7e71"/><animateTransform attributeName="transform" type="rotate" values="0 -12 -29;-18 -12 -29;18 -12 -29;0 -12 -29" dur=".6s" repeatCount="4"/></g>`:mode==="skid"?`<rect x="-51" y="22" width="110" height="13" rx="6" fill="#d8ae77"/>`: `<circle cx="-48" cy="-8" r="8" fill="#2c4c58" stroke="#c5d4c1" stroke-dasharray="3 3"/>`}
    <path d="M-21 4l12-11 12 11-12 10z" fill="url(#${uid}-gold)"/><circle cx="-9" cy="4" r="3" fill="#f6f0cc"/></g>`;
}
function vase(uid,mode,height){
  const h=height===1.22?14:0;
  return `<g stroke="#423946" stroke-width="2.6" stroke-linejoin="round"><ellipse cx="0" cy="34" rx="51" ry="9" fill="#1e2531" opacity=".4" stroke="none"/><path d="M-42 9Q-55-38-20-39h40Q55-38 42 9Q31 29 0 27Q-31 29-42 9Z" fill="url(#${uid}-ceramic)"/>
    <path d="M-38-13q38 20 76 0M-32 8q32 11 64 0" stroke="#588e9a" stroke-width="7" fill="none"/><path d="M-6-32l15 17-15 14-15-14Z" fill="#7c949f"/><ellipse cx="0" cy="-40" rx="22" ry="8" fill="#b38b65"/><ellipse cx="0" cy="-40" rx="15" ry="4" fill="#514254"/>
    <path d="M0-39Q-8-${65+h} 3-${80+h}M3-${80+h}q20-13 30-3-10 14-30 3M-2-${65+h}q-22-15-31-3 17 9 31 3" fill="#82bf9f" stroke="#426d73" stroke-width="4"/>
    ${mode==="feet"?`<path d="M-30 23v12l-14 5h22l10-9M30 23v12l14 5H22l-10-9" fill="#b7b0a0"/>`:mode==="wheel"?`<g fill="#7e8798" stroke="#d5b16c"><circle cx="-25" cy="29" r="12"/><circle cx="25" cy="29" r="12"/><path d="M-33 29h16m-8-8v16m42-8h16m-8-8v16" stroke="#414c61"/></g>`:mode==="rock"?`<path d="M-50 26Q0 62 50 26L39 19Q0 45-39 19Z" fill="#ae755d"/>`:`<path d="M-25 25h50" stroke="#ebd6a0" stroke-dasharray="3 4"/>`}
    <path d="M-31-8q4-11 12-13" fill="none" stroke="#e6d7af" stroke-width="4" stroke-linecap="round"/></g>`;
}
function assemblySvg(theme,parts,probe,uid,active){
  let content=backdrop(theme.kind,uid);
  if(theme.kind==="dragon"||theme.kind==="vase"){
    const startX=150,startY=155;
    const dx=probe.dx??0,dy=probe.dy??0,mode=probe.mode??"none",swing=probe.swing??0;
    const path=mode==="tail"?`M0 0q28-12 36 0t36 0`:mode==="wing"?`M0 0q28-50 50-17t50 0`:mode==="feet"?`M0 0q14-12 22 0t22 0t22 0t20 0`:mode==="rock"?`M0 0q12 0 24 0`:`M0 0l${dx} ${dy}`;
    content+=`<g transform="translate(${startX} ${startY})"><path d="${path}" fill="none" stroke="#eac97f" stroke-dasharray="4 7" stroke-width="3" opacity=".7"/><g>${active&&dx?`<animateMotion path="${path}" dur="1.8s" fill="freeze"/>`:""}<g>${active&&swing?`<animateTransform attributeName="transform" type="rotate" values="0;${swing};-${swing};0" dur=".7s" repeatCount="2" fill="freeze"/>`:""}${theme.kind==="dragon"?dragon(uid,mode):vase(uid,mode,probe.height)}</g></g></g>`;
    content+=tag(438,118,dx?"行進 "+dx+" ・擺幅 "+swing+"°":"等待裝上驅動部件")+tag(438,151,dy?"上下運動 "+Math.abs(dy):"桌面移動");
  }else if(theme.kind==="camera"){
    const blocked=probe.blocked,offset=probe.offset;
    content+=`<g transform="translate(152 141)" stroke="#50434e" stroke-width="3"><ellipse cy="52" rx="88" ry="12" fill="#1c2635" opacity=".4" stroke="none"/><path d="M-62-37h104l23 18v58H-62z" fill="#b2a294"/><rect x="-66" y="-28" width="123" height="58" rx="8" fill="url(#${uid}-wood)"/><path d="M-57-29h37v18h-37z" fill="#d1b78a"/><path d="M-50 36l-25 24m103-24 27 24" stroke="#d3bc92" stroke-width="8" stroke-linecap="round"/><circle cx="35" cy="0" r="31" fill="#716a77"/><circle cx="35" cy="0" r="23" fill="#343e55" stroke="#e5c58a"/><circle cx="35" cy="0" r="13" fill="#72b6b6"/><ellipse cx="30" cy="-6" rx="7" ry="4" fill="#dff2d4" stroke="none"/><path d="M66-24l14 5v38l-14 5z" fill="#b7b3a5"/>${parts.adapter?`<rect x="78" y="-24" width="16" height="48" rx="3" fill="#d9b875"/>`:""}${parts.hood?`<path d="M96-22L${119+offset*2} ${-30+offset*6}V${30+offset*6}L96 22Z" fill="#8794a4" stroke="#e9c58a"/>`:""}</g>`;
    content+=`<g>${blocked.map((b,i)=>`<path d="M${240+(parts.hood?26:0)} ${141+offset*3} L546 ${55+i*29}" stroke="${b?"#6e8295":"#f9d589"}" stroke-width="${b?1.5:3}" opacity="${b?.38:.85}" stroke-dasharray="${b?"5 6":"none"}"/><circle cx="547" cy="${55+i*29}" r="9" fill="${b?"#52627b":"#ffe3a1"}" stroke="#b79e7a"/>`).join("")}</g>`;
    // Model counts exactly the six visible targets drawn above.
    content+=tag(441,249,"遮住 "+blocked.filter(Boolean).length+"／6 條亮線");
  }else{
    const a=probe.angle,amp=probe.amplitude;
    content+=`<g transform="translate(130 57)"><path d="M0 192V25q0-24 26-24h150q26 0 26 24v167" fill="none" stroke="#d4af77" stroke-width="12"/><path d="M24 188V31Q24 15 42 15h128v173z" fill="#3c4156" stroke="#b39776" stroke-width="3"/><path d="M26 30L${26+144*Math.cos(a*Math.PI/200)} ${30+45*Math.sin(a*Math.PI/100)}V${188-22*Math.sin(a*Math.PI/100)}L26 188Z" fill="url(#${uid}-wood)" stroke="#efc896" stroke-width="3"/><path d="M34 42l${122*Math.cos(a*Math.PI/200)} 20m-5 84l-${108*Math.cos(a*Math.PI/200)} 15" fill="none" stroke="#c79b7b" stroke-width="4"/><circle cx="${26+124*Math.cos(a*Math.PI/200)}" cy="112" r="7" fill="#e9bb73"/>${parts.pad?`<rect x="168" y="81" width="19" height="43" rx="5" fill="#a2c0b9"/>`:""}</g><g fill="none" stroke="#eac47c" stroke-width="2">${Array.from({length:amp},(_,i)=>`<ellipse cx="415" cy="142" rx="${15+i*9}" ry="${12+i*7}" opacity="${1-i/Math.max(1,amp)}">${active?`<animate attributeName="opacity" values="0;${1-i/Math.max(1,amp)};0" dur="${Math.max(.35,probe.decay*.12)}s"/>`:""}</ellipse>`).join("")}</g>`;
    content+=tag(437,231,"開度 "+a+"° ・震紋 "+amp+"級")+tag(437,257,"回響 "+probe.decay+"級");
  }
  return `<svg viewBox="0 0 640 280" role="img" aria-label="${esc(theme.label)}的實際試作結果">${content}</svg>`;
}
const character=(x,y,color,shape,label,uid)=>`<g transform="translate(${x} ${y})"><ellipse cx="0" cy="32" rx="38" ry="8" fill="#202638" opacity=".4"/><path d="M-27 26Q-34 0-15-8h30Q34 0 27 26Z" fill="${color}" stroke="#3d4357" stroke-width="2"/><path d="M-22 24l-8 6m52-6 8 6" stroke="#e7bf88" stroke-width="8" stroke-linecap="round"/>${shape===0?`<path d="M-15-32q-14-50 0-38l11 34M10-35q9-44 21-30l-6 35" fill="#e9c6ac" stroke="#795c61" stroke-width="3"/>`:shape===1?`<path d="M-21-28L-31-52-6-42l28-8 6 26" fill="#d5b4b4" stroke="#654656" stroke-width="2"/>`:`<circle cx="-23" cy="-35" r="12" fill="#c9a584"/><circle cx="23" cy="-35" r="12" fill="#c9a584"/>`}<ellipse cy="-21" rx="26" ry="25" fill="#e8c9ae" stroke="#795c61" stroke-width="2"/><path d="M-15-21v5m29-5v5" stroke="#2b354c" stroke-width="4" stroke-linecap="round"/><path d="M-5-10q5 5 10 0" fill="none" stroke="#9c6e6b" stroke-width="2"/><path d="M-26-25Q-14-50 26-29" fill="none" stroke="#ad927d" stroke-width="5"/><path d="M-18 6L0 21 18 6" fill="none" stroke="#efd69b" stroke-width="3"/><text x="0" y="54" text-anchor="middle" font-size="15" fill="#ffe8be">${esc(label)}</text></g>`;
function stageSvg(theme,state,uid){
  let content=backdrop(theme.kind,uid);
  if(theme.kind==="parade"){
    content+=paradeActors.map((name,i)=>character(145+i*175+(state.holder===i?18:0),166-(state.pose[i]%2)*8,["#688da2","#b78692","#a78f66"][i],i,name,uid)+(state.holder===i?`<g transform="translate(${163+i*175} 79)"><path d="M-19 5L-24-14-8-5 0-20 9-5 24-14 18 5Z" fill="url(#${uid}-gold)" stroke="#fff0b7" stroke-width="2"/></g>`:"")).join("");
    if(state.confetti)content+=Array.from({length:Math.min(state.confetti,3)*11},(_,i)=>star(77+i*31%492,40+i*17%75,4,["#f2d477","#c5dba8","#e3ab9f"][i%3])).join("");
    content+=tag(320,260,state.holder===null?"冠章尚未交付":paradeActors[state.holder]+"持冠引導遊行");
  }else if(theme.kind==="puppet"){
    content+=`<g stroke="#8e7581" stroke-width="1.5" opacity=".65"><path d="M125 20V140m195-120v120m195-120v120"/></g>`;
    content+=puppets.map((name,i)=>{const x=140+180*i+(state.pose[i]===-1?-35:state.pose[i]===2?40:0);return `<g transform="translate(${x} 158)" stroke="#dbc38a" stroke-width="3" stroke-linejoin="round"><ellipse cy="45" rx="43" ry="7" fill="#25263a" stroke="none"/>${i===0?`<path d="M-46-50H46V35H-46zM-29-32V17H29V-32Z" fill="#ba865a" fill-rule="evenodd"/><path d="M-45-50l15 17m75-17L29-33m16 68L29 17m-74 18l16-18" stroke="#f2ce91"/>`:i===1?`<path d="M-55 2L-12-14 5-47 13-11 57 9 16 16 2 35-9 14-32 23Z" fill="#cbd8c0"/><path d="M-12-14L2 35 13-11" stroke="#738b91"/>`:`<rect x="-26" y="-44" width="52" height="73" rx="16" fill="#dbad71"/><path d="M-23-39h46m-46 60h46m-12-60v60m24-60v60" stroke="#745361" stroke-width="4"/><path d="M0 30v15" stroke="#d99782"/>`}${state.holder===i?`<rect x="-27" y="-65" width="54" height="7" rx="4" fill="#fff0b2"/>`:""}<text y="65" font-size="15" text-anchor="middle" fill="#ffe8be" stroke="none">${name}</text></g>`}).join("");
    if(state.cover)content+=`<path d="M266 75H374V205H266Z" fill="#94798b" opacity=".5" stroke="#f1c28c" stroke-width="5" stroke-dasharray="8 4"/><text x="320" y="104" font-size="15" fill="#f5e3ad" text-anchor="middle">中央遮幕</text>`;
    content+=tag(320,260,state.holder===null?"接棒尚未開始":puppets[state.holder]+"持棒");
  }else if(theme.kind==="tea"){
    content+=`<g fill="#b79076" stroke="#573f50" stroke-width="3"><path d="M270 150h96v19h-96zM280 168l-7 42h9l12-42M356 168l12 42h9l-7-42"/><path d="M290 122q30-15 60 0v26h-60z" fill="#bd8d70"/><path d="M90 165h110v13H90zM102 177v33m84-33v33" stroke="#c6ab83"/><path d="M489 165h63v12h-63zM500 177v33m42-33v33" stroke="#c6ab83"/></g>`;
    const px=[state.seat===0?300:150,state.seat===1?340:490];
    content+=character(px[0],state.seat===0?134:167,"#7482b3",0,"先行影子",uid)+character(px[1],state.seat===1?134:167,"#c18c83",0,"遲到本尊",uid);
    const cupX=state.cup===null?320:px[state.cup]+32;
    content+=`<g transform="translate(${cupX} ${state.cup===null?134:149})" stroke="#714849" stroke-width="2"><path d="M-14-11h28l-4 20h-20Z" fill="#e8cc93"/><path d="M13-8q15-3 10 9-4 5-10 3" fill="none"/><ellipse cy="-11" rx="14" ry="4" fill="#b77954"/></g>`;
    content+=tag(320,264,"已啜飲 "+state.sips+" 口，唯一茶杯");
  }else{
    const rain=rainAt(state.beat);
    const flags=umbrellaCoverage(state);
    const centers=[145,320,495];
    // Exact finite ground-projection intervals used by umbrellaCoverage.
    content+=centers.map((x,i)=>`<rect x="${x+state.umbrella[i]*56-74}" y="217" width="148" height="32" rx="12" fill="#f3d490" opacity=".18" stroke="#f3d490" stroke-dasharray="4 4"/>`).join("");
    for(let i=0;i<3;i++){
      const angle=state.umbrella[i]*24,color=["#bd7f80","#789fb4","#d5ad65"][i];
      content+=`<g transform="translate(${centers[i]} 176)" stroke="#4a4157" stroke-width="2.5"><ellipse cy="37" rx="38" ry="7" fill="#273042" opacity=".4" stroke="none"/><rect x="-24" y="12" width="48" height="22" rx="5" fill="#b7a18e"/><path d="M0 20V-12" stroke="#e1bf82" stroke-width="7"/><g transform="rotate(${angle} 0 -8)"><path d="M0-8v-58" stroke="#e2c392" stroke-width="5"/><path d="M-83-49Q-75-105 0-108Q75-105 83-49q-20-13-40 0-21-13-43 0-22-13-43 0-20-13-40 0Z" fill="${color}" stroke="#f0d5a2" stroke-width="2.5"/><path d="M0-106Q-42-90-43-49M0-106Q42-90 43-49M0-106v57" stroke="#e6d1ae" stroke-width="1.5" fill="none"/></g></g>`;
    }
    content+=rain.map((x,i)=>`<g><path d="M${x} 33v${flags[i]?52:186}" stroke="${flags[i]?"#e2c78e":"#a5c9db"}" stroke-width="3" stroke-dasharray="8 7" opacity=".9"/><path d="M${x-6} 229q6-16 12 0 0 10-6 10t-6-10" fill="${flags[i]?"#ecd9ac":"#64bce0"}"/><text x="${x}" y="257" text-anchor="middle" font-size="14" fill="#ffe8be">${flags[i]?"遮住":"淋到"}</text></g>`).join("");
  }
  return `<svg viewBox="0 0 640 280" role="img" aria-label="${esc(theme.label)}第${state.beat}拍實際舞台">${content}</svg>`;
}
const mk=(tag,attrs={},html="")=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs)){if(k==="class")e.className=v;else if(k==="type")e.type=v;else e.setAttribute(k,v);}if(html)e.innerHTML=html;return e;};
function btn(label,onClick,attrs={}){const b=mk("button",{type:"button",...attrs},esc(label));b.addEventListener("click",onClick);return b;}
const sceneBySource={"01:RP5-1":"01-01","20:MP01":"20-03","40:40P06":"40-02","32:32P07":"32-03","01:RP4-1":"01-01","20:MP06":"20-02","03:P05":"03-02","40:40P27":"40-03"};
function setup(container,theme,onResult,playSound,assetURL){
  const root=mk("section",{class:"ig-assembly","data-assembly-theme":theme.kind});
  const header=mk("header",{class:"ia-header"},`<div><p class="ia-kicker">${esc(theme.academy)}・參與型</p><h3>${esc(theme.label)}</h3></div>`);
  const desc=mk("p",{class:"ia-description"},esc(theme.description));
  const stage=mk("div",{class:"ia-stage"});
  const scene=sceneBySource[theme.source];const path="assets/backgrounds/"+scene.slice(0,2)+"/"+scene+".webp";
  const url=assetURL?assetURL(path):new URL("../../../"+path,import.meta.url).href;
  stage.style.backgroundImage="linear-gradient(90deg,#1a294d70,#24365338,#1a294d70),url("+JSON.stringify(url)+")";
  const live=mk("p",{class:"ia-feedback",role:"status","aria-live":"polite"},"隨意探索，現在就可以完成。");
  const board=mk("div",{class:"ia-controls"});
  const foot=mk("div",{class:"ia-foot"});
  root.append(header,desc,stage,live,foot,board);container.append(root);
  let finished=false,disposed=false;const uid="igass"+(++seq);
  const snd=id=>{try{playSound?.(id);}catch{}};
  const notify=msg=>{live.textContent=msg;};
  const finish=()=>{if(finished||disposed)return false;finished=true;snd("success");notify("已完成體驗。");onResult?.({success:true,outcome:"completed",status:"completed",reason:"自由完成",completed:true});return true;};
  return {root,stage,live,board,foot,uid,snd,notify,finish,get finished(){return finished;},get disposed(){return disposed;},resetFlags(){finished=false;},dispose(){disposed=true;root.remove();}};
}
function mountAssembly({container,versionId,academyId,onResult,playSound,assetURL,onReset=()=>{}}){
  const theme=assemblyThemes[versionId+":"+academyId];if(!theme)throw Error("未登記的P05原型版本／學院");
  const ui=setup(container,theme,onResult,playSound,assetURL);let parts={},control=50,trial=false;
  let slotsEl=mk("div",{class:"ia-slots"}),tools=mk("div",{class:"ia-toolbar"});ui.board.append(slotsEl,tools);
  const renderStage=()=>{ui.stage.innerHTML=assemblySvg(theme,parts,probeAssembly(theme,parts,control),ui.uid,trial);};
  const renderSlots=()=>{slotsEl.replaceChildren();for(const slot of theme.slots){
    const group=mk("section",{class:"ia-slot"}), title=mk("div",{class:"ia-slot-heading"},`<strong>${esc(slot.label)}</strong><span>${esc(findPart(theme,slot.id,parts[slot.id])?.label??"空槽")}</span>`);
    const row=mk("div",{class:"ia-parts"});
    group.append(title,row);
    for(const p of slot.parts){
      const b=btn(p.label,()=>{if(ui.finished||ui.disposed)return;const out=changePart(theme,parts,slot.id,p.id);if(out.ok){parts=out.parts;ui.snd("interaction");}trial=false;ui.notify(out.reason+" "+(out.ok?p.description:""));renderSlots();renderStage();},{title:p.description,"aria-pressed":String(parts[slot.id]===p.id),"data-part":p.id,class:"ia-part"});
      b.innerHTML=`<span class="ia-sigil" aria-hidden="true">${p.symbol}</span>${esc(p.label)}`;
      if(!requirements(p,parts))b.dataset.incompatible="true";
      row.append(b);
    }
    if(parts[slot.id])row.append(btn("卸下",()=>{if(ui.finished||ui.disposed)return;const out=changePart(theme,parts,slot.id,null);parts=out.parts;trial=false;ui.notify(out.reason);renderSlots();renderStage();},{class:"ia-remove","data-remove":slot.id}));
    slotsEl.append(group);
  }};
  const run=()=>{if(ui.finished||ui.disposed)return;trial=true;renderStage();ui.snd("interaction");ui.notify(theme.kind==="camera"?"實際投影已更新。":theme.kind==="door"?"門已轉動，震紋依組件變化。":"部件驅動試作中。");};
  const trialBtn=btn(theme.kind==="camera"?"投光試作":theme.kind==="door"?"試開門":"試動",run,{class:"ia-primary","data-trial":"1"});tools.append(trialBtn);
  let input;
  if(theme.kind==="door"||theme.kind==="camera"){const label=mk("label",{class:"ia-range"},theme.kind==="door"?"開門幅度":"相機方向");input=mk("input",{type:"range",min:"0",max:"100",step:"25",value:"50","aria-label":theme.kind==="door"?"開門幅度":"相機方向"});label.append(input);input.addEventListener("input",()=>{if(ui.finished||ui.disposed)return;control=Number(input.value);trial=false;renderStage();});tools.append(label);}
  const complete=btn("完成",()=>{if(ui.finish()){trial=false;renderStage();}}, {class:"ia-primary","data-complete":"1"});
  const reset=()=>{if(ui.disposed)return;onReset();parts={};control=50;trial=false;ui.resetFlags();if(input)input.value="50";renderSlots();renderStage();ui.notify("已回到原始裝置，可以自由探索。");};
  ui.foot.append(complete,btn("重新開始",reset,{class:"ia-reset"}));renderSlots();renderStage();
  return {dispose:()=>ui.dispose(),reset,getState:()=>({parts:clone(parts),control,probe:probeAssembly(theme,parts,control),finished:ui.finished,disposed:ui.disposed})};
}
function mountStage({container,versionId,academyId,onResult,playSound,assetURL,onReset=()=>{}}){
  const theme=stageThemes[versionId+":"+academyId];if(!theme)throw Error("未登記的P04原型版本／學院");
  const ui=setup(container,theme,onResult,playSound,assetURL);
  let state=initialStage(theme),plan=Array.from({length:theme.beats},()=>Array(theme.tracks.length).fill(null)),selection={beat:0,track:0},timer=null;
  const timeline=mk("div",{class:"ia-timeline"}),actions=mk("div",{class:"ia-actions"}),toolbar=mk("div",{class:"ia-toolbar"});
  ui.board.append(timeline,actions,toolbar);
  const render=()=>{ui.stage.innerHTML=stageSvg(theme,state,ui.uid);timeline.replaceChildren();
    const info=mk("p",{class:"ia-beat"});info.textContent="已演 "+state.beat+"／"+theme.beats+" 拍；選一個未來拍槽安排動作。";timeline.append(info);
    for(let t=0;t<theme.tracks.length;t++){
      const row=mk("div",{class:"ia-track"}), label=mk("strong",{},esc(theme.tracks[t]));row.append(label);
      const cells=mk("div",{class:"ia-cells"});
      for(let b=0;b<theme.beats;b++){
        const id=plan[b][t],label=theme.actions.find(a=>a.id===id)?.label??"安排";
        const c=btn((b+1)+"・"+label,()=>{if(ui.finished||ui.disposed||b<state.beat)return;selection={beat:b,track:t};render();},{class:"ia-cell","aria-pressed":String(selection.beat===b&&selection.track===t),"aria-label":theme.tracks[t]+" 第"+(b+1)+"拍 "+label,"data-beat":String(b),"data-track":String(t)});
        c.disabled=b<state.beat;cells.append(c);
      }row.append(cells);timeline.append(row);
    }
    actions.replaceChildren();
    const title=mk("p",{class:"ia-beat"});title.textContent=selection.beat<theme.beats?theme.tracks[selection.track]+"・第"+(selection.beat+1)+"拍的動作":"演出告一段落，可完成或重新安排。";actions.append(title);
    const row=mk("div",{class:"ia-action-buttons"});
    for(const a of theme.actions)row.append(btn(a.label,()=>{if(ui.finished||ui.disposed||selection.beat<state.beat||selection.beat>=theme.beats)return;plan[selection.beat][selection.track]=a.id;ui.notify("已安排："+a.label+"。下一拍才會改變舞台。");ui.snd("interaction");render();},{class:"ia-action","data-action":a.id,"aria-pressed":String(plan[selection.beat]?.[selection.track]===a.id)}));
    row.append(btn("保留原狀",()=>{if(ui.finished||selection.beat>=theme.beats||selection.beat<state.beat)return;plan[selection.beat][selection.track]=null;render();},{class:"ia-remove"}));actions.append(row);
    stepBtn.disabled=state.beat>=theme.beats||ui.finished;
    playBtn.disabled=state.beat>=theme.beats||ui.finished;
    playBtn.textContent=timer===null?"連續排演":"暫停排演";
  };
  const stop=()=>{if(timer!==null){clearInterval(timer);timer=null;}};
  const step=()=>{if(ui.finished||ui.disposed||state.beat>=theme.beats){stop();render();return;}state=advanceStage(theme,state,plan[state.beat]);if(selection.beat<state.beat)selection={beat:state.beat,track:selection.track};ui.notify(state.notes.join(" "));ui.snd("interaction");if(state.beat>=theme.beats)stop();render();};
  const stepBtn=btn("下一拍",step,{class:"ia-primary","data-step":"1"}),playBtn=btn("連續排演",()=>{if(ui.finished||ui.disposed||state.beat>=theme.beats)return;if(timer!==null){stop();render();}else{timer=setInterval(step,750);step();}},{class:"ia-secondary","data-play":"1"});
  toolbar.append(stepBtn,playBtn);
  const reset=()=>{if(ui.disposed)return;onReset();stop();state=initialStage(theme);plan=Array.from({length:theme.beats},()=>Array(theme.tracks.length).fill(null));selection={beat:0,track:0};ui.resetFlags();ui.notify("回到第一拍。可先安排，也可立即完成。");render();};
  const complete=btn("完成",()=>{stop();ui.finish();render();},{class:"ia-primary","data-complete":"1"});ui.foot.append(complete,btn("重新開始",reset,{class:"ia-reset"}));
  const visibility=()=>{if(document.hidden){stop();render();}};document.addEventListener("visibilitychange",visibility);render();
  return {dispose:()=>{stop();document.removeEventListener("visibilitychange",visibility);ui.dispose();},reset,getState:()=>({state:clone(state),plan:clone(plan),selection:{...selection},playing:timer!==null,finished:ui.finished,disposed:ui.disposed})};
}
const version=(id,name,themes)=>({id,name,themes:themes.map(([academyId,label])=>({academyId,label}))});
export const games=[
  {id:"P05",name:"模組拼裝",versions:[version("P05-1","單槽功能替換",[["01",assemblyThemes["P05-1:01"].label],["20",assemblyThemes["P05-1:20"].label]]),version("P05-2","多槽轉接",[["40",assemblyThemes["P05-2:40"].label],["32",assemblyThemes["P05-2:32"].label]])],mount:mountAssembly},
  {id:"P04",name:"排演操偶",versions:[version("P04-1","單序接續",[["01",stageThemes["P04-1:01"].label],["20",stageThemes["P04-1:20"].label]]),version("P04-2","多軌／多角色相依",[["03",stageThemes["P04-2:03"].label],["40",stageThemes["P04-2:40"].label]])],mount:mountStage}
];
