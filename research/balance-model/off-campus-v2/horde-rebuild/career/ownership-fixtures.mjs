// Existing sealed 3F ownership-only (not historical battle outcome) fixtures.
// No stage progress is granted by reading this file; validate using current catalog.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {normalizeBuild, stableJSON} from '../../catalog.mjs';

const sha = x=>createHash('sha256').update(x).digest('hex');
const input = new URL('../../study3-bf/growth-data.json.gz',import.meta.url);
const raw = fs.readFileSync(input), data=JSON.parse(gunzipSync(raw));
assert.equal(data.legalCareerCount,18);
assert.equal(data.integratedBattleCount,0);
const builds={}, provenance={};
const capture=(policy,seed,tag,snapshot)=>{
 const p=snapshot.player, n=normalizeBuild(p);
 if(!n.entryEligible)return;
 assert.equal(snapshot.trueProgress,0);
 assert.equal(snapshot.attemptCount,0);
 assert.equal(n.progressWitnessChecked,true);
 const id=policy+'-'+seed+'-'+tag;
 assert.ok(!builds[id]);
 builds[id]=p;
 provenance[id]={policy,seed,tag,week:snapshot.week,chapter:snapshot.chapter,counts:snapshot.combatLevelCounts,nonCombatCounts:snapshot.nonCombatLevelCounts,items:p.items.length,tiers:p.equipment.map(g=>g?.tier??0),maxHp:n.maxHp,attack:n.attack,buildSha:sha(stableJSON(p)),source:'sealed 3F ownership-only snapshot; no battle progress'};
};
for(const life of data.lives){
 for(const p of life.firstLegal)capture(life.policy,life.seed,'first-eligible',p);
 for(const p of life.snapshots)if(p.entryEligible)capture(life.policy,life.seed,'w'+p.week,p);
}
const out=new URL('./ownership-builds.json',import.meta.url), meta=new URL('./ownership-provenance.json',import.meta.url);
fs.writeFileSync(out,JSON.stringify(builds)+'\n');
fs.writeFileSync(meta,JSON.stringify({status:'legal ownership only; no advancement',source:input.pathname.split('/off-campus-v2/')[1],sourceArchiveSha256:sha(raw),sourceDocs:data.sourceDocs,total:Object.keys(builds).length,builds:provenance},null,2)+'\n');
console.log(Object.keys(builds).length);
