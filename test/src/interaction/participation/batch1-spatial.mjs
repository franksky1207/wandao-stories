// R10 取景與翻折：有限局內模型、純規則與呈現分離。
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
const rad=d=>d*Math.PI/180;
const fmt=n=>Number(n.toFixed(3));
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const THEMES={
 'P18-1':{
  '02':{label:'天文學院｜魚月入嘴',scene:'assets/backgrounds/02/02-02.webp',kind:'moon',title:'把魚月塞進嘴巴',detail:'取景於遠月既有軌跡的一刻，窗前紙魚並不跟著月亮移動。換視點，讓同一輪月被魚嘴吞下或溜走。'},
  '20':{label:'機械學院｜倒城入杯',scene:'assets/backgrounds/20/20-02.webp',kind:'cup',title:'倒懸城堡的酒杯',detail:'遠方倒城與近處杯口互不相接。調視點、焦距及裁框，可把同一座城看成杯中帆船。'}
 },
 'P18-2':{
  '11':{label:'生態學院｜玻璃反像',scene:'assets/backgrounds/11/11-03.webp',kind:'glass',title:'玻璃裡是魚還是拖鞋',detail:'魚在水席、鞋在近層反像。視位改變兩層相逆的投影，滑動偏遮片只遮反像。可留下兩幅比較。'},
  '40':{label:'創世學院｜真洞與暗帶',scene:'assets/backgrounds/40/40-03.webp',kind:'mountain',title:'三口山的取景框',detail:'三個真洞會透出遠景，暗礦帶始終是實面。移動相機、選仰角與取景孔，暗處不宣告新洞或修改山體。'}
 },
 'P20-1':{
  '02':{label:'天文學院｜燕尾月紙藝',scene:'assets/backgrounds/02/02-02.webp',kind:'paper',title:'燕尾月的第二張臉',detail:'三段相接紙片，折動父片會帶動尾片；正背紋理隨同一折線轉向。可任意展示，不需站立。'},
  '25':{label:'資訊學院｜展頁信封',scene:'assets/backgrounds/25/25-02.webp',kind:'dog',title:'把狗屁股摺進信封',detail:'四片展頁的圖樣依相連鉸鏈一同摺轉，最窄可放進紙信封，超寬也可收工。'}
 },
 'P20-2':{
  '33':{label:'美術學院｜華麗門面',scene:'assets/backgrounds/33/33-02.webp',kind:'facade',title:'雕花門面與簡陋後牆',detail:'小屋展片沿垂直折線翻轉。掛件遇桌面限位不能硬折，取下後才能貼合；揭露金飾背後的補丁磚牆。'},
  '40':{label:'創世學院｜三折木架',scene:'assets/backgrounds/40/40-02.webp',kind:'brace',title:'三折架收回桌底',detail:'三段普通木臂與卸座，硬化試件有凸角。先折上臂或取下試件都可，帶件穿過限位則保留原角，不折真硬殼。'}
 }
};
export const spatialThemes=THEMES;
function theme(version,academy){const x=THEMES[version]?.[academy];if(!x)throw Error('未驗證的版本／學院配置');return x;}

// P18 固定樣件：位置只讀，玩家改的是相機參數、實際裁框與遮片。
const freezeObjects=rows=>Object.freeze(rows.map(x=>Object.freeze(x)));
const OBJECTS={
 moon:freezeObjects([{id:'moon',x:42,y:-26,z:360,size:88},{id:'ridge',x:0,y:37,z:240,size:130},{id:'fish',x:20,y:9,z:32,size:155}]),
 cup:freezeObjects([{id:'city',x:30,y:-49,z:280,size:160},{id:'cup',x:-40,y:10,z:26,size:160}]),
 glass:freezeObjects([{id:'fish1',x:-48,y:2,z:190,size:65},{id:'fish2',x:77,y:43,z:230,size:39},{id:'shoe',x:-33,y:19,z:15,size:95,reflect:true}]),
 mountain:freezeObjects([{id:'beacon1',x:-107,y:-3,z:165,size:31},{id:'beacon2',x:14,y:87,z:170,size:35},{id:'beacon3',x:107,y:-18,z:200,size:24},{id:'mountain',x:0,y:15,z:65,size:235}])
};
export function initialView(version,academy){
 const kind=theme(version,academy).kind;
 return {versionId:version,academyId:academy,kind,cameraX:0,cameraY:0,yaw:0,pitch:0,zoom:1,frame:'full',maskShift:0,glassMask:true,snapshots:[null,null],completed:false};
}
const cameraParams=s=>({cameraX:s.cameraX,cameraY:s.cameraY,yaw:s.yaw,pitch:s.pitch,zoom:s.zoom,frame:s.frame,maskShift:s.maskShift,glassMask:s.glassMask});
export function fixedWorld(s){return OBJECTS[s.kind].map(o=>({...o}));}
export function project(o,s){
 const sign=o.reflect?-1:1;
 // 真實有限視點旋轉：針對固定樣件錨點作透視投影；近平面為焦距190。
 const yaw=rad(s.yaw||0),pitch=rad(s.pitch||0);
 const X=o.x-sign*s.cameraX,Y=o.y-sign*s.cameraY,Z=190+o.z;
 const x=X*Math.cos(yaw)-Z*Math.sin(yaw),z=X*Math.sin(yaw)+Z*Math.cos(yaw);
 const y=Y*Math.cos(pitch)-z*Math.sin(pitch),d=Y*Math.sin(pitch)+z*Math.cos(pitch);
 const k=190/Math.max(65,d)*s.zoom;
 return {x:320+x*k,y:174+y*k,scale:k,size:o.size*k};
}
export function projectPlane(o,s){
 const q=project(o,s),u=project({...o,x:o.x+1},s),v=project({...o,y:o.y+1},s);
 // 平面紋樣在中心以投影 Jacobian 表示，供有限角表的紙窗與樣件。
 return {x:q.x,y:q.y,ux:u.x-q.x,uy:u.y-q.y,vx:v.x-q.x,vy:v.y-q.y};
}
export function viewFrame(s){
 const frames={full:[22,17,596,305],narrow:[118,21,404,297],top:[24,18,592,171],left:[24,18,334,302]};
 const [x,y,w,h]=frames[s.frame];return {x,y,w,h};
}
export function viewProjection(s){
 const box=viewFrame(s),objects=OBJECTS[s.kind].map(o=>({id:o.id,...project(o,s)}));
 return {frame:box,objects,worldFingerprint:JSON.stringify(OBJECTS[s.kind])};
}
export function updateView(s,action,value){
 if(s.completed)return s;
 const n={...s};
 if(action==='cameraX'){const x=clamp(Number(value)||0,-115,115);n.cameraX=s.kind==='mountain'?Math.round(clamp(x,-90,90)/90)*90:x;}
 else if(action==='cameraY')n.cameraY=clamp(Number(value)||0,-65,65);
 else if(action==='yaw'){if(![-15,0,15].includes(Number(value)))return s;n.yaw=Number(value);}
 else if(action==='pitch'){if(![-12,0,12].includes(Number(value)))return s;n.pitch=Number(value);}
 else if(action==='zoom')n.zoom=clamp(Number(value)||1,.8,1.35);
 else if(action==='frame'){if(!['full','narrow','top','left'].includes(value))return s;n.frame=value;}
 else if(action==='maskShift')n.maskShift=clamp(Number(value)||0,-155,155);
 else if(action==='glassMask')n.glassMask=!!value;
 else if(action==='snapshot'){if(value!==0&&value!==1)return s;n.snapshots=s.snapshots.map((old,i)=>i===value?cameraParams(s):old);}
 else if(action==='finish')n.completed=true;
 else return s;
 return n;
}

