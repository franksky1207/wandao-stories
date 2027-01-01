import {clonePlainConfig} from '../shared/external-config.mjs';
// C40/C42: fixed optical world, objective paired photographs and articulated finite geometry.
// Runtime contains rules and public criteria only; M11 successful paths are in tools/interaction.
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const f=x=>Number(x.toFixed(3)),EPS=1e-7, rad=d=>d*Math.PI/180, clone=structuredClone;
const guide=(goal,controls,success,failure,hint)=>({goal,controls,success,failure,hint});
const THEMES={
 'C40-1':{
  '02':{label:'天文學院｜魚月入嘴',kind:'moon',title:'月亮逃出魚嘴',playerGuide:guide('拍兩張月亮的照片：一張讓月亮看起來在魚嘴裡，另一張則讓月亮與魚完全分開。','用左右按鈕換拍照位置，窄鏡頭和寬鏡頭會改變照片範圍。看下方兩張照片的檢查結果，再按拍照。兩張共用移動次數。','照片甲：整顆月亮在魚嘴空洞裡，小亮標完全在照片外。照片乙：月亮與魚完全分離，月亮和亮標都完整入鏡。兩張在不同位置拍。','拍照後不能抽換。若照片不合格，可看是哪個條件沒達成，再免費重拍整組。','注意近處和遠處的物件會以不同速度移動；寬窄鏡頭只改變照片範圍。')},
  '20':{label:'機械學院｜倒城入杯',kind:'cup',title:'倒城的杯中密技',playerGuide:guide('拍一張城堡看起來坐在杯口上的照片，再拍一張城堡與杯子完全分離的照片。','左右換位置、切換鏡頭。看照片甲乙的條件，合適時再拍。兩張共用移動次數。','甲：城堡底部整條線都在杯口裡，整座城入鏡，小印章在照片外。乙：城堡與杯子左右完全分開，城堡和小印章完整入鏡。兩張在不同位置拍。','拍照後不能抽換；拍錯可免費重拍整組。','先觀察城堡底邊和杯口的重疊，再看相框有沒有裁掉塔尖或小印章。')}
 },
 'C40-2':{
  '11':{label:'生態學院｜玻璃反像',kind:'glass',title:'兩條魚與拖鞋倒影',playerGuide:guide('拍兩張照片，證明玻璃裡的鞋只是倒影，不是真魚。','左右換位置時，鞋影和魚會相對移動。按「放下遮片」並選遮片左右位置，只會擋住鞋影，不會擋住魚。','甲：鞋影與一條魚重疊，兩魚與鞋影都完整看得見。乙：先讓鞋影重疊另一條魚，再用遮片把整個鞋影遮住；兩條魚仍完整。兩張要在不同位置。','若重疊同一條魚、站在同一個位置或遮片不完全，照片組不合格；免費重拍。','不要只看遮片有沒有放下；注意鞋影是否真的被完整蓋住，並記得兩張要重疊不同的魚。')},
  '40':{label:'創世學院｜真洞與暗帶',kind:'mountain',title:'三口山的藏燈證據',playerGuide:guide('用兩張照片證明燈光能從山洞透出，但不能穿過黑色礦帶。','左右換拍照位置，選寬或窄鏡頭。山上圓洞是穿透的，黑色礦帶仍是石頭。','甲：左右兩盞燈都完整從洞口露出。乙：中間那盞燈完整從任一個洞口露出。兩張在不同位置拍。','拍到山外的燈、被黑石遮住的燈或只露出一部分，都不算；可免費重拍。','留意哪些燈完整落在洞口內；換位置可改變近處山洞與遠處燈的相對位置。')}
 },
 'C42-1':{
  '02':{label:'天文學院｜燕尾月紙藝',kind:'paper',title:'燕尾月的藏盒小屏風',playerGuide:guide('把相連月紋板摺成小屏風，罩住金色盒子，同時留一條拿盒子的路。','每條折線連接兩塊板。改前面的折線會連帶後面的板一起轉；用左右展架按鈕看不同擺法，用放大俯視圖看碰撞和空間。','板片全放進展架虛線框，盒子處保持空白；上、下、右三面有板，左方入口保持暢通。','摺太平會沒有容盒空間，碰撞時板片留在原位；可調角度再試放。','從俯視圖看金色盒子及綠色入口。先留出盒子和入口的空間，再看外框有沒有超出。')},
  '25':{label:'資訊學院｜展頁信封',kind:'dog',title:'狗狗展頁住進信封架',playerGuide:guide('把四張展頁摺成留有取信入口的小盒，讓金色信箋放得進去、也拿得出來。','每條折線連接兩塊板；轉前面的折線，後面的板會一起移動。切換左右展架，查看俯視圖及綠色取信路徑。','板片全在展架內，信箋處不碰板，四面均有板片而綠色取信路徑不被堵住。','太寬、沒有空腔或堵入口均不能交件；可調角度或免費重試。','折起板片之後，再看綠色通道是否被堵、信箋四周是否有板，而不只看整體縮小了多少。')}
 },
 'C42-2':{
  '33':{label:'美術學院｜華麗門面',kind:'facade',title:'兩座雕花門面搬家',playerGuide:guide('把兩座門面分別搬進深櫃與薄箱，且兩個掛件都要妥善保管。','選甲架或乙架，調每條折線；可拆下一個掛件放進唯一的保護格。用俯視圖看綠色深櫃及金色薄箱框。','深櫃要收一座仍裝著掛件的門面；薄箱要收另一座，拆下來的掛件留在保護格。','尺寸超出、板片相撞或容器已占用便不能收納；可取出門面重新安排。','兩座尺寸不同，先比較哪座較適合留掛件。保護格只能裝一件，若兩座都想拆就沒有地方放。')},
  '40':{label:'創世學院｜三折木架',kind:'brace',title:'硬化試件的雙櫃收納',playerGuide:guide('把兩座不同長度的木架送進深櫃和薄箱，保護兩塊硬化試件。','選甲架或乙架調折線。轉前方折線會帶動後面的木板；試件不能摺，也不能穿過木板；可把一塊試件拆到托座。','一架帶著試件放進深櫃，另一架折薄放進薄箱，拆下來的試件留在唯一托座。','超出容器、板片相碰、容器或托座占用均不能交件；可調整或取出再摺。','俯視圖可看折後的真實寬度與深度，也能看出凸起試件有沒有碰到其他板片。')}
 }
};
const scene={'moon':'02/02-02','cup':'20/20-02','glass':'11/11-03','mountain':'40/40-03','paper':'02/02-02','dog':'25/25-02','facade':'33/33-02','brace':'40/40-02'};
export const spatialThemes=THEMES;
function theme(v,a){const t=THEMES[v]?.[a];if(!t)throw Error('未驗證的版本或院別');return t;}
const world={
 moon:{objects:[{id:'fish',x:0,z:1,y:0},{id:'moon',x:0,z:2,y:0,r:.15},{id:'mark',x:2,z:2,y:0,r:.10}],step:.5,max:2,travel:2,frames:{narrow:[.6,.84],wide:[1.4,.95]}},
 cup:{objects:[{id:'cup',x:0,z:1,y:.32},{id:'city',x:0,z:2,y:.32},{id:'mark',x:-2,z:2,y:0,r:.10}],step:.5,max:2,travel:2,frames:{narrow:[.6,.55],wide:[1.4,.95]}},
 glass:{objects:[{id:'fish1',x:-1,z:2,y:0,r:.2},{id:'fish2',x:1,z:2,y:0,r:.2},{id:'shoe',x:0,z:1,y:0,reflect:true}],step:1/3,max:2/3,travel:1,frames:{wide:[1.4,.85]}},
 mountain:{objects:[{id:'mountain',x:0,z:1,y:0},{id:'beacon1',x:-2,z:2,y:0,r:.15},{id:'beacon2',x:0,z:2,y:0,r:.15},{id:'beacon3',x:2,z:2,y:0,r:.15}],step:1,max:2,travel:2,frames:{narrow:[1.4,.9],wide:[3.25,1.05]}}
};
const frameDefault=k=>k==='glass'||k==='mountain'?'wide':'narrow';
const bounded=(x,lo,hi)=>Number.isFinite(x)&&x>=lo&&x<=hi;
function exactKeys(o,ks){return o&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k))}
function numericPair(v,lo,hi){return Array.isArray(v)&&v.length===2&&v.every(x=>bounded(x,lo,hi))}
export function spatialExternalConfig({versionId,academyId,config}){
 const v=clonePlainConfig(config),template=v.templateAcademyId??academyId,t=theme(versionId,template);
 // Board geometry may vary but object identities, mode rules, angle and
 // thickness contracts remain tied to the chosen version.
 if(versionId.startsWith('C40-')){
  const b=world[t.kind],w=v.world;
  if(!Object.keys(v).every(k=>['templateAcademyId','world'].includes(k))||!exactKeys(w,['objects','step','max','travel','frames'])||!bounded(w.step,.15,1.5)||!bounded(w.max,w.step,3)||!bounded(w.travel,w.step,4)||!Array.isArray(w.objects)||w.objects.length!==b.objects.length)throw Error('外部取景資料不合法');
  if(!w.objects.every((o,i)=>{const q=b.objects[i];return exactKeys(o,Object.keys(q))&&o.id===q.id&&bounded(o.x,-4,4)&&bounded(o.z,.7,4)&&o.y===q.y&&(!Object.hasOwn(q,'r')||o.r===q.r)&&(!Object.hasOwn(q,'reflect')||o.reflect===q.reflect)}))throw Error('外部取景物體不合法');
  if(!exactKeys(w.frames,Object.keys(b.frames))||!Object.values(w.frames).every(fr=>numericPair(fr,.35,4)))throw Error('外部取景鏡頭不合法');
 }else{
  const b=panelSpecs[t.kind],d=v.panels;
  if(!Object.keys(v).every(k=>['templateAcademyId','panels'].includes(k))||!exactKeys(d,Object.keys(b))||!bounded(d.h,45,150)||!Array.isArray(d.widths)||d.widths.length!==b.widths.length||!d.widths.every((row,i)=>Array.isArray(row)&&row.length===b.widths[i].length&&row.every(w=>bounded(w,40,150))))throw Error('外部折面板件不合法');
  if(b.depth&&(!bounded(d.depth,16,45)||!numericPair(d.deep,40,160)||!numericPair(d.thin,4,160)||d.thin[1]>=d.deep[1]))throw Error('外部折面容器不合法');
 }
 return {...v,templateAcademyId:template};
}
export function initialView(versionId,academyId,config){
 const v=config===undefined?null:spatialExternalConfig({versionId,academyId,config}),template=v?.templateAcademyId??academyId,kind=theme(versionId,template).kind;
 return{versionId,academyId,templateAcademyId:template,board:v?.world??null,kind,station:0,spent:0,frame:frameDefault(kind),mask:false,maskStation:0,snapshots:[null,null],completed:false,last:'先看取景，再決定要拍哪張。'};
}
const cfg=s=>s.board??world[s.kind],c=s=>s.station*cfg(s).step;
export function fixedWorld(s){return clone(cfg(s).objects);}
function proj(o,s){return{...o,x:(o.x-(o.reflect?-1:1)*c(s))/o.z};}
const ellipse=(x,y,rx,ry)=>({x,y,rx,ry});
const circ=(o,r=o.r)=>ellipse(o.x,o.y,r,r);
const cityPoly=[[-.18,0],[-.18,-.34],[-.15,-.41],[-.11,-.34],[-.11,-.52],[-.07,-.62],[-.03,-.52],[-.03,-.42],[.01,-.42],[.01,-.68],[.045,-.74],[.08,-.68],[.08,-.49],[.13,-.49],[.17,-.39],[.18,0]];
const shoePoly=[[-.25,.08],[-.24,-.04],[-.14,-.07],[-.07,-.23],[.02,-.2],[.08,-.04],[.17,-.02],[.25,.03],[.25,.11],[-.23,.12]];
const mountainHoles=[[-1,0,.45],[1,0,.45],[0,-.66,.22]];
const mountainOutline=[[-1.82,.85],[-1.65,-.2],[-1.2,-.95],[-.63,-.53],[0,-1.07],[.56,-.43],[1.12,-.92],[1.65,-.30],[1.82,.85]];
const shift=(p,x,y)=>p.map(([a,b])=>[a+x,b+y]);
function inEllipse([x,y],e){return ((x-e.x)/e.rx)**2+((y-e.y)/e.ry)**2<=1+EPS;}
function inFrameEllipse(e,frame){return Math.abs(e.x)+e.rx<=frame[0]+EPS&&Math.abs(e.y)+e.ry<=frame[1]+EPS;}
function inFramePoly(p,frame){return p.every(([x,y])=>Math.abs(x)<=frame[0]+EPS&&Math.abs(y)<=frame[1]+EPS);}
function distToSegment(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],q=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-dx*q,p[1]-a[1]-dy*q);}
function inPoly(p,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [a,b]=poly[i],[m,n]=poly[j];if((b>p[1])!==(n>p[1])&&p[0]<(m-a)*(p[1]-b)/(n-b)+a)inside=!inside;}return inside;}
function circleIntersectsPoly(e,p){return inPoly([e.x,e.y],p)||p.some((a,i)=>distToSegment([e.x,e.y],a,p[(i+1)%p.length])<e.rx-EPS);}
const insideCircle=(inner,outer)=>Math.hypot(inner.x-outer.x,inner.y-outer.y)+inner.rx<=outer.rx+EPS;
function disjointCircle(a,b){return Math.hypot(a.x-b.x,a.y-b.y)>=a.rx+b.rx-EPS;}
function markOutside(m,fr){return Math.abs(m.x)-m.r>=fr[0]-EPS||Math.abs(m.y)-m.r>=fr[1]-EPS;}
function cupOutline(x,y){return shift([[-.75,-.03],[-.71,.20],[-.58,.43],[-.3,.64],[-.09,.7],[-.09,.92],[-.45,.92],[-.45,1.02],[.45,1.02],[.45,.92],[.09,.92],[.09,.7],[.3,.64],[.58,.43],[.71,.20],[.75,-.03]],x,y);}
function polySpan(poly){return[Math.min(...poly.map(p=>p[0])),Math.max(...poly.map(p=>p[0]))];}
function hSeparated(a,b){let [lo,hi]=polySpan(a),[l2,h2]=polySpan(b);return hi<=l2+EPS||h2<=lo+EPS;}
export function viewProjection(s){return{objects:cfg(s).objects.map(o=>proj(o,s)),frame:cfg(s).frames[s.frame],worldFingerprint:JSON.stringify(cfg(s).objects)};}
export function viewProof(s){
 const {objects,frame}=viewProjection(s),o=Object.fromEntries(objects.map(x=>[x.id,x]));
 if(s.kind==='moon'){
  const moon=circ(o.moon),hole=ellipse(o.fish.x,0,.6,.6),body=ellipse(o.fish.x,0,.78,.78),tail=shift([[-.75,0],[-1.05,-.33],[-1.05,.33]],o.fish.x,0);
  const moonIn=inFrameEllipse(moon,frame),inHole=insideCircle(moon,hole),away=disjointCircle(moon,body)&&!circleIntersectsPoly(moon,tail),outside=markOutside(o.mark,frame),markIn=inFrameEllipse(circ(o.mark),frame);
  return{a:moonIn&&inHole&&outside,b:moonIn&&away&&markIn,criteria:[[['月亮完整入鏡',moonIn],['整顆月亮落入魚嘴',inHole],['亮標完全出鏡',outside]],[['月亮完整入鏡',moonIn],['月亮與魚完全分開',away],['亮標完整入鏡',markIn]]],detail:['月完整入孔 '+(moonIn&&inHole?'✓':'—'),'亮標出框 '+(outside?'✓':'—'),'月與魚分離 '+(away?'✓':'—'),'月、標完整 '+(moonIn&&markIn?'✓':'—')]};
 }
 if(s.kind==='cup'){
  const cp=shift(cityPoly,o.city.x,o.city.y),rim=ellipse(o.cup.x,o.cup.y,.60,.18),base=[[-.18+o.city.x,o.city.y],[.18+o.city.x,o.city.y]],whole=inFramePoly(cp,frame),rimIn=base.every(p=>inEllipse(p,rim)),away=hSeparated(cp,cupOutline(o.cup.x,o.cup.y)),outside=markOutside(o.mark,frame),markIn=inFrameEllipse(circ(o.mark),frame);
  return{a:whole&&rimIn&&outside,b:whole&&away&&markIn,criteria:[[['整座城堡入鏡',whole],['城堡底線全在杯口內',rimIn],['印章完全出鏡',outside]],[['整座城堡入鏡',whole],['城堡與杯子完全分開',away],['印章完整入鏡',markIn]]],detail:['城底入杯口 '+(rimIn?'✓':'—'),'完整城尖 '+(whole?'✓':'—'),'城杯分離 '+(away?'✓':'—'),'小印章 '+(outside?'不入框':markIn?'入框':'裁到')]};
 }
 if(s.kind==='glass'){
  const shoe=shift(shoePoly,o.shoe.x,o.shoe.y),fish=[circ(o.fish1),circ(o.fish2)],over=fish.map(e=>circleIntersectsPoly(e,shoe)),inF=fish.every(e=>inFrameEllipse(e,frame)),mx=s.maskStation*cfg(s).step,
  covered=s.mask&&shoe.every(([x,y])=>Math.abs(x-mx)<=.35+EPS&&Math.abs(y)<=.32+EPS),uncovered=!s.mask||shoe.every(([x])=>x<mx-.35)||shoe.every(([x])=>x>mx+.35);
  const overlap=over[0]!==over[1]?(over[0]?0:1):-1;
  return{a:overlap>=0&&inF&&inFramePoly(shoe,frame)&&uncovered,b:overlap>=0&&inF&&covered,overlap,criteria:[[['鞋影只重疊一條魚',overlap>=0],['兩條魚都完整入鏡',inF],['鞋影完整入鏡',inFramePoly(shoe,frame)],['鞋影沒有被遮片擋住',uncovered]],[['鞋影只重疊一條魚',overlap>=0],['兩條魚都完整入鏡',inF],['鞋影被遮片完全蓋住',covered]]],detail:['鞋靠哪條魚 '+(overlap<0?'尚未定':overlap===0?'左魚':'右魚'),'兩魚完整 '+(inF?'✓':'—'),'倒影 '+(covered?'全遮':uncovered?'完整':'遮住一部分')]};
 }
 const holes=mountainHoles.map(([x,y,r])=>ellipse(x+o.mountain.x,y,r,r)), lamps=[o.beacon1,o.beacon2,o.beacon3].map(x=>circ(x));
 const visible=lamps.map(e=>inFrameEllipse(e,frame)&&holes.some(h=>insideCircle(e,h)));
 return{a:visible[0]&&visible[2],b:visible[1],criteria:[[['左燈完整從洞口透出',visible[0]],['右燈完整從洞口透出',visible[2]]],[['中央燈完整從洞口透出',visible[1]]]],detail:visible.map((x,i)=>['左燈','中央燈','右燈'][i]+' 真透孔 '+(x?'✓':'—'))};
}
export function viewResult(s){
 const [a,b]=s.snapshots;if(!a||!b)return false;
 const p=viewProof({...s,...a}),q=viewProof({...s,...b});
 return p.a&&q.b&&a.station!==b.station&&(s.kind!=='glass'||p.overlap!==q.overlap);
}
// All diagnostics use the same predicates as the photos' authoritative evaluation.
export function photoFeedback(s){
 const [a,b]=s.snapshots,issues=[];
 for(let i=0;i<2;i++)if(s.snapshots[i]){
  const q=viewProof({...s,...s.snapshots[i]}); const missing=q.criteria[i].filter(([,ok])=>!ok).map(([label])=>label);
  if(missing.length)issues.push('照片'+(i===0?'甲':'乙')+'未達成：'+missing.join('、'));
 }
 if(a&&b){
  if(a.station===b.station)issues.push('兩張照片是在同一位置拍的，要換位置拍');
  if(s.kind==='glass'){const overlapA=viewProof({...s,...a}).overlap,overlapB=viewProof({...s,...b}).overlap;if(overlapA>=0&&overlapA===overlapB)issues.push('兩張的鞋影重疊同一條魚，需比較不同的魚');}
 }
 return issues;
}
export function updateView(s,action,value){
 if(s.completed)return s;
 const conf=cfg(s),n={...s,last:''};
 if(action==='move'){
  const next=s.station+Number(value);if(![-1,1].includes(Number(value)))return s;if(Math.abs(next*conf.step)>conf.max+EPS)return{...s,last:'已到拍攝位置的最邊緣，不能再往這邊走。'};if(s.spent+conf.step>conf.travel+EPS)return{...s,last:'移動次數已用完，請利用目前位置及鏡頭拍攝，或重新挑戰。'};
  n.station=next;n.spent=s.spent+conf.step;
 }else if(action==='frame'){if(!conf.frames[value])return s;n.frame=value;}
 else if(action==='mask'){if(s.kind!=='glass')return s;n.mask=!s.mask;}
 else if(action==='maskStation'){if(s.kind!=='glass'||![-2,-1,0,1,2].includes(Number(value)))return s;n.maskStation=Number(value);}
 else if(action==='snapshot'){
  const i=Number(value);if(![0,1].includes(i)||s.snapshots[i])return s;
  n.snapshots=s.snapshots.map((v,j)=>i===j?{station:s.station,frame:s.frame,mask:s.mask,maskStation:s.maskStation}:v);
  n.last='已保存照片'+(i===0?'甲':'乙')+'。'+(viewProof(s).criteria[i].every(([,ok])=>ok)?'這張照片的條件都達成。':photoFeedback(n).join('；')+'。');
  if(n.snapshots.every(Boolean)){n.completed=viewResult(n);n.last=n.completed?'兩張照片和共同條件都達成！':'照片組未通過：'+photoFeedback(n).join('；')+'。可重新挑戰，先查看每張照片目前缺少的條件。';}
 }else return s;
 return n;
}

