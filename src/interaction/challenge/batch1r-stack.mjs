import {clonePlainConfig} from '../shared/external-config.mjs';
// C44-1: quasi-static 2D stack, not slot matching and not arbitrary 3D rigid-body physics.
// A contact carries the entire substack above it. M11 witnesses are not present in player code.
const EPSILON=.1,MIN_X=-2.5,MAX_X=2.5,DX=.25,TOL=1e-9;
const clone=x=>JSON.parse(JSON.stringify(x));
const item=(id,label,half,mass,offset,skin)=>({id,label,half,mass,offset,skin});
const GUIDE=(goal,controls,success,failure,hint)=>({goal,controls,success,failure,hint});
const themes={
 '27':{
  label:'工藝學院｜偏心珍珠塔',badge:'石織海工坊・固定載重',
  headline:'做一座向右伸的寶石塔',
  base:[-1,1],items:[
   item('beam','銅木橫匾',1.25,4,-.5,'beam'),
   item('collar','榫飾臺',.75,2,.25,'collar'),
   item('gem','寶石冠',.35,1,.1,'gem')
  ],
  playerGuide:GUIDE('把三件材料疊成不倒的高塔，讓最上面的寶石冠中心落在右側金框。','先選材料，再按左右移動或直接拖曳虛線預覽，按「放上去」才算正式放置。材料的紅點代表它的重量偏在哪裡。','三件都要放上去；寶石冠在最高處，中心落入右框；每一層都要撐得住上方所有材料。','碰不到下方材料、接觸太窄或上方重量太偏都會倒。塔穩但目標未滿足時，可收回最上面一件調整。免費重試，沒有時間限制。','每次新增材料，下方各層承受的重量也會改變。觀察向下箭頭是否仍在底下的接觸線範圍內。')
 },
 '23':{
  label:'建築學院｜雙窗瞭臺',badge:'無牆城・真梁縮尺模型',
  headline:'搭一座能遮兩窗、不堵街的廊頂',
  base:[-.9,.9],items:[
   item('pier','石柱',.5,3,0,'pier'),
   item('lintel','偏重實梁',.9,4,.25,'lintel'),
   item('roof','雙窗廊頂',1.5,2,-.75,'roof')
  ],
  playerGuide:GUIDE('用三件材料搭出廊頂：屋頂要遮住兩個高窗，下面的綠色通道也要保持暢通。','先選材料，拖曳虛線預覽或按左右移動，再按「放上去」。紅點是單件材料的重量中心；落下箭頭是這一層以上的總重量中心。','三件都要放上去，廊頂在最上面且遮住兩個金色窗位，下方兩層不能伸進綠色通道，整塔每一層都要站穩。','接觸太窄或重量偏到支撐外會翻倒；塔穩但堵通道或少遮窗，可以收回最上面材料調整。免費重試，沒有倒數。','觀察底下接觸面是否能承受上方所有材料；窗戶和通道是兩個不同的目標，都需要保留。')
 }
};
export const stackThemes=Object.freeze(themes);
const getTheme=id=>{if(!themes[id])throw Error('未施工的重心疊塔題材');return themes[id]};
// External material configurations are numeric only: authored display names,
// silhouette classes and goal model stay tied to the same objective variant.
export function stackExternalConfig({versionId,academyId,config}){
 if(versionId!=='C44-1')throw Error('錯誤堆塔版本');
 const v=clonePlainConfig(config),template=v.templateAcademyId??academyId,t=getTheme(template);
 if(!Object.keys(v).every(k=>['templateAcademyId','base','items'].includes(k))||!Array.isArray(v.base)||v.base.length!==2||!v.base.every(x=>Number.isFinite(x)&&x>=MIN_X&&x<=MAX_X)||v.base[1]-v.base[0]<2*EPSILON)throw Error('外部堆塔底座不合法');
 if(!Array.isArray(v.items)||v.items.length!==t.items.length||!v.items.every((p,i)=>p?.id===t.items[i].id&&Object.keys(p).length===4&&Object.keys(p).every(k=>['id','half','mass','offset'].includes(k))&&Number.isFinite(p.half)&&p.half>=.1&&p.half<=2&&Number.isFinite(p.mass)&&p.mass>0&&p.mass<=20&&Number.isFinite(p.offset)&&Math.abs(p.offset)<=p.half))throw Error('外部堆塔材料不合法');
 return {...v,templateAcademyId:template};
}
function stateTheme(s){const t=getTheme(s.templateAcademyId??s.academyId);return s.board?{...t,base:s.board.base,items:t.items.map((p,i)=>({...p,...s.board.items[i]}))}:t}
const modelId=s=>s.templateAcademyId??s.academyId;
function spec(s,id){return stateTheme(s).items.find(x=>x.id===id);}
export function createStack(academyId,config){
 const v=config===undefined?null:stackExternalConfig({versionId:'C44-1',academyId,config}),template=v?.templateAcademyId??academyId,t=getTheme(template);
 return {id:'C44',versionId:'C44-1',academyId,templateAcademyId:template,board:v,status:'active',result:null,stack:[],selected:t.items[0].id,previewX:0,checks:[],moves:0,feedback:'先觀察材料上的重量中心與底座的寬度，再選第一件放上去。'};
}
function widthInterval(x,half){return [x-half,x+half];}
function centerOfPart(p,x){return x+p.offset;}
function interval(a,b){return [Math.max(a[0],b[0]),Math.min(a[1],b[1])];}
function meets(x,lo,hi){return x>=lo-TOL&&x<=hi+TOL;}
export function stability(s,stack=s.stack){
 const t=stateTheme(s),results=[];
 for(let i=0;i<stack.length;i++){
  const q=stack[i],p=spec(s,q.id),support=i===0?t.base:widthInterval(stack[i-1].x,spec(s,stack[i-1].id).half);
  const contact=interval(support,widthInterval(q.x,p.half));
  let mass=0,moment=0;
  for(let j=i;j<stack.length;j++){const z=stack[j],r=spec(s,z.id);mass+=r.mass;moment+=r.mass*centerOfPart(r,z.x);}
  const com=moment/mass,lo=contact[0]+EPSILON,hi=contact[1]-EPSILON;
  const overlap=contact[1]-contact[0],stable=overlap>=2*EPSILON-TOL&&meets(com,lo,hi);
  results.push({layer:i+1,mass,com,contact,valid:[lo,hi],overlap,stable,side:overlap<=0?(q.x<(support[0]+support[1])/2?-1:1):com<(lo+hi)/2?-1:1});
 }
 return results;
}
export function goal(s,stack=s.stack){
 const t=stateTheme(s),all=stack.length===t.items.length&&new Set(stack.map(q=>q.id)).size===t.items.length;
 if(!all)return {all:false,placed:stack.length,top:false,window:false,clear:false,success:false};
 const z=stack.at(-1),upper=widthInterval(z.x,spec(s,z.id).half);
 if(modelId(s)==='27'){
  const top=z.id==='gem',frame=meets(z.x,1.5,1.75);
  return {all:true,placed:stack.length,top,frame,success:top&&frame};
 }
 const top=z.id==='roof',window=meets(-1.75,upper[0],upper[1])&&meets(.75,upper[0],upper[1]),clear=stack.slice(0,2).every(q=>q.x-spec(s,q.id).half>=-1.25-TOL);
 return {all:true,placed:stack.length,top,window,clear,success:top&&window&&clear};
}
export function stackProgress(s){
 const g=goal(s),checks=[['材料全部放好（'+s.stack.length+'／3）',g.all],['目前各層站穩',s.stack.length>0&&s.checks.every(q=>q.stable)]];
 if(modelId(s)==='27')checks.push(['最後一件是寶石冠',g.all&&g.top],['寶石冠中心在右側金框',g.all&&g.top&&g.frame]);
 else checks.push(['最後一件是廊頂',g.all&&g.top],['屋頂遮住兩扇窗',g.all&&g.top&&g.window],['下方材料沒有堵住綠色通道',s.stack.length>0&&s.stack.slice(0,2).every(q=>q.x-spec(s,q.id).half>=-1.25-TOL)]);
 return checks;
}
function finish(s,success,message){return {...s,status:'complete',result:{success},feedback:message};}
function explain(s){
 const g=goal(s),checks=s.checks;
 if(checks.some(x=>!x.stable)){let fail=checks.find(x=>!x.stable),p=spec(s,s.stack[fail.layer-1].id),name=`從下往上第${fail.layer}層（${p.label}）`;return fail.overlap<=0?`${name}沒有碰到下方支撐，塔倒了！下次先確保材料真的接觸到下面。`:fail.overlap<2*EPSILON-TOL?`${name}與下方的接觸面太窄，塔倒了！可調整位置或材料次序，讓接觸面更寬。`:`${name}承受上方全部重量，向${fail.com<fail.valid[0]?'左':'右'}偏出安全支撐，塔倒了！下次可用材料的重量差及擺放位置調整平衡。`;}
 if(!g.all)return `已放好 ${s.stack.length}／3 件。各層目前都站穩。`;
 if(!g.top)return modelId(s)==='27'?'寶石冠必須在最高處，可以收回最後一件調整。':'廊頂必須在最高處，可以拆回上一層。';
 if(modelId(s)==='27'&&!g.frame)return '寶石冠沒有落進右側展框；可收回最上面材料，再調整位置。';
 if(modelId(s)==='23'&&!g.window)return '廊頂還沒同時遮住兩道金窗位置，可收回上面的材料，重新調整屋頂位置。';
 if(modelId(s)==='23'&&!g.clear)return '下方材料伸進了綠色通道；請收回上面的材料，再調整下層位置。';
 return '各層支承穩定，作品完成！';
}
function snap(x){return Math.max(MIN_X,Math.min(MAX_X,Math.round(x/DX)*DX))}
export function reduceStack(state,action){
 if(state.status!=='active')return state;
 if(!action||typeof action!=='object')return state;
 const s=clone(state),t=stateTheme(s),unplaced=t.items.filter(p=>!s.stack.some(q=>q.id===p.id));
 if(action.type==='select'){
  if(unplaced.some(p=>p.id===action.id)){s.selected=action.id;s.feedback='已選'+spec(s,action.id).label+'；調整虛線預覽的位置，再按「放上去」。';}
  return s;
 }
 if(action.type==='position'){
  if(Number.isFinite(action.x)&&s.selected){s.previewX=snap(action.x);s.feedback='已移動預覽件，尚未正式放上。';}
  return s;
 }
 if(action.type==='retrieve'){
  if(s.stack.length){const q=s.stack.pop();s.selected=q.id;s.previewX=q.x;s.checks=stability(s);s.feedback='已收回最上面一件。下方材料承受的重量也重新計算了。';s.moves++;}
  // Removing an upper counterweight can also unbalance the lower stack, so validate.
  if(s.checks.some(q=>!q.stable))return finish(s,false,explain(s));
  return s;
 }
 if(action.type!=='place'||!unplaced.some(p=>p.id===s.selected))return state;
 s.stack.push({id:s.selected,x:s.previewX});s.moves++;
 s.checks=stability(s);
 s.feedback=explain(s);
 if(s.checks.some(q=>!q.stable))return finish(s,false,s.feedback);
 if(goal(s).success)return finish(s,true,'所有材料都已穩定支承，目標完成！');
 const next=t.items.find(p=>!s.stack.some(q=>q.id===p.id));
 s.selected=next?.id??null;
 return s;
}

