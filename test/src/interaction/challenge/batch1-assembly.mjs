import {resolveExternalConfig,assertFixtureShape} from '../shared/external-config.mjs';
// C32/C31 representative challenge fixtures, not story or progression data.
// Rules are deterministic and DOM-independent; no puzzle solver or player save dependency.
const clone = x => JSON.parse(JSON.stringify(x));
const part=(id,label,symbol,description,requires={},excludes={})=>({id,label,symbol,description,requires,excludes});
const slot=(id,label,parts)=>({id,label,parts});
export const assemblyThemes={
  "C32-1:01":{label:"醜龍展拒絕領獎",kind:"dragon",academy:"數學學院",source:"01:RP5-1",description:"替展覽小龍換接一種身體部件，按試動觀察搖尾、展翼與滑行的不同。",slots:[slot("drive","背部插槽",[part("tail","彈簧尾","❧","左右搖尾，帶身體左右轉"),part("wing","幾何翼","◇","展翼，身體上下起伏"),part("skid","滑底","⟡","沿桌面平順前行")])]},
  "C32-1:20":{label:"花瓶暴走",kind:"vase",academy:"機械學院",source:"20:MP01",description:"替花瓶裝上底座，再選瓶梗高低；行走形式與擺幅會直接改變。",slots:[slot("drive","底座",[part("feet","碎步","♟","短距離踏步"),part("wheel","滾輪","⊙","快速沿桌滾動"),part("rock","搖擺座","∩","以重心左右晃動")]),slot("stem","瓶梗",[part("low","低瓶梗","˅","短臂，擺幅小"),part("high","高瓶梗","˄","長臂，擺幅較大")])]},
  "C32-2:40":{label:"給照相機一頂偏帽",kind:"camera",academy:"創世學院",source:"40:40P06",description:"圓接口可直裝圓罩；方罩須先加轉接環。拆除環會一併卸下依賴的方罩；觀察投影遮住哪些亮線。",slots:[slot("adapter","接口",[part("ring","圓轉方環","◉","把圓接口變成方接口")]),slot("hood","遮光罩",[part("circle","圓罩","◯","直裝圓接口",{}, {adapter:["ring"]}),part("square","方罩","▣","需圓轉方環", {adapter:["ring"]}),part("tilt","斜角方罩","◪","需圓轉方環；遮光偏左", {adapter:["ring"]})])]},
  "C32-2:32":{label:"請不要修好這扇門",kind:"door",academy:"音樂學院",source:"32:32P07",description:"換鉸鏈、碰片及吸響墊，拖開展覽門看震紋；深型鉸鏈才能安厚墊。薄墊與銅碰片互斥，拆件會即時改聲紋。",slots:[slot("hinge","鉸鏈",[part("flat","平鉸鏈","⟜","一般開度"),part("deep","深鉸鏈","⟝","擴大開度，可裝厚墊")]),slot("strike","碰片",[part("wood","木碰片","▰","短震紋",{hinge:["flat","deep"]}),part("brass","銅碰片","✦","長回響",{hinge:["flat","deep"]},{pad:["thin"]})]),slot("pad","吸響墊",[part("thin","薄柔墊","≈","僅相容木碰片；減弱聲紋",{strike:["wood"]},{strike:["brass"]}),part("thick","厚柔墊","≋","深鉸鏈及任一已裝碰片；消除大部分聲紋",{hinge:["deep"],strike:["wood","brass"]})])]}
};
const findPart=(theme,slotId,id)=>theme.slots.find(s=>s.id===slotId)?.parts.find(p=>p.id===id);
const requirements=(p,parts)=>Object.entries(p.requires).every(([k,ids])=>ids.includes(parts[k]))&&Object.entries(p.excludes).every(([k,ids])=>!ids.includes(parts[k]));
export function changePart(theme,parts,slotId,id){
  if(!theme.slots.some(s=>s.id===slotId))return {parts:{...parts},ok:false,removed:[],reason:"未知插槽"};
  const next={...parts};
  if(id===null)delete next[slotId];
  else {
    const p=findPart(theme,slotId,id);
    if(!p)return {parts:{...parts},ok:false,removed:[],reason:"這個零件不適用於這個位置。"};
    if(!requirements(p,next)){
     const labels=(k,ids)=>ids.map(id=>findPart(theme,k,id)?.label??id).join("或");
     const need=Object.entries(p.requires).filter(([k,ids])=>!ids.includes(next[k])).map(([k,ids])=>"需要先裝 "+labels(k,ids));
     const avoid=Object.entries(p.excludes).filter(([k,ids])=>ids.includes(next[k])).map(([k,ids])=>"不能和 "+labels(k,ids)+" 同時安裝");
     return {parts:{...parts},ok:false,removed:[],reason:p.label+"目前不能裝："+[...need,...avoid].join("；")+"。可先調整有關零件。"};
    }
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
  return {parts:next,ok:true,removed,reason:removed.length?"已卸下不再相容的零件："+removed.map(s=>findPart(theme,s,parts[s])?.label??s).join("、")+"。":id===null?"已卸下零件，可重新分配。":findPart(theme,slotId,id).label+"已裝好，現在可檢查效果。"};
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
  "C31-1:01":{label:"陛下今天是兔子嗎",kind:"parade",academy:"數學學院",source:"01:RP4-1",description:"逐拍安排主角與動作。冠章真正交給另一位，後續持冠者才能引導儀隊或拋紙花。",tracks:["遊行隊"],beats:6,actions:paradeActors.flatMap((a,i)=>[action("take:"+i,a+"接冠",i),action("bow:"+i,a+"鞠躬",i),action("confetti:"+i,a+"拋紙花",i)])},
  "C31-1:20":{label:"退役道具最後一次合演",kind:"puppet",academy:"機械學院",source:"20:MP06",description:"安排展開、遮幕、接棒；已開啟的框遮蔽舞台直到收起，接棒後才能將燈偶移至可用位置。",tracks:["道具隊"],beats:6,actions:puppets.flatMap((a,i)=>[action("take:"+i,a+"接棒",i),action("open:"+i,a+"展框",i),action("hide:"+i,a+"穿幕",i),action("close:"+i,a+"收框",i)])},
  "C31-2:03":{label:"趕路嶺影子先走秀",kind:"tea",academy:"時間學院",source:"03:P05",description:"影子及本尊雙軌排演，共用一張椅及茶杯；影子軌優先處理同拍爭用，杯與座位會保留到下一拍。",tracks:["先行影子","遲到本尊"],beats:6,actions:[action("sit","佔位"),action("tea","取茶"),action("offer","遞茶"),action("drink","啜飲"),action("leave","離座"),action("wave","揮手")]},
  "C31-2:40":{label:"誰把山上婚禮的傘排歪了",kind:"umbrella",academy:"創世學院",source:"40:40P27",description:"雙軌可分別轉動三把傘；同拍爭用同一把傘時左軌優先。傘面會保留朝向，四個雨滴位置逐拍變動，不需全部遮住。",tracks:["左側傘手","右側傘手"],beats:6,actions:[0,1,2].flatMap((i)=>[-1,0,1].map(a=>action("turn:"+i+":"+a,["紅傘","藍傘","金傘"][i]+(["向左","朝中","向右"][a+1]),i)))}
};
export function initialStage(theme) {
  return {beat:0,holder:null,pose:[0,0,0],cover:false,seat:null,cup:null,sips:0,confetti:0,umbrella:[0,0,0],notes:[]};
}
const rainAt=beat=>[0,1,2,3].map((_,i)=>50+i*170+((beat*17+i*13)%54)-25);
export function umbrellaCoverage(state){
  const centers=[145,320,495].map((x,i)=>x+state.umbrella[i]*56);
  return rainAt(state.beat).map(x=>centers.some(y=>Math.abs(x-y)<=74));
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
    content+=`<g>${blocked.map((b,i)=>`<path d="M${240+(parts.hood?26:0)} ${141+offset*3} L546 ${55+i*29}" stroke="${b?"#6e8295":"#f9d589"}" stroke-width="${b?1.5:3}" opacity="${b?.38:.85}" stroke-dasharray="${b?"5 6":"none"}"/><circle cx="547" cy="${55+i*29}" r="9" fill="${b?"#52627b":"#ffe3a1"}" stroke="#b79e7a"/><text x="568" y="${59+i*29}" font-size="14" fill="#fff0c8" font-weight="bold">${i+1} ${b?"暗":"亮"}</text>`).join("")}</g>`;
    // Model counts exactly the six visible targets drawn above.
    content+=tag(441,249,"遮住 "+blocked.filter(Boolean).length+"／6 條亮線");
  }else{
    const a=probe.angle,amp=probe.amplitude;
    content+=`<g transform="translate(130 57)"><path d="M0 192V25q0-24 26-24h150q26 0 26 24v167" fill="none" stroke="#d4af77" stroke-width="12"/><path d="M24 188V31Q24 15 42 15h128v173z" fill="#3c4156" stroke="#b39776" stroke-width="3"/><path d="M26 30L${26+144*Math.cos(a*Math.PI/200)} ${30+45*Math.sin(a*Math.PI/100)}V${188-22*Math.sin(a*Math.PI/100)}L26 188Z" fill="url(#${uid}-wood)" stroke="#efc896" stroke-width="3"/><path d="M34 42l${122*Math.cos(a*Math.PI/200)} 20m-5 84l-${108*Math.cos(a*Math.PI/200)} 15" fill="none" stroke="#c79b7b" stroke-width="4"/><circle cx="${26+124*Math.cos(a*Math.PI/200)}" cy="112" r="7" fill="#e9bb73"/>${parts.pad?`<rect x="168" y="81" width="19" height="43" rx="5" fill="#a2c0b9"/>`:""}</g><g fill="none" stroke="#eac47c" stroke-width="2">${Array.from({length:amp},(_,i)=>`<ellipse cx="415" cy="142" rx="${15+i*9}" ry="${12+i*7}" opacity="${1-i/Math.max(1,amp)}">${active?`<animate attributeName="opacity" values="0;${1-i/Math.max(1,amp)};0" dur="${Math.max(.35,probe.decay*.12)}s"/>`:""}</ellipse>`).join("")}</g>`;
    content+=tag(437,231,"開幅 "+a+"° ・聲音 "+amp+"級")+tag(437,257,"回響 "+probe.decay+"級");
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
// --- Named objective contracts (1R-A). No solution paths in this module. ---
const guides={
 "C32-1:01":{goal:"讓小龍從角門、浮橋兩座展臺各帶回一件展品，再到出口。",controls:"先點一個背部零件裝上，查看小龍的能力。再點目前站點可走的路段；每段路需要不同能力。",success:"兩座展臺都收集過、小龍抵達出口；電量最多8、改裝最多2次。第一次選配不算改裝。",failure:"零件不適合的路段走不了，不扣電；少拿展品便到出口，或在出口前用光電量才算失敗。",hint:"比較每段路需要的行走距離、爬升、擺動和急轉能力，再規劃帶回兩件展品的順序；也記得預留電量和改裝次數。"},
 "C32-1:20":{goal:"讓花瓶帶回窄門、階橋兩座花臺的花材，再送到高架花臺。",controls:"先各選一個底座和瓶梗，查看花瓶現在能走多遠、跨多高和晃動多少，再點目前能出發的路段。",success:"兩座花臺都收集過、花瓶抵達高架花臺；電量最多8、改裝最多2次。第一次選配不算改裝。",failure:"零件不合適的路段不能走，不扣電。少拿花材便到出口，或在中途用光電量即失敗。",hint:"過窄門時注意瓶梗高度與晃動，跨階時注意抬升能力；同一組零件在不同路段未必都能用。"},
 "C32-2:40":{goal:"替三部相機分配遮光罩，讓三張照片同時符合各自的亮暗要求。",controls:"先選一部相機，再裝遮光罩和必要的轉接環；滑動相機方向可看到六道光線的明暗變化。相機圖右側由上到下編號1～6；照片縮圖從左到右同樣是1～6。",success:"甲第1、2暗，第5、6亮，中間不限；乙第2～5暗、兩端亮；丙只有第1～3暗或第4～6暗。三部須同時達標。",failure:"任何一部缺罩或明暗不符都還未完成，可繼續調整。三部共用有限配件；不能把同一個配件裝在兩部。",hint:"先分辨三部相機各自缺哪一種明暗效果。試轉方向觀察光線，並留意配件數量與是否需要轉接環。"},
 "C32-2:32":{goal:"替三扇門分配零件，分別做成安靜門、容易進場的門及響亮的門鈴。",controls:"點選房門，裝鉸鏈與碰片，必要時加吸音墊；拉動開門程度，試開就能看見開幅、聲音強度與回響時間的級數。",success:"靜室開幅至少60、聲音強度最多2級；入場門開幅至少80、聲音至少5級；門鈴開幅至少45、聲音至少5級、回響至少6級。每門都得裝鉸鏈和碰片。",failure:"有門缺零件或未達要求，就不能通關，但可以不限次調整再檢查。三扇門共用有限配件。",hint:"先看問題是門開得不夠大、聲音太大或太小，還是回響太短；再比較各零件會改變哪些性質。"},
 "C31-1:01":{goal:"讓兔子、鵲鳥、小熊在6拍演出中各表演一次，而且只用掉唯一一包紙花。",controls:"點下方的拍槽，再點要放入的角色動作。預演可一步步檢查；接冠後才能演，冠章會轉交給接冠者。",success:"第2拍兔子或鵲鳥鞠躬；第4拍鵲鳥或小熊、第6拍兔子或小熊演出。三位各一次，後兩場其中一場拋掉唯一紙花。",failure:"安排錯角色、時間不對、未持冠、重複演出或紙花不符都不能通關；可重排。",hint:"先確認第2、4、6拍各自允許哪些演員，再想每場之前如何把冠章交給將要上臺的人。"},
 "C31-1:20":{goal:"讓紙鶴和燈偶各穿過一次幕，一位走中央、一位走側邊，最後收起方框。",controls:"先點拍槽，安排接棒、穿幕或方框展收。只有拿到接力棒才能穿幕；方框打開時擋住中央，改走側邊。",success:"中央只在第2或6拍可穿，側路只在第3～5拍。紙鶴、燈偶各一次、兩路各一次，最後方框收起。",failure:"穿幕時沒棒、入口或時間不符、同一位走兩次，或最後沒收框都未完成。",hint:"先看兩條通道各在哪幾拍開放，再安排方框和接力棒；不用每拍都排動作。"},
 "C31-2:03":{goal:"影子和本尊共用一張椅子、一個茶杯，安排6拍讓兩人各坐著喝到一次茶。",controls:"先點角色所在列的拍槽，再安排拿杯、遞杯、入座、喝茶或離座。同一拍影子先執行，本尊接著做。",success:"第一位在第2或3拍坐著、持杯喝茶；另一位在第5拍坐著、持杯喝茶，最後椅子要空著。",failure:"若椅或杯已給別人、沒坐好或沒拿杯、喝茶時間不對、同一人喝兩次，都不能通關。",hint:"用預演查看每拍杯子在誰手上、誰坐著；兩人同一拍可以交接，但影子的動作一定先發生。"},
 "C31-2:40":{goal:"排出兩位傘手的6拍動作，讓最左、最右客人每拍不淋雨，中間兩位各至少3拍不淋雨。",controls:"點一個傘手的拍槽，再選哪把傘朝左、中或右。每把傘會保留上拍方向；下方有每拍雨落預報。",success:"兩側各6拍，中間各至少3拍不淋雨；兩人共最多改變傘方向5次，同一拍不可轉同一把傘。",failure:"遮雨時間不足、同拍搶同一把傘或超過5次改向，均未完成；可以重新編排。",hint:"不必每拍都動傘。先找哪些客人還缺遮雨時間，再比較傘的朝向及雨點位置；同一朝向保持到下一拍不扣改向次數。"}
};
const interactionDemos={
 "C32-1:01":"例如按一個背部零件後，小龍的距離／爬升數字就會更新；再對照任一可走路段所需能力。看數值，不必猜零件外觀。",
 "C32-1:20":"例如先換一個瓶梗，查看「目前零件能力」有沒有更新。未出發前反覆更換不扣改裝；出發才計算。",
 "C32-2:40":"點相機後，調方向一格，看照片中哪幾道從亮變暗。圖右側1至6與縮圖左至右1至6相對應。",
 "C32-2:32":"例如裝上一個碰片後，再調開門幅度，觀察同一門的聲音級數與回響（未裝必要零件時不能算達標）。",
 "C31-1:01":"例如點任意拍槽再選接冠，該動作會寫入排表；按「下一拍」可以看冠章移到誰手上。按拍槽就能改掉原動作。",
 "C31-1:20":"例如在任意拍安排方框展開，預演時能看到側路開、中央被擋；安排收起後則相反。時段是否允許穿幕仍需另外判斷。",
 "C31-2:03":"例如同一拍影子先取杯、本尊後取杯，後者會因只有唯一茶杯而失敗。排表會標記問題所在拍，這是衝突示例而非解法。",
 "C31-2:40":"例如某一拍將一把傘朝左，下一拍留空，傘仍朝左；保留方向不算另一次改向。"
};
for(const [id,demo] of Object.entries(interactionDemos))guides[id].demo=demo;
for(const [id,t] of Object.entries({...assemblyThemes,...stageThemes})){t.playerGuide=guides[id];t.description=guides[id].goal+" "+guides[id].controls;}
const routeBoards={
 dragon:{energy:8,swaps:2,positions:{S:[72,144],A:[260,70],B:[260,210],G:[544,144]},labels:{S:"工坊",A:"角門展臺",B:"浮橋展臺",G:"出口"},edges:[
 {from:"S",to:"A",id:"S-A",label:"低長廊",rule:"行程≥120、不升高、擺幅≤5",minDx:120,dy:0,maxSwing:5},
 {from:"S",to:"B",id:"S-B",label:"抬升橋",rule:"行程≥90、爬升≥40",minDx:90,maxDy:-40},
 {from:"A",to:"B",id:"A-B",label:"急轉門",rule:"可轉90°",turn:true},
 {from:"B",to:"A",id:"B-A",label:"低長廊",rule:"行程≥120、不升高、擺幅≤5",minDx:120,dy:0,maxSwing:5},
 {from:"A",to:"G",id:"A-G",label:"高橋出口",rule:"行程≥90、爬升≥40",minDx:90,maxDy:-40},
 {from:"B",to:"G",id:"B-G",label:"低廊出口",rule:"行程≥120、不升高、擺幅≤5",minDx:120,dy:0,maxSwing:5}
 ],cost:{tail:1,wing:3,skid:2}},
 vase:{energy:8,swaps:2,positions:{S:[72,144],A:[260,70],B:[260,210],G:[544,144]},labels:{S:"工坊",A:"窄門花臺",B:"階橋花臺",G:"高架花臺"},edges:[
 {from:"S",to:"A",id:"S-A",label:"窄門長道",rule:"行程≥120、低梗、擺幅≤5",minDx:120,maxHeight:1,maxSwing:5},
 {from:"S",to:"B",id:"S-B",label:"凹凸階橋",rule:"行程≥70、跨階≥10、擺幅≤10",minDx:70,maxDy:-10,maxSwing:10},
 {from:"S",to:"B",id:"S-B-short",label:"搖台捷徑",rule:"行程20～35、低梗、擺幅≤15",minDx:20,maxDx:35,maxHeight:1,maxSwing:15},
 {from:"A",to:"B",id:"A-B",label:"凹凸階橋",rule:"行程≥70、跨階≥10、擺幅≤10",minDx:70,maxDy:-10,maxSwing:10},
 {from:"B",to:"A",id:"B-A",label:"窄門長道",rule:"行程≥120、低梗、擺幅≤5",minDx:120,maxHeight:1,maxSwing:5},
 {from:"A",to:"G",id:"A-G",label:"高架長道",rule:"行程≥150、高梗、擺幅≤6",minDx:150,minHeight:1.2,maxSwing:6},
 {from:"B",to:"G",id:"B-G",label:"高架長道",rule:"行程≥150、高梗、擺幅≤6",minDx:150,minHeight:1.2,maxSwing:6}
 ],cost:{feet:2,wheel:3,rock:1}}
};
export const routeBoard=theme=>theme.board??routeBoards[theme.kind];
export const initialRoute=theme=>({location:"S",cargo:[],energy:routeBoard(theme).energy,swaps:routeBoard(theme).swaps,parts:{},lastParts:null,history:[],status:"active"});
const partSig=p=>Object.keys(p).sort().map(k=>k+":"+p[k]).join("|");
export function routePart(theme,state,slot,id){
 if(state.status!=="active")return {ok:false,state,reason:"本局已結束。"};
 const r=changePart(theme,state.parts,slot,id);
 return {...r,state:r.ok?{...state,parts:r.parts}:state};
}
// Public checks of the currently installed parts only; this is the same predicate used to move.
export function routeChecks(theme,state,edge){
 const p=probeAssembly(theme,state.parts),out=[],drive=!!state.parts.drive,stem=theme.kind!=="vase"||!!state.parts.stem;
 const ready=drive&&stem;
 const add=(ok,text)=>out.push({ok,text});
 const capability=(ok,text,actual)=>add(ready&&ok,text+"（"+(ready?"目前 "+actual:"零件尚未裝齊")+"）");
 add(drive,"裝上移動零件");
 if(theme.kind==="vase")add(stem,"裝上瓶梗");
 if(edge.minDx!==undefined)capability(p.dx>=edge.minDx,"行走至少 "+edge.minDx,p.dx);
 if(edge.maxDx!==undefined)capability(p.dx<=edge.maxDx,"行走最多 "+edge.maxDx,p.dx);
 if(edge.dy!==undefined)capability(p.dy===edge.dy,"保持不上下起伏",Math.abs(p.dy));
 if(edge.maxDy!==undefined)capability(p.dy<=edge.maxDy,"抬升至少 "+Math.abs(edge.maxDy),Math.max(0,-p.dy));
 if(edge.maxSwing!==undefined)capability(p.swing<=edge.maxSwing,"晃動最多 "+edge.maxSwing+"°",p.swing+"°");
 if(edge.minHeight!==undefined)add(stem&&p.height>=edge.minHeight,"需要高瓶梗（"+(stem?"目前"+(p.height>1?"高":"低")+"瓶梗":"尚未裝瓶梗")+"）");
 if(edge.maxHeight!==undefined)add(stem&&p.height<=edge.maxHeight,"需要低瓶梗（"+(stem?"目前"+(p.height>1?"高":"低")+"瓶梗":"尚未裝瓶梗")+"）");
 if(edge.turn)capability(p.mode==="tail","需要能急轉彎",p.mode==="tail"?"可以":"不行");
 const change=state.lastParts!==null&&partSig(state.parts)!==state.lastParts?1:0,cost=routeBoard(theme).cost[p.mode];
 add(change<=state.swaps,"本段改裝需 "+change+" 次（剩 "+state.swaps+"）");
 if(cost!==undefined)add(cost<=state.energy,"本段耗電 "+cost+"（剩 "+state.energy+"）");
 return out;
}
export function routeMove(theme,state,edgeId){
 const board=routeBoard(theme),edge=board.edges.find(e=>e.id===edgeId&&e.from===state.location);
 const fail=reason=>({ok:false,state,reason});
 if(state.status!=="active")return fail("本局已結束。");
 if(!edge)return fail("目前位於"+board.labels[state.location]+"；只能選由此出發的路段。");
 if(!state.parts.drive||(theme.kind==="vase"&&!state.parts.stem))return fail("還缺"+[!state.parts.drive?"移動零件":"",theme.kind==="vase"&&!state.parts.stem?"瓶梗":""].filter(Boolean).join("與")+"，先裝好才能出發。未扣電。");
 const p=probeAssembly(theme,state.parts),cost=board.cost[p.mode];
 const change=state.lastParts!==null&&partSig(state.parts)!==state.lastParts?1:0;
 const issues=routeChecks(theme,state,edge).filter(x=>!x.ok).map(x=>x.text);
 if(issues.length)return fail(edge.label+"不能通過："+issues.join("；")+"。留在原站，未耗電。");
 const cargo=[...state.cargo];if(["A","B"].includes(edge.to)&&!cargo.includes(edge.to))cargo.push(edge.to);
 const next={...state,location:edge.to,cargo,energy:state.energy-cost,swaps:state.swaps-change,lastParts:partSig(state.parts),history:[...state.history,{edge:edge.id,parts:{...state.parts},cost}]};
 if(edge.to==="G")next.status=cargo.length===2?"success":"failure";
 else if(next.energy===0)next.status="failure";
 return {ok:true,state:next,reason:next.status==="success"?"兩件展品已安全送達！":next.status==="failure"?(edge.to==="G"?"提前抵達出口，還缺 "+["A","B"].filter(k=>!cargo.includes(k)).map(k=>board.labels[k]).join("、")+" 的"+(theme.kind==="vase"?"花材":"展品")+"。下次先確認兩件都帶上。":"電量用完，停在 "+board.labels[edge.to]+"，還沒抵達出口。下次可比較路段與零件的耗電量。"):routeBoard(theme).labels[edge.to]+"已抵達。"+(cargo.length>state.cargo.length?"已取得"+(theme.kind==="vase"?"花材":"展品")+"！":"")};
}
export const machineStock=theme=>theme.stock??(theme.kind==="camera"?{ring:2,circle:1,square:1,tilt:1}:{flat:1,deep:2,wood:1,brass:2,thin:1,thick:1});
export const initialMachines=theme=>({machines:Array.from({length:3},()=>({parts:{},control:50}))});
export function usedParts(state){const used={};for(const m of state.machines)for(const id of Object.values(m.parts))used[id]=(used[id]??0)+1;return used;}
export function machinePart(theme,state,machine,slot,id){
 if(!state.machines[machine])return {ok:false,state,reason:"未知機台。"};
 const changed=changePart(theme,state.machines[machine].parts,slot,id);
 if(!changed.ok)return {...changed,state};
 const machines=state.machines.map((m,i)=>i===machine?{...m,parts:changed.parts}:m),next={machines};
 const stock=machineStock(theme),used=usedParts(next);
 const unavailable=Object.keys(used).find(k=>used[k]>stock[k]);
 if(unavailable){const label=theme.slots.flatMap(x=>x.parts).find(p=>p.id===unavailable)?.label??unavailable;
 const places=state.machines.map((m,i)=>i!==machine&&Object.values(m.parts).includes(unavailable)?machineLabels(theme)[i]:null).filter(Boolean);
 return {ok:false,state,reason:label+"庫存不足"+(places.length?"，已裝在 "+places.join("、"):"")+"。可以先卸下再分配。"};}
 return {...changed,state:next};
}
export function machineControl(theme,state,machine,value){
 if(!state.machines[machine]||![0,25,50,75,100].includes(value))return state;
 return {machines:state.machines.map((m,i)=>i===machine?{...m,control:value}:m)};
}
export const machineLabels=theme=>theme.kind==="camera"?["甲・左影","乙・中央影","丙・單側影"]:["靜室","入場","門鈴"];
export const machineRequirements=theme=>theme.kind==="camera"?["1、2暗；5、6亮；中間不限","2～5暗；1、6亮","1～3全暗或4～6全暗；其餘亮"]:["開幅至少60、聲音強度最多2","開幅至少80、聲音強度至少5","開幅至少45、聲音強度至少5、回響至少6"];
export function machineChecks(theme,state,i){
 const m=state.machines[i],p=probeAssembly(theme,m.parts,m.control),checks=[];i=theme.machineOrder?.[i]??i;
 const add=(ok,text)=>checks.push({ok:!!ok,text});
 if(theme.kind==="camera"){
   add(m.parts.hood,"安裝遮光罩");
   const b=p.blocked,light=(indices,dark,label)=>add(indices.every(k=>b[k]===dark),label+"（目前 "+indices.map(j=>b[j]?"暗":"亮").join("・")+"）");
   if(i===0){light([0,1],true,"第1、2道暗");light([4,5],false,"第5、6道亮");}
   else if(i===1){light([1,2,3,4],true,"第2～5道暗");light([0,5],false,"第1、6道亮");}
   else {add(b.filter(Boolean).length===3,"恰好三道暗（目前 "+b.filter(Boolean).length+"）");add((b[0]&&b[1]&&b[2])||(b[3]&&b[4]&&b[5]),"三道暗連在左側或右側（目前 "+b.map(x=>x?"暗":"亮").join("・")+"）");}
 }else{
   add(m.parts.hinge,"已裝鉸鏈");add(m.parts.strike,"已裝碰片");
   const angle=i===0?60:i===1?80:45;
   add(p.angle>=angle,"開幅至少 "+angle+"（目前 "+p.angle+"）");
   add(i===0?p.amplitude<=2:p.amplitude>=5,"聲音強度"+(i===0?"最多 2":"至少 5")+"（目前 "+p.amplitude+"）");
   if(i===2)add(p.decay>=6,"回響至少 6（目前 "+p.decay+"）");
 }
 return checks;
}
export function machineResult(theme,state){
 const checks=state.machines.map((m,i)=>machineChecks(theme,state,i)),goals=checks.map(c=>c.every(x=>x.ok));
 const stock=machineStock(theme),used=usedParts(state);
 return {goals,checks,success:goals.every(Boolean)&&Object.keys(used).every(id=>used[id]<=stock[id])};
}
export function challengeStageInitial(theme){return {...initialStage(theme),events:[],errors:[],turns:0,coverage:[0,0,0,0],drinks:[],performers:[],paper:1};}
export function challengeStageStep(theme,previous,commands){
 if(previous.beat>=theme.beats)return previous;
 const s=clone(previous),beat=s.beat+1,notes=[],claimed=new Set();
 const record=(type,actor,detail={})=>{s.events.push({beat,type,actor,...detail});};
 let activeTrack=0;const reject=msg=>{s.errors.push({beat,track:activeTrack,msg});notes.push("第"+beat+"拍："+msg);};
 for(let track=0;track<theme.tracks.length;track++){
   activeTrack=track;const id=commands?.[track];if(!id)continue;
   if(!theme.actions.some(a=>a.id===id)){reject("不合法的動作。");continue;}
   const [type,a,b]=id.split(":"),actor=Number(a),other=1-track;
   if(theme.kind==="parade"){
     if(type==="take"){s.holder=actor;record(type,actor);notes.push(paradeActors[actor]+"接冠。");continue;}
     const windows=theme.schedule?.parade??{2:[0,1],4:[1,2],6:[0,2]};
     const problems=[];
     if(s.holder!==actor)problems.push("還沒拿到冠章（目前"+(s.holder===null?"沒有人持有":paradeActors[s.holder]+"持有")+"）");
     if(!windows[beat]?.includes(actor))problems.push("這一拍不是牠的表演時間");
     if(s.performers.includes(actor))problems.push("已表演過一次");
     if(type==="confetti"&&beat===(theme.schedule?.firstBow??2))problems.push("第一場只可以鞠躬");
     if(type==="confetti"&&s.paper===0)problems.push("唯一一包紙花已用完");
     if(problems.length){reject(paradeActors[actor]+"不能演出："+problems.join("；")+"。");continue;}
     if(type==="confetti"){s.paper--;s.confetti++;}
     s.performers.push(actor);s.pose[actor]++;record(type,actor);notes.push(paradeActors[actor]+(type==="confetti"?"拋出唯一一包紙花！":"向觀眾鞠躬。"));
   }else if(theme.kind==="puppet"){
     if(type==="open"||type==="close"){
       if(actor!==0||s.cover===(type==="open")){reject(actor!==0?"只有方框可以展開或收起。":type==="open"?"方框已經展開，中央被擋住。":"方框已經收起，不需要再收。");continue;}
       s.cover=type==="open";s.pose[0]=s.cover?1:0;record(type,actor);notes.push(s.cover?"框遮住中央，側路開放。":"框已收起，中央開放。");
     }else if(type==="take"){
       if(actor===0){reject("接力棒只交給紙鶴或燈偶。");continue;}s.holder=actor;record(type,actor);notes.push(puppets[actor]+"接棒。");
     }else{
       const side=s.cover?"side":"center",window=(theme.schedule?.puppet?.[side]??(side==="side"?[3,4,5]:[2,6])).includes(beat);
       const problems=[];
       if(actor===0)problems.push("方框不參加穿幕");
       if(s.holder!==actor)problems.push("還沒拿到接力棒（目前"+(s.holder===null?"無人持棒":puppets[s.holder]+"持棒")+"）");
       if(!window)problems.push((side==="side"?"側路本拍尚未開放":"中央本拍尚未開放"));
       if(s.events.some(e=>e.type==="hide"&&e.actor===actor))problems.push("已穿過一次幕");
       if(problems.length){reject(puppets[actor]+"不能穿幕："+problems.join("；")+"。");continue;}
       s.pose[actor]=side==="side"?-1:2;record(type,actor,{side});notes.push(puppets[actor]+(side==="side"?"由側邊穿幕。":"穿過中央幕。"));
     }
   }else if(theme.kind==="tea"){
     const role=theme.tracks[track];
     if(type==="sit"){if(s.seat!==null){reject(role+"無法坐下："+theme.tracks[s.seat]+"正坐在唯一的椅子上。");continue;}s.seat=track;}
     else if(type==="tea"){if(s.cup!==null){reject(role+"拿不到杯："+theme.tracks[s.cup]+"已有唯一的茶杯，須由持杯者遞出。");continue;}s.cup=track;}
     else if(type==="offer"){if(s.cup!==track){reject(role+"手上沒有茶杯，無法遞出。");continue;}s.cup=other;}
     else if(type==="drink"){
       const win=s.drinks.length===0?(theme.schedule?.tea?.first??[2,3]).includes(beat):s.drinks.length===1&&(theme.schedule?.tea?.second??[5]).includes(beat);
       const problems=[];
       if(s.cup!==track)problems.push("手上沒有茶杯");
       if(s.seat!==track)problems.push("還沒坐在椅子上");
       if(!win)problems.push(s.drinks.length===0?"本拍非首杯時段":"本拍非第二杯時段");
       if(s.drinks.includes(track))problems.push("已喝過一次");
       if(problems.length){reject(role+"喝茶失敗："+problems.join("；")+"。");continue;}
       s.sips++;s.drinks.push(track);
     }else if(type==="leave"){if(s.seat!==track){reject(role+"沒有坐在椅子上，無法離座。");continue;}s.seat=null;}
     record(type,track);notes.push(role+(type==="sit"?"入座。":type==="tea"?"取杯。":type==="offer"?"遞出茶杯。":type==="drink"?"坐著喝茶。":type==="leave"?"讓出椅子。":"揮手。"));
   }else{
     if(claimed.has(actor)){reject(theme.tracks[track]+"和另一位同時操作"+["紅傘","藍傘","金傘"][actor]+"；同一拍只能由一人轉動這把傘。");continue;}
     claimed.add(actor);const dir=Number(b);
     if(dir!==s.umbrella[actor]){
       if(s.turns>=5){reject(theme.tracks[track]+"無法再轉"+["紅傘","藍傘","金傘"][actor]+"：五次改向額度已用完，這把傘保留原方向。");continue;}
       s.turns++;s.umbrella[actor]=dir;record(type,actor,{dir});
     }
     notes.push(theme.tracks[track]+"調整"+["紅傘","藍傘","金傘"][actor]+"。");
   }
 }
 s.beat=beat;
 if(theme.kind==="umbrella")umbrellaCoverage(s).forEach((yes,i)=>{if(yes)s.coverage[i]++;});
 s.notes=notes.length?notes:["這一拍保留原狀。"];
 return s;
}
export function stageChecks(theme,state){
 const s=state,checks=[],add=(ok,text)=>checks.push({ok,text});
 if(theme.kind==="parade"){
  for(let i=0;i<3;i++)add(s.performers.includes(i),paradeActors[i]+"合法演出一次");
  add(s.paper===0,"拋出唯一一包紙花（剩 "+s.paper+" 包）");
 }else if(theme.kind==="puppet"){
  const e=s.events.filter(x=>x.type==="hide");
  add(e.some(x=>x.actor===1),"紙鶴穿幕");
  add(e.some(x=>x.actor===2),"燈偶穿幕");
  add(e.some(x=>x.side==="center"),"走過中央入口");
  add(e.some(x=>x.side==="side"),"走過側邊入口");
  add(!s.cover,"結束時方框已收起");
 }else if(theme.kind==="tea"){
  add(s.drinks.includes(0),"影子坐著喝到茶");
  add(s.drinks.includes(1),"本尊坐著喝到茶");
  add(s.seat===null,"結束時椅子空著");
 }else{
  ["最左","中左","中右","最右"].forEach((label,i)=>{const need=i===0||i===3?6:3;add(s.coverage[i]>=need,label+"客人遮雨 "+s.coverage[i]+"／"+need+" 拍");});
  add(s.turns<=5,"改向 "+s.turns+"／5 次");
 }
 add(s.errors.length===0,"沒有互相衝突或無法執行的動作");
 return checks;
}
export function stageResult(theme,state){
 const s=state,checks=stageChecks(theme,s),issues=checks.filter(x=>!x.ok).map(x=>x.text);
 if(s.beat!==theme.beats)return {success:false,reason:"尚未演到第6拍。",checks};
 const ok=checks.every(x=>x.ok);
 const first=s.errors[0];
 return {success:ok,checks,reason:ok?"排演達成全部目標！":(first?"第"+first.beat+"拍／"+theme.tracks[first.track??0]+"："+first.msg+" ":"")+"還沒達成："+issues.join("；")+"。可編輯原排表再試。"};
}
export function evaluateStage(theme,plan){let s=challengeStageInitial(theme);for(let b=0;b<theme.beats;b++)s=challengeStageStep(theme,s,plan[b]);return {state:s,...stageResult(theme,s)};}

const themeById={...assemblyThemes,...stageThemes};
function routeSvg(theme,state,uid,animation){
 const b=routeBoard(theme),p=probeAssembly(theme,state.parts);
 let content=backdrop(theme.kind,uid);
 const links=b.edges.filter((e,i)=>!b.edges.slice(0,i).some(o=>o.from===e.to&&o.to===e.from||o.from===e.from&&o.to===e.to));
 for(const e of links){const [x,y]=b.positions[e.from],[u,v]=b.positions[e.to];content+=`<path d="M${x} ${y} Q${(x+u)/2} ${(y+v)/2-12} ${u} ${v}" stroke="#453c42" stroke-width="17" stroke-linecap="round" fill="none"/><path d="M${x} ${y}L${u} ${v}" stroke="#f0c77d" stroke-width="2.5" stroke-dasharray="6 5" opacity=".8" fill="none"/>`;}
 for(const [key,[x,y]] of Object.entries(b.positions)){
  const collected=state.cargo.includes(key),here=key===state.location;
  content+=`<g transform="translate(${x} ${y})"><ellipse cy="12" rx="38" ry="14" fill="#282946" stroke="#b48b58" stroke-width="2"/><path d="M-31 7L-23-9H23L31 7Z" stroke="${here?"#fff5c7":"#c8af78"}" stroke-width="${here?4:2}" fill="${here?"#5d776b":"#535165"}"/>${["A","B"].includes(key)?(collected?`<path d="M-8 -21l7 7 14-19" stroke="#bce8be" stroke-width="6" fill="none" stroke-linecap="round"/>`:`<rect x="-15" y="-28" width="30" height="25" rx="5" fill="#c99663" stroke="#fff0a9" stroke-width="2"/><path d="M-15-17H15M0-28V-3" stroke="#674755" stroke-width="2"/>`):key==="G"?`<path d="M-18-8v-29q18-20 36 0v29" fill="#28394f" stroke="#d5b87a" stroke-width="5"/>`:`<path d="M-18-6v-24h36v24" fill="#908066" stroke="#dabc80" stroke-width="2"/>`}</g>`;
  content+=`<g transform="translate(${x} ${Math.min(267,y+37)})"><rect x="-53" y="-13" width="106" height="23" rx="10" fill="#171f30" stroke="#b08e62"/><text text-anchor="middle" y="4" font-size="15" font-weight="bold" fill="#fff1c8">${esc(b.labels[key])}</text></g>`;
 }
 const [x,y]=b.positions[state.location],old=animation&&!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches&&b.positions[animation];
 const inner=theme.kind==="dragon"?dragon(uid,p.mode):vase(uid,p.mode,p.height);
 content+=old?`<g><animateTransform attributeName="transform" type="translate" values="${old[0]} ${old[1]-27};${x} ${y-27}" dur=".5s" fill="freeze"/><g transform="scale(.52)">${inner}</g></g>`:`<g transform="translate(${x} ${y-27}) scale(.52)">${inner}</g>`;
 content+=`<g transform="translate(434 24)"><rect width="188" height="28" rx="12" fill="#172b3b" stroke="#c9af78"/><text x="94" y="19" text-anchor="middle" font-size="15" font-weight="bold" fill="#fbe5ae">展品 ${state.cargo.length}/2 ・電量 ${state.energy}</text></g>`;
 return `<svg viewBox="0 0 640 280" role="img" aria-label="裝置所在站與展品地圖">${content}</svg>`;
}
const add=(parent,tag,attrs={},html="")=>{const e=mk(tag,attrs,html);parent.append(e);return e;};
const clearText=(e,s)=>{e.textContent=s;};
function goalList(host,checks,title="目前目標"){
 host.innerHTML="<strong>"+esc(title)+"</strong><ul>"+checks.map(x=>'<li data-met="'+x.ok+'"><b aria-hidden="true">'+(x.ok?"✓":"○")+'</b> '+esc(x.text)+'</li>').join("")+"</ul>";
}
function challengeSetup({container,theme,playSound,assetURL,onResult,onReset}){
 const root=mk("section",{class:"ig-assembly","data-assembly-theme":theme.kind});
 const head=add(root,"header",{class:"ia-header"});add(head,"div",{},`<p class="ia-kicker">${esc(theme.academy)}・挑戰型</p><h3>${esc(theme.label)}</h3>`);
 add(root,"p",{class:"ia-goal"},esc(theme.playerGuide.goal));
 const rules=add(root,"details",{class:"ia-rules"});rules.open=false;add(rules,"summary",{},"玩法、成功條件和重試");
 add(rules,"div",{class:"ia-rule-text"},`<b>目標：</b>${esc(theme.playerGuide.goal)}<br><b>玩法：</b>${esc(theme.playerGuide.controls)}<br><b>成功：</b>${esc(theme.playerGuide.success)}<br><b>未完成：</b>${esc(theme.playerGuide.failure)}<br><b>卡住時可想想：</b>${esc(theme.playerGuide.hint)}`);
 const stage=add(root,"div",{class:"ia-stage"}),scene=theme.scene??sceneBySource[theme.source];
 const path="assets/backgrounds/"+scene.slice(0,2)+"/"+scene+".webp";
 stage.style.backgroundImage="linear-gradient(90deg,#1a294d70,#24365338,#1a294d70),url("+JSON.stringify(assetURL?assetURL(path):new URL("../../../"+path,import.meta.url).href)+")";
 const status=add(root,"div",{class:"ia-status"}),goals=add(root,"div",{class:"irc-goals","aria-label":"目前目標"}),live=add(root,"p",{class:"ia-feedback","role":"status","aria-live":"polite"}),board=add(root,"div",{class:"ia-controls"}),foot=add(root,"div",{class:"ia-foot"});
 let disposed=false,result=null;const uid="igass"+(++seq);
 const snd=cue=>{if(!disposed)try{playSound?.(cue);}catch{}};
 const notify=(text,type="")=>{live.textContent=text;live.dataset.type=type;};
 const report=(success,reason,detail={})=>{if(disposed||result?.success)return;result={success,reason,...detail};notify(reason,success?"success":"failure");snd(success?"success":"failure");onResult?.({success,status:success?"success":"failure",outcome:success?"success":"failure",reason,...detail});};
 const clearReport=()=>{if(result){result=null;delete root.dataset.result;onReset?.();}};
 const reset=()=>{result=null;onReset?.();};
 container.append(root);
 return {root,stage,status,goals,live,board,foot,uid,snd,notify,report,clearReport,reset,get result(){return result},get disposed(){return disposed},dispose(){disposed=true;root.remove();}};
}
function slotControls(host,theme,parts,changed,disabled){
 host.replaceChildren();
 for(const slot of theme.slots){
   const box=add(host,"section",{class:"ia-slot"});add(box,"div",{class:"ia-slot-heading"},`<strong>${esc(slot.label)}</strong><span>${esc(findPart(theme,slot.id,parts[slot.id])?.label??"空槽")}</span>`);
   const row=add(box,"div",{class:"ia-parts"});
   for(const p of slot.parts){
     const b=btn(p.label,()=>changed(slot.id,p.id),{class:"ia-part","data-part":p.id,"data-slot":slot.id,"aria-pressed":String(parts[slot.id]===p.id),title:p.description});b.innerHTML=`<span class="ia-sigil" aria-hidden="true">${esc(p.symbol)}</span><span><strong>${esc(p.label)}</strong><small class="irc-part-read">${esc(p.description)}</small></span>`;b.disabled=disabled;if(!requirements(p,parts))b.dataset.incompatible="true";row.append(b);
   }
   if(parts[slot.id]){const b=btn("卸下",()=>changed(slot.id,null),{class:"ia-remove","data-remove":slot.id});b.disabled=disabled;row.append(b);}
 }
}
function mountRoute(params,theme){
 const ui=challengeSetup({...params,theme}),b=routeBoard(theme);let state=initialRoute(theme);
 const routeTray=add(ui.board,"div",{class:"ia-route-tray"}),slots=add(ui.board,"div",{class:"ia-slots"}),stats=add(ui.board,"div",{class:"ia-board-note"});
 ui.root.classList.add("ia-route-mode");
 const routeWork=mk("section",{class:"ia-route-workspace","aria-label":"行進與改裝操作"}),view=add(routeWork,"div",{class:"ia-route-observation"}),edit=add(routeWork,"div",{class:"ia-route-editor"});
 ui.stage.before(routeWork);view.append(ui.stage,ui.status,routeTray,ui.goals);edit.append(slots,stats,ui.live,ui.foot);ui.board.remove();
 const help=mk("details",{class:"ia-route-help"});add(help,"summary",{},"零件用途與相容性");for(const slot of theme.slots)for(const p of slot.parts)add(help,"p",{},esc(p.label+"："+p.description));routeWork.after(help);
 const routeStyle=document.createElement("style");routeStyle.textContent=`
 .ig-assembly.ia-route-mode{display:block}.ia-route-mode>.ia-header,.ia-route-mode>.ia-goal,.ia-route-mode>.ia-rules,.ia-route-mode>.ia-route-help{margin-bottom:6px}
 .ia-route-workspace{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.95fr);gap:6px;align-items:start}
 .ia-route-observation,.ia-route-editor{display:grid;gap:5px;min-width:0}
 .ig-assembly.ia-route-mode .ia-status,.ig-assembly.ia-route-mode .irc-goals{gap:3px;font-size:.78rem;line-height:1.3}
 .ig-assembly.ia-route-mode .ia-route-tray{padding:4px;gap:3px}.ig-assembly.ia-route-mode .ia-route-options{gap:3px}
 .ig-assembly.ia-route-mode .ia-route-button{min-height:44px;padding:4px;font-size:.84rem;line-height:1.25}
 .ig-assembly.ia-route-mode .ia-slots{grid-template-columns:1fr;gap:4px}.ig-assembly.ia-route-mode .ia-slot{padding:4px}.ig-assembly.ia-route-mode .ia-parts{gap:3px}
 .ig-assembly.ia-route-mode .ia-part{min-height:44px;flex:1 1 0;display:block;font-size:.82rem;padding:4px 2px}
 .ig-assembly.ia-route-mode .ia-part .ia-sigil,.ig-assembly.ia-route-mode .ia-part .irc-part-read{display:none}
 .ig-assembly.ia-route-mode .ia-remove,.ig-assembly.ia-route-mode .ia-foot button{min-height:44px}
 .ia-route-mode .ia-board-note,.ia-route-mode .ia-feedback,.ia-route-help{font-size:.82rem;padding:4px}
 @media(max-width:640px){.ia-route-workspace{grid-template-columns:1fr}.ia-route-observation,.ia-route-editor{display:contents}.ia-route-workspace .ia-stage{order:0}.ia-route-workspace .ia-status{order:1}.ia-route-workspace .ia-slots{order:2}.ia-route-workspace .ia-board-note{order:3}.ia-route-workspace .ia-route-tray{order:4}.ia-route-workspace .irc-goals{order:5}.ia-route-workspace .ia-feedback{order:6}.ia-route-workspace .ia-foot{order:7}}
 `;routeWork.before(routeStyle);

 const render=(animation=null)=>{
  ui.stage.innerHTML=routeSvg(theme,state,ui.uid,animation);
  ui.status.innerHTML=`<span>📍 ${esc(b.labels[state.location])}</span><span>${theme.kind==="vase"?"花材":"展品"} ${state.cargo.length} / 2</span><span>電量 ${state.energy} / ${b.energy}</span><span>改裝剩 ${state.swaps}</span>`;
  goalList(ui.goals,[...["A","B"].map(k=>({ok:state.cargo.includes(k),text:"已收集 "+b.labels[k]})),{ok:state.location==="G",text:"抵達 "+b.labels.G}]);
  const p=probeAssembly(theme,state.parts),cost=b.cost[p.mode]??0,changing=state.lastParts!==null&&partSig(state.parts)!==state.lastParts;
  stats.textContent="目前零件能力："+(p.mode==="none"?"尚未裝移動零件":theme.kind==="vase"&&!state.parts.stem?"尚未裝瓶梗；裝齊零件才顯示實際能力":`行走距離 ${p.dx}・抬升 ${Math.abs(Math.min(0,p.dy))}・晃動 ${p.swing}°${theme.kind==="vase"?"・花梗 "+(p.height>1?"高":"低"):(p.mode==="tail"?"・可急轉":"") }・每段耗電 ${cost}${changing?"・出發會用一次改裝":""}`);
  slotControls(slots,theme,state.parts,(slot,id)=>{
    if(ui.disposed||state.status!=="active")return;const out=routePart(theme,state,slot,id);if(out.ok){state=out.state;ui.snd("interaction");}else ui.snd("error");ui.notify(out.reason,out.ok?"":"failure");render();
  },state.status!=="active");
  routeTray.replaceChildren();add(routeTray,"strong",{},"選擇下一段路");
  const list=add(routeTray,"div",{class:"ia-route-options"});
  for(const e of b.edges.filter(e=>e.from===state.location)){
    const bt=btn(e.label,()=>{
      if(ui.disposed||state.status!=="active")return;const prev=state.location,r=routeMove(theme,state,e.id);if(!r.ok){ui.snd("error");ui.notify(r.reason,"failure");return;}state=r.state;render(prev);if(state.status==="active"){ui.snd("interaction");ui.notify(r.reason);}else ui.report(state.status==="success",r.reason,{cargo:state.cargo.length,energy:state.energy});
    },{class:"ia-route-button","data-route":e.id});
    const checks=routeChecks(theme,state,e);
    bt.innerHTML=`<b>${esc(e.label)} → ${esc(b.labels[e.to])}</b><small>${checks.map(x=>'<span data-met="'+x.ok+'">'+(x.ok?"✓":"○")+" "+esc(x.text)+"</span>").join(" ｜ ")}</small>`;bt.disabled=state.status!=="active";list.append(bt);
  }
 };
 const reset=()=>{if(ui.disposed)return;ui.reset();state=initialRoute(theme);render();ui.notify("選擇零件，再規劃要走哪一段。");};ui.foot.append(btn("重新開始",reset,{"data-reset":"1",class:"ia-reset"}));
 render();ui.notify("先點一個零件裝上，比較每段路和目前能力；收集兩處物品後才到出口。");
 return {getState:()=>({...clone(state),finished:state.status!=="active",disposed:ui.disposed,result:ui.result}),reset,dispose:ui.dispose};
}
function mountMachines(params,theme){
 const ui=challengeSetup({...params,theme});let state=initialMachines(theme),selected=0,preview=false;
 const machineList=add(ui.board,"div",{class:"ia-machine-list"}),stockEl=add(ui.board,"div",{class:"ia-stock"}),slots=add(ui.board,"div",{class:"ia-slots"}),tool=add(ui.board,"div",{class:"ia-toolbar"});
 const machinesTitle=theme.kind==="camera"?"三部相機":"三扇門";
 // One active machine detail, with persistent state for all three. Keep the live
 // observation and controls in the same workspace rather than stacking three cards.
 ui.root.classList.add("ia-machine-mode");
 const workspace=mk("section",{class:"ia-machine-workspace", "aria-label":"相機或房門操作與觀察"});
 const observation=add(workspace,"div",{class:"ia-observation"}), editor=add(workspace,"div",{class:"ia-machine-editor"});
 const comparison=mk("div",{class:"ia-active-comparison","aria-label":"目前裝置目標與實況"});
 ui.stage.before(workspace);
 observation.append(machineList,ui.stage,comparison);editor.append(tool,slots,stockEl,ui.live,ui.foot);
 ui.status.remove();ui.board.remove();
 const checks=mk("details",{class:"ia-machine-detail"});add(checks,"summary",{},"逐項檢查（進階）");checks.append(ui.goals);workspace.after(checks);
 const options=mk("details",{class:"ia-machine-detail"});add(options,"summary",{},"零件用途與相容性");for(const slot of theme.slots)for(const p of slot.parts)add(options,"p",{},esc(p.label+"："+p.description));checks.after(options);
 const comparisonStyle=document.createElement("style");comparisonStyle.textContent=`
 .ig-assembly.ia-machine-mode{display:block}
 .ia-machine-mode>.ia-header,.ia-machine-mode>.ia-goal,.ia-machine-mode>.ia-rules,.ia-machine-mode>.ia-machine-detail{margin-bottom:6px}
 .ig-assembly.ia-machine-mode .ia-machine-workspace{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.95fr);gap:7px;align-items:start;min-width:0}
 .ia-machine-mode .ia-observation,.ia-machine-mode .ia-machine-editor{display:grid;gap:6px;min-width:0}
 .ig-assembly.ia-machine-mode .ia-machine-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
 .ig-assembly.ia-machine-mode .ia-machine{min-height:44px;display:block;padding:5px 3px;text-align:center;font-size:.82rem;line-height:1.25}
 .ia-machine-mode .ia-machine small{display:block;font-size:.76rem}
 .ia-machine-mode .ia-active-comparison{padding:5px 7px;border:1px solid #81999a;background:#263b46;border-radius:8px;display:grid;gap:4px;font-size:.82rem}
 .ia-machine-mode [data-goal-rays],.ia-machine-mode [data-current-rays]{display:grid;grid-template-columns:2.6em minmax(0,1fr);gap:3px;align-items:center}
 .ia-machine-mode .ia-rays{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:3px}
 .ia-machine-mode .ia-rays i{font-size:.78rem;line-height:1.5;white-space:nowrap;min-width:0;overflow:visible}
 .ig-assembly.ia-machine-mode .ia-slots{display:grid;grid-template-columns:1fr;gap:4px}
 .ig-assembly.ia-machine-mode .ia-slot{padding:5px}
 .ig-assembly.ia-machine-mode .ia-parts{gap:3px}
 .ig-assembly.ia-machine-mode .ia-part{min-height:44px;flex:1 1 0;display:block;font-size:.82rem;padding:5px 3px}
 .ig-assembly.ia-machine-mode .ia-part .ia-sigil,.ig-assembly.ia-machine-mode .ia-part .irc-part-read{display:none}
 .ig-assembly.ia-machine-mode .ia-remove{min-height:44px}
 .ig-assembly.ia-machine-mode .ia-toolbar button,.ig-assembly.ia-machine-mode .ia-foot button{min-height:44px}
 .ig-assembly.ia-machine-mode .ia-range{min-width:0;min-height:44px}
 .ig-assembly.ia-machine-mode .ia-range input{max-width:none;min-height:34px}
 .ig-assembly.ia-machine-mode .ia-stock{gap:3px;font-size:.78rem}
 .ig-assembly.ia-machine-mode .ia-stock span{padding:2px 4px}
 .ia-machine-mode .ia-machine-detail{padding:6px;border:1px solid #81999a;border-radius:6px;font-size:.85rem}
 .ia-machine-mode .ia-machine-detail p{margin:4px 0}
 @media(max-width:640px){.ig-assembly.ia-machine-mode .ia-machine-workspace{grid-template-columns:1fr}.ia-machine-mode .ia-machine-editor{gap:4px}}
 @media(orientation:landscape) and (max-height:550px){
 .ig-assembly.ia-machine-mode .ia-slot{display:grid;grid-template-columns:5em minmax(0,1fr);align-items:center;gap:2px;padding:3px}
 .ig-assembly.ia-machine-mode .ia-slot-heading{display:grid;gap:2px;font-size:.78rem}
 .ig-assembly.ia-machine-mode .ia-machine-editor{gap:3px}
 .ig-assembly.ia-machine-mode .ia-stock{gap:2px}
 .ig-assembly.ia-machine-mode .ia-stock span{padding:1px 3px}
 .ig-assembly.ia-machine-mode .ia-feedback{font-size:.78rem;padding:3px;min-height:0}
 }

 `;workspace.before(comparisonStyle);
 const rays=(values,label)=>`<span class="ia-rays" aria-label="${label}">${values.map((x,j)=>`<i class="${x===true?"dark":x===false?"light":""}">${j+1}${x===true?"暗":x===false?"亮":"任"}</i>`).join("")}</span>`;
 const cameraGoals=[[true,true,null,null,false,false],[false,true,true,true,true,false],[true,true,true,false,false,false]];
 const soundGoals=[[60,"≤2",null],[80,"≥5",null],[45,"≥5","≥6"]];
 const trial=btn(theme.kind==="camera"?"投光試作":"試開門",()=>{if(ui.disposed||ui.result?.success)return;preview=true;render();ui.snd(theme.kind==="camera"?"interaction":"hit");ui.notify("已試作 "+machineLabels(theme)[selected]+"，可看目前效果與要求。"+machinesTitle+"都達標才通關。");},{class:"ia-secondary","data-trial":"1"});
 const input=mk("input",{type:"range",min:"0",max:"100",step:"25","aria-label":theme.kind==="camera"?"相機方向（左至右）":"開門幅度","data-control":"1"});
 const lab=mk("label",{class:"ia-range"},theme.kind==="camera"?"相機方向（左至右）":"開門幅度");lab.append(input);tool.append(lab,trial);
 input.addEventListener("input",()=>{if(ui.disposed||ui.result?.success)return;ui.clearReport();state=machineControl(theme,state,selected,Number(input.value));preview=false;render();});
 const render=()=>{
  const results=machineResult(theme,state),m=state.machines[selected];ui.stage.innerHTML=assemblySvg(theme,m.parts,probeAssembly(theme,m.parts,m.control),ui.uid,preview);input.value=String(m.control);input.disabled=trial.disabled=!!ui.result?.success;
  ui.status.innerHTML=`<span>已達標 ${results.goals.filter(Boolean).length} / 3</span><span>目前：${esc(machineLabels(theme)[selected])}</span>`;
  goalList(ui.goals,results.checks[selected],machineLabels(theme)[selected]+"的條件");
  machineList.replaceChildren();for(let i=0;i<3;i++){
    const bt=btn(machineLabels(theme)[i],()=>{if(ui.disposed)return;selected=i;preview=false;render();},{class:"ia-machine","data-machine":String(i),"aria-pressed":String(i===selected)});
    bt.innerHTML=`<b>${esc(machineLabels(theme)[i])}</b><small>${results.goals[i]?"✓ 已達標":"○ "+results.checks[i].filter(c=>c.ok).length+"/"+results.checks[i].length+" 條"}</small>`;
    machineList.append(bt);
  }
  const q=probeAssembly(theme,m.parts,m.control),i=theme.machineOrder?.[selected]??selected;
  comparison.innerHTML=theme.kind==="camera"?`<div data-goal-rays><b>目標</b>${rays(cameraGoals[i],"目標射線")}${i===2?`<b>或</b>${rays([...cameraGoals[i]].reverse(),"另一種合法目標射線")}`:""}</div><div data-current-rays><b>目前</b>${rays(q.blocked,q.blocked.map(x=>x?"暗":"亮").join("、"))}</div><small>${m.parts.hood?"✓ 已裝遮光罩":"○ 尚未裝遮光罩"} ・ ${results.goals[i]?"✓ 已達標":"○ 尚未達標"}</small>`:`<div data-door-comparison><b>目前／目標</b><div>開幅 ${q.angle}／至少 ${soundGoals[i][0]} ・ 聲音 ${q.amplitude}／${soundGoals[i][1]}</div><div>回響 ${q.decay}／${soundGoals[i][2]??"不限"} ・ ${m.parts.hinge?"✓鉸鏈":"○鉸鏈"} ${m.parts.strike?"✓碰片":"○碰片"}</div><small>${results.goals[i]?"✓ 已達標":"○ 尚未達標"}</small></div>`;
  const used=usedParts(state),stock=machineStock(theme),names=Object.fromEntries(theme.slots.flatMap(x=>x.parts.map(p=>[p.id,p.label])));
  stockEl.innerHTML="<strong>共享庫存</strong>"+Object.entries(stock).map(([id,n])=>`<span>${esc(names[id])} <b>${n-(used[id]??0)}/${n}</b></span>`).join("");
  slotControls(slots,theme,m.parts,(slot,id)=>{
    if(ui.disposed||ui.result?.success)return;ui.clearReport();const r=machinePart(theme,state,selected,slot,id);if(r.ok){state=r.state;preview=false;ui.snd("interaction");}else ui.snd("error");ui.notify(r.reason,r.ok?"":"failure");render();
  },!!ui.result?.success);
 };
 const resultsText=(checks,i)=>{const miss=checks.filter(c=>!c.ok).map(c=>c.text);return miss.length?machineLabels(theme)[i]+"："+miss.join("、"):"";};
 const submit=btn(theme.kind==="camera"?"檢查三部相機":"檢查三扇門",()=>{if(ui.disposed||ui.result?.success)return;const r=machineResult(theme,state);ui.report(r.success,r.success?machinesTitle+"都符合所有要求！":"還沒達標："+r.checks.map((checks,i)=>resultsText(checks,i)).filter(Boolean).join("；")+"。可逐一調整，再檢查。",{goals:r.goals});render();submit.disabled=r.success;},{class:"ia-primary","data-complete":"1"});
 const reset=()=>{if(ui.disposed)return;ui.reset();state=initialMachines(theme);selected=0;preview=false;submit.disabled=false;render();ui.notify(machinesTitle+"已清空。配件可以重新分配。");};
 ui.foot.append(submit,btn("重新開始",reset,{"data-reset":"1",class:"ia-reset"}));render();ui.notify("先點要調整的"+(theme.kind==="camera"?"相機":"房門")+"，裝零件並觀察效果。"+machinesTitle+"共用零件數量。");
 return {getState:()=>({...clone(state),selected,finished:!!ui.result?.success,result:ui.result,disposed:ui.disposed}),reset,dispose:ui.dispose};
}
// Only expose actions actually valid for each performance's actors in the editor.
stageThemes["C31-1:20"].actions=stageThemes["C31-1:20"].actions.filter(a=>a.actor===0?["open:0","close:0"].includes(a.id):a.id.startsWith("take:")||a.id.startsWith("hide:"));
stageThemes["C31-2:03"].actions=stageThemes["C31-2:03"].actions.filter(a=>a.id!=="wave");
function mountPerformance(params,theme){
 const ui=challengeSetup({...params,theme});
 let plan=Array.from({length:theme.beats},()=>Array(theme.tracks.length).fill(null)),state=challengeStageInitial(theme),selection={beat:0,track:0},timer=null;
 const timeline=add(ui.board,"div",{class:"ia-timeline"}),actions=add(ui.board,"div",{class:"ia-actions"}),toolbar=add(ui.board,"div",{class:"ia-toolbar"});
 const resetPreview=()=>{stop();state=challengeStageInitial(theme);};
 const stop=()=>{if(timer!==null){clearInterval(timer);timer=null;}};
 const summary=()=>{
   if(theme.kind==="parade")return "完成演員 "+state.performers.length+"/3・紙花 "+state.paper+" 包";
   if(theme.kind==="puppet"){const e=state.events.filter(x=>x.type==="hide");return "中央 "+e.filter(x=>x.side==="center").length+"/1・側路 "+e.filter(x=>x.side==="side").length+"/1・框 "+(state.cover?"開":"關");}
   if(theme.kind==="tea")return "已喝 "+state.drinks.length+"/2・椅子 "+(state.seat===null?"空":theme.tracks[state.seat]);
   return "四客遮護 "+state.coverage.join("・")+" 拍；改向 "+state.turns+"/5";
 };
 const hints=Array.from({length:theme.beats},(_,i)=>{const beat=i+1;if(theme.kind==="parade"){const w=theme.schedule?.parade??{2:[0,1],4:[1,2],6:[0,2]};return (w[beat]??[]).map(i=>paradeActors[i]).join("／");}if(theme.kind==="puppet"){const w=theme.schedule?.puppet??{side:[3,4,5],center:[2,6]};return [w.center.includes(beat)?"中央":"",w.side.includes(beat)?"側":""].filter(Boolean).join("／");}if(theme.kind==="tea"){const w=theme.schedule?.tea??{first:[2,3],second:[5]};return [w.first.includes(beat)?"首位":"",w.second.includes(beat)?"第二位":""].filter(Boolean).join("／");}return rainAt(beat);});
 const render=()=>{
   const planned=evaluateStage(theme,plan);
   const snapshots=[];let future=challengeStageInitial(theme);for(const commands of plan){future=challengeStageStep(theme,future,commands);snapshots.push(future);}
   goalList(ui.goals,stageChecks(theme,planned.state),"按目前排法試演完的目標");
   ui.stage.innerHTML=stageSvg(theme,state,ui.uid);ui.status.innerHTML=`<span>第 ${state.beat} / ${theme.beats} 拍</span><span>${esc(summary())}</span><span>衝突 ${state.errors.length}</span>`;
   timeline.replaceChildren();
   const caption=theme.kind==="umbrella"?"每拍四位客人落雨的位置由左到右；三條短線是傘的中央位置。": "上排顯示哪個時間可表演或通過；先點拍槽，再選動作。";
   add(timeline,"p",{class:"ia-beat"},esc(caption));
   const header=add(timeline,"div",{class:"ia-cells ia-windows"});
   hints.forEach((h,i)=>{if(theme.kind!=="umbrella"){add(header,"span",{},`<b>${i+1}</b>${esc(h||"—")}`);return;}const cell=add(header,"span",{class:"ia-rain-cell"},`<b>第${i+1}拍</b><svg viewBox="0 0 128 22" role="img" aria-label="第${i+1}拍四客雨落位置"><path d="M0 17H128" stroke="#94adc1" stroke-width="1.5"/>${[145,320,495].map((v,j)=>`<path d="M${v/5} 1V15" stroke="${["#e8a1a1","#99c7e9","#edd187"][j]}" stroke-width="2"/>`).join("")}${h.map((v,j)=>`<g><circle cx="${v/5}" cy="17" r="3.5" fill="#a5e8ff" stroke="#142333"/><text x="${v/5}" y="10" font-size="8" text-anchor="middle" fill="#eff7fb">${j+1}</text></g>`).join("")}</svg>`);cell.title="第"+(i+1)+"拍，四位賓客落雨位置由左至右。";});
   if(theme.kind!=="umbrella"){
     const row=add(timeline,"div",{class:"ia-track","data-resource-timeline":"1"});add(row,"strong",{},theme.kind==="tea"?"椅／杯":theme.kind==="puppet"?"棒／幕":"冠章／紙花");
     const cells=add(row,"div",{class:"ia-cells"});
     snapshots.forEach((snap,i)=>{const holder=name=>name===null||name===undefined?"空":theme.kind==="parade"?paradeActors[name]:theme.kind==="puppet"?puppets[name]:theme.tracks[name];
       const status=theme.kind==="tea"?"椅："+holder(snap.seat)+"｜杯："+holder(snap.cup):theme.kind==="puppet"?"棒："+holder(snap.holder)+"｜"+(snap.cover?"側開":"中央開"):"冠："+holder(snap.holder)+"｜紙花 "+snap.paper;
       const e=add(cells,"span",{"data-resource-beat":String(i+1),title:"第"+(i+1)+"拍結束後（依目前排表）"},esc(status));e.style.cssText="font-size:.72rem;line-height:1.3;padding:3px 1px;overflow-wrap:anywhere";});
     add(timeline,"p",{class:"ia-beat"},"依當前排表預演，每拍結束後資源歸屬；"+(theme.kind==="tea"?"同拍先影子、後本尊。椅和杯各只有一個。":"空＝尚未交付；動作衝突仍由正式演出判定。"));
   }
   for(let t=0;t<theme.tracks.length;t++){
     const row=add(timeline,"div",{class:"ia-track"});add(row,"strong",{},esc(theme.tracks[t]));const cells=add(row,"div",{class:"ia-cells"});
     for(let b=0;b<theme.beats;b++){
       const id=plan[b][t],a=theme.actions.find(x=>x.id===id),bt=btn((b+1)+"・"+(a?.label??"留空"),()=>{if(ui.disposed||ui.result?.success)return;stop();selection={beat:b,track:t};render();},{class:"ia-cell","data-beat":String(b),"data-track":String(t),"aria-pressed":String(selection.beat===b&&selection.track===t),"aria-label":theme.tracks[t]+"第"+(b+1)+"拍 "+(a?.label??"留空")});
       bt.disabled=!!ui.result?.success;if(state.beat===b+1)bt.dataset.current="1";
       const error=planned.state.errors.find(e=>e.beat===b+1&&e.track===t);
       if(error){bt.dataset.issue="true";bt.append(mk("span",{class:"irc-conflict"}," ×"));bt.setAttribute("aria-label",theme.tracks[t]+"第"+(b+1)+"拍 "+(a?.label??"留空")+"，"+error.msg);}
       cells.append(bt);
     }
   }
   actions.replaceChildren();add(actions,"p",{class:"ia-beat"},esc("正在編輯："+theme.tracks[selection.track]+"・第"+(selection.beat+1)+"拍"));
   const problem=planned.state.errors.find(e=>e.beat===selection.beat+1&&e.track===selection.track);
   if(problem)add(actions,"p",{class:"irc-local-issue",role:"status"},esc("這一拍的問題："+problem.msg));
   if(planned.state.errors.length){const list=add(actions,"details",{class:"irc-conflict-list"});add(list,"summary",{},esc("查看排表中的問題（"+planned.state.errors.length+"個）"));for(const e of planned.state.errors)add(list,"p",{},esc("第"+e.beat+"拍／"+theme.tracks[e.track]+ "："+e.msg));}const row=add(actions,"div",{class:"ia-action-buttons"});
   const choose=id=>{
     if(ui.disposed||ui.result?.success)return;ui.clearReport();resetPreview();plan[selection.beat][selection.track]=id;
     const label=theme.actions.find(x=>x.id===id)?.label??"保留原狀";
     ui.notify("已安排："+label+"。可改任何拍，或預演檢查。");ui.snd("interaction");
     let next=selection.beat*theme.tracks.length+selection.track+1;if(next<theme.beats*theme.tracks.length)selection={beat:Math.floor(next/theme.tracks.length),track:next%theme.tracks.length};
     render();
   };
   for(const a of theme.actions){const bt=btn(a.label,()=>choose(a.id),{class:"ia-action","data-action":a.id,"aria-pressed":String(plan[selection.beat][selection.track]===a.id)});bt.disabled=!!ui.result?.success;row.append(bt);}
   const blank=btn("留空",()=>choose(null),{class:"ia-remove","data-blank":"1"});blank.disabled=!!ui.result?.success;row.append(blank);
   stepBtn.disabled=state.beat>=theme.beats||!!ui.result?.success;playBtn.disabled=!!ui.result?.success;rewindBtn.disabled=!!ui.result?.success;
   playBtn.textContent=timer===null?"連續預演":"暫停預演";
 };
 const step=()=>{
   if(ui.disposed||ui.result?.success||state.beat>=theme.beats){stop();render();return;}
   const prior=state.errors.length;state=challengeStageStep(theme,state,plan[state.beat]);ui.notify(state.notes.join(" "),state.errors.length>prior?"failure":"");ui.snd(state.errors.length>prior?"error":"interaction");
   if(state.beat>=theme.beats){stop();const r=stageResult(theme,state);ui.notify(r.reason+"（預演；按「檢查演出」確認）",r.success?"success":"failure");}
   render();
 };
 const stepBtn=btn("下一拍",step,{class:"ia-secondary","data-step":"1"});
 const playBtn=btn("連續預演",()=>{if(ui.disposed||ui.result?.success)return;if(timer!==null){stop();render();}else{if(state.beat>=theme.beats)state=challengeStageInitial(theme);timer=setInterval(step,650);step();}},{class:"ia-secondary","data-play":"1"});
 const rewindBtn=btn("回第一拍",()=>{resetPreview();render();ui.notify("保留拍表，已回到第一拍前。");},{"data-rewind":"1"});
 toolbar.append(stepBtn,playBtn,rewindBtn);
 const submit=btn("檢查演出",()=>{if(ui.disposed||ui.result?.success)return;stop();const r=evaluateStage(theme,plan);state=r.state;ui.report(r.success,r.reason,{errors:state.errors.length});render();submit.disabled=r.success;},{class:"ia-primary","data-complete":"1"});
 const reset=()=>{if(ui.disposed)return;ui.reset();resetPreview();plan=Array.from({length:theme.beats},()=>Array(theme.tracks.length).fill(null));selection={beat:0,track:0};submit.disabled=false;render();ui.notify("拍表清空。先安排各拍，再預演或驗收。");};
 const vis=()=>{if(document.hidden){stop();render();}};
 document.addEventListener("visibilitychange",vis);ui.foot.append(submit,btn("重新開始",reset,{"data-reset":"1",class:"ia-reset"}));
 render();ui.notify("先點下方一個拍槽，再選角色動作。排好後按「下一拍」觀看，或「檢查演出」一次檢查。");
 return {getState:()=>({state:clone(state),plan:clone(plan),selection:{...selection},playing:timer!==null,finished:!!ui.result?.success,result:ui.result,disposed:ui.disposed}),reset,dispose:()=>{stop();document.removeEventListener("visibilitychange",vis);ui.dispose();}};
}
function known(params,group){return resolveConfig(params);}
const version=(id,name,group,academies)=>({id,name,themes:academies.map(academyId=>{const t=group[id+":"+academyId];return {academyId,label:t.label,playerGuide:t.playerGuide};})});
export const games=[
 {id:"C31",name:"時序排演",versions:[version("C31-1","單軌因果",stageThemes,["01","20"]),version("C31-2","多軌競用",stageThemes,["03","40"])],resolveConfig,mount:p=>mountPerformance(p,known(p,stageThemes))},
 {id:"C32",name:"裝置解謎",versions:[version("C32-1","多段機能",assemblyThemes,["01","20"]),version("C32-2","相容轉接",assemblyThemes,["40","32"])],resolveConfig,mount:p=>{const t=known(p,assemblyThemes);return ["dragon","vase"].includes(t.kind)?mountRoute(p,t):mountMachines(p,t);}}
];

export function resolveConfig({versionId,academyId,config}){
 const defs=versionId.startsWith('C31-')?stageThemes:assemblyThemes,templates=Object.entries(defs).filter(([k])=>k.startsWith(versionId+':')).map(([,v])=>v);
 if(!templates.length)throw Error('未知具名版本');
 return resolveExternalConfig({config,fallback:()=>clone(defs[versionId+':'+academyId]),validate:f=>{
  const {board,stock,machineOrder,schedule,scene,...base}=f;assertFixtureShape(base,templates);
  const model=templates.find(t=>t.kind===f.kind);if(!model||typeof scene!=='string'||!new RegExp('^'+academyId+'-0[1-3]$').test(scene))throw Error('題材素材或版本不符');
  if(versionId.startsWith('C32-')){
   if(JSON.stringify(f.slots.map(s=>[s.id,s.parts.map(x=>x.id)]))!==JSON.stringify(model.slots.map(s=>[s.id,s.parts.map(x=>x.id)])))throw Error('裝置核心零件ID不可改寫');
   if(versionId==='C32-1'){
    if(!board||!['energy','swaps'].every(k=>Number.isInteger(board[k])&&board[k]>0)||!Array.isArray(board.edges)||board.edges.some(e=>!['S','A','B','G'].includes(e.from)||!['S','A','B','G'].includes(e.to))||!['S','A','B','G'].every(k=>Array.isArray(board.positions[k])&&board.positions[k].length===2&&board.positions[k].every(Number.isFinite)&&typeof board.labels[k]==='string'))throw Error('路段配置不完整');
    assertFixtureShape(board,[routeBoards[f.kind]]);
   }else{
    if(!stock||!machineOrder||machineOrder.length!==3||new Set(machineOrder).size!==3||machineOrder.some(i=>![0,1,2].includes(i))||Object.keys(stock).some(k=>!model.slots.some(s=>s.parts.some(x=>x.id===k)))||Object.values(stock).some(x=>!Number.isInteger(x)||x<0||x>6))throw Error('裝置庫存或目標排列不合法');
   }
  }else{
   if(f.beats!==6||JSON.stringify(f.actions.map(a=>a.id))!==JSON.stringify(model.actions.map(a=>a.id))||f.tracks.length!==model.tracks.length)throw Error('時序動作契約不符');
   if(!schedule||f.kind==='parade'&&!schedule.parade||f.kind==='puppet'&&!schedule.puppet||f.kind==='tea'&&!schedule.tea)throw Error('時序表不完整');
  }
 }});
}
