// V-01/V-02 isolated, opt-in visual research. Same official tiles and
// Movement as ordinary map workshop; no new assets, world changes, or saves.
import {createCityWorkshop} from './prototype.mjs';
import {ACADEMY_MAPS} from '../academies/maps.mjs';
import {MAPS} from './maps.mjs';
import {MAP_VISUAL_DATA} from './visual-map-data.mjs';
import {createFormalVisualController} from './visual-world.mjs';
import {Movement} from './movement.mjs';

const rect=(polygon)=>[Math.min(...polygon.map(p=>p[0])),Math.min(...polygon.map(p=>p[1])),Math.max(...polygon.map(p=>p[0])),Math.max(...polygon.map(p=>p[1]))];
const freezeLayer=(id,depth,polygon)=>Object.freeze({id,depth,polygon:Object.freeze(polygon.map(p=>Object.freeze(p))),bounds:Object.freeze(rect(polygon))});
// Traced on native 2048px official backgrounds. Gate mask follows arch
// aperture/upper front and two near pier edges; leaf mask is a small
// projecting foliage cluster, not the whole forest or its ground.
export const VISUAL_LAYERS=Object.freeze({
 'academy-13':Object.freeze([freezeLayer('gate13-arch',1667,[[211,1458],[232,1457],[342,1394],[449,1460],[456,1490],[455,1668],[407,1660],[407,1587],[398,1562],[387,1546],[372,1534],[355,1525],[337,1522],[318,1526],[300,1537],[283,1552],[272,1574],[268,1594],[268,1657],[233,1661],[230,1557],[212,1520]])]),
 'academy-17':Object.freeze([freezeLayer('tree17-leaf-cluster',305,[[219,109],[245,105],[264,114],[278,112],[303,123],[318,119],[330,129],[344,124],[354,136],[365,151],[348,156],[344,173],[332,170],[320,181],[315,166],[300,165],[289,154],[275,161],[262,149],[249,158],[237,146],[224,144],[218,127]])])
});
const pose=(x,y,direction='up')=>Object.freeze({x,y,direction});
const npc=(id,mapId,x,y,gender)=>Object.freeze({id,mapId,x,y,gender,direction:'down'});
export const MAP_VISUAL_CASES=Object.freeze([
 Object.freeze({id:'gate13',mapId:'academy-13',title:'13 靈魂學院・門樓',description:'拱門已合法穿行。比較角色與兩位固定示例人物的門前、門後遮擋；不改原通行區。',front:pose(325,1722),back:pose(352,1555,'down'),npcs:Object.freeze([npc('v-gate-back','academy-13',300,1605,'female'),npc('v-gate-front','academy-13',296,1792,'male')]),ambient:'gate'}),
 Object.freeze({id:'tree17',mapId:'academy-17',title:'17 心靈學院・白樹庭',description:'既有白樹庭石坪。只裁切伸出的局部葉冠，人物與NPC前後深度由腳點決定；另有少量花葉。',front:pose(406,312),back:pose(350,240,'down'),npcs:Object.freeze([npc('v-tree-back','academy-17',425,250,'female'),npc('v-tree-front','academy-17',542,274,'male')]),ambient:'leaves'}),
 Object.freeze({id:'water06',mapId:'academy-06',title:'06 海洋學院・階梯瀑布',description:'對原圖三段落水及池面添加少量受遮罩限制的流光，不動岩壁、橋欄或原碰撞。',front:pose(1530,430,'right'),back:pose(1580,492,'right'),npcs:Object.freeze([npc('v-water','academy-06',1374,442,'female')]),ambient:'falls'}),
 Object.freeze({id:'kiln13',mapId:'academy-13',title:'13 靈魂學院・釉棚窯火',description:'只在既有窯口微亮及煙囪向上添加極少淡薄熱煙；保持房屋、樹木、陶器與道路不動。',front:pose(980,1450,'right'),back:pose(1190,1125,'down'),npcs:Object.freeze([]),ambient:'kiln'})
]);

