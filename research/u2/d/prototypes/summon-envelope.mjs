// Conservative simultaneous player summon count under CURRENT accessory affix slots.
// Arithmetic from actual authority catalog and the engine's period/cooldown/quantity formulas.
// Not a new hard cap, not proof every bound attainable; do not affect game behavior.
import {writeFileSync} from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';
const root=process.env.WANDAO_ROOT||'/tmp/wandao-skill',out=process.env.U2_D_OUT||fileURLToPath(new URL('../evidence/',import.meta.url));
const {catalog,FORMAL_AFFIXES,normalizeGear}=await import(pathToFileURL(path.join(root,'src/battle/engine/catalog.mjs')));
const aff=FORMAL_AFFIXES.filter(x=>x.kind==='X'),mains=aff.filter(x=>x.pool!=='副'),subs=aff.filter(x=>x.pool!=='主');const skills=catalog.skills.filter(x=>x.tier===4&&x.numeric.summon);
function choose(a,n,p=[],i=0){if(!n)return [p];return a.slice(i).flatMap((x,j)=>choose(a,n-1,[...p,x],i+j+1))}
let rows=[];for(let tier=1;tier<=4;tier++)for(const main of mains)for(const c of choose(subs,tier)){
 const e={kind:'X',tier,lines:[{id:main.id,main:true,q:1.25},...c.map(x=>({id:x.id,main:false,q:1.25}))]},g=normalizeGear([e]).effective;
 const detail=skills.map(s=>{const n=s.numeric.summon,q=n.quantityEligible&&s.numeric.supportedAffixes.includes('數')?g.qty:0,life=n.lifespanCandidateSeconds*(1+(s.numeric.supportedAffixes.includes('持')?g.dur:0)),cd=s.cd*(1-g.cd);
  const count=n.initialCount*(1+Math.ceil(q-1e-12)),overlappingCasts=Math.floor(life/cd+1e-12)+1;return {skill:s.id,count,life,cd,overlappingCasts,bound:count*overlappingCasts};
 });rows.push({tier,main:main.id,subs:c.map(x=>x.id),qty:g.qty,cd:g.cd,dur:g.dur,limit:detail.reduce((n,x)=>n+x.bound,0),detail});
}
const max=Math.max(...rows.map(r=>r.limit)),result={scope:'per pattern conservative arithmetic: upper roll envelope, ceil stochastic extra, include same-timestamp old/new roots, assume all five families at upper concurrent windows and no death; actual maxima may be lower; no new game hard cap; does not cover hypothetical future skills or enemy summons',count:rows.length,max,upperPatterns:rows.filter(r=>r.limit===max),byMain:Object.fromEntries(mains.map(a=>[a.id,Math.max(...rows.filter(x=>x.main===a.id).map(x=>x.limit))]))};
writeFileSync(path.join(out,'summon-envelope.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({count:result.count,max,byMain:result.byMain,example:result.upperPatterns[0]},null,2));
