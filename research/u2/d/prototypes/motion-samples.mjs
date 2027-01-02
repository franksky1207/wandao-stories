// U2 research: capture actual committed 10A/35A source events and body visual snapshots.
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';import {createHash} from 'node:crypto';import {fileURLToPath,pathToFileURL} from 'node:url';import path from 'node:path';
const root=process.env.WANDAO_ROOT||'/tmp/wandao-skill',out=process.env.U2_D_OUT||fileURLToPath(new URL('../evidence/',import.meta.url));mkdirSync(out,{recursive:true});
const mod=p=>import(pathToFileURL(path.join(root,p)).href);
const {getLegalProfiles,prepareDebugBattle}=await mod('src/battle/engine/battle-gate.mjs'),{createBattleSession}=await mod('src/battle/engine/model.mjs');
const p=getLegalProfiles().find(x=>x.id==='summon').player;p.spec='直擊';const session=createBattleSession({...prepareDebugBattle({player:p,stage:25,seed:20270102}),emitEvents:true});
const effects=JSON.parse(readFileSync(path.join(root,'assets/battle/effects/index.json'),'utf8')).assets,names={'10A':'fx-10-A-body','35A':'fx-35-A-summon'};
const assets=Object.fromEntries(Object.entries(names).map(([id,x])=>[id,effects.find(a=>a.id===x).frames]));
const compact=x=>({id:x.id,skillId:x.skillId,kind:x.kind,x:x.x,y:x.y,tier:x.tier});
const ticks=[],hash=createHash('sha256'),spawned=new Map(),seenActions=[];
for(let i=0;i<=8/.05&&!session.done;i++){session.advanceTo(i*.05);const snap=session.snapshot(),events=session.drainEvents(),serial=JSON.stringify({snap,events});hash.update(serial);
 for(const e of events)if(e.type==='spawn'&&['10A','35A'].includes(e.skillId)&&e.ownerId==='player')spawned.set(e.actorId,e.skillId);
 const interesting=[];
 for(const e of events)if(spawned.has(e.sourceId??e.actorId)&&['segment','hit','spawn','summonEnd','summon-end'].includes(e.type)){let id=e.sourceId??e.actorId;const skill=spawned.get(id),row={t:e.t,id,skillId:skill,type:e.type,kind:e.kind,sourcePoint:e.sourcePoint,point:e.point,geometry:e.geometry??null};interesting.push(row);if(e.type==='segment')seenActions.push(row)}
 const actors=snap.actors.filter(a=>a.team==='player'&&['10A','35A'].includes(a.skillId)).map(compact);
 ticks.push({t:snap.time,actors,events:interesting});
 if(serial!==JSON.stringify({snap,events}))throw Error('mutated snapshot');
}
const result={scope:'same formal stage25/no gear/fixed direct/seed; actual events; optional presentation sample, no game edits or timing changes',stage:25,seed:20270102,digest:hash.digest('hex'),time:session.time,assets,ticks,actions:seenActions.map(e=>({t:e.t,id:e.id,skillId:e.skillId,kind:e.kind,type:e.type}))};
writeFileSync(path.join(out,'motion-samples.json'),JSON.stringify(result,null,2)+'\n');console.log(result.actions);session.dispose();
