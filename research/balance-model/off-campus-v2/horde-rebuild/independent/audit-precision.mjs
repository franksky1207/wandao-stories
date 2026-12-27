// Irreducible old-C flag stage numbers are not new inputs: test NEW roster, lawful mature build and new independent seed.
// .025 paired .0125; .00625 reference only when flagged; do not count a coarse victory as final acceptance.
import fs from 'node:fs';import assert from 'node:assert/strict';
import {candidate} from '../B/generate.mjs';
import {evaluate,makeInput} from '../../study3-bf/runner.mjs';
import {normalizeBuild} from '../../catalog.mjs';
import {compare} from '../../study3-bf/3f-driver.mjs';
const c=candidate('BplusMicro'),builds=JSON.parse(fs.readFileSync(new URL('../career/ownership-builds.json',import.meta.url)));
const out={scope:'Independent targeted precision follow-up on prior C stage-number flags: this is entirely revised roster and new independent seed, not old C rerun; .025/.0125 with .00625 on flags. MinHP/received/heal checked using debug model. Per-step numerical uncertainty remains where flagged.',rows:[]};
for(const [stage,build] of [[105,'balanced-2026122701-w156'],[170,'balanced-2026122701-w390'],[180,'balanced-2026122701-w390']]){
 const b=normalizeBuild(builds[build]);assert.ok(b.entryEligible&&b.progressWitnessChecked);
 const job={stage,build,seed:2026122729,observation:'debug'};
 const run=step=>{const s={...job,step};let r=evaluate(c,s,builds,makeInput(c,s,builds));console.log(JSON.stringify({stage,build,step,outcome:r.outcome,time:r.time,k:r.counts.killed,hp:r.hp,minHp:r.minHp,wallMs:r.wallMs}));return r};
 const coarse=run(.025),final=run(.0125),flags=compare(coarse,final);let reference=null,refFlags=[];
 if(flags.length){reference=run(.00625);refFlags=compare(final,reference);}
 const progressSensitive=refFlags.some(x=>['outcome','reason','spawned','killed','planned'].includes(x));
 out.rows.push({stage,build,coarse,final,reference,flags,refFlags,progressSensitive});
 fs.writeFileSync(new URL('./precision-result.json',import.meta.url),JSON.stringify(out,null,2)+'\n');
 console.log(JSON.stringify({stage,flags,refFlags,progressSensitive}));
}