const X=x=>350+99*x,Y=i=>344-74*i;
const fmt=x=>Number(x.toFixed(2));
let seq=0;
function defs(n){return `<defs>
<linearGradient id="sb-${n}" x2="1" y2="1"><stop stop-color="#293c49"/><stop offset=".54" stop-color="#142b35"/><stop offset="1" stop-color="#0d1b25"/></linearGradient>
<linearGradient id="sw-${n}" x2="0" y2="1"><stop stop-color="#d7aa72"/><stop offset=".19" stop-color="#9c6144"/><stop offset=".73" stop-color="#664039"/><stop offset="1" stop-color="#362c32"/></linearGradient>
<linearGradient id="sg-${n}" x2=".8" y2="1"><stop stop-color="#f7e5ad"/><stop offset=".38" stop-color="#bb8853"/><stop offset=".61" stop-color="#e2bb6f"/><stop offset="1" stop-color="#78533b"/></linearGradient>
<linearGradient id="ss-${n}" x2="1" y2="1"><stop stop-color="#b2c7ba"/><stop offset=".38" stop-color="#7d9a99"/><stop offset=".78" stop-color="#506876"/><stop offset="1" stop-color="#354852"/></linearGradient>
<radialGradient id="sj-${n}" cx=".35" cy=".22"><stop stop-color="#e9fff2"/><stop offset=".28" stop-color="#9cddd4"/><stop offset=".67" stop-color="#377e8a"/><stop offset="1" stop-color="#1e4867"/></radialGradient>
<pattern id="sp-${n}" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M15 0L30 15 15 30 0 15Z" stroke="#e3d1a0" opacity=".06" fill="none"/></pattern>
<filter id="sh-${n}" x="-25%" y="-30%" width="150%" height="170%"><feDropShadow dx="0" dy="4" stdDeviation="2.5" flood-color="#081019" flood-opacity=".66"/></filter>
</defs>`;}
function shape(p,x,i,n,ghost=false){
 const cx=X(x),w=p.half*99,b=Y(i),top=b-74,l=-w,r=w,metal=`url(#sg-${n})`;
 const mark=`<circle cx="${p.offset*99}" cy="-32" r="6" fill="#f38f6f" stroke="#fff0cd" stroke-width="2"/><path d="M${p.offset*99} -25V-1" stroke="#ffd3aa" stroke-width="1.4" stroke-dasharray="3 4"/>`;
 let art='';
 if(p.skin==='beam'||p.skin==='lintel'){
  art=`<rect x="${l}" y="-74" width="${2*w}" height="74" rx="3" fill="url(#${p.skin==='beam'?'sw':'ss'}-${n})" stroke="#d9ba84" stroke-width="1.5"/>
 <path d="M${l+6} -65H${r-6}M${l+6} -9H${r-6}" stroke="${metal}" stroke-width="4"/><path d="M${l+9} -57Q${l+w*.7} -45 ${r-9} -58M${l+9} -19Q${r-w*.6} -37 ${r-9} -22" stroke="#f0cb93" opacity=".38" fill="none" stroke-width="2"/>
 <path d="M${l+7} -60V-15M${r-7} -60V-15" stroke="${metal}" stroke-width="6"/>
 <path d="M${p.offset*99-13} -55l13 -8 13 8-13 8z" stroke="#eadbbc" fill="#654635"/>`;
 }else if(p.skin==='collar'||p.skin==='pier'){
  art=`<rect x="${l}" y="-74" width="${2*w}" height="74" rx="4" fill="url(#ss-${n})" stroke="#cfd3b5" stroke-width="1.7"/>
 <path d="M${l+3} -65H${r-3}M${l+3} -9H${r-3}" stroke="${metal}" stroke-width="7"/>
 <path d="M${l+10} -54V-20M${r-10} -54V-20" stroke="#d2cbad" opacity=".63" stroke-width="3"/>
 <path d="M${-w*.44} -45Q0 -65 ${w*.44} -45L${w*.36} -19H${-w*.36}Z" fill="#174e5b" stroke="#d4b980" opacity=".72"/>
 <circle cx="${p.offset*99}" cy="-32" r="12" fill="${metal}" opacity=".62"/>`;
 }else if(p.skin==='gem'){
  art=`<path d="M${l} 0V-9L${l+5} -15V-57L${l} -65V-74H${r}V-65L${r-5} -57V-15L${r} -9V0Z" fill="${metal}" stroke="#fde6aa" stroke-width="1.6"/>
 <path d="M0 -67L${r-6} -44 ${r-9} -17 0 -6 ${l+9} -17 ${l+6} -44Z" fill="url(#sj-${n})" stroke="#dff6db" stroke-width="1.7"/>
 <path d="M0 -67V-6M${l+6} -44L${r-6} -44M0 -67L${r-9} -17L${l+6} -44L0 -6" fill="none" stroke="#d7fff5" opacity=".55"/>`;
 }else{
  art=`<rect x="${l}" y="-74" width="${2*w}" height="74" rx="4" fill="url(#ss-${n})" stroke="#cfb18c" stroke-width="1.5"/><path d="M${l} -52L${r} -52V-67H${l}Z" fill="#8c555a" stroke="#dfb29e" stroke-width="2"/>
 <path d="M${l+6} -15H${r-6}M${l+4} -70H${r-4}" stroke="${metal}" stroke-width="5"/>
 ${Array.from({length:9},(_,j)=>`<path d="M${l+12+j*(2*w-24)/8} -66v32" stroke="#eac4a0" opacity=".56" stroke-width="2"/>`).join('')}
 <path d="M${p.offset*99-17} -7h34v-27h-34Z" fill="#674a39" stroke="#f0c282"/><path d="M${p.offset*99-13} -28h26M${p.offset*99-13} -19h26" stroke="#e2ac75" stroke-width="3"/>`;
 }
 return `<g transform="translate(${cx} ${b})" ${ghost?'class="stack-preview" opacity=".66"':'filter="url(#sh-'+n+')"'}>${art}${mark}<text x="0" y="-52" text-anchor="middle" fill="#fff1cc" paint-order="stroke" stroke="#19303b" stroke-width="2.5" font-size="15" font-weight="700">${p.label} · ${p.mass}</text>${ghost?`<rect x="${l}" y="-74" width="${2*w}" height="74" rx="3" fill="none" stroke="#ffe3a0" stroke-width="2" stroke-dasharray="7 5"/>`:''}</g>`;
}
export function previewStackSupport(s){return s.status==='active'&&s.selected ? stability(s,[...s.stack,{id:s.selected,x:s.previewX}]) : [];}
function checkMark(q,preview=false){
 const y=Y(q.layer-1),[l,r]=q.contact,[lo,hi]=q.valid,cx=X(q.com),color=q.stable?'#abf0b6':'#ff9890',a=X(l),b=X(r);
 return `<g class="stack-check" data-preview-layer="${preview?q.layer:''}" data-stable="${q.stable}" pointer-events="none">
 ${b>a?`<path d="M${a} ${y}H${b}" stroke="#111d25" stroke-width="8"/><path d="M${a} ${y}H${b}" stroke="#e6c58d" stroke-width="4"/>`:''}
 ${hi>=lo?`<path d="M${X(lo)} ${y}H${X(hi)}" stroke="${color}" stroke-width="2.5"/>`:''}
 <path d="M${cx} ${y-21}V${y+7}" stroke="${color}" stroke-width="2.2" stroke-dasharray="4 3"/><path d="M${cx-6} ${y-8}L${cx} ${y} ${cx+6} ${y-8}" fill="${color}"/><circle cx="${cx}" cy="${y+7}" r="5.5" fill="${color}" stroke="#1c302b" stroke-width="1.3"/>
 </g>`;
}
function stage(s,n){
 const t=stateTheme(s),g=goal(s),bad=s.checks.find(q=>!q.stable),active=s.status==='active';
 let h=defs(n)+`<rect x="3" y="3" width="694" height="414" rx="24" fill="url(#sb-${n})" stroke="#9e8760" stroke-width="2"/>
 <rect x="12" y="12" width="676" height="396" rx="18" fill="url(#sp-${n})" stroke="#d0bb8c" stroke-opacity=".38"/>
 <path d="M32 90V32H98M602 32H668V90M32 330V388H98M602 388H668V330" fill="none" stroke="url(#sg-${n})" stroke-width="3"/>
 <path d="M56 344H644V360L624 376H76L56 360Z" fill="#665047" stroke="#cca97d" stroke-width="1.5"/><path d="M76 376H624" stroke="#e2ca91"/>
 <rect x="${X(t.base[0])}" y="344" width="${(t.base[1]-t.base[0])*99}" height="17" rx="2" fill="url(#ss-${n})" stroke="#d8bc86" stroke-width="2"/>
 <text x="350" y="393" text-anchor="middle" fill="#f5deb2" font-size="17">底座・可接觸範圍</text>`;
 for(let i=0;i<3;i++)h+=`<path d="M55 ${Y(i+1)}H645" stroke="#d1c9a1" stroke-opacity=".17" stroke-dasharray="4 8"/>`;
 h+=`<path d="M${X(-2.5)} 365H${X(2.5)}" stroke="#ceb58c" stroke-width="1.5"/> ${Array.from({length:21},(_,k)=>{let x=-2.5+k/4;return `<path d="M${X(x)} 365v${k%4===2?8:4}" stroke="#ceb58c" opacity=".8"/>`;}).join('')}`;
 if(modelId(s)==='27'){
  h+=`<rect x="${X(1.5)-22}" y="${Y(3)+3}" width="${X(1.75)-X(1.5)+44}" height="66" rx="9" fill="#218076" fill-opacity=".18" stroke="#f2d18a" stroke-width="2.2" stroke-dasharray="5 4"/><path d="M${X(1.5)} ${Y(3)-4}V${Y(2)+2}M${X(1.75)} ${Y(3)-4}V${Y(2)+2}" stroke="#d7e5a7" stroke-width="1.7"/>
 <text x="${X(1.625)}" y="94" text-anchor="middle" font-size="17" fill="#f7db9b">寶石冠中心</text>`;
 }else{
  h+=`<rect x="55" y="${Y(2)+6}" width="${X(-1.25)-55}" height="${Y(0)-Y(2)-7}" rx="8" fill="#27816e" opacity=".30" stroke="#a8e1b3" stroke-dasharray="6 4"/>
 <text x="108" y="280" text-anchor="middle" font-size="16" fill="#e0f7c9">留通道</text>`+
 [-1.75,.75].map(x=>`<path d="M${X(x)} ${Y(3)-6}V${Y(2)+2}" stroke="#ffda8c" stroke-width="2" stroke-dasharray="5 4"/><path d="M${X(x)-13} ${Y(2)+2}v-19q13-15 26 0v19Z" fill="#e4b86e" fill-opacity=".3" stroke="#f8d796"/><text x="${X(x)}" y="94" text-anchor="middle" font-size="16" fill="#f8dcaa">窗</text>`).join('');
 }
 let pivot=null;
 for(let i=0;i<s.stack.length;i++){
  if(bad&&i===bad.layer-1){const q=bad,p=q.overlap>0?(q.side===1?q.contact[1]:q.contact[0]):s.stack[i].x;pivot=[X(p),Y(i)];h+=`<g class="stack-fallen" style="--tilt:${bad.side*22}deg;transform-origin:${pivot[0]}px ${pivot[1]}px" transform="rotate(${bad.side*22} ${pivot[0]} ${pivot[1]})">`;}
  const q=s.stack[i];h+=shape(spec(s,q.id),q.x,i,n);
 }
 if(pivot)h+='</g>';
 if(!(active&&s.selected))s.checks.forEach(q=>{h+=checkMark(q);});
 if(active&&s.selected){const p=spec(s,s.selected);h+=shape(p,s.previewX,s.stack.length,n,true)+`<rect x="55" y="38" width="590" height="306" fill="transparent" data-stack-drag="1" class="stack-drag"/><text x="350" y="58" text-anchor="middle" font-size="16" fill="#e1eab9" pointer-events="none">虛線預覽・各層承重（尚未放置）</text><path d="M${X(s.previewX)} 366v13" stroke="#f7db91" stroke-width="3" pointer-events="none"/>`;}
 if(active&&s.selected)previewStackSupport(s).forEach(q=>{h+=checkMark(q,true);});
 if(!active)h+=`<rect x="251" y="36" width="198" height="33" rx="13" fill="${s.result.success?'#285b46':'#65323b'}" stroke="${s.result.success?'#b6e8a9':'#ef9c8c'}"/><text x="350" y="59" text-anchor="middle" font-size="19" font-weight="700" fill="#fff0d0">${s.result.success?'作品穩定完成 ✓':'支承失衡 · 翻倒'}</text>`;
 return h;
}
const button=(action,label,extra='',disabled=false)=>`<button type="button" data-stack-act="${action}" ${extra} ${disabled?'disabled':''}>${label}</button>`;
function mount({container,versionId,academyId,config,onResult,onReset=()=>{},playSound}){
 if(versionId!=='C44-1')throw Error('未實作版本');const resolved=config===undefined?undefined:stackExternalConfig({versionId,academyId,config});
 let s=createStack(academyId,resolved),disposed=false,reported=false,drag=null;const t=stateTheme(s),scene=++seq,n='stack'+scene,g=t.playerGuide;
 const root=document.createElement('section');root.className='ig-stack';
 root.innerHTML=`<header class="stack-head"><div><small>${t.badge}</small><h3>${t.headline}</h3><p>${g.goal}</p></div>${button('reset','重新挑戰')}</header>
 <div class="stack-layout"><figure><svg viewBox="0 0 700 420" class="stack-board" aria-label="重心與接面模型"></svg><figcaption>橫線＝接觸範圍；向下箭頭＝這層以上所有材料的重量中心。<br>箭頭落在安全橫線內才能站穩（✓ 站穩、! 失衡）。</figcaption><div class="stack-contacts" data-contacts></div><div class="stack-contacts" data-stack-goals aria-label="通關條件"></div></figure>
 <aside class="stack-controls" aria-label="材料與位置"></aside></div>
 <div class="stack-feedback" role="status" aria-live="polite"><strong data-status>局內狀態</strong><span data-feedback></span></div>
 <details class="stack-guide"><summary>玩法說明</summary><p>${g.controls}</p><p>成功：${g.success}</p><p>未完成：${g.failure}</p><p>小提醒：${g.hint}</p></details>`;
 container.replaceChildren(root);const board=root.querySelector('.stack-board'),controls=root.querySelector('.stack-controls'),contacts=root.querySelector('[data-contacts]');
 const sound=x=>{if(!disposed)try{playSound?.(x)}catch{}};
 function redraw(){
  if(disposed)return;const active=s.status==='active',p=s.selected?spec(s,s.selected):null;
  board.innerHTML=stage(s,n);
  controls.innerHTML=`<h4>挑選材料</h4><div class="stack-parts">${t.items.map(q=>{const used=s.stack.some(x=>x.id===q.id);return button('select',`<b>${q.label}</b><span>重量 ${q.mass} ・ ${q.offset<0?'偏左':q.offset>0?'偏右':'居中'}${used?' ・ 已放':''}</span>`,`data-id="${q.id}" aria-pressed="${s.selected===q.id}"`,!active||used)}).join('')}</div>
  <div class="stack-position"><span>${p?'位置：'+fmt(s.previewX):'全部材料已放上'}</span><div class="stack-two">${button('move','← 左移一格','data-dir="-1"',!active||!p||s.previewX<=MIN_X)}${button('move','右移一格 →','data-dir="1"',!active||!p||s.previewX>=MAX_X)}</div></div>
  ${button('place','放上去 ↓','class="stack-primary"',!active||!p)}${button('retrieve','收回最上面一件','',!active||!s.stack.length)}
  <p>拖曳舞臺預覽件、點盤面，或用左右鈕。沒有時間或步數限制。</p>`;
  const projected=previewStackSupport(s),shown=projected.length?projected:s.checks;contacts.innerHTML=(projected.length?'<span>預覽（尚未放置）</span>':'')+(shown.length?shown.map(q=>`<span class="${q.stable?'is-stable':'is-unstable'}">第${q.layer}層 ${q.stable?'穩 ✓':'失衡 !'} ・承重 ${q.mass}</span>`) .join(''):'<span>尚未安放材料</span>');
  root.querySelector('[data-stack-goals]').replaceChildren(...stackProgress(s).map(([label,ok])=>{const el=document.createElement('span');el.className=ok?'is-stable':'goal-pending';el.textContent=(ok?'✓ ':'○ ')+label;return el;}));root.querySelector('[data-feedback]').textContent=s.feedback;root.querySelector('[data-status]').textContent=active?'局內狀態':s.result.success?'挑戰成功':'未成功';root.dataset.result=active?'active':s.result.success?'success':'failure';
 }
 function dispatch(a,quiet=false){if(disposed||s.status!=='active')return;s=reduceStack(s,a);redraw();if(s.status==='complete'&&!reported){reported=true;release();sound(s.result.success?'success':'failure');onResult?.({success:s.result.success,status:'complete',kind:'challenge',id:'C44',versionId,academyId,reason:s.feedback,feedback:s.feedback});}else if(!quiet)sound('interaction');}
 function release(){if(drag!==null){const id=drag;drag=null;try{if(board.hasPointerCapture(id))board.releasePointerCapture(id);}catch{}}}
 function reset(){if(disposed)return;release();onReset();reported=false;s=createStack(academyId,resolved);redraw();}
 const click=e=>{const b=e.target.closest('button[data-stack-act]');if(!b)return;const a=b.dataset;if(a.stackAct==='reset'){reset();return;}if(a.stackAct==='select')dispatch({type:'select',id:a.id});if(a.stackAct==='move')dispatch({type:'position',x:s.previewX+Number(a.dir)*DX});if(a.stackAct==='place')dispatch({type:'place'});if(a.stackAct==='retrieve')dispatch({type:'retrieve'});};
 function convert(e){const b=board.getBoundingClientRect(),scale=Math.min(b.width/700,b.height/420),pad=(b.width-700*scale)/2;return ((e.clientX-b.left-pad)/scale-350)/99;}
 function down(e){if(s.status!=='active'||!s.selected||e.button>0||drag!==null)return;drag=e.pointerId;e.preventDefault();try{board.setPointerCapture(drag);}catch{}dispatch({type:'position',x:convert(e)},true);}
 function move(e){if(drag===e.pointerId){e.preventDefault();const x=snap(convert(e));if(x!==s.previewX)dispatch({type:'position',x},true);}}
 function up(e){if(drag===e.pointerId)release();}
 const hidden=()=>{if(document.hidden)release();};
 root.addEventListener('click',click);board.addEventListener('pointerdown',down);board.addEventListener('pointermove',move);board.addEventListener('pointerup',up);board.addEventListener('pointercancel',up);board.addEventListener('lostpointercapture',up);document.addEventListener('visibilitychange',hidden);
 redraw();
 return {getState:()=>clone(s),reset,dispose(){if(disposed)return;disposed=true;release();root.removeEventListener('click',click);board.removeEventListener('pointerdown',down);board.removeEventListener('pointermove',move);board.removeEventListener('pointerup',up);board.removeEventListener('pointercancel',up);board.removeEventListener('lostpointercapture',up);document.removeEventListener('visibilitychange',hidden);root.remove();}};
}
export const games=[{id:'C44',name:'重心疊塔',versions:[{id:'C44-1',name:'固定載重堆塔',themes:Object.entries(themes).map(([academyId,t])=>({academyId,label:t.label,playerGuide:t.playerGuide}))}],resolveConfig:stackExternalConfig,mount}];
