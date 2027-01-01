import {clonePlainConfig,resolveExternalConfig} from '../shared/external-config.mjs';

// Each established version's legacy fixture is its structural contract. Only
// plain, shape-compatible values may be supplied; rule discriminators cannot
// select another core. No derived result/witness fields may be added.
const nonnegative=new Set(['stock','weight','cost','budget','reserve','min','max','target','count','total','slots','maxActions','supply','capacity','upperCap','lowerCap','steps','probes','expiry','finalBeat','split','errors','required','uses','duration','period','window','guardY','preRoll','depth','margin','half','mass','limit','power','a','g','r','speed','strength','minArea','maskSize','nx','ny','nz']);
const integral=new Set(['stock','count','total','slots','maxActions','supply','capacity','upperCap','lowerCap','steps','probes','expiry','finalBeat','split','errors','required','uses','maskSize','nx','ny','nz','w','h','rows','cols','beats','tick','index','hiddenWorldIndex']);
const structural=new Set(['kind','mode','gameId','versionId','academyId','key','skin','theme','axis','type','dir','direction','id','asset','piece','shape']);
const fail=(path,msg)=>{throw Error('invalid external fixture '+path+': '+msg)};
function shape(x,b,path='config',field=''){
 if (b===null) {if(x!==null)fail(path,'expected null');return}
 if(Array.isArray(b)){
  if(!Array.isArray(x)||x.length!==b.length)fail(path,'array size differs from version contract');
  x.forEach((v,i)=>shape(v,b[i],path+'['+i+']',field));return
 }
 if(typeof b==='object'){
  if(!x||Array.isArray(x)||typeof x!=='object')fail(path,'expected record');
  const ks=Object.keys(b);if(ks.length!==Object.keys(x).length||ks.some(k=>!Object.hasOwn(x,k)))fail(path,'unknown or missing field');
  for(const k of ks)shape(x[k],b[k],path+'.'+k,k);return
 }
 if(typeof x!==typeof b)fail(path,'type mismatch');
 if(typeof x==='number'){
  if(!Number.isFinite(x)||Math.abs(x)>1e7)fail(path,'out-of-range number');
  if(Number.isInteger(b)&&!Number.isInteger(x)&&integral.has(field))fail(path,'expected integer');
  if(b===0&&x!==0&&['r','c','x','y','z','index','tick'].includes(field)&&x<0)fail(path,'negative coordinate');
  if(b>=0&&x<0&&nonnegative.has(field))fail(path,'negative resource or magnitude');
  if(b>0&&x<=0&&['w','h','rows','cols','period','duration','speed','length','count','slots','beats','nx','ny','nz'].includes(field))fail(path,'non-positive size');
  return
 }
 if(typeof x==='string'){
  if(x.length>4096||/[\u0000-\u001f<>"'&`]/u.test(x)&&x!==b)fail(path,'unsafe display text');
  if(structural.has(field)&&x!==b)fail(path,'rule/identity discriminator');
  if(['source','look','bg','commands','dirs','color','trim'].includes(field)&&field!=='color'&&field!=='trim'&&x!==b)fail(path,'unknown resource or control key');
  if(['color','trim'].includes(field)&&b.startsWith('#')&&!/^#[0-9a-f]{6}$/i.test(x))fail(path,'invalid color');
 }
}
const positive=(x,max=10000)=>typeof x==='number'&&x>0&&x<=max;
const integer=(x,min=0,max=10000)=>Number.isInteger(x)&&x>=min&&x<=max;
const uniq=a=>new Set(a.map(x=>JSON.stringify(x))).size===a.length;
const check=(ok,field)=>{if(!ok)fail(field,'violates game domain')};
const grid=(p,w,h)=>Array.isArray(p)&&p.length===2&&integer(p[0],0,w-1)&&integer(p[1],0,h-1);
const numericRange=(a)=>Array.isArray(a)&&a.length===2&&a[0]<a[1]&&a.every(n=>Number.isFinite(n));
function domains(v,f,b){
 const code=v.split('-')[0];
 if(code==='C07'){
  check(integer(f.w,4,16)&&integer(f.h,4,32)&&f.base.length<f.h,'board size');
  check(f.base.every(row=>row.length===f.w&&/^[01]+$/.test(row))&&f.pieces.every(p=>['I','O','T','L','J','S','Z'].includes(p))&&integer(f.target,1,f.h),'board content');
 }else if(code==='C18'){
  check(uniq(f.keys)&&f.events.every(([t,k],i)=>positive(t,600)&&(k===null||f.keys.includes(k))&&(!i||t>f.events[i-1][0])),'rhythm score');
  check(positive(f.window,5)&&integer(f.errors,0,100)&&integer(f.min,1,f.events.filter(e=>e[1]).length)&&f.required.every(i=>integer(i,1,f.events.length)&&f.events[i-1][1]),'rhythm judgement');
 }else if(code==='C19'){
  check(uniq(f.board.map(x=>x.id))&&f.board.every(x=>integer(x.r,0,12)&&integer(x.c,0,x.r%2?5:6)&&x.id===x.r+':'+x.c&&['R','G','B'].includes(x.color))&&f.targets.every(t=>f.board.some(x=>x.id===t))&&f.supply.every(x=>['R','G','B'].includes(x)),'bubble board');
 }else if(code==='C20'){
  check(integer(f.rows,3,30)&&integer(f.cols,3,30)&&[...f.body,...f.foods,...f.walls].every(p=>grid(p,f.rows,f.cols))&&uniq(f.body)&&uniq(f.walls)&&f.body.every((p,i)=>!i||Math.abs(p[0]-f.body[i-1][0])+Math.abs(p[1]-f.body[i-1][1])===1),'snake grid');
  check(integer(f.period,1,1200)&&integer(f.window,1,f.period)&&f.body.every(p=>!f.walls.some(q=>JSON.stringify(p)===JSON.stringify(q)))&&f.foods.every(p=>!f.walls.some(q=>JSON.stringify(p)===JSON.stringify(q))),'snake timing and occupancy');
 }else if(code==='C43'){
  check(positive(f.g)&&positive(f.vy)&&f.speeds.every(x=>positive(x))&&f.platforms.every(p=>positive(p.half)&&(!p.move||(p.move.min<p.move.max&&positive(p.move.speed??1)))),'jump physics');
 }else if(code==='C69'){
  check(integer(f.w,2,30)&&integer(f.h,2,30)&&f.spirits.every(s=>s.x>=0&&s.x<=f.w&&s.y>=0&&s.y<=f.h&&positive(s.r,1)&&positive(s.speed)&&s.min<=s.max&&[-1,1].includes(s.dir)),'spirit field');
 }else if(code==='C45'){
  check(positive(f.a)&&positive(f.r)&&f.targets.every(numericRange)&&f.choices.every(x=>positive(x))&&f.start.length===f.targets.length,'stone physics');
 }else if(code==='C48'){
  check(v==='C48-1'?positive(f.length)&&positive(f.r)&&positive(f.grip)&&positive(f.brake)&&positive(f.speed)&&positive(f.half):positive(f.time)&&positive(f.half)&&numericRange(f.target),'vehicle physics');
 }else if(code==='C46'){
  check(positive(f.g)&&f.pan.min<f.pan.max&&positive(f.pan.maxDown)&&f.bounds.left<f.bounds.right&&f.walls.every(w=>positive(w.w)&&positive(w.h)),'arc boundaries');
 }else if(code==='C49'){
  check(f.asset.length>=1&&f.events.every(([t,c,a],i)=>integer(t,1,100000)&&integer(c,0,f.asset.length-1)&&Number.isFinite(a)&&(!i||t>f.events[i-1][0])),'guard events');
 }else if(code==='C44'){
  check(positive(f.mass)&&numericRange(f.base)&&positive(f.margin)&&f.margin<(f.base[1]-f.base[0])/2&&uniq(f.positions),'load support');
 }else if(code==='C28'){
  if(v.endsWith('-1')){
   const tokenIds=f.tokens.map(t=>t.id),slotIds=f.slots.map(t=>t.id);
   check(uniq(tokenIds)&&uniq(slotIds)&&f.slots.every(n=>[n.initial,n.need,...n.accept].every(x=>x===null||tokenIds.includes(x)))&&f.edges.every(edge=>edge.every(x=>slotIds.includes(x))&&edge[0]!==edge[1]),'borrow references');
   check(f.slots.some(n=>n.initial!==n.need)&&uniq(f.slots.filter(n=>n.initial!==null).map(n=>n.initial)),'borrow initial state');
  }else if(v.endsWith('-2')){
   check(integer(f.target,1,100)&&positive(f.minThird)&&f.ratio.every(x=>positive(x))&&f.materials.every(m=>integer(m.stock,0,100)&&m.values.every(x=>integer(x,0,1000)))&&f.materials.reduce((n,m)=>n+m.stock,0)>=f.target,'mix resources');
  }else{
   check(Object.values(f.resources).every(x=>integer(x,0,100))&&JSON.stringify(f.initial)!==JSON.stringify(f.goal)&&f.ops.every(op=>Object.hasOwn(f.resources,op.resource)&&[...Object.keys(op.requires),...Object.keys(op.changes)].every(k=>Object.hasOwn(f.initial,k))),'process inputs');
  }
 }else if(code==='C32'){
  check(Object.values(f.columns).every(x=>positive(x))&&f.loads.every(l=>positive(l.weight)&&l.ports.every(p=>f.ports.some(q=>q.id===p)))&&f.ports.every(p=>Object.hasOwn(f.columns,p.root)||f.beam!==null),'support load references');
 }else if(code==='C34'&&v.endsWith('-2')){
  check(f.size.every(x=>integer(x,1,30))&&f.target.length===f.size[0]*f.size[1]&&f.target.every(x=>integer(x,0,3))&&f.target.some(x=>x!==0)&&Object.values(f.contacts).flat().every(x=>integer(x,0,f.target.length-1)),'mask dimensions');
 }else if(code==='C35'){
  const ids=f.nodes.map(n=>n.id);check(uniq(ids)&&ids.includes('S')&&f.nodes.every(n=>n.options.every(x=>ids.includes(x)))&&f.targets.every(x=>ids.includes(x)&&x!=='S')&&f.forbidden.every(x=>ids.includes(x))&&Object.entries(f.defaults).every(([k,x])=>f.nodes.find(n=>n.id===k)?.options.includes(x))&&integer(f.maxHop,1,1000),'signal graph');
 }else if(code==='C51'){
  const nodes=[f.start,...f.sockets,...f.goals,...f.forbidden];check(uniq(nodes.map(n=>n.id))&&f.bounds.xmin<f.bounds.xmax&&f.bounds.ymin<f.bounds.ymax&&nodes.every(n=>n.x>=f.bounds.xmin&&n.x<=f.bounds.xmax&&n.y>=f.bounds.ymin&&n.y<=f.bounds.ymax)&&Object.values(f.stock).every(x=>integer(x,0,100)),'domino arena');
 }else if((code==='C30'||code==='C39')&&f.w!==undefined){
  check(integer(f.w,1,40)&&integer(f.h??1,1,40),'geometry dimensions');
 }else if(code==='C41'){
  if(f.kind==='light')check(f.plates&&Object.values(f.plates).every(p=>p.cells.length===f.base.length&&p.cells.every(c=>c.alpha>=0&&c.alpha<=1&&c.value.every(x=>x>=0&&x<=10)))&&integer(f.max,1,Object.keys(f.plates).length),'optical layers');
  if(f.kind==='laminate')check(f.initial.every(x=>Object.hasOwn(f.plates,x))&&uniq(f.initial)&&integer(f.window,0,f.base.alpha.length-1)&&f.windowMin>0&&f.windowMin<=1&&Object.values(f.plates).every(p=>p.alpha.every(x=>x>=0&&x<=1)),'laminate layers');
  if(f.kind==='stamp')check(f.initial.length===f.target.length&&JSON.stringify(f.initial)!==JSON.stringify(f.target)&&f.protected.every(i=>integer(i,0,f.initial.length-1)&&JSON.stringify(f.initial[i])===JSON.stringify(f.target[i]))&&f.depths.every(x=>integer(x,1,100)),'stamp protections');
 }else if(code==='C65'){
  check(f.weights.every(row=>row.every(x=>positive(x)))&&f.needs.reduce((n,x)=>n+x.area,0)===f.weights.length*f.weights[0].length&&f.needs.reduce((n,x)=>n+x.weight,0)===f.weights.flat().reduce((n,x)=>n+x,0),'portion conservation');
 }else if(code==='C29'){
  check(integer(f.supply,1,1000)&&integer(f.reserve,0,f.supply-1),'growth supply');
  if(f.w!==undefined)check(integer(f.w,1,40)&&integer(f.h,1,40)&&[...(f.targets??[]),...(f.walls??[]),...(f.protectedCells??[])].every(p=>grid(p,f.w,f.h)),'growth grid');
  else check(JSON.stringify(f.initial)!==JSON.stringify(f.goal),'growth initial state');
 }else if(code==='C60'){
  check(integer(f.slots,1,100)&&integer(f.maxActions,1,1000)&&f.cases.every(c=>integer(c.goal,1,1000)&&[...c.closed,...c.goods].every(x=>integer(x,0,c.goal))),'program case');
 }else if(code==='C33'){
  check(integer(f.w,1,40)&&integer(f.h,1,40),'formation dimensions');
  if(f.leader)check(grid(f.leader,f.w,f.h)&&f.walls.every(p=>grid(p,f.w,f.h)),'formation positions');
  else check([f.common,f.upper,f.lower,f.upperSlots,f.lowerSlots].flat().every(p=>grid(p,f.w,f.h))&&integer(f.upperCap,1,f.upperSlots.length)&&integer(f.lowerCap,1,f.lowerSlots.length),'queue capacity');
 }else if(code==='C36'&&f.kind==='route'){
  check(positive(f.speed)&&positive(f.budget)&&positive(f.turn,180)&&Object.entries(f.edges).every(([k,v])=>Object.hasOwn(f.nodes,k)&&v.every(i=>Object.hasOwn(f.nodes,i)))&&Object.hasOwn(f.nodes,f.first)&&Object.hasOwn(f.nodes,f.second)&&f.first!==f.second,'route graph');
 }else if(code==='C47'){
  check(positive(f.acc)&&positive(f.seconds)&&f.goods.every(x=>positive(x.half)&&x.kinetic>=0&&x.static>=x.kinetic),'tray dynamics');
 }else if(code==='C67'){
  check(integer(f.nx,1,10)&&integer(f.ny,1,10)&&integer(f.nz,1,10)&&integer(f.total,1,f.nx*f.ny*f.nz),'voxel dimensions');
  const dims={xy:[f.ny,f.nx,f.nz],xz:[f.nz,f.nx,f.ny],yz:[f.nz,f.ny,f.nx]};
  check(Object.entries(dims).every(([k,[h,w,d]])=>f.targets[k].length===h&&f.targets[k].every(row=>row.length===w&&row.every(x=>integer(x,0,f.mode==='outline'?1:d)))),'voxel projection');
  check(f.anchors.every(a=>integer(a.x,0,f.nx-1)&&integer(a.y,0,f.ny-1)&&integer(a.z,0,f.nz-1)),'voxel anchors');
 }else if(code==='C68'){
  check(integer(f.w,1,30)&&integer(f.h,1,30)&&grid(f.start,f.w,f.h)&&Object.values(f.candidates).every(p=>grid(p,f.w,f.h))&&f.walls.every(p=>grid(p,f.w,f.h))&&uniq(Object.values(f.candidates)),'search grid');
  check(integer(f.steps,1,1000)&&integer(f.probes,1,100)&&integer(f.hiddenWorldIndex,0,f.worlds.length-1)&&f.worlds.every(world=>uniq(world)&&world.every(id=>Object.hasOwn(f.candidates,id))),'search hidden data');
 }else if(code==='C66'){
  check(integer(f.period,1,100000)&&integer(f.on,1,f.period-1)&&integer(f.limit,1,100000)&&f.walls.every(x=>x[0]<x[2]&&x[1]<x[3]),'shadow field');
 }else if(code==='C31'&&v.endsWith('-3')){
  check(integer(f.beats,1,500)&&f.tracks.every(t=>integer(t.period,1,f.beats)&&integer(t.duration,1,t.period))&&f.windows.every(w=>integer(w.range[0],1,f.beats)&&integer(w.range[1],w.range[0],f.beats)&&w.ids.every(id=>f.tracks.some(t=>t.id===id))),'phase score');
 }else if(code==='C31'&&v.endsWith('-4')){
  check(integer(f.finalBeat,1,500)&&integer(f.split,1,f.finalBeat-1)&&integer(f.expiry,1,f.finalBeat)&&f.windows.every(w=>w[0]<=w[1]&&w.every(x=>integer(x,1,f.finalBeat))),'relay timing');
 }
}
export function validateLateFixture(versionId,academyId,baseline,config){
 if(config===undefined)return clonePlainConfig(baseline);
 return resolveExternalConfig({config,fallback:baseline,validate(f){
  shape(f,baseline);
  domains(versionId,f,baseline);
  if(versionId.startsWith('C68')&&(!Number.isInteger(f.hiddenWorldIndex)||f.hiddenWorldIndex<0||f.hiddenWorldIndex>=f.worlds.length))fail('hiddenWorldIndex','unknown world');
  return true;
 }});
}

// The roster decides which academies may use a version. A representative
// fixture supplies only a structural schema, never the actual board or actual
// academy identity for a formal external configuration.
export function resolveLateVersion({versionId,academyId,config,fixtures,singleVersion=null,hiddenWorlds=null}){
 if(!/^(0[1-9]|[1-3][0-9]|40)$/.test(academyId)||singleVersion&&versionId!==singleVersion)throw Error('未知版本或學院');
 const id=singleVersion?academyId:versionId+':'+academyId;
 const schema=(key)=>{const baseline=fixtures[key];return hiddenWorlds&&key.startsWith('C68-')?{...baseline,hiddenWorldIndex:hiddenWorlds[key]}:baseline};
 if(config===undefined){if(!fixtures[id])throw Error('無該院工作室題材');return clonePlainConfig(schema(id));}
 const raw=clonePlainConfig(config),template=raw.templateAcademyId;
 if(template!==undefined&&!/^(0[1-9]|[1-3][0-9]|40)$/.test(template))throw Error('模板院識別無效');
 delete raw.templateAcademyId;delete raw.playerGuide;
 const keys=Object.keys(fixtures).filter(k=>singleVersion||k.startsWith(versionId+':'));
 const candidates=template!==undefined?[singleVersion?template:versionId+':'+template]:[id,...keys.filter(k=>k!==id)];
 let last;
 for(const k of candidates){
  if(!keys.includes(k))continue;
  const original=clonePlainConfig(schema(k)),schemaAcademy=singleVersion?k:k.split(':')[1];
  if(Object.hasOwn(original,'academyId')){
   if(raw.academyId!==academyId)throw Error('外部配置院別與正式院別不符');
   original.academyId=academyId;
  }
  if(schemaAcademy!==academyId&&Object.hasOwn(original,'source')){
   if(typeof raw.source!=='string'||!raw.source.startsWith(academyId+':'))throw Error('跨院外部配置來源院別不符');
   original.source=raw.source;
  }
  if(schemaAcademy!==academyId&&Object.hasOwn(original,'bg')){
   if(typeof raw.bg!=='string'||!new RegExp('^'+academyId+'-0[1-3]$').test(raw.bg))throw Error('跨院外部配置背景院別不符');
   original.bg=raw.bg;
  }
  try{return validateLateFixture(versionId,academyId,original,raw)}catch(e){last=e;}
 }
 throw last??Error('無同版結構可解析外部配置');
}