const byMap=new Map([...MAPS,...ACADEMY_MAPS].map(m=>[m.id,m]));
export function verifyVisualCases(){
 return MAP_VISUAL_CASES.map(c=>{
  const m=byMap.get(c.mapId),movement=new Movement(m,{radius:8});
  const locations=[c.front,c.back,...c.npcs];const valid=locations.every(p=>movement.isLegal(p.x,p.y));
  return {id:c.id,mapId:c.mapId,valid,locations:locations.length};
 });
}
function trace(ctx,polygon,project){ctx.beginPath();polygon.forEach(([x,y],i)=>{const p=project(x,y);if(i)ctx.lineTo(p.x,p.y);else ctx.moveTo(p.x,p.y)});ctx.closePath();}
const falls=[
 [[1877,295],[1891,286],[1945,289],[1964,300],[1950,366],[1924,378],[1879,376],[1861,359]],
 [[1711,395],[1780,388],[1854,388],[1888,399],[1858,456],[1825,475],[1749,477],[1726,451]],
 [[1848,496],[1879,490],[1940,493],[1949,509],[1939,585],[1905,606],[1864,601],[1838,584]]
];
const pool=[[1834,608],[1860,600],[1901,607],[1930,598],[1970,611],[2020,626],[2046,643],[2024,669],[1960,669],[1904,652],[1860,635]];
const visible=(box,camera)=>!(box[2]<camera.x||box[0]>camera.x+camera.width||box[3]<camera.y||box[1]>camera.y+camera.height);
function drawFalls(ctx,project,t,camera){
 let n=0;
 for(const [i,poly] of falls.entries()){
  const box=rect(poly);if(!visible(box,camera))continue;
  ctx.save();trace(ctx,poly,project);ctx.clip();ctx.lineCap='round';ctx.lineWidth=1.6;
  for(let j=0;j<9;j++){
   const x=box[0]+(j+.75)*(box[2]-box[0])/10, y=box[1]-16+((t*(62+i*17)+j*23+i*31)%(box[3]-box[1]+34));
   const a=project(x,y),b=project(x-3,y+18+10*(j%3));ctx.strokeStyle='rgba(222,252,255,'+(.32+.11*Math.sin(j+t*1.1))+')';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();n++;
  }
  ctx.restore();
 }
 if(visible(rect(pool),camera)){ctx.save();trace(ctx,pool,project);ctx.clip();ctx.lineWidth=1.25;
  for(let j=0;j<4;j++){const f=(t*.28+j*.25)%1,p=project(1910,615+f*25);ctx.strokeStyle='rgba(218,251,255,'+(.2*(1-f))+')';ctx.beginPath();ctx.ellipse(p.x,p.y,5+f*35,2+f*5,0,0,Math.PI*2);ctx.stroke();n++}ctx.restore();
 }
 return n;
}
function halo(ctx,project,x,y,r,alpha,camera){
 if(!visible([x-r,y-r,x+r,y+r],camera))return 0;
 const p=project(x,y),rr=r*camera.scale,g=ctx.createRadialGradient(p.x,p.y,1,p.x,p.y,rr);
 g.addColorStop(0,'rgba(255,219,134,'+alpha+')');g.addColorStop(1,'rgba(255,187,70,0)');ctx.fillStyle=g;ctx.fillRect(p.x-rr,p.y-rr,rr*2,rr*2);return 1;
}
function drawLeaves(ctx,project,t,camera){
 const poly=[[190,95],[480,105],[735,165],[820,350],[660,448],[250,405],[175,265]];
 if(!visible(rect(poly),camera))return 0;
 ctx.save();trace(ctx,poly,project);ctx.clip();
 for(let i=0;i<8;i++){
  const f=(t*.14+i*.137)%1,x=260+i*57+Math.sin(f*7+i)*17+f*18,y=155+f*226;
  const p=project(x,y);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(.55*Math.sin(t+i));ctx.fillStyle='rgba(238,230,232,'+(Math.sin(f*Math.PI)*.62)+')';ctx.beginPath();ctx.ellipse(0,0,2.6,1.4,0,0,Math.PI*2);ctx.fill();ctx.restore();
 }
 ctx.restore();return 8;
}
function drawKiln(ctx,project,t,camera){
 let n=halo(ctx,project,1300,1383,30,.18+.07*Math.sin(t*2.7),camera);
 if(!visible([1265,1080,1385,1260],camera))return n;
 // Only the depicted chimney mouth (approximately 1305,1208). A short
 // rising transparent plume disperses above it, never paints over roof.
 const plume=[[1287,1215],[1320,1215],[1370,1094],[1330,1078],[1270,1150]];
 ctx.save();trace(ctx,plume,project);ctx.clip();
 for(let j=0;j<7;j++){
  const f=(t*.36+j*.145)%1,p=project(1304+f*30+Math.sin(f*4+j)*5,1211-f*104),r=8+f*15,a=Math.sin(f*Math.PI)*.18;
  const g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,'rgba(210,210,202,'+a+')');g.addColorStop(1,'rgba(210,210,202,0)');ctx.fillStyle=g;ctx.fillRect(p.x-r,p.y-r,r*2,r*2);n++;
 }
 ctx.restore();return n;
}

