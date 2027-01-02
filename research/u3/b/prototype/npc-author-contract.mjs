import fs from 'node:fs';import assert from 'node:assert/strict';import{pathToFileURL}from'node:url';
const root=process.env.WANDAO_ROOT||'/tmp/wandao-skill';const read=p=>JSON.parse(fs.readFileSync(root+'/'+p,'utf8'));
const{getWorldMap,bindFixedNpcs}=await import(pathToFileURL(root+'/src/exploration/world.mjs'));const official=read('assets/characters/npc-index.json').characters;
const map=getWorldMap('academy-01'),registry=read('src/academies/points/01.json');
const candidate=(id,pointId,role,dialogues,coreId=null)=>({id,mapId:map.id,pointId,name:coreId?official.find(x=>x.id===coreId).name:'隔離研究角色',role,coreId,spriteId:null,gender:'female',direction:'down',dialogues,actions:[]});
const lines=[{id:'test-1',text:'非正式測資一'},{id:'test-2',text:'非正式測資二'}];
// Reject only actual constraints. General line count optional and unlimited by arbitrary author quota.
// No actual authored placements or new sprite references are produced.
function bindCandidate(defs){
 for(const d of defs){
  assert(['core','general','ambient'].includes(d.role));
  assert(Array.isArray(d.dialogues)&&d.dialogues.every(x=>Object.keys(x).length===2&&typeof x.id==='string'&&x.id.trim()&&typeof x.text==='string'&&x.text.trim()));
  assert.equal(new Set(d.dialogues.map(x=>x.id)).size,d.dialogues.length);
  if(d.role==='core'){const c=official.find(x=>x.id===d.coreId);assert(c&&d.id===c.id&&d.mapId==='academy-'+c.academyNumber&&d.name===c.name)}
  else assert.equal(d.coreId,null);
  if(d.role==='ambient')assert(d.dialogues.length===0&&d.actions.length===0);
  if(d.spriteId!==null)assert(typeof d.spriteId==='string'&&d.spriteId.trim()); // actual future index resolution required
 }
 return bindFixedNpcs(map,registry,defs);
}
const core=candidate('npc-01-01','academy-01:p47','core',lines,'npc-01-01'),general=candidate('research-general','academy-01:p46','general',[lines[0]]),ambient=candidate('research-ambient','academy-01:p45','ambient',[]);
const valid=[['core+general',()=>bindCandidate([core,general])],['one/no lines',()=>bindCandidate([{...general,dialogues:[]}])],['ambient legal point',()=>{let p=registry.points.find(p=>p.uses.includes('npc')&&!['academy-01:p46','academy-01:p47'].includes(p.id));assert(p);return bindCandidate([{...ambient,pointId:p.id}])}]];
const invalid=[['duplicate location',()=>bindCandidate([core,{...general,pointId:core.pointId}])],['duplicate identity',()=>bindCandidate([core,{...general,id:core.id}])],['wrong core/name',()=>bindCandidate([{...core,name:'錯名'}])],['wrong core/map',()=>bindCandidate([{...core,mapId:'academy-02'}])],['ambient dialogue',()=>bindCandidate([{...ambient,dialogues:lines}])],['duplicate line IDs',()=>bindCandidate([{...general,dialogues:[lines[0],lines[0]]}])],['blank text',()=>bindCandidate([{...general,dialogues:[{id:'x',text:' '}]}])],['over capacity',()=>bindCandidate(Array.from({length:33},(_,i)=>({...general,id:'x-'+i})))],['unbound point',()=>bindCandidate([{...general,pointId:'academy-01:unknown'}])],['conditional extra field',()=>bindCandidate([{...general,dialogues:[{id:'x',text:'句子',weather:'rain'}]}])]];
const results=[];for(const[n,fn]of valid){let a=fn();results.push({case:n,expected:'pass',passed:true,count:a.length,points:a.map(x=>({id:x.id,pointId:x.pointId,x:x.x,y:x.y}))})}for(const[n,fn]of invalid){assert.throws(fn);results.push({case:n,expected:'reject',passed:true})}console.log(JSON.stringify({scope:'research data shape; no formal placements',results},null,2));
