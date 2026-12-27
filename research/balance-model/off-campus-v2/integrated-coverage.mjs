// Executes each compiled tier via the actual shared context and dispatcher.
// Fixture-only actors; no official stage wave table or win-rate sweep.
import {writeFileSync} from 'node:fs';
import {createContext} from './model.mjs';
import {skill,catalog,normalizeBuild,enemy} from './catalog.mjs';
import {castSkill} from './skills.mjs';
const out={scope:'shared authority context, stationary legal targets and a single committed root; scheduler ready notifications are not allowed to create additional roots in this explicit one-cast fixture (full encounter tests cover ready); guarded no-effect is not hit, fixture cannot prove every conditional success branch',tiers:[],enemyFixtures:[],failures:[]};
const observed=new Set(),coveredTiers=new Set();
function drain(ctx,seconds=20){
 let n=0;
 while(ctx.queue.peek()&&ctx.queue.peek().t<=Math.round(seconds*1e9)){
   let e=ctx.queue.pop();ctx.now=e.t/1e9; // deliberate one-cast fixture: do not schedule additional automatic roots after control expiry
   if(e.type!=='ready'&&e.type!=='observe')ctx.dispatch(e);if(++n>30000)throw Error('test fixture runaway (not a game cap)');
 }
 return n;
}
const pts=[[.5,.59],[.44,.57],[.56,.56],[.42,.48],[.61,.48],[.52,.46],[.48,.38]];
for(const sk of catalog.skills){
 const id=sk.id,tier=sk.tier,tag=id+'-'+tier;
 try{
  const build=normalizeBuild({ranks:{[id]:tier,...((id==='09A'||id==='36A')?{'01A':1}:{})},equipment:[]});
  const ctx=createContext({seed:20261227,mode:'debug',actors:[{...build,x:.5,y:.78,alive:true}]});
  ctx.skillCoverage??=new Set();
  const p=ctx.actor('player');
  for(let i=0;i<pts.length;i++)ctx.addActor({id:'t'+i,team:'enemy',kind:i===pts.length-1?'boss':'enemy',sizeClass:i===pts.length-1?'boss':'small',hp:i===0?50:8000,maxHp:i===0?50:8000,attack:32,x:pts[i][0],y:pts[i][1],planned:true});
  if(id==='09A'||id==='36A')ctx.damage(ctx.actor('t1'),p,250,{family:'B',rootId:'fixture-wound',segment:0});
  const accepted=castSkill(ctx,p,sk,'root-'+tag);
  if(!accepted)throw Error('fixture failed legal cast');
  const events=drain(ctx,20);
  const visited=[...(ctx.skillCoverage??[])].filter(k=>k.startsWith(tag+':'));
  for(const k of visited)observed.add(k);
  if(visited.length)coveredTiers.add(tag);
  out.tiers.push({id,tier,segments:sk.segments.length,visitedKeys:visited,events,damage:ctx.metrics.damage,healed:ctx.metrics.healed,controls:ctx.metrics.controlAccepted,skillNoEffect:ctx.metrics.skillNoEffect??0,unsupported:ctx.metrics.skillUnsupported??0});
 }catch(err){out.failures.push({kind:'tier',id,tier,error:String(err.stack??err)});}
}
// Enemy casting actual fixed configuration on a legal player target. No ordinary player casting;
// each enemy slot individually checked through shared context. Some self-heal requires missing HP;
// unsupported N/target gates are recorded, not called a hit.
for(const row of catalog.enemies){
 try{
  const ident=row.id;
  const player=normalizeBuild({ranks:{'01A':1},equipment:[]});
  const ctx=createContext({seed:20261227,mode:'debug',actors:[{...player,x:.52,y:.7,alive:true}]});
  ctx.skillCoverage??=new Set();
  const a=ctx.addActor({id:'owner',team:'enemy',kind:ident.includes('boss')?'boss':'enemy',sizeClass:row.sizeClass??(ident.includes('boss')?'boss':'medium'),hp:900,maxHp:1000,attack:15,x:.5,y:.6,planned:true,skills:row.skills,items:row.items});
  const slotResults=[];
  for(const sk of row.skills){const accepted=castSkill(ctx,a,sk,'enemy-root-'+sk.id+'-'+sk.tier);slotResults.push({id:sk.id,tier:sk.tier,accepted})}
  const events=drain(ctx,12);
  out.enemyFixtures.push({id:ident,skills:slotResults,declaredItems:row.items.map(x=>x.id),events,segments:[...ctx.skillCoverage].length,damage:ctx.metrics.damage,derived:ctx.metrics.derived});
 }catch(err){out.failures.push({kind:'enemy',id:row.id,error:String(err.stack??err)});}
}
const missing=[];
for(const sk of catalog.skills)for(const s of sk.segments){const k=sk.id+'-'+sk.tier+':'+s.index;if(!observed.has(k))missing.push(k)}
out.summary={tiersAttempted:catalog.skills.length,tiersCompleted:out.tiers.length,tiersWithResolvedVisit:coveredTiers.size,uniqueSegmentVisits:observed.size,unvisitedConditionalOrFixtureSegments:missing,enemyFixtures:out.enemyFixtures.length,enemySkillsAttempted:out.enemyFixtures.reduce((n,e)=>n+e.skills.length,0),enemySkillsAccepted:out.enemyFixtures.reduce((n,e)=>n+e.skills.filter(s=>s.accepted).length,0),enemyItemSlots:out.enemyFixtures.reduce((n,e)=>n+e.declaredItems.length,0),failureCount:out.failures.length};
writeFileSync(process.argv[2]??'/tmp/3a-integrated-coverage.json',JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify({summary:out.summary,failures:out.failures.slice(0,3)},null,2));
if(out.failures.length)process.exitCode=1;
