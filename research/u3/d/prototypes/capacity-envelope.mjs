// Enumerate each of five summon families at each legal tier for all existing
// accessory patterns; upper roll envelope. No new gameplay hard cap.
import {writeFileSync} from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';
const root=process.env.WANDAO_ROOT||'/tmp/wandao-skill',out=fileURLToPath(new URL('../evidence/capacity-envelope.json',import.meta.url));
const {catalog,FORMAL_AFFIXES,normalizeGear}=await import(pathToFileURL(path.join(root,'src/battle/engine/catalog.mjs')));
const aff=FORMAL_AFFIXES.filter(x=>x.kind==='X'),mains=aff.filter(x=>x.pool!=='副'),subs=aff.filter(x=>x.pool!=='主'),ids=['10A','14B','18A','20A','35A'];
function choose(a,n,p=[],i=0){if(!n)return[p];return a.slice(i).flatMap((x,j)=>choose(a,n-1,[...p,x],i+j+1))}
let rows=[],familyMax={};for(let tier=1;tier<=4;tier++)for(const main of mains)for(const subs0 of choose(subs,tier)){
 const g=normalizeGear([{kind:'X',tier,lines:[{id:main.id,main:true,q:1.25},...subs0.map(x=>({id:x.id,main:false,q:1.25}))]}]).effective;
 const detail=ids.map(id=>{const ranks=catalog.skills.filter(x=>x.id===id&&x.numeric?.summon).map(s=>{const n=s.numeric.summon,q=n.quantityEligible&&s.numeric.supportedAffixes.includes('數')?g.qty:0,life=n.lifespanCandidateSeconds*(1+(s.numeric.supportedAffixes.includes('持')?g.dur:0)),cd=s.cd*(1-g.cd),count=n.initialCount*(1+Math.ceil(q-1e-12)),overlappingCasts=Math.floor(life/cd+1e-12)+1;return{skill:id,tier:s.tier,count,life,cd,overlappingCasts,bound:count*overlappingCasts}});if(!ranks.length)throw Error(id);const max=ranks.sort((a,b)=>b.bound-a.bound)[0];familyMax[id]=Math.max(familyMax[id]??0,max.bound);return max;});
 rows.push({tier,main:main.id,subs:subs0.map(x=>x.id),detail,total:detail.reduce((n,x)=>n+x.bound,0)});
}
const max=Math.max(...rows.map(r=>r.total)),report={scope:'same original official X gear upper arithmetic, every existing skill tier individually considered, no new hard cap; counts include simultaneously old and new roots at exact lifetime boundary',patterns:rows.length,familyMax,maxTotal:max,examples:rows.filter(r=>r.total===max).slice(0,3)};
writeFileSync(out,JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