// P20 有限親子折面。幾何以共同鉸鏈軸的父子累積剛性旋轉為唯一權威。
export function foldDefinition(version,academy){
 const kind=theme(version,academy).kind;
 const specs={paper:[100,110,67],dog:[87,92,77,55],facade:[105,112,66],brace:[108,103,76]};
 const widths=specs[kind];
 return {kind,widths,angles:[0,90,180],height:kind==='facade'?122:kind==='brace'?62:100,attachment:version==='P20-2'?{panel:1,u:widths[1]*.64,v:0,width:30,height:38,depth:kind==='brace'?35:29}:null};
}
export function initialFold(version,academy){const def=foldDefinition(version,academy);return {versionId:version,academyId:academy,angles:def.widths.map(()=>0),attached:!!def.attachment,completed:false,message:'各片目前展開。'};}
const add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,k)=>a.map(x=>x*k);
function plane(origin,dir,n,u,v,w=0){return add(add(add(origin,mul(dir,u)),[0,v,0]),mul(n,w));}
export function foldGeometry(s,angles=s.angles){
 const def=foldDefinition(s.versionId,s.academyId);const out=[];
 let origin=[-def.widths.reduce((x,y)=>x+y,0)/2,0,0],orientation=0;
 for(let i=0;i<def.widths.length;i++){
  orientation+=angles[i];const t=rad(orientation),dir=[Math.cos(t),0,Math.sin(t)],normal=[-Math.sin(t),0,Math.cos(t)],width=def.widths[i],h=def.height;
  const corners=[plane(origin,dir,normal,0,-h/2),plane(origin,dir,normal,width,-h/2),plane(origin,dir,normal,width,h/2),plane(origin,dir,normal,0,h/2)];
  out.push({id:i,origin:[...origin],orientation,dir,normal,width,height:h,corners,hinge:plane(origin,dir,normal,width,0)});
  origin=plane(origin,dir,normal,width,0);
 }
 return out;
}
function attachmentCorners(s,angles){
 const a=foldDefinition(s.versionId,s.academyId).attachment;if(!a||!s.attached)return [];
 const p=foldGeometry(s,angles)[a.panel],points=[];
 for(const u of [a.u-a.width/2,a.u+a.width/2])for(const v of [a.v-a.height/2,a.v+a.height/2])for(const w of [0,a.depth])points.push(plane(p.origin,p.dir,p.normal,u,v,w));
 return points;
}
// 限位平面：根板承托台在其平面之下為實體，掛件角點不可進入。
// 掃過角域採實際剛體角點逐 1° 求值；阻擋進入明顯有界區域，不推廣通用物理碰撞。
export function foldBlocked(s,angles){
 const panel=foldGeometry(s,angles)[0],bounds=[panel.origin[0],panel.origin[0]+panel.width],half=panel.height/2;
 return attachmentCorners(s,angles).some(([x,y,z])=>x>bounds[0]+.05&&x<bounds[1]-.05&&Math.abs(y)<half&&z<-.1);
}
export function sweptFold(s,panel,target){
 if(s.completed||!Number.isInteger(panel)||panel<1||panel>=s.angles.length||![0,90,180].includes(target))return {legal:false,reason:'不在合法鉸鏈域。'};
 const a=s.angles[panel],delta=target-a,steps=Math.max(1,Math.ceil(Math.abs(delta)));
 for(let i=0;i<=steps;i++){
  const test=s.angles.slice();test[panel]=a+delta*i/steps;
  if(foldBlocked(s,test))return {legal:false,reason:'掛件凸出碰到實體限位，保留原折角。',firstContact:fmt(test[panel])};
 }
 const angles=s.angles.slice();angles[panel]=target;return {legal:true,angles};
}
export function updateFold(s,action,value){
 if(s.completed)return s;
 if(action==='finish')return {...s,completed:true};
 if(action==='fold'){
  const {panel,target}=value||{},res=sweptFold(s,panel,target);
  return res.legal?{...s,angles:res.angles,blocked:false,contactAngle:null,message:'折線 '+panel+' → '+target+'°；相連尾片隨同轉動。'}:{...s,message:res.reason,blocked:true,contactAngle:res.firstContact};
 }
 if(action==='attachment'){
  const def=foldDefinition(s.versionId,s.academyId);if(!def.attachment)return s;
  const candidate={...s,attached:!s.attached,blocked:false,contactAngle:null};
  if(candidate.attached&&foldBlocked(candidate,candidate.angles))return {...s,message:'目前貼合，掛件沒有放置空間；先展開。',blocked:true};
  return {...candidate,message:candidate.attached?'已裝回卸座。':'已把掛件取至桌上，片上限位解除。'};
 }
 return s;
}