export const FORMAL_VISUAL_CASES=Object.freeze(Object.values(MAP_VISUAL_DATA).flatMap(x=>x.cases));
const ALL_CASES=[...MAP_VISUAL_CASES,...FORMAL_VISUAL_CASES];
function element(tag,attrs={},value=''){const e=document.createElement(tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);if(value)e.textContent=value;return e;}
export function createVisualMapPrototype({container,repoBase,assetBase,releaseInfo}){
 if(!container)throw new Error('V-01/V-02 原型缺少容器');
 if(!verifyVisualCases().every(c=>c.valid))throw new Error('原型含非法腳點');
 const root=element('section',{class:'vm-prototype'});
 const style=element('style');style.textContent='.vm-prototype{display:grid;gap:.8rem;min-width:0}.vm-prototype h2{margin:0}.vm-prototype p{margin:.25em 0;color:var(--muted,#c7d3d5)}.vm-controls{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}.vm-controls button,.vm-controls select{max-width:100%;min-height:42px;padding:.55rem .7rem;color:#f7e6bd;background:#20323d;border:1px solid #667775;border-radius:9px;font:inherit}.vm-controls button[aria-pressed=true]{border-color:#ffe5a3;background:#344c42}.vm-controls label{display:flex;align-items:center;gap:.4rem;flex-wrap:wrap}.vm-host{min-width:0}.vm-prototype .city-controls{display:none!important}.vm-prototype .city-audio-unlock{display:none!important}.vm-status{min-height:1.3em;font-size:.92rem}.vm-prototype .city-stage{min-height:280px}@media(max-width:600px){.vm-controls label{width:100%}.vm-controls select{flex:1;min-width:0}.vm-controls button{font-size:.9rem}.vm-prototype .city-stage{min-height:260px}}';
 const title=element('h2',{},'V-A／V-B 地圖改善比較');
 const hint=element('p',{},'固定白天／晴天；原圖、碰撞、移動與角色均沿用正式地圖。保持既有原型案例並可逐一檢視正式採用候選。固定示範NPC僅供遮擋比較，並非第二位玩家。此隔離比較不播放音訊，不影響正式進度或設定。');
 const controls=element('div',{class:'vm-controls'}),label=element('label',{},'原型場景');
 const pick=element('select',{'aria-label':'原型場景','data-visual-case':''});for(const c of ALL_CASES)pick.append(element('option',{value:c.id},c.title));label.append(pick);
 const o=element('button',{type:'button','data-visual-toggle':'occlusion'}),a=element('button',{type:'button','data-visual-toggle':'ambient'});
 const front=element('button',{type:'button','data-visual-pose':'front'},'前側示例'),back=element('button',{type:'button','data-visual-pose':'back'},'後側示例'),walk=element('button',{type:'button','data-visual-walk':''},'走向另一側');
 controls.append(label,o,a,front,back,walk);
 const desc=element('p'),status=element('p',{class:'vm-status',role:'status'}),host=element('div',{class:'vm-host'});
 root.append(style,title,hint,controls,desc,status,host);container.replaceChildren(root);
 let current=MAP_VISUAL_CASES[0],flags={occlusion:true,ambient:true},engine,disposed=false,lastPose='front',samples=[],lastMetrics={masks:0,effects:0,potential:[]};
 const resetMetrics=()=>{samples.length=0;lastMetrics={masks:0,effects:0,potential:[]}};
 const layerMap={gate13:'academy-13',tree17:'academy-17'};
 const formal=createFormalVisualController({flags:()=>flags,selection:()=>current.id});
 const hook={
  hideNpcLabels:true,
  layers:id=>current.category?formal.layers(id):flags.occlusion&&layerMap[current.id]===id?VISUAL_LAYERS[id]??[]:[],
  drawAmbient(args){
   const {ctx,camera,worldToScreen:project,elapsed:t}=args;if(current.category)return formal.drawAmbient(args);
   if(!flags.ambient)return 0;
   if(current.ambient==='gate')return halo(ctx,project,211,1722,28,.14+.06*Math.sin(t*2.2),camera)+halo(ctx,project,412,1749,28,.13+.06*Math.sin(t*2.6),camera);
   if(current.ambient==='leaves')return drawLeaves(ctx,project,t,camera);
   if(current.ambient==='falls')return drawFalls(ctx,project,t,camera);
   if(current.ambient==='kiln')return drawKiln(ctx,project,t,camera);
   return 0;
  },
  reportFrame(v){lastMetrics=v;samples.push(v.ms);if(samples.length>300)samples.shift()}
 };
 const loc=k=>({mapId:current.mapId,sceneId:null,...current[k]});
 const syncButtons=()=>{o.textContent=flags.occlusion?'遮擋：開':'遮擋：原版';o.setAttribute('aria-pressed',String(flags.occlusion));a.textContent=flags.ambient?'環境：開':'環境：原版';a.setAttribute('aria-pressed',String(flags.ambient));o.disabled=!layerMap[current.id]&&current.category!=='occlusion';a.disabled=current.category==='occlusion';desc.textContent=current.description;front.textContent=(layerMap[current.id]||current.category==='occlusion')?'前側示例':'取景一';back.textContent=(layerMap[current.id]||current.category==='occlusion')?'後側示例':'取景二';};
 const setCase=id=>{
  const next=ALL_CASES.find(c=>c.id===id);if(!next||disposed)return;current=next;pick.value=id;lastPose='front';resetMetrics();syncButtons();
  if(engine){if(!engine.applyLocation(loc('front')))throw Error('原型位置無法還原');engine.setWorldNpcs(current.npcs);}
  status.textContent='可自由拖曳移動或點地面尋路。切換效果保持角色及鏡頭位置。';
 };
 engine=createCityWorkshop({container:host,repoBase,assetBase,releaseInfo,visualPrototype:hook,
  exploration:{location:loc('front'),gender:'male',onPose(){},onDoor(){status.textContent='此研究只檢視地圖；不進入正式場景或任務。'},onNpc(){status.textContent='固定示例NPC，不接正式任務。'}}});
 engine.setWorldNpcs(current.npcs);setCase(current.id);
 for(const [b,k] of [[front,'front'],[back,'back']])b.addEventListener('click',()=>{if(disposed)return;lastPose=k;engine.applyLocation(loc(k));resetMetrics();status.textContent='已切到同一合法腳點的比較位置。'});
 pick.addEventListener('change',()=>setCase(pick.value));
 o.addEventListener('click',()=>{flags.occlusion=!flags.occlusion;resetMetrics();syncButtons();engine.redrawVisual()});
 a.addEventListener('click',()=>{flags.ambient=!flags.ambient;resetMetrics();syncButtons();engine.redrawVisual()});
 walk.addEventListener('click',()=>{const next=lastPose==='front'?'back':'front';if(engine.goVisualPoint(loc(next))){lastPose=next;status.textContent='沿既有尋路及碰撞行走。'}else status.textContent='無法直接到達指定點，可自由移動比較。'});
 return {getStats(){const map=engine.getStats(),ordered=[...samples].sort((x,y)=>x-y);
  return {ready:map.ready,caseId:current.id,map,flags:{...flags},metrics:{samples:ordered.length,p50:ordered[Math.floor(ordered.length*.5)]??0,p95:ordered[Math.min(ordered.length-1,Math.floor(ordered.length*.95))]??0,masks:lastMetrics.masks,effects:lastMetrics.effects,potential:lastMetrics.potential??[]}};
 },dispose(){if(disposed)return;disposed=true;root.remove();return engine.dispose()}};
}