// Plan-view geometry for rigid panel thickness; a two-sided articulated hinge pivots at the
// corresponding face edge, so positive/negative folds remain continuous at the open pose.
const T=4,A=[-180,-90,0,90,180],add=(v,w)=>[v[0]+w[0],v[1]+w[1]],mul=(v,k)=>[v[0]*k,v[1]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
const panelSpecs={paper:{widths:[[100,110,67]],h:100},dog:{widths:[[87,92,77,55]],h:100},
 facade:{widths:[[105,112,66],[117,99,65]],h:122,depth:29,deep:[115,125],thin:[128,14]},
 brace:{widths:[[108,103,76],[124,95,72]],h:62,depth:35,deep:[115,115],thin:[136,14]}};
export function foldDefinition(v,a,config){const ext=config===undefined?null:spatialExternalConfig({versionId:v,academyId:a,config}),{kind}=theme(v,ext?.templateAcademyId??a),d=ext?.panels??panelSpecs[kind];return{...d,kind,angles:A,thickness:T,attachment:d.depth?{panel:1,width:30,height:Math.min(d.h-10,38),depth:d.depth}:null};}
const foldSpec=s=>s.foldBoard??foldDefinition(s.versionId,s.academyId);
export function initialFold(versionId,academyId,config){const d=foldDefinition(versionId,academyId,config);
 return{versionId,academyId,kind:d.kind,foldBoard:config===undefined?null:d,racks:d.widths.map(w=>({angles:w.map(()=>0),attached:!!d.attachment,stored:null})),selected:0,tray:null,slot:null,completed:false,blocked:false,message:'先看展架與要保留的空間，再開始折。'};}
function corners(origin,dir,n,w,lo=-T/2,hi=T/2){return [add(origin,mul(n,lo)),add(add(origin,mul(dir,w)),mul(n,lo)),add(add(origin,mul(dir,w)),mul(n,hi)),add(origin,mul(n,hi))];}
export function foldGeometry(s,index=s.selected,angles=s.racks[index].angles){
 const d=foldSpec(s),widths=d.widths[index];let p=[0,0],heading=0,out=[];
 for(let i=0;i<widths.length;i++){
  const prev=out.at(-1);heading+=angles[i];const dir=[Math.cos(rad(heading)),Math.sin(rad(heading))],normal=[-dir[1],dir[0]];
  if(prev){const side=Math.sign(angles[i]);const joint=add(prev.end,mul(prev.normal,T/2*side));p=add(joint,mul(normal,-T/2*side));}
  const end=add(p,mul(dir,widths[i]));
  out.push({id:i,origin:p,dir,normal,width:widths[i],orientation:heading,end,poly:corners(p,dir,normal,widths[i])});
 }
 const a=d.attachment,parts=out.map(x=>x.poly);
 if(a&&s.racks[index].attached){
  const q=out[a.panel],origin=add(q.origin,mul(q.dir,q.width*.60-a.width/2));
  const poly=corners(origin,q.dir,q.normal,a.width,T/2,T/2+a.depth);parts.push(poly);
 }
 return{panels:out,parts,attachment:parts.length>out.length?parts.at(-1):null};
}
function satOverlap(a,b){
 for(const p of [a,b])for(let i=0;i<p.length;i++){
  const [x,y]=p[i],q=p[(i+1)%p.length],n=[-(q[1]-y),q[0]-x],l=Math.hypot(...n);if(l<EPS)continue;
  const u=a.map(v=>dot(v,n)/l),w=b.map(v=>dot(v,n)/l);
  if(Math.min(Math.max(...u),Math.max(...w))-Math.max(Math.min(...u),Math.min(...w))<=1e-5)return false;
 }
 return true;
}
function geometryContact(g){
 for(let i=0;i<g.parts.length;i++)for(let j=i+1;j<g.parts.length;j++){
  if(g.attachment&&j===g.parts.length-1&&i===1)continue;
  if(satOverlap(g.parts[i],g.parts[j]))return [i,j].map(k=>g.attachment&&k===g.parts.length-1?'掛件':'板 '+(k+1));
 }
 return null;
}
function geometryCollision(g){return geometryContact(g)!==null;}
export function foldBlocked(s,index=s.selected,angles=s.racks[index].angles){return geometryCollision(foldGeometry(s,index,angles));}
export function sweptFold(s,panel,target,index=s.selected){
 const rack=s.racks[index];if(s.completed||rack.stored||!Number.isInteger(panel)||panel<=0||panel>=rack.angles.length||!A.includes(target))return{legal:false,reason:'這條折線不能這樣轉。'};
 const a=rack.angles[panel],delta=target-a,steps=Math.max(1,Math.ceil(Math.abs(delta)*4));
 // Bounded rigid rectangle sweep, 0.25° max; panel depth >=4, final SAT checks physical thickness.
 // No universal 3D collision-engine claim; M11 probes all authored discrete transitions.
 for(let i=0;i<=steps;i++){
  const q=rack.angles.slice();q[panel]=a+delta*i/steps;
  const contact=geometryContact(foldGeometry(s,index,q));if(contact)return{legal:false,reason:'折線 '+panel+' 轉到 '+f(q[panel])+'° 時'+contact.join('與')+'相碰，留在原角度。試著先調其他折線，留出轉動空間。',firstContact:f(q[panel]),contact};
 }
 const angles=rack.angles.slice();angles[panel]=target;return{legal:true,angles};
}
const rect=(x1,z1,x2,z2)=>[[x1,z1],[x2,z1],[x2,z2],[x1,z2]];
function bbox(parts){const ps=parts.flat();return{left:Math.min(...ps.map(p=>p[0])),right:Math.max(...ps.map(p=>p[0])),top:Math.min(...ps.map(p=>p[1])),bottom:Math.max(...ps.map(p=>p[1]))};}
function boundsFit(g,w,d){const b=bbox(g.parts);return b.right-b.left<=w+EPS&&b.bottom-b.top<=d+EPS;}
function rayHits(q,dir,polys){
 // q inside cavity; a thin positive-length ray ending outside fixture detects true walls.
 const x=q[0],z=q[1],end=[x+dir[0]*500,z+dir[1]*500],e=.04;
 const r=dir[0]?rect(Math.min(x,end[0]),z-e,Math.max(x,end[0]),z+e):rect(x-e,Math.min(z,end[1]),x+e,Math.max(z,end[1]));
 return polys.some(p=>satOverlap(p,r));
}
function cavitySpec(kind,side){
 const p=kind==='paper',mirror=side==='left'?-1:1,z=(p?55:52)*mirror,x=p?65:43;
 const box=rect(x-10,Math.min(z-10,z+10),x+10,Math.max(z-10,z+10));
 const corridor=p?[rect(-6,z-8,x-8,z+8)]:
 [rect(-6,Math.min(19*mirror,29*mirror),x+6,Math.max(19*mirror,29*mirror)),
 rect(x-6,Math.min(19*mirror,z),x+6,Math.max(29*mirror,z))];
 return{box,corridor,center:[x,z],mirror,w:p?114:104,d:p?124:110};
}
export function foldProof(s,side='right'){
 const d=foldSpec(s),g=foldGeometry(s),b=bbox(g.parts),w=b.right-b.left,dep=b.bottom-b.top;
 if(d.attachment){const r=s.racks[s.selected],deep=boundsFit(g,...d.deep)&&r.attached,thin=boundsFit(g,...d.thin)&&!r.attached&&s.tray===s.selected;
  return{width:f(w),depth:f(dep),deep,thin,criteria:{deep:[['深櫃尺寸：寬 '+f(w)+'／'+d.deep[0]+'、深 '+f(dep)+'／'+d.deep[1],boundsFit(g,...d.deep)],['掛件仍裝在架上',r.attached],['深櫃尚未被占用',!s.racks.some(x=>x.stored==='deep')]],thin:[['薄箱尺寸：寬 '+f(w)+'／'+d.thin[0]+'、深 '+f(dep)+'／'+d.thin[1],boundsFit(g,...d.thin)],['掛件已拆下且放在保護格',!r.attached&&s.tray===s.selected],['薄箱尚未被占用',!s.racks.some(x=>x.stored==='thin')]]},detail:['寬 '+f(w)+'／深 '+f(dep),'深櫃 '+d.deep.join('×'),'薄箱 '+d.thin.join('×'),'保護格 '+(s.tray===null?'空':(s.tray===0?'甲':'乙')+'掛件')]};}
 const cs=cavitySpec(d.kind,side),parts=g.parts;
 const fit=b.left>=-7-EPS&&b.right<=cs.w+EPS&&(cs.mirror>0?b.top>=-4-EPS&&b.bottom<=cs.d+EPS:b.top>=-cs.d-EPS&&b.bottom<=4+EPS);
 const empty=!parts.some(p=>satOverlap(p,cs.box)),access=cs.corridor.every(r=>!parts.some(p=>satOverlap(p,r)));
 const wallChecks=[['上方有板',[0,-1]],['下方有板',[0,1]],['右側有板',[1,0]]].map(([label,dir])=>[label,rayHits(cs.center,dir,parts)]);
 wallChecks.push([d.kind==='paper'?'左側保持開放':'左側有板',d.kind==='paper'?!rayHits(cs.center,[-1,0],parts):rayHits(cs.center,[-1,0],parts)]);
 const walls=wallChecks.every(([,ok])=>ok);
 const exceeded=[['左',b.left<-7-EPS],['右',b.right>cs.w+EPS],['上',b.top<(cs.mirror>0?-4:-cs.d)-EPS],['下',b.bottom>(cs.mirror>0?cs.d:4)+EPS]].filter(([,bad])=>bad).map(([label])=>label).join('、');
 return{width:f(w),depth:f(dep),fit,empty,access,walls,criteria:[['板片全在展示框內'+(exceeded?'（超出'+exceeded+'邊）':''),fit],['金色物件的位置沒有被板片占住',empty],['綠色取物通道暢通',access],...wallChecks],valid:fit&&empty&&access&&walls&&!geometryCollision(g),detail:['外框 '+(fit?'✓':'尚超界'),'盒內空間 '+(empty?'空著':'碰到板片'),'入口 '+(access?'暢通':'堵住'),'圍面 '+(walls?'完整':'不完整')]};
}
// Distinguish a fulfilled task from eligibility to pack the currently selected rack.
// Being occupied is an error only when attempting to put another rack into that slot.
export function foldDisplayCriteria(s,q=foldProof(s)){
 const d=foldSpec(s);
 if(!d.attachment)return {display:q.criteria};
 return Object.fromEntries(['deep','thin'].map(slot=>{
  const label=slot==='deep'?'深櫃':'薄箱',occupant=s.racks.findIndex(r=>r.stored===slot);
  if(occupant>=0){
   const rack=s.racks[occupant],name=occupant===0?'甲架':'乙架';
   return [slot,[[name+'已妥善收納於'+label,true],[slot==='deep'?'深櫃掛件仍裝在架上':'薄箱掛件已在保護格',slot==='deep'?rack.attached:!rack.attached&&s.tray===occupant]]];
  }
  if(s.racks[s.selected].stored)return [slot,[[label+'尚未收納，請切換未收納的架子',false]]];
  return[slot,q.criteria[slot]];
 }));
}
function markComplete(s){const slots=s.racks.map(r=>r.stored);return slots.includes('deep')&&slots.includes('thin')&&s.tray!==null&&s.racks[s.tray].stored==='thin'&&s.racks.find(r=>r.stored==='deep')?.attached;}
export function updateFold(s,action,value){
 if(s.completed)return s;
 const d=foldSpec(s),i=s.selected,r=s.racks[i],set=(rack,extra={})=>({...s,racks:s.racks.map((v,j)=>i===j?{...v,...rack}:v),blocked:false,blockedParts:[],...extra});
 if(action==='select'){if(!s.racks[+value])return s;return{...s,selected:+value,message:'已切換展架。',blocked:false,blockedParts:[]};}
 if(action==='unpack'){if(!r.stored)return s;return set({stored:null},{message:'已從容器取出。'});}
 if(r.stored)return{...s,message:'先把架子取出再調整。',blocked:true};
 if(action==='fold'){
  const {panel,target}=value||{},res=sweptFold(s,+panel,+target);
  return res.legal?set({angles:res.angles},{message:'折線 '+panel+' → '+target+'°'}):{...s,blocked:true,message:res.reason,contactAngle:res.firstContact,blockedParts:res.contact||[]};
 }
 if(action==='pack'){
  if(!d.attachment){if(!['left','right'].includes(value))return s;const p=foldProof(s,value);
   return p.valid?set({stored:value},{slot:value,completed:true,message:'展架、容納空間與入口都合格！'}) :{...s,blocked:true,blockedParts:[],message:'還不能放進展架，尚未達成：'+p.criteria.filter(([,ok])=>!ok).map(([label])=>label).join('、')+'。請看放大俯視圖，調整板片與盒子／入口的關係。'};}
  if(!['deep','thin'].includes(value))return s;const p=foldProof(s);if(s.racks.some(r=>r.stored===value)||!p[value])return{...s,blocked:true,blockedParts:[],message:(value==='deep'?'深櫃':'薄箱')+'尚不能收納，未達成：'+p.criteria[value].filter(([,ok])=>!ok).map(([label])=>label).join('、')+'。可更改折角、選另一座或取出已收納的架子。'};
  let n=set({stored:value},{message:'已妥善收納這座。'});n.completed=!!markComplete(n);if(n.completed)n.message='兩座及掛件都妥善收納！';return n;
 }
 if(action==='attachment'&&d.attachment){
  if(r.attached){if(s.tray!==null)return{...s,blocked:true,blockedParts:[],message:'保護格已被另一件占用。'};return set({attached:false},{tray:i,message:'已取下掛件放進唯一保護格。'});}
  if(s.tray!==i)return s;
  const n=set({attached:true},{tray:null,message:'裝回原座。'});if(foldBlocked(n))return{...s,blocked:true,blockedParts:[],message:'這個姿勢無空間裝回掛件。請先調整折線，空出掛件的位置。'};return n;
 }
 return s;
}

function asset(t,assetURL){let p='assets/backgrounds/'+scene[t.kind]+'.webp';return esc(assetURL?assetURL(p):new URL('../../../'+p,import.meta.url).href);}
const points=p=>p.map(x=>x.map(f).join(',')).join(' ');
function renderViewSVG(s,t,assetURL,id='camera',photo=false){
 const {objects,frame}=viewProjection(s),o=Object.fromEntries(objects.map(x=>[x.id,x])),scale=s.kind==='mountain'?87:s.kind==='glass'?158:155;
 const x=320,y=166,fw=frame[0]*scale,fh=frame[1]*scale;
 const svgOpen='<svg viewBox="'+(photo?[f(x-fw),f(y-fh),f(fw*2),f(fh*2)].join(' '):'0 0 640 340')+'" role="img" aria-label="'+esc(t.title)+'取景" xmlns="http://www.w3.org/2000/svg">';
 const defs=`<defs><radialGradient id="${id}-moon" cx="35%" cy="28%"><stop stop-color="#fff8cf"/><stop offset=".62" stop-color="#f1cb83"/><stop offset="1" stop-color="#ae8153"/></radialGradient><linearGradient id="${id}-fish" x2="1" y2="1"><stop stop-color="#ecd5a8"/><stop offset=".3" stop-color="#b97d59"/><stop offset=".7" stop-color="#684c5b"/><stop offset="1" stop-color="#394b5a"/></linearGradient><linearGradient id="${id}-gl" x2="1" y2="1"><stop stop-color="#d5f1e2" stop-opacity=".75"/><stop offset=".48" stop-color="#60a6b0" stop-opacity=".13"/><stop offset="1" stop-color="#a0dece" stop-opacity=".44"/></linearGradient><linearGradient id="${id}-metal" x2="1" y2="1"><stop stop-color="#e8c185"/><stop offset=".48" stop-color="#567676"/><stop offset="1" stop-color="#243f4d"/></linearGradient><linearGradient id="${id}-rock" x2=".7" y2="1"><stop stop-color="#d9a876"/><stop offset=".42" stop-color="#886c68"/><stop offset="1" stop-color="#293c46"/></linearGradient>${s.kind==='glass'&&s.mask?`<mask id="${id}-shade"><rect x="-4" y="-2" width="8" height="4" fill="white"/><rect x="${f(s.maskStation*cfg(s).step-.35)}" y="-.32" width=".7" height=".64" fill="black"/></mask>`:''}</defs>`;
 let art='';
 if(s.kind==='moon'){
  let mx=o.moon.x,fx=o.fish.x;
  art=`<g transform="translate(${f(o.mark.x)} 0)"><circle r=".10" fill="#7dd3c8" stroke="#fbe5ab" stroke-width=".018"/><path d="M0 -.083L.022 -.022 .083 0 .022 .022 0 .083 -.022 .022 -.083 0 -.022 -.022Z" fill="#fff5c1"/></g>
  <g transform="translate(${f(mx)} 0)"><circle r=".15" fill="url(#${id}-moon)" stroke="#fff2b9" stroke-width=".011"/><circle cx="-.052" cy=".032" r=".043" fill="#ad7449" opacity=".34"/><circle cx=".065" cy="-.045" r=".027" fill="#bb8654" opacity=".4"/><path d="M-.08 -.095Q-.014 -.125 .045 -.086" fill="none" stroke="#fff3c4" stroke-width=".009" opacity=".8"/></g>
  <g transform="translate(${f(fx)} 0)"><path d="M-.75 0L-1.05 -.33 -1.05 .33Z" fill="url(#${id}-fish)" stroke="#e9c99a" stroke-width=".018"/><path d="M.78 0A.78 .78 0 1 0 -.78 0A.78 .78 0 1 0 .78 0Z M.6 0A.6 .6 0 1 1 -.6 0A.6 .6 0 1 1 .6 0Z" fill="url(#${id}-fish)" fill-rule="evenodd" stroke="#ebd4a5" stroke-width=".016"/><path d="M-.7 -.18A.73 .73 0 0 1 .39 -.62M-.66 .33A.74 .74 0 0 0 .35 .65M-.61 -.43A.74 .74 0 0 0 -.69 .23" fill="none" stroke="#f3d6ad" stroke-width=".021" stroke-opacity=".6"/><circle cx=".48" cy="-.49" r=".046" fill="#21353b" stroke="#fce6ba" stroke-width=".013"/><circle cx=".467" cy="-.507" r=".012" fill="#fff"/></g>`;
 }else if(s.kind==='cup'){
  const p=shift(cityPoly,o.city.x,o.city.y),cup=cupOutline(o.cup.x,o.cup.y);
  art=`<g transform="translate(${f(o.mark.x)} 0)"><circle r=".1" fill="#b98452" stroke="#f3dfab" stroke-width=".015"/><path d="M-.054 -.054H.054V.054H-.054Z M-.04 0H.04" fill="none" stroke="#fff0bd" stroke-width=".012"/></g><polygon points="${points(p)}" fill="url(#${id}-metal)" stroke="#f7df9d" stroke-width=".014"/><g transform="translate(${f(o.city.x)} ${f(o.city.y)})" fill="#ffe4a2"><path d="M-.135 -.32v.04h.016v-.04Z M-.09 -.44v.045h.015v-.045Z M.034 -.59v.05h.016v-.05Z M.12 -.35v.04h.014v-.04Z"/><path d="M-.18 0H.18" stroke="#fff2a4" stroke-width=".014"/></g><polygon points="${points(cup)}" fill="url(#${id}-gl)" stroke="#d7ece0" stroke-width=".016"/><ellipse cx="${f(o.cup.x)}" cy="${f(o.cup.y)}" rx=".60" ry=".18" fill="none" stroke="#efdbab" stroke-width=".02"/><path d="M${f(o.cup.x-.55)},${f(o.cup.y+.17)}q.13 .29 .44 .43" stroke="#e2ffff" stroke-opacity=".75" stroke-width=".035" fill="none"/>`;
 }else if(s.kind==='glass'){
  function fish(o,color){return`<g transform="translate(${f(o.x)} 0)"><circle r=".2" fill="${color}" stroke="#e5d8b0" stroke-width=".014"/><path d="M-.15 0Q-.05 -.14 .075 -.015L.17 -.105 .14 .02 .16 .11 .07 .036Q-.05 .145 -.15 0Z" fill="#d4e8ba" stroke="#759497" stroke-width=".009"/><circle cx="-.085" cy="-.027" r=".017" fill="#1f404b"/><path d="M.005 -.08Q.05 0 .005 .08" stroke="#78968f" stroke-width=".014" fill="none"/></g>`;}
  art=fish(o.fish1,'#457d89')+fish(o.fish2,'#667a9a')+
   `<path d="M-1.55 -.58H1.55V.58H-1.55Z" fill="#b4e3eb" fill-opacity=".10" stroke="#dbf3e0" stroke-opacity=".55" stroke-width=".014"/><g ${s.mask?'mask="url(#'+id+'-shade)"':''}><g transform="translate(${f(o.shoe.x)} 0)" opacity=".58"><polygon points="${points(shoePoly)}" fill="#c9efdc" stroke="#fff3cb" stroke-width=".018"/><path d="M-.14 -.04L-.06 -.10M-.10 .005L-.02 -.055M-.23 .085H.245" stroke="#385e6a" stroke-width=".017" fill="none"/></g></g>${s.mask?`<rect x="${f(s.maskStation*cfg(s).step-.35)}" y="-.32" width=".7" height=".64" rx=".04" fill="#244451" fill-opacity=".14" stroke="#b8d7d7" stroke-width=".018" stroke-dasharray=".04 .03"/>`:''}`;
 }else{
  const mx=o.mountain.x,p=shift(mountainOutline,mx,0);
  const d='M'+points(p).replaceAll(' ',' L')+'Z '+mountainHoles.map(([a,b,r])=>`M${f(a+mx-r)},${b}a${r},${r} 0 1,0 ${2*r},0a${r},${r} 0 1,0 ${-2*r},0Z`).join(' ');
  art=['beacon1','beacon2','beacon3'].map((k,i)=>`<g transform="translate(${f(o[k].x)} 0)"><circle r=".15" fill="#f3c977" stroke="#fff3c5" stroke-width=".018"/><path d="M-.1 0H.1M0 -.1V.1" stroke="#fffae5" stroke-width=".023"/><circle r=".042" fill="#965b46"/></g>`).join('')+
  `<path d="${d}" fill-rule="evenodd" fill="url(#${id}-rock)" stroke="#e8c594" stroke-width=".025"/><g transform="translate(${f(mx)} 0)"><path d="M-.33 -.36L-.18 .1 -.3 .63 .25 .67 .31 .09 .14 -.35Z" fill="#263f48" fill-opacity=".9" stroke="#9b9290" stroke-width=".016"/><path d="M-1.5 -.10L-1.28 -.49 -1.1 -.8 - .72 -.48M.54 -.32L1.13 -.73 1.45 -.26" stroke="#f0c18b" stroke-opacity=".52" stroke-width=".022" fill="none"/></g>`.replace('- .72','-.72');
 }
 let guideMarks='';if(!photo&&s.kind==='glass'){const fish=[circ(o.fish1),circ(o.fish2)],shoe=shift(shoePoly,o.shoe.x,o.shoe.y),proof=viewProof(s),circles=fish.map((e,i)=>{const inside=inFrameEllipse(e,frame),over=circleIntersectsPoly(e,shoe);return '<circle data-camera-fish="'+i+'" cx="'+f(x+[o.fish1,o.fish2][i].x*scale)+'" cy="'+y+'" r="'+(.2*scale+3)+'" fill="none" stroke="'+(inside?'#9deac4':'#faac8c')+'" stroke-width="'+(over?4:2)+'" stroke-dasharray="'+(over?'none':'5 3')+'"/>';}).join('');guideMarks=circles+'<polygon data-shoe-guide="true" points="'+points(shoe.map(([a,b])=>[x+a*scale,y+b*scale]))+'" fill="none" stroke="'+(proof.criteria[1][2][1]?'#9deac4':'#f6c48b')+'" stroke-width="2" stroke-dasharray="3 3"/>'+'<text x="20" y="44" fill="#fff1b7" font-size="13" paint-order="stroke" stroke="#20313b" stroke-width="3">'+proof.detail.join(' ・ ')+'</text>';}else if(!photo&&s.kind==='mountain'){const holeGuides=mountainHoles.map(([a,b,r])=>'<circle cx="'+f(x+(a+o.mountain.x)*scale)+'" cy="'+f(y+b*scale)+'" r="'+f(r*scale)+'" fill="none" stroke="#e7d49e" stroke-width="2" stroke-dasharray="4 2"/>').join('');const proof=viewProof(s);guideMarks=holeGuides+proof.detail.map((v,i)=>'<text data-camera-lamp="'+i+'" x="'+(25+i*200)+'" y="44" font-size="13" fill="'+(v.includes('✓')?'#b4f0c7':'#ffceac')+'" paint-order="stroke" stroke="#20313b" stroke-width="3">'+v+'</text>').join('');}
 const labels=photo?'':(s.kind==='moon'?[['月亮',o.moon.x,0],['魚嘴空洞',o.fish.x,-.69],['亮標',o.mark.x,-.2]]:s.kind==='cup'?[['城堡',o.city.x,-.46],['杯口',o.cup.x,.11],['印章',o.mark.x,-.18]]:s.kind==='glass'?[['左魚',o.fish1.x,.34],['右魚',o.fish2.x,.34],['鞋影',o.shoe.x,-.4]]:[['山洞',o.mountain.x,-.96],['黑色礦帶',o.mountain.x,.69]]).filter(([,a,b])=>x+a*scale>=24&&x+a*scale<=616&&y+b*scale>=22&&y+b*scale<=318).map(([name,a,b])=>`<text x="${f(x+a*scale)}" y="${f(y+b*scale)}" text-anchor="middle" font-size="12" font-weight="bold" fill="#fff2cb" paint-order="stroke" stroke="#20313b" stroke-width="3">${name}</text>`).join('');
 return svgOpen+defs+`<image href="${asset(t,assetURL)}" x="-15" y="-170" width="670" height="670" preserveAspectRatio="xMidYMid slice"/><rect width="640" height="340" fill="#10262d" opacity=".57"/><g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`+
 (photo?'':`<path d="M0 0H640V340H0Z M${f(x-fw)} ${f(y-fh)}h${f(2*fw)}v${f(2*fh)}h${f(-2*fw)}Z" fill="#0a1721" opacity=".47" fill-rule="evenodd"/><rect x="${f(x-fw)}" y="${f(y-fh)}" width="${f(2*fw)}" height="${f(2*fh)}" rx="4" fill="none" stroke="#ffdca0" stroke-width="2.4"/><text x="22" y="25" font-size="15" fill="#ffedbb">取景預覽</text><text x="618" y="320" text-anchor="end" font-size="13" fill="#ffe4ac">金框內才會入鏡</text>`)+labels+guideMarks+'</svg>';
}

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

function renderFoldSVG(s,t,assetURL,id='fold',preview='right',displayAngles=null,largePlan=false,highlightedHinge=null){
 const d=foldSpec(s),g=foldGeometry(s,s.selected,displayAngles??s.racks[s.selected].angles),b=bbox(g.parts);
 let xpos=(p)=>p[0]+p[1]*.40, ycoord=p=>p[1]*.31;
 const all=g.parts.flat(),l=Math.min(...all.map(xpos)),r=Math.max(...all.map(xpos)),zt=Math.min(...all.map(ycoord)),zb=Math.max(...all.map(ycoord));
 const sc=Math.min(1.45,508/Math.max(1,r-l),152/Math.max(1,d.h+zb-zt));
 function pr(p,v=0){return[320+(xpos(p)-(l+r)/2)*sc,105+(ycoord(p)-(zt+zb)/2)*sc+v*sc];}
 function face(p,v){return p.map(x=>pr(x,v));}
 let faces=g.panels.map(p=>{
  const front=p.normal[1]>=0,offset=front?T/2:-T/2,o=add(p.origin,mul(p.normal,offset)),u=pr(add(o,p.dir)),a=pr(o),vv=pr(o,1),m=[u[0]-a[0],u[1]-a[1],vv[0]-a[0],vv[1]-a[1],a[0],a[1]].map(f).join(' ');
  const base=front?({paper:'#a7554e',dog:'#719899',facade:'#99724c',brace:'#aa7c51'}[s.kind]):({paper:'#365e6a',dog:'#435b7d',facade:'#7e7263',brace:'#715840'}[s.kind]);
  return{z:p.origin[1]+p.end[1],svg:`<polygon points="${points(face(p.poly,d.h/2))}" fill="#171f24" opacity=".3"/><polygon points="${points(face(p.poly,-d.h/2))}" fill="#f3c993" stroke="#7f624b" stroke-width="1"/><g transform="matrix(${m})"><rect x="0" y="${-d.h/2}" width="${p.width}" height="${d.h}" rx="1" fill="${base}" stroke="#f0d6a2" stroke-width="2"/>${texturedFace(s.kind,p.id,front,p.width,d.h)}<path d="M1 ${-d.h/2}V${d.h/2}" stroke="#e6bd77" stroke-width="3.5" stroke-dasharray="4 3"/><text x="7" y="${-d.h/2+14}" font-size="12" fill="#fff1c6" stroke="#283e42" stroke-width=".3">${p.id+1}</text></g>`};
 });
 if(g.attachment){const p=g.attachment,vh=(d.attachment.height??36)/2;
  const top=face(p,-vh),bottom=face(p,vh);
  const poly=(x,fill)=>`<polygon points="${points(x)}" fill="${fill}" stroke="#fff0bb" stroke-width="1"/>`;
  faces.push({z:Math.max(...p.map(x=>x[1]))*2,svg:poly(top,'#e4c78b')+[0,1,2,3].map(i=>poly([top[i],top[(i+1)%4],bottom[(i+1)%4],bottom[i]],i%2?'#a47c50':'#c69c61')).join('')});
 }
 // This plan is a second projection of the exact cross-sectional polygons, not a separate drawing
 // guessed from the picture. For fixed slots it also draws the actual cavity and access path.
 const cs=d.attachment?null:cavitySpec(s.kind,preview),extras=cs?[rect(-7,cs.mirror>0?-4:-cs.d,cs.w,cs.mirror>0?cs.d:4),cs.box,...cs.corridor]:[rect(b.left,b.top,b.left+d.deep[0],b.top+d.deep[1]),rect(b.left,b.top,b.left+d.thin[0],b.top+d.thin[1])];
 const bb=bbox([...g.parts,...extras]),ps=Math.min(largePlan?7:3,540/Math.max(1,bb.right-bb.left),(largePlan?258:128)/Math.max(1,bb.bottom-bb.top));
 const pp=p=>[320+(p[0]-(bb.left+bb.right)/2)*ps,(largePlan?172:260)+(p[1]-(bb.top+bb.bottom)/2)*ps];
 const planPoly=(p,fill,stroke='#f0d5a4',other='')=>`<polygon points="${points(p.map(pp))}" fill="${fill}" stroke="${stroke}" stroke-width="1.5" ${other}/>`;
 let plan=cs?planPoly(extras[0],'#1c3537','#dcc08b','stroke-dasharray="5 4"')+cs.corridor.map(p=>planPoly(p,g.parts.some(q=>satOverlap(q,p))?'#e99a8240':'#6eb9a127',g.parts.some(q=>satOverlap(q,p))?'#ff9a89':'#7db7a1','stroke-dasharray="3 3"')).join('')+planPoly(cs.box,'#e8b965','#f5dca7'):'';
 if(d.attachment){
   const slot=s.racks[s.selected].stored;
   if(!slot||slot==='deep')plan+=planPoly(extras[0],'#67bca21b',boundsFit(g,...d.deep)?'#93c5b4':'#ff9a89','stroke-dasharray="5 4"');
   if(!slot||slot==='thin')plan+=planPoly(extras[1],'#dbac661b',boundsFit(g,...d.thin)?'#f4c27a':'#ff9a89','stroke-dasharray="2 3"');
 }
 plan+=g.panels.map((p,i)=>{const mid=pp([(p.origin[0]+p.end[0])/2,(p.origin[1]+p.end[1])/2]),outside=d.attachment?[[...d.deep],[...d.thin]].map(([w,dep])=>p.poly.some(([x,y])=>x>b.left+w+EPS||y>b.top+dep+EPS)):[];return planPoly(p.poly,['#cb8c63','#7bb1a0','#b29dc9','#6da4ba'][i%4],s.blockedParts?.includes('板 '+(i+1))?'#ff9a89':highlightedHinge!==null&&i>=highlightedHinge?'#83d7ff':'#f0d5a4',s.blockedParts?.includes('板 '+(i+1))?'stroke-dasharray="4 2"':'')+(highlightedHinge!==null&&i>=highlightedHinge?planPoly(p.poly,'#83d7ff30','#83d7ff','data-affected-panel="'+i+'" stroke-dasharray="3 2"'):'')+(outside.some(Boolean)?`<circle cx="${mid[0]}" cy="${mid[1]+6}" r="6" fill="#f6ae90" stroke="#633c39"/><title>超出${outside[0]?'深櫃':''}${outside[1]?'薄箱':''}</title>`:'')+`<text x="${mid[0]}" y="${mid[1]-5}" fill="#fff0c6" font-weight="bold" font-size="11" text-anchor="middle" paint-order="stroke" stroke="#20353e" stroke-width="2">板${i+1}</text>`;}).join('');
 if(g.attachment)plan+=planPoly(g.attachment,'#e2b46d',s.blockedParts?.includes('掛件')?'#ff9a89':'#fff0c2',s.blockedParts?.includes('掛件')?'stroke-dasharray="4 2"':'');
 const w=f(b.right-b.left),dep=f(b.bottom-b.top);
 if(largePlan)return `<svg viewBox="0 0 640 340" role="img" aria-label="放大俯視幾何" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="340" fill="#193038"/><text x="20" y="24" font-size="16" fill="#f4d9a4">放大從上往下看・厚度 ${T}</text>${plan}<text x="620" y="325" text-anchor="end" font-size="15" fill="#f1dbb0">寬 ${w} × 深 ${dep}</text>${d.attachment?'<text x="20" y="322" font-size="13" fill="#b8e3ca">深櫃長虛線・薄箱短虛線・紅框未容納／紅點超界</text>':''}</svg>`;
 return `<svg viewBox="0 0 640 340" role="img" aria-label="${esc(t.title)}剛性折面與俯視" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${id}-desk" x2="1" y2="1"><stop stop-color="#4f645c"/><stop offset="1" stop-color="#1e363d"/></linearGradient></defs><image href="${asset(t,assetURL)}" x="-16" y="-180" width="672" height="672"/><rect width="640" height="340" fill="#142f39" opacity=".48"/><path d="M15 62H625L639 179H1Z" fill="url(#${id}-desk)" opacity=".84" stroke="#b09b73" stroke-width="2"/><text x="20" y="22" fill="#fff0b9" font-size="15">立體折面</text>${faces.sort((a,b)=>a.z-b.z).map(x=>x.svg).join('')}<rect x="10" y="184" width="620" height="151" rx="8" fill="#193038" stroke="#a99a73"/><text x="22" y="201" fill="#f5d5a1" font-size="12">從上往下看・厚度 ${T} ・${d.attachment?'深櫃長虛線・薄箱短虛線・紅框未容納':preview==='left'?'左展架預覽':'右展架預覽'}</text>${plan}<text x="620" y="328" text-anchor="end" fill="#e4deb9" font-size="13">寬 ${w} × 深 ${dep}</text></svg>`;
}

let sequence=0;
function el(tag,cls='',text=''){const x=document.createElement(tag);if(cls)x.className=cls;if(text)x.textContent=text;return x;}
function btn(text,act,val){const b=el('button','igs-button',text);b.type='button';b.dataset.action=act;if(val!==undefined)b.dataset.value=val;return b;}
function shell(container,t,vName){
 const root=el('section','ig-spatial'),heading=el('div','igs-title'),h=el('h3','',t.title);
 const chip=el('span','igs-chip',vName+' ・ 挑戰型');heading.append(h,chip);
 const guide=el('div','igs-guide');guide.append(el('p','igs-text',t.playerGuide.goal));const rules=el('details','igs-rules'),summary=el('summary','','操作規則與小提醒');rules.append(summary,el('p','igs-text',t.playerGuide.controls),el('p','igs-text igs-goal',t.playerGuide.success),el('p','igs-text',t.playerGuide.hint));guide.append(rules);
 const stage=el('div','igs-stage'),controls=el('div','igs-controls'),status=el('div','igs-status');status.setAttribute('role','status');
 const foot=el('div','igs-foot');foot.append(btn('免費重試','reset'),el('span','igs-resetNote',t.playerGuide.failure));
 root.append(heading,guide,stage,controls,status,foot);container.replaceChildren(root);return{root,stage,controls,status,foot};
}
function makeBadge(text,yes){const x=el('span','igs-proof '+(yes?'igs-proof-yes':''),text);return x;}
function mountView({container,versionId,academyId,config,onResult,onReset=()=>{},playSound,assetURL}){
 const resolved=config===undefined?undefined:spatialExternalConfig({versionId,academyId,config});const t=theme(versionId,resolved?.templateAcademyId??academyId),id='igs-'+(++sequence),u=shell(container,t,versionId==='C40-1'?'視差構圖':'遮露取證');
 let s=initialView(versionId,academyId,resolved),disposed=false,reported=false;
 const steps=el('div','igs-row'),prev=btn('向左一站','move',-1),next=btn('向右一站','move',1),track=el('div','igs-track');
 steps.append(prev,track,next);u.controls.append(steps);
 const frames=el('div','igs-row');for(const key of Object.keys(cfg(s).frames)){frames.append(btn(key==='wide'?'寬鏡頭':'窄鏡頭','frame',key));}if(frames.children.length>1)u.controls.append(frames);
 let mask;if(t.kind==='glass'){
  mask=el('div','igs-row');mask.append(btn('放下／翻起遮片','mask'),el('span','igs-angle-label','遮片位置（只擋鞋影）'));
  for(let i=-2;i<=2;i++)mask.append(btn(['最左','偏左','中央','偏右','最右'][i+2],'maskStation',i));u.controls.append(mask);
 }
 const proof=el('div','igs-proofset'),shots=el('div','igs-compare'),actions=el('div','igs-row');
 actions.append(btn('拍下照片甲','snapshot',0),btn('拍下照片乙','snapshot',1));u.controls.append(proof,actions,shots);
 function draw(){
  if(disposed)return;u.stage.innerHTML=renderViewSVG(s,t,assetURL,id);
  const q=viewProof(s),conf=cfg(s),left=conf.travel-s.spent;
  track.textContent='拍攝位置 '+(s.station===0?'中央':(s.station<0?'左':'右')+Math.abs(s.station))+'　剩 '+Math.max(0,Math.floor((left+EPS)/conf.step))+' 次移動';
  prev.disabled=s.completed||reported||Math.abs((s.station-1)*conf.step)>conf.max+EPS||left+EPS<conf.step;
  next.disabled=s.completed||reported||Math.abs((s.station+1)*conf.step)>conf.max+EPS||left+EPS<conf.step;
  proof.replaceChildren(...q.criteria.map((items,i)=>{
   const group=el('div','igs-proofgroup'),other=s.snapshots[1-i],done=s.snapshots[i],actual=done?viewProof({...s,...done}):q;
   const pair=other&&!done?[['與另一張的拍攝位置不同',other.station!==s.station],...(s.kind==='glass'?[['與另一張重疊不同的魚',q.overlap>=0&&viewProof({...s,...other}).overlap>=0&&viewProof({...s,...other}).overlap!==q.overlap]]:[])]:[];
   const checks=[...actual.criteria[i],...pair],yes=checks.every(([,ok])=>ok);
   group.append(el('strong','igs-proofheading','照片'+(i===0?'甲':'乙')+(done?'（已保存）':'（目前預覽）')+' · '+(yes?'條件符合':'仍有缺項')),...checks.map(([label,ok])=>makeBadge((ok?'✓ ':'○ ')+label,ok)));
   return group;
  }));
  if(s.kind==='glass')proof.append(makeBadge('目前鞋影重疊：'+(q.overlap<0?'未只重疊一條魚':q.overlap===0?'左魚':'右魚'),q.overlap>=0));
  shots.replaceChildren(...s.snapshots.map((snap,i)=>{const tile=el('div','igs-shot'),name=el('b','',i===0?'照片甲':'照片乙'),pic=el('div',snap?'igs-shot-body':'igs-shot-empty',snap?'':'尚未拍攝');if(snap)pic.innerHTML=renderViewSVG({...s,...snap},t,assetURL,id+'-s'+i,true);tile.append(name,pic);if(snap){const missing=viewProof({...s,...snap}).criteria[i].filter(([,ok])=>!ok).map(([label])=>label);tile.append(el('small','igs-shot-status',missing.length?'未達成：'+missing.join('、'):'✓ 這張條件全符合'));}return tile;}));
  for(const b of u.controls.querySelectorAll('[data-action=frame],[data-action=maskStation]')){
   const active=b.dataset.action==='frame'?b.dataset.value===s.frame:+b.dataset.value===s.maskStation;
   b.classList.toggle('igs-active',active);b.setAttribute('aria-pressed',String(active));b.disabled=reported;
  }
  if(mask)mask.querySelector('[data-action=mask]').textContent=s.mask?'翻起遮片':'放下遮片';
  if(mask)mask.querySelector('[data-action=mask]').disabled=reported;
  for(const b of actions.children){b.disabled=!!s.snapshots[+b.dataset.value]||reported;b.classList.toggle('igs-primary',!b.disabled);}
  u.status.textContent=s.last;u.status.classList.toggle('igs-blocked',reported&&!s.completed);
 }
 const reset=()=>{if(disposed)return;onReset();reported=false;s=initialView(versionId,academyId,resolved);draw();};
 function click(e){const b=e.target.closest('button[data-action]');if(!b||disposed||b.disabled)return;const act=b.dataset.action;if(act==='reset')return reset();if(reported||s.completed)return;
  s=updateView(s,act,b.dataset.value);if(s.snapshots.every(Boolean)){reported=true;playSound?.(s.completed?'success':'interaction');onResult?.({success:s.completed,gameplayId:'C40',versionId,academyId,feedback:s.last,reason:s.last});}else playSound?.('interaction');draw();
 }
 u.root.addEventListener('click',click);draw();
 return{reset,dispose(){disposed=true;u.root.removeEventListener('click',click);u.root.remove();},getState:()=>({kind:'challenge',status:s.completed?'success':reported?'failure':'active',...clone(s),projection:viewProjection(s),proof:viewProof(s),result:reported?{success:s.completed}:null})};
}
function mountFold({container,versionId,academyId,config,onResult,onReset=()=>{},playSound,assetURL}){
 const resolved=config===undefined?undefined:spatialExternalConfig({versionId,academyId,config});const t=theme(versionId,resolved?.templateAcademyId??academyId),id='igs-'+(++sequence),u=shell(container,t,versionId==='C42-1'?'連接板片':'雙架收納');
 let s=initialFold(versionId,academyId,resolved),preview='right',largePlan=false,highlightedHinge=null,display=s.racks[0].angles.slice(),raf=0,token=0,disposed=false,animating=false,reported=false;
 const d=foldSpec(s);
 const selection=el('div','igs-row'),rows=el('div','igs-fold-control'),proof=el('div','igs-proofset'),actions=el('div','igs-row');
 if(d.attachment){selection.append(btn('甲架','select',0),btn('乙架','select',1));}else{selection.append(btn('左展架預覽','preview','left'),btn('右展架預覽','preview','right'));}
 const zoom=btn('放大俯視','zoomPlan');selection.append(zoom);
 u.controls.append(selection,rows,proof,actions);
 function draw(){if(!disposed)u.stage.innerHTML=renderFoldSVG(s,t,assetURL,id,preview,display,largePlan,highlightedHinge);}
 function controls(){
  if(disposed)return;
  const r=s.racks[s.selected];
  zoom.textContent=largePlan?'返回立體圖':'放大俯視';selection.querySelectorAll('button').forEach(b=>{let chosen=b.dataset.action==='select'?+b.dataset.value===s.selected:b.dataset.action==='zoomPlan'?largePlan:b.dataset.value===preview;b.disabled=animating||(reported&&b.dataset.action!=='zoomPlan');b.classList.toggle('igs-active',chosen);b.setAttribute('aria-pressed',String(chosen));});
  rows.replaceChildren();for(let i=1;i<r.angles.length;i++){
   const row=el('div','igs-fold-row');row.addEventListener('pointerenter',()=>{highlightedHinge=i;draw();});row.addEventListener('focusin',()=>{highlightedHinge=i;draw();});row.append(el('span','igs-hinge','折線 '+i+'（板 '+i+'／'+(i+1)+' 間）'));
   for(const a of A){const b=btn(a===0?'攤開':(a<0?'↺ ':'↻ ')+Math.abs(a)+'°','fold',a);b.dataset.panel=i;b.disabled=animating||reported||!!r.stored;
    b.classList.toggle('igs-active',r.angles[i]===a);b.setAttribute('aria-pressed',String(r.angles[i]===a));row.append(b);
   }rows.append(row);
  }
  const q=foldProof(s,preview);let items=d.attachment?Object.entries(foldDisplayCriteria(s,q)).flatMap(([slot,v])=>[makeBadge(slot==='deep'?'深櫃收納':'薄箱收納',v.every(([,ok])=>ok)),...v.map(([label,ok])=>makeBadge((ok?'✓ ':'○ ')+label,ok))]):q.criteria.map(([label,ok])=>makeBadge((ok?'✓ ':'○ ')+label,ok));proof.replaceChildren(...(!s.completed?[makeBadge('目前寬 '+q.width+' × 深 '+q.depth,false)]:[]),...items);
  actions.replaceChildren();
  if(d.attachment){
   const states=s.racks.map((r,i)=>(i===0?'甲':'乙')+'架：'+(r.stored==='deep'?'深櫃':r.stored==='thin'?'薄箱':'工作臺')+(r.attached?' / 帶件':' / 離件'));
   proof.append(makeBadge(states[0],!!s.racks[0].stored),makeBadge(states[1],!!s.racks[1].stored));
   if(r.stored)actions.append(btn('取出展架','unpack'));
   else actions.append(btn(r.attached?'卸件進保護格':'裝回掛件','attachment'),btn('放入深櫃','pack','deep'),btn('放入薄箱','pack','thin'));
  }else actions.append(btn('試放此展架','pack',preview));
  for(const b of actions.children)b.disabled=animating||reported;
  actions.querySelectorAll('[data-action=pack]').forEach(b=>b.classList.add('igs-primary'));
  u.status.textContent=s.message+(s.blockedParts?.length?' 俯視圖用紅色虛線標出相關板片或掛件。':'');u.status.classList.toggle('igs-blocked',!!s.blocked);
 }
 function stop(){token++;if(raf)cancelAnimationFrame(raf);raf=0;animating=false;}
 function animate(to){
  const from=display.slice(),mine=++token,start=performance.now(),dur=matchMedia('(prefers-reduced-motion: reduce)').matches?0:330;animating=true;controls();
  const tick=now=>{if(disposed||mine!==token)return;const p=dur?Math.min(1,(now-start)/dur):1,q=p*p*(3-2*p);display=from.map((a,i)=>a+(to[i]-a)*q);draw();if(p<1)raf=requestAnimationFrame(tick);else{raf=0;animating=false;controls();}};
  tick(start);
 }
 function reset(){if(disposed)return;onReset();stop();reported=false;preview='right';largePlan=false;highlightedHinge=null;s=initialFold(versionId,academyId,resolved);display=s.racks[0].angles.slice();draw();controls();}
 function click(e){
  const b=e.target.closest('button[data-action]');if(!b||disposed||b.disabled)return;const act=b.dataset.action;if(act==='reset')return reset();if(act==='zoomPlan'){largePlan=!largePlan;draw();controls();return;}if(reported||animating)return;
  if(act==='preview'){preview=b.dataset.value;draw();controls();return;}
  if(act==='fold')highlightedHinge=+b.dataset.panel;else if(act==='select')highlightedHinge=null;const old=s.racks[s.selected].angles.join(',');
  s=updateFold(s,act,act==='fold'?{panel:+b.dataset.panel,target:+b.dataset.value}:b.dataset.value);const target=s.racks[s.selected].angles;
  playSound?.(s.completed?'success':'interaction');
  if(s.completed){reported=true;onResult?.({success:true,gameplayId:'C42',versionId,academyId});}
  if(act==='fold'&&target.join(',')!==old)animate(target);
  else{display=target.slice();draw();controls();}
 }
 const visibility=()=>{if(document.hidden&&animating){stop();display=s.racks[s.selected].angles.slice();draw();controls();}};
 u.root.addEventListener('click',click);document.addEventListener('visibilitychange',visibility);draw();controls();
 return{reset,dispose(){disposed=true;stop();u.root.removeEventListener('click',click);document.removeEventListener('visibilitychange',visibility);u.root.remove();},getState:()=>({kind:'challenge',status:s.completed?'success':'active',...clone(s),preview,displayAngles:display.slice(),animationActive:animating,geometry:foldGeometry(s),proof:foldProof(s,preview),result:reported?{success:true}:null})};
}
function entry(id,name,versionNames,mount){return{id,name,versions:Object.entries(versionNames).map(([id,name])=>({id,name,themes:Object.entries(THEMES[id]).map(([academyId,t])=>({academyId,label:t.label,playerGuide:t.playerGuide}))})),resolveConfig:spatialExternalConfig,mount};}
export const games=[entry('C40','錯視攝影',{'C40-1':'視差構圖','C40-2':'遮露取證'},mountView),entry('C42','摺面解謎',{'C42-1':'親子折面','C42-2':'限位收納'},mountFold)];