let sequence=0;
const f=n=>fmt(n);
function sceneImage(t,assetURL,s,move=0){const url=assetURL?assetURL(t.scene):new URL('../../../'+t.scene,import.meta.url).href;return `<image href="${esc(url)}" x="${-16-s.cameraX*move}" y="${-158-s.cameraY*move}" width="672" height="672" opacity=".82" preserveAspectRatio="xMidYMid slice"/>`;}
function fishPaper(){return `<path fill="url(#paper)" fill-rule="evenodd" stroke="#f2d9a4" stroke-width="2.2" d="M-148,-19 Q-133,-65 -54,-66 Q4,-76 40,-38 L104,-61 L88,-8 L120,41 L42,19 Q12,65 -67,53 Q-136,47 -148,-19 Z M-125,-8 Q-75,-35 -43,-8 Q-74,30 -125,-8 Z"/><path fill="none" stroke="#d4a273" stroke-width="2" d="M-27,-52 Q-56,-9 -25,40 M-12,-51 Q8,-16 -10,37 M29,-30 Q7,3 32,24 M45,2 L92,-36 M46,3 L101,31"/><circle cx="-101" cy="-33" r="10" fill="#243a3d" stroke="#f8d9ac" stroke-width="3"/><circle cx="-99" cy="-36" r="3" fill="#f8f0bf"/><path fill="#f1cd9a" d="M-21,-66 Q-5,-105 20,-65 L-9,-58 Z"/>`;}
function moonArt(){return `<circle r="52" fill="url(#moon)" stroke="#fff4cc" stroke-width="2"/><circle cx="-19" cy="-12" r="13" fill="#e9c588" opacity=".53"/><circle cx="21" cy="19" r="9" fill="#e7b97d" opacity=".5"/><path d="M-30 26Q-14 35 8 28" stroke="#cda777" opacity=".6" stroke-width="3" fill="none"/>`;}
function cityArt(){let towers='';for(let i=0;i<5;i++){let x=-84+i*33,h=[65,100,79,116,55][i];towers+=`<path d="M${x},-8 l0,-${h} l12,-15 l15,15 v${h} Z" fill="${i%2?'#527e8c':'#899d9d'}" stroke="#e7cc88" stroke-width="1.6"/><path d="M${x+6},-${h-8}v17 m8,-16v17 m-8,8v11 m8,-11v11" stroke="#fcdb97" stroke-width="3"/>`;}return `<g transform="rotate(180)">${towers}<path d="M-94 -10L94 -10L59 12 -50 12Z" fill="#324e5b" stroke="#d8d6ba" stroke-width="2"/><path d="M-52 12L-27 36 38 36 59 12" fill="#273c43" stroke="#a8baa7"/></g>`;}
function cupArt(){return `<ellipse rx="69" ry="18" cy="-47" fill="#b6e9e8" fill-opacity=".16" stroke="#daeecc" stroke-width="3"/><path d="M-69,-47Q-61,20 -12,45L-8,84H-45Q-58,92 -47,99H47Q58,92 45,84H8L12,45Q61,20 69,-47Q0,-12 -69,-47Z" fill="url(#glass)" stroke="#b6dfe1" stroke-width="3"/><path d="M-49,-30Q-43,15 -15,29" stroke="#fff" stroke-opacity=".64" fill="none" stroke-width="4"/><ellipse cy="-47" rx="63" ry="12" fill="none" stroke="#f3d385" stroke-width="2"/><path d="M-13,49v33" stroke="#f8e3a7" stroke-width="3"/>`;}
function fishArt(){return `<path d="M-43,0Q-17,-32 27,-7L52,-27L42,1 53,24 24,9Q-19,32 -43,0Z" fill="url(#fish)" stroke="#d8e2c8" stroke-width="2"/><circle cx="-24" cy="-4" r="4" fill="#112f3a"/><path d="M-7,-14Q7,1 -5,14 M8,-10Q23,1 12,10" stroke="#659fa1" stroke-width="1.6" fill="none"/><path d="M0,-13L11,-26 19,-10" fill="#ddcc96"/>`;}
function shoeArt(){return `<path d="M-45,18Q-62,12 -46,-1L-20,-36Q-8,-43 3,-32L18,-9Q46,-17 56,0L57,14Q31,24 -45,18Z" fill="#a9d3cf" fill-opacity=".72" stroke="#d9ebe1" stroke-width="2"/><path d="M-30,-11L-4,-20 M-23,-2L4,-11 M-18,7L10,-2" opacity=".65" stroke="#3a6772" stroke-width="3"/><path d="M-45,19L55,19" stroke="#284f61" stroke-width="4"/>`;}
const mountainMaskPath='M-155,89 L-122,18 -74,-83 -33,-34 9,-92 47,-25 91,-65 143,89 Z M-115,14 a17,25 0 1,0 34,0 a17,25 0 1,0 -34,0 M-29,32 a21,19 0 1,0 42,0 a21,19 0 1,0 -42,0 M58,9 a17,24 0 1,0 34,0 a17,24 0 1,0 -34,0';
function mountainArt(){return `<path d="${mountainMaskPath}" fill-rule="evenodd" fill="url(#mineral)" stroke="#f2c17f" stroke-width="3"/><path d="M-58,-54L-26,-11 5,-64 18,-32 49,5 65,-24 102,20" fill="none" stroke="#d8b178" stroke-width="8" opacity=".65"/><path d="M-54,69Q-20,37 16,68T89,64" fill="none" stroke="#1b2432" stroke-width="17"/><path d="M-44,72L-29,62 1,63 M27,68l18,5 M64,72l15,-8" fill="none" stroke="#474658" stroke-width="3"/><path d="M-145,84L-116,21M-74,-75l-25,61M9,-86L1,-60M91,-56l27,80" stroke="#f9dda1" stroke-width="1.5" opacity=".73"/>`;}
function scopedArt(markup,id){return markup.replace(/url\(#([\w-]+)\)/g,(_,x)=>'url(#'+id+'-'+x+')');}
export function renderViewSVG(s,t,assetURL,id='view',skipScene=false){
 const b=viewFrame(s);
 const art=s.kind;const p=OBJECTS[art];
 const gradientDefs=`<linearGradient id="${id}-paper" x2=".75" y2="1"><stop stop-color="#bc7251"/><stop offset=".58" stop-color="#682f40"/><stop offset="1" stop-color="#372a3a"/></linearGradient><radialGradient id="${id}-moon" cx=".32" cy=".28"><stop stop-color="#fff8cf"/><stop offset=".7" stop-color="#f0d595"/><stop offset="1" stop-color="#c09361"/></radialGradient><linearGradient id="${id}-glass" x2="1" y2=".8"><stop stop-color="#8eced9" stop-opacity=".8"/><stop offset=".47" stop-color="#e7f8ec" stop-opacity=".06"/><stop offset="1" stop-color="#2f6d7b" stop-opacity=".9"/></linearGradient><linearGradient id="${id}-fish"><stop stop-color="#e9c393"/><stop offset=".63" stop-color="#b0d6cb"/><stop offset="1" stop-color="#578c97"/></linearGradient><linearGradient id="${id}-mineral" x2="1" y2="1"><stop stop-color="#dbc7a2"/><stop offset=".48" stop-color="#876e61"/><stop offset="1" stop-color="#494050"/></linearGradient>`;
 let content='';
 if(art==='moon'){
  content+=`<path d="M0 265Q136 207 268 280T640 250V340H0Z" fill="#233c4b" opacity=".44"/>`;
 }
 if(art==='glass')content+=`<path d="M0 85H640V317H0Z" fill="#113949" opacity=".25"/><path d="M0 135Q90 105 178 138T380 130T640 123 M0 251Q150 230 305 257T640 241" stroke="#b2ddcc" stroke-opacity=".38" stroke-width="2" fill="none"/>`;
 for(const o of [...p].sort((a,b)=>b.z-a.z)){
  const q=project(o,s);let glyph='';
  if(o.id==='moon')glyph=moonArt();
  else if(o.id==='ridge')glyph='<path d="M-130 14Q-82 -15 -48 4T22 -9L85 3 130 26V42H-130Z" fill="#30505a" stroke="#88b2a34d"/>';
  else if(o.id==='fish')glyph=fishPaper();
  else if(o.id==='city')glyph=cityArt();
  else if(o.id==='cup')glyph=cupArt();
  else if(o.id.startsWith('fish'))glyph=fishArt();
  else if(o.id==='shoe')glyph=shoeArt();
  else if(o.id.startsWith('beacon'))glyph='<circle r="31" fill="#fff8ad" opacity=".25"/><circle r="18" fill="#deffdb"/><path d="M0 -24V24M-24 0H24" stroke="#fff9d1" stroke-width="2"/>';
  else if(o.id==='mountain')glyph=mountainArt();
  const factor=o.id==='fish2'?.74:o.id==='mountain'?1.48:o.id==='moon'?1.76:1;
  const m=projectPlane(o,s), transform=`matrix(${f(m.ux*factor)} ${f(m.uy*factor)} ${f(m.vx*factor)} ${f(m.vy*factor)} ${f(q.x)} ${f(q.y)})`;
  const mask=art==='glass'&&o.reflect&&s.glassMask?` mask="url(#${id}-reflection-mask)"`:'';
  content+=`<g${mask}><g transform="${transform}">${scopedArt(glyph,id)}</g></g>`;
 }
 const filter=art==='glass'&&s.glassMask?`<path d="M${f(280+s.maskShift)} 18h87v302h-87Z" fill="#8baebc" opacity=".12" stroke="#c7dfca" stroke-width="2" stroke-dasharray="6 3"/>`:'';
 return `<svg viewBox="0 0 640 340" role="img" aria-label="${esc(t.title)}即時取景" xmlns="http://www.w3.org/2000/svg"><defs>${gradientDefs}<clipPath id="${id}-frame"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="9"/></clipPath><mask id="${id}-reflection-mask" maskUnits="userSpaceOnUse"><rect width="640" height="340" fill="white"/><rect x="${f(280+s.maskShift)}" width="87" height="340" fill="black"/></mask></defs><rect width="640" height="340" fill="#24353b" opacity="${skipScene?0:1}"/>${skipScene?'':sceneImage(t,assetURL,s,.06)}<g clip-path="url(#${id}-frame)">${content}${filter}</g><path d="M0 0H640V340H0Z M${b.x} ${b.y}h${b.w}v${b.h}h-${b.w}Z" fill-rule="evenodd" fill="#101b23" opacity=".84"/><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="9" fill="none" stroke="#c3b47a" stroke-width="2"/><path d="M${b.x+15} ${b.y+42}v-27h30 M${b.x+b.w-45} ${b.y+15}h30v27 M${b.x+15} ${b.y+b.h-42}v27h30 M${b.x+b.w-45} ${b.y+b.h-15}h30v-27" stroke="#fff4cc" stroke-width="2.4" fill="none"/><circle cx="${b.x+b.w/2}" cy="${b.y+b.h/2}" r="13" fill="none" stroke="#f8e7b6" stroke-width="1.1" opacity=".42"/><path d="M${b.x+b.w/2-18} ${b.y+b.h/2}h36 M${b.x+b.w/2} ${b.y+b.h/2-18}v36" stroke="#f8e7b6" stroke-width="1" opacity=".34"/></svg>`;
}

const proj3=([x,y,z])=>[320+x*1.34+z*.64,173+y*.86-z*.68+x*.10];
const depth=([x,y,z])=>-.34*x+.32*y+z*.85;
const xy=p=>proj3(p).map(f).join(',');
const poly=points=>points.map(xy).join(' ');
function texturedFace(kind,i,front,w,h){
 const X=w/2,Y=h/2;
 let art='';
 const stars='<path d="m0,-12 3,8 9,4 -9,3 -3,9 -3,-9 -9,-3 9,-4Z" fill="#f1c97a"/>';
 if(kind==='paper'){
  const center=i===0?'<path d="M-26 -9Q-13 -36 16 -22Q42 -4 18 14Q-9 32 -26 -9Z" fill="#f7d796" stroke="#ab7448" stroke-width="2"/><path d="M0 -28Q-15 0 5 22" stroke="#d2a66c" stroke-width="2" fill="none"/>':'<path d="M-34 24Q-24 -20 18 -36Q3 -12 34 20L0 11 Z" fill="#f7cc82" stroke="#a87855" stroke-width="2"/>';
  art=front?center:'<path d="M-37 -28L37 28M-37 28L37 -28" stroke="#d8c89c" stroke-width="4" opacity=".62"/>'+stars;
 }else if(kind==='dog'){
  art=front?(i===0?'<path d="M-27 -15Q-20 -34 5 -30L26 -15 34 18Q15 44 -20 23Z" fill="#e5b77b"/><path d="M-23 -18L-39 -35 -41 -6Z M23 -18L39 -35 40 -6Z" fill="#b37f52"/><circle cx="-11" cy="-7" r="3"/><circle cx="12" cy="-7" r="3"/><path d="M-5 4Q0 12 5 4Z" fill="#303e49"/>':i===3?'<path d="M-13 28Q-37 -15 -3 -21L22 -8 16 18Z" fill="#e8b57b"/><path d="M-8 -19Q20 -48 34 -22" stroke="#edc28e" stroke-width="12" stroke-linecap="round" fill="none"/>':'<ellipse rx="29" ry="25" fill="#e7ba7a"/><path d="M-20 14v22m40 -22v22" stroke="#9a613f" stroke-width="11" stroke-linecap="round"/>'):'<path d="M-34 -25L30 -25 30 27 -34 27Z M-24 -14L19 -14M-24 0H19M-24 14H7" stroke="#b5cfbc" stroke-width="3" fill="none"/><circle r="8" fill="#eac98f"/>';
 }else if(kind==='facade'){
  if(front){art='<path d="M-33 44V-14Q0 -45 33 -14V44Z" fill="#335c65" stroke="#e0b36a" stroke-width="4"/><path d="M-23 42V-5Q0 -28 23 -5V42Z" fill="#326069" stroke="#dbcf99" stroke-width="1.3"/><path d="M0 -26V43M-28 14H28M-28 -2H28" stroke="#c49d65" stroke-width="2"/><path d="M-40 -45H40L28 -33H-28Z" fill="#d7b77e"/><circle cy="-37" r="8" fill="#f1d295" stroke="#846037"/>';}else{art='<path d="M-45 -31H45M-45 -12H45M-45 9H45M-45 30H45M-45 45H45 M-22 -49V-31M22 -49V-31 M0 -31V-12M-22 -12V9M22 -12V9M0 9V30M-22 30V49M22 30V49" stroke="#b2a18a" stroke-width="2" opacity=".72"/><path d="M-30 -20L30 -20" stroke="#655f55" stroke-width="4"/><path d="M-4 -20v18h20" stroke="#cab7a7" stroke-width="5" fill="none"/><path d="M7 -15V19L24 16V-15Z" fill="#8e7a62"/>';}
 }else{
  art='<path d="M-44 -15Q-10 -22 44 -12M-44 -3Q-7 3 44 -6M-44 12Q-18 7 44 17" stroke="#ba8a53" stroke-width="2" fill="none"/><path d="M-32 -24v48m64 -48v48" stroke="#cfb27c" stroke-width="4"/><circle cx="-32" r="4" fill="#33454b" stroke="#e9d5a1"/><circle cx="32" r="4" fill="#33454b" stroke="#e9d5a1"/>';
 }
 return `<g transform="translate(${X} 0) scale(${Math.min(w/95,h/100)} 1)">${art}</g><rect x="4" y="${-Y+4}" width="${Math.max(1,w-8)}" height="${h-8}" rx="2" fill="none" stroke="${front?'#f4e0b3':'#d2c8a7'}" stroke-opacity=".63" stroke-width="1.2"/>`;
}
function matrixFor(p){const a=proj3(p.origin),u=proj3(add(p.origin,p.dir)),v=proj3(add(p.origin,[0,1,0]));return `matrix(${f(u[0]-a[0])} ${f(u[1]-a[1])} ${f(v[0]-a[0])} ${f(v[1]-a[1])} ${f(a[0])} ${f(a[1])})`;}
export function renderFoldSVG(s,angles,t,assetURL,id='fold',skipScene=false){
 const def=foldDefinition(s.versionId,s.academyId),panels=foldGeometry(s,angles);let parts=[];
 for(const p of panels){
  const front=depth(p.normal)>0,base=front?({paper:'#a74f46',dog:'#6c9c98',facade:'#8a653f',brace:'#a7764b'}[def.kind]):({paper:'#3b6570',dog:'#3b596e',facade:'#9b7964',brace:'#72543f'}[def.kind]);
  const mid=plane(p.origin,p.dir,p.normal,p.width/2,0),shaded=clamp(.54+Math.abs(depth(p.normal))*.46,.45,1);
  let mark=p.id>0?`<circle cx="3" cy="0" r="5" fill="#e8bc79" stroke="#926333" stroke-width="1"/>`:'';
  parts.push({z:depth(mid),id:p.id,svg:`<g transform="${matrixFor(p)}"><rect x="0" y="${-p.height/2}" width="${p.width}" height="${p.height}" rx="1" fill="${base}" stroke="#eedcb2" stroke-width="2"/><g clip-path="url(#${id}-panel-${p.id})">${texturedFace(def.kind,p.id,front,p.width,p.height)}</g><rect x="0" y="${-p.height/2}" width="${p.width}" height="${p.height}" fill="#142c32" opacity="${f(1-shaded)}"/><path d="M0 ${-p.height/2}V${p.height/2}" stroke="#efd289" stroke-width="4" stroke-dasharray="4 3"/>${mark}</g>`});
 }
 const a=def.attachment;
 if(a&&s.attached){
  const p=panels[a.panel],o=plane(p.origin,p.dir,p.normal,a.u,a.v),half=a.width/2,height=a.height/2;
  const pts=[[a.u-half,a.v-height],[a.u+half,a.v-height],[a.u+half,a.v+height],[a.u-half,a.v+height]];
  const bottom=pts.map(([u,v])=>plane(p.origin,p.dir,p.normal,u,v,0)),top=pts.map(([u,v])=>plane(p.origin,p.dir,p.normal,u,v,a.depth));
  let faces=[[top,'#f1d494'],[[bottom[0],bottom[1],top[1],top[0]],'#c59b5b'],[[bottom[1],bottom[2],top[2],top[1]],'#906b4a'],[[bottom[2],bottom[3],top[3],top[2]],'#b18b60'],[[bottom[3],bottom[0],top[0],top[3]],'#8c684f']];
  let attr=faces.sort((x,y)=>x[0].reduce((a,p)=>a+depth(p),0)/x[0].length-y[0].reduce((a,p)=>a+depth(p),0)/y[0].length).map(([p,color])=>`<polygon points="${poly(p)}" fill="${color}" stroke="#ffe4ab" stroke-width="1.2"/>`).join('');
  parts.push({z:depth(o)+a.depth/2,id:10,svg:attr});
 }
 let hingeDots=panels.slice(1).map(p=>{const [x,y]=proj3(p.origin);return `<circle cx="${f(x)}" cy="${f(y)}" r="3" fill="#e1c27d" stroke="#604b38" stroke-width="1"/>`;}).join('');
 let shadow=panels.map(p=>`<polygon points="${poly(p.corners.map(([x,y,z])=>[x,y+24,0]))}" fill="#141820" opacity=".22"/>`).join('');
 let storage= a?`<g transform="translate(544 267)"><rect x="-49" y="-29" width="98" height="58" rx="5" fill="#25423e" stroke="#a7b699" stroke-width="1.5"/><path d="M-41 -22h82v44h-82Z" fill="none" stroke="#e0c18a" stroke-dasharray="3 4"/>${s.attached?'<path d="M-15 -10H15V10H-15Z" stroke="#829b8e" stroke-dasharray="4 3" fill="#1b3134"/>':'<path d="M-18 -13L6 -20 18 -9 18 13 -6 21 -18 8Z" fill="#ceae6b" stroke="#f6d69c" stroke-width="2"/><path d="M-18 -13L5 -7 18 -9M5 -7V14L18 13" stroke="#805e3e" fill="none" stroke-width="2"/>'}<text x="0" y="43" text-anchor="middle" fill="#e9d5aa" font-size="12">卸件槽</text></g>`:'';
 const root=panels[0],baseCorners=root.corners.map(([x,y,z])=>[x,y,z]);
 const limit=a?`<polygon points="${poly(baseCorners.map(([x,y,z])=>[x,y+4,z-3]))}" fill="#c7b486" opacity=".25" stroke="#efc97d" stroke-width="2" stroke-dasharray="5 4"/>`:'';
 return `<svg viewBox="0 0 640 340" role="img" aria-label="${esc(t.title)}鉸鏈工藝" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${id}-desk" x2="1" y2="1"><stop stop-color="#4c5e55"/><stop offset=".55" stop-color="#213c3b"/><stop offset="1" stop-color="#182c30"/></linearGradient>${panels.map(p=>`<clipPath id="${id}-panel-${p.id}"><rect x="1" y="${-p.height/2+1}" width="${p.width-2}" height="${p.height-2}"/></clipPath>`).join('')}</defs><rect width="640" height="340" fill="#183135" opacity="${skipScene?0:1}"/>${skipScene?'':sceneImage(t,assetURL,{cameraX:0,cameraY:0},0)}<rect width="640" height="340" fill="#0c252b" opacity=".46"/><path d="M27 80L613 80 630 307H10Z" fill="url(#${id}-desk)" stroke="#a99472" stroke-width="2.5"/><path d="M37 91H600L616 297H24Z" stroke="#c8ad78" stroke-opacity=".5" stroke-width="1.5" fill="none"/><path d="M40 244H599M40 251H599" stroke="#a9bb9f" opacity=".18" stroke-dasharray="6 8"/>${shadow}${limit}${parts.sort((a,b)=>a.z-b.z||a.id-b.id).map(p=>p.svg).join('')}${hingeDots}${storage}<text x="32" y="328" font-size="12" fill="#ead1a5">${a?'虛線承托限位・掛件可卸':'相連鉸鏈・正反面同步'}</text></svg>`;
}

function element(tag,cls='',text=''){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;}
function btn(label,id){const n=element('button','igs-button',label);n.type='button';n.dataset.action=id;return n;}
function slider(label,key,min,max,step,value){const l=element('label','igs-slider'),span=element('span','',label),n=element('input');n.type='range';n.min=min;n.max=max;n.step=step;n.value=value;n.dataset.key=key;n.setAttribute('aria-label',label);l.append(span,n);return l;}
function commonShell(container,t,versionName){
 const root=element('section','ig-spatial');const heading=element('div','igs-title'),h=element('h3','',t.title),desc=element('p','igs-text',t.detail);
 const chip=element('span','igs-chip',versionName+' ・ 參與型');const quick=btn('完成','finishQuick');quick.classList.add('igs-primary','igs-quick');heading.append(h,chip,quick);const stage=element('div','igs-stage'),controls=element('div','igs-controls'),status=element('div','igs-status','');status.setAttribute('role','status');
 const foot=element('div','igs-foot');foot.append(btn('重置','reset'),btn('完成（任意時點）','finish'));foot.lastChild.classList.add('igs-primary');
 root.append(heading,desc,stage,controls,status,foot);container.replaceChildren(root);
 return {root,stage,controls,status,foot,quick};
}
function mountView({container,versionId,academyId,onResult,onReset=()=>{},playSound,assetURL}){
 const t=theme(versionId,academyId),id='igs-'+(++sequence),ui=commonShell(container,t,versionId==='P18-1'?'視差框景':'觀測角與孔');
 ui.stage.style.backgroundImage='url('+JSON.stringify(assetURL?assetURL(t.scene):new URL('../../../'+t.scene,import.meta.url).href)+')';
 let state=initialView(versionId,academyId),disposed=false,drag=null,renderRaf=0,lastSnapshots=null;
 const sliders=element('div','igs-sliders');sliders.append(slider('水平視點','cameraX',t.kind==='mountain'?-90:-115,t.kind==='mountain'?90:115,t.kind==='mountain'?90:1,0),slider('垂直視點','cameraY',-65,65,1,0),slider('焦距','zoom',.8,1.35,.05,1));
 ui.controls.append(sliders);
 const frames=element('div','igs-row');for(const [name,k] of [['全景','full'],['窄框','narrow'],['上半','top'],['左半','left']]){const b=btn(name,'frame');b.dataset.value=k;frames.append(b);}ui.controls.append(frames);
 if(versionId==='P18-2'){
  const angles=element('div','igs-row');
  for(const [label,key,values] of [['觀測角','yaw',[-15,0,15]],['仰角','pitch',[-12,0,12]]]){
   angles.append(element('span','igs-angle-label',label));
   for(const a of values){const b=btn(a+'°',key);b.dataset.value=a;angles.append(b);}
  }
  ui.controls.append(angles);
 }
 if(t.kind==='glass'){const mask=element('div','igs-row');mask.append(slider('偏遮片位置','maskShift',-155,155,1,0),btn('翻起／放下偏遮片','glassMask'));ui.controls.append(mask);}
 const compare=element('div','igs-compare');const storeControls=element('div','igs-row');storeControls.append(btn('保存取景 A','snap0'),btn('保存取景 B','snap1'));ui.controls.append(storeControls,compare);
 function render(){
  if(disposed)return;
  ui.stage.style.backgroundPosition=(50+state.cameraX*.1875)+'% '+(47.59036+state.cameraY*.0180723)+'%';
  ui.stage.innerHTML=renderViewSVG(state,t,assetURL,id,true);
  for(const b of frames.children){b.classList.toggle('igs-active',b.dataset.value===state.frame);b.setAttribute('aria-pressed',String(b.dataset.value===state.frame));}
  for(const input of ui.root.querySelectorAll('input[data-key]'))input.value=state[input.dataset.key];
  for(const b of ui.root.querySelectorAll('button[data-action=yaw],button[data-action=pitch]')){const pressed=state[b.dataset.action]===Number(b.dataset.value);b.classList.toggle('igs-active',pressed);b.setAttribute('aria-pressed',pressed);}
  const snapshotsKey=JSON.stringify(state.snapshots);if(snapshotsKey!==lastSnapshots){lastSnapshots=snapshotsKey;compare.replaceChildren();
  state.snapshots.forEach((snap,i)=>{const tile=element('div','igs-shot');tile.append(element('span','',i===0?'取景 A':'取景 B'));if(snap){const body=element('div','igs-shot-body');body.innerHTML=renderViewSVG({...state,...snap},t,assetURL,id+'-snap'+i);tile.append(body);}else tile.append(element('div','igs-shot-empty','尚未留圖'));compare.append(tile);});}
  ui.status.textContent=state.completed?'已完成。保留任意構圖只是觀賞，沒有評分。':'視點 '+Math.round(state.cameraX)+' / '+Math.round(state.cameraY)+'・焦距 '+Math.round(state.zoom*100)+'%'+(versionId==='P18-2'?'・觀測角 '+state.yaw+'° / '+state.pitch+'°':'')+(t.kind==='glass'?'・'+(state.glassMask?'偏遮片放下':'偏遮片翻起'):'');
  const disable=state.completed;for(const x of [...ui.controls.querySelectorAll('button,input'),ui.foot.querySelector('[data-action=finish]'),ui.quick])x.disabled=disable;
 }
 const schedule=()=>{if(!disposed&&!renderRaf)renderRaf=requestAnimationFrame(()=>{renderRaf=0;render();});};
 const reset=()=>{if(disposed)return;onReset();drag=null;if(renderRaf)cancelAnimationFrame(renderRaf);renderRaf=0;state=initialView(versionId,academyId);render();};
 const finish=()=>{if(state.completed||disposed)return;state=updateView(state,'finish');drag=null;render();playSound?.('success');onResult?.({success:true,gameplayId:'P18',versionId,academyId});};
 function handleClick(e){const el=e.target.closest('button[data-action]');if(!el||!ui.root.contains(el))return;const a=el.dataset.action;if(a==='reset')return reset();if(a==='finish'||a==='finishQuick')return finish();if(state.completed)return;const action=a.startsWith('snap')?'snapshot':a;const value=a.startsWith('snap')?Number(a.at(-1)):a==='glassMask'?!state.glassMask:el.dataset.value;state=updateView(state,action,value);playSound?.('interaction');render();}
 function input(e){const key=e.target.dataset.key;if(key&&!state.completed){state=updateView(state,key,e.target.value);schedule();}}
 function down(e){if(state.completed||disposed||e.button!==0&&e.pointerType==='mouse')return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:state.cameraX,cy:state.cameraY};ui.stage.setPointerCapture?.(e.pointerId);}
 function move(e){if(!drag||drag.id!==e.pointerId||state.completed)return;const k=230/ui.stage.getBoundingClientRect().width;state=updateView(updateView(state,'cameraX',drag.cx-(e.clientX-drag.x)*k),'cameraY',drag.cy-(e.clientY-drag.y)*k);schedule();}
 function up(e){if(drag?.id===e.pointerId){drag=null;if(ui.stage.hasPointerCapture?.(e.pointerId))ui.stage.releasePointerCapture(e.pointerId);}}
 ui.root.addEventListener('click',handleClick);ui.root.addEventListener('input',input);ui.stage.addEventListener('pointerdown',down);ui.stage.addEventListener('pointermove',move);ui.stage.addEventListener('pointerup',up);ui.stage.addEventListener('pointercancel',up);render();
 return {reset,dispose(){disposed=true;drag=null;if(renderRaf)cancelAnimationFrame(renderRaf);renderRaf=0;ui.root.removeEventListener('click',handleClick);ui.root.removeEventListener('input',input);ui.stage.removeEventListener('pointerdown',down);ui.stage.removeEventListener('pointermove',move);ui.stage.removeEventListener('pointerup',up);ui.stage.removeEventListener('pointercancel',up);ui.root.remove();},getState:()=>({kind:'participation',status:state.completed?'complete':'active',...structuredClone(state),projection:viewProjection(state),result:state.completed?{success:true}:null})};
}
function mountFold({container,versionId,academyId,onResult,onReset=()=>{},playSound,assetURL}){
 const t=theme(versionId,academyId),id='igs-'+(++sequence),ui=commonShell(container,t,versionId==='P20-1'?'親子折線':'限位貼合');
 ui.stage.style.backgroundImage='url('+JSON.stringify(assetURL?assetURL(t.scene):new URL('../../../'+t.scene,import.meta.url).href)+')';
 let state=initialFold(versionId,academyId),display=state.angles.slice(),disposed=false,raf=0,token=0,animating=false;
 const def=foldDefinition(versionId,academyId);
 const rows=element('div','igs-fold-control');for(let i=1;i<state.angles.length;i++){
  const row=element('div','igs-fold-row');row.append(element('span','igs-hinge','折線 '+i));for(const angle of def.angles){const b=btn(angle+'°','fold');b.dataset.panel=i;b.dataset.target=angle;row.append(b);}rows.append(row);
 }ui.controls.append(rows);
 if(def.attachment){const row=element('div','igs-row');row.append(btn('取下掛件','attachment'));ui.controls.append(row);}
 const root=ui.root;
 function draw(){if(!disposed)ui.stage.innerHTML=renderFoldSVG(state,display,t,assetURL,id,true);}
 function status(){
  ui.status.textContent=state.completed?'已完成。任何折姿均合法收尾。':state.message;
  ui.status.classList.toggle('igs-blocked',!!state.blocked);
  for(const b of rows.querySelectorAll('button')){const selected=state.angles[+b.dataset.panel]===+b.dataset.target;b.classList.toggle('igs-active',selected);b.setAttribute('aria-pressed',selected);b.disabled=state.completed||animating;}
  const at=root.querySelector('button[data-action=attachment]');if(at){at.textContent=state.attached?'取下掛件':'裝回卸座';at.disabled=state.completed||animating;}
  ui.foot.querySelector('[data-action=finish]').disabled=state.completed;ui.quick.disabled=state.completed;
 }
 function stop(){token++;if(raf)cancelAnimationFrame(raf);raf=0;animating=false;}
 function animate(to){
  const from=display.slice(),mine=++token,start=performance.now(),duration=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:425;
  animating=true;status();
  const tick=now=>{if(disposed||token!==mine)return;const p=duration?Math.min(1,(now-start)/duration):1;const q=p*p*(3-2*p);display=from.map((x,i)=>x+(to[i]-x)*q);draw();if(p<1)raf=requestAnimationFrame(tick);else{animating=false;raf=0;status();}};
  tick(start);
 }
 const reset=()=>{if(disposed)return;onReset();stop();state=initialFold(versionId,academyId);display=state.angles.slice();draw();status();};
 const finish=()=>{if(disposed||state.completed)return;stop();display=state.angles.slice();state=updateFold(state,'finish');draw();status();playSound?.('success');onResult?.({success:true,gameplayId:'P20',versionId,academyId});};
 function click(e){
  const b=e.target.closest('button[data-action]');if(!b||!root.contains(b))return;
  if(b.dataset.action==='finish'||b.dataset.action==='finishQuick')return finish();if(b.dataset.action==='reset')return reset();
  if(state.completed||animating||disposed)return;
  if(b.dataset.action==='attachment'){state=updateFold(state,'attachment');playSound?.('interaction');draw();status();return;}
  if(b.dataset.action==='fold'){
   const before=state.angles.join(',');state=updateFold(state,'fold',{panel:+b.dataset.panel,target:+b.dataset.target});
   if(before!==state.angles.join(',')){state={...state,blocked:false,contactAngle:null};playSound?.('interaction');animate(state.angles);}
   else{playSound?.('interaction');draw();status();}
  }
 }
 // No clock or animation keeps running in a hidden tab. Jump to committed pose.
 const visibility=()=>{if(document.hidden&&animating){stop();display=state.angles.slice();draw();status();}};
 root.addEventListener('click',click);document.addEventListener('visibilitychange',visibility);draw();status();
 return {reset,dispose(){disposed=true;stop();root.removeEventListener('click',click);document.removeEventListener('visibilitychange',visibility);root.remove();},getState:()=>({kind:'participation',status:state.completed?'complete':'active',...structuredClone(state),displayAngles:display.slice(),animationActive:animating,geometry:foldGeometry(state),result:state.completed?{success:true}:null})};
}
function entry(id,name,versionNames,mount){return {id,name,versions:Object.entries(versionNames).map(([id,name])=>({id,name,themes:Object.entries(THEMES[id]).map(([academyId,t])=>({academyId,label:t.label}))})),mount};}
export const games=[entry('P18','取景構圖',{'P18-1':'視差框景','P18-2':'觀測角與孔'},mountView),entry('P20','翻折工藝',{'P20-1':'親子折線','P20-2':'限位貼合'},mountFold)];
