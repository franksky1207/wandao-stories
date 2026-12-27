// Create an actual candidate-authority slice for isolated (no real-time) renderer
// replay. Preserve exact committed event order and snapshots. Not a win proof.
import fs from 'node:fs';import zlib from 'node:zlib';import crypto from 'node:crypto';
import {createBattleSession} from '../../src/battle/engine/model.mjs';
import {buildEncounter,merged} from '../../research/balance-model/off-campus-v2/study3-bf/runner.mjs';
import {validateDebugBuild} from '../../src/battle/engine/battle-gate.mjs';
const [configFile,key,stageText,seedText,secondsText,out,buildsFile='research/balance-model/off-campus-v2/horde-rebuild/career/ownership-builds.json']=process.argv.slice(2);
const input=JSON.parse(fs.readFileSync(configFile)),builds=JSON.parse(fs.readFileSync(buildsFile)),player=builds[key],stage=Number(stageText),seed=Number(seedText),seconds=Number(secondsText);
if(!player||!Number.isFinite(seconds)||seconds<=0)throw Error('missing exact candidate input');
const legal=validateDebugBuild(player);if(!legal.ok||!legal.eligible)throw Error('illegal player input');
const encounter=buildEncounter(input,stage),params=merged({...input.params,step:.0125}),session=createBattleSession({player,encounter,params,seed,mode:'minimal'});
let events=0,batches=[{snapshot:session.snapshot(),events:session.drainEvents()}],start=performance.now(),i=0;
while(!session.done&&session.time<seconds-1e-8){const target=Math.min(seconds,++i*.075),a=session.advanceTo(target,{maxTimestamps:2000});let x=session.drainEvents();events+=x.length;batches.push({snapshot:session.snapshot(),events:x});if(i%80===0)console.log(i,session.time,events);if(a.done||target===seconds)break;}
const result=session.result(),summary={stage,source:input.name,time:session.time,scope:'true authority slice, not necessarily complete battle',configSHA:crypto.createHash('sha256').update(fs.readFileSync(configFile)).digest('hex'),encounterSHA:crypto.createHash('sha256').update(JSON.stringify(encounter)).digest('hex'),playerSHA:crypto.createHash('sha256').update(JSON.stringify(player)).digest('hex'),key,seed,step:params.step,digest:result?.authorityDigest??null,terminal:result?.outcome??null,events,batches:batches.length,wallMs:performance.now()-start};
const ids=[...new Set(encounter.waves.flatMap(w=>w.actors.map(a=>a.enemyId)))];fs.writeFileSync(out,zlib.gzipSync(JSON.stringify({...summary,enemyIds:ids,player,batches})));console.log(summary);session.dispose();
