import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createBattleSession} from '../../src/battle/engine/model.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const s=JSON.parse(fs.readFileSync(path.join(root,'research/art/battle-8-evidence/dense-results.json'))),run=createBattleSession({player:s.player,encounter:s.encounter,params:s.params,seed:s.seed,mode:'minimal'});
let count=0,perType={},map=new Map(),strictMap=new Map(),geometryKeys=new Map(),segmentCount=0,distinctRootRepeated=0,maxMultiplicity=0,repeated={};
const keyFor=(e,strict=false)=>{
 const k={...e};delete k.eventId;delete k.hitId;if(!strict)delete k.rootId;
 return JSON.stringify(k);
};
let logical=0;
while(!run.done){logical+=.05;run.advanceTo(logical);for(const e of run.drainEvents()){count++;perType[e.type]=(perType[e.type]??0)+1;
 if(e.type==="segment"){segmentCount++;const g=JSON.stringify([e.t,e.type,e.actorId,e.targetId,e.ownerId,e.skillId,e.tier,e.itemId,e.team,e.geometry,e.point,e.sourcePoint,e.duration,e.accepted]);geometryKeys.set(g,(geometryKeys.get(g)||0)+1)}
 const k=keyFor(e),strict=keyFor(e,true),v=map.get(k),sv=strictMap.get(strict)||0;
 strictMap.set(strict,sv+1);
 if(v){v.n++;repeated[e.type]=(repeated[e.type]??0)+1;if(!v.roots.has(e.rootId))distinctRootRepeated++;v.roots.add(e.rootId);}
 else map.set(k,{n:1,roots:new Set([e.rootId])});
 }}
const r=run.result(),report={scope:'full actual stage198 emitted authority presentation events; compare raw same timestamp/payload removing only eventId/hitId, then also rootId; no merging',stage:198,seed:s.seed,digest:r.authorityDigest,events:count,perType,repeatIgnoringIdsAndRoot:count-map.size,repeatIgnoringIdsOnly:count-strictMap.size,repeatIgnoringIdsAndRootByType:repeated,repeatWithDifferentRoot:distinctRootRepeated,segmentCount,projectedCandidateGroups:geometryKeys.size,projectedCandidateRepeats:segmentCount-geometryKeys.size,maxProjectedMultiplicity:Math.max(...geometryKeys.values()),maxMultiplicity:Math.max(...[...map.values()].map(v=>v.n)),warning:'Equality of raw event fields is not equality of drawn pixels or semantics: per-event seed, alpha stack, actual amounts, ordered callbacks and termination differ. Do not drop or merge without rendering and semantic design.'};
fs.writeFileSync(process.argv[2]??'duplicate-probe-fresh.json',JSON.stringify(report,null,2));console.log(report);
