// Keep historical 3F growth byte-identical. Adapt precisely three scheduling/evidence sites to
// candidate timeout, plus conservative visual-speed assumption. No changes to the academy,
// skill acquisition, gear, income, free challenge, voluntary policies or RNG.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const origin=new URL('../../study3-bf/growth.mjs', import.meta.url);
const catalog=new URL('../../catalog.mjs',import.meta.url);
const raw=fs.readFileSync(origin,'utf8');
export const historicalGrowthSha=createHash('sha256').update(raw).digest('hex');
assert.equal(historicalGrowthSha,'cad6f0eeba4d31fc5c481e347d3d306d023c2422c963391bb104151b18438f5a','historical growth changed; review adaptation');
let adapted=raw;
function replaceOne(from,to) {
  assert.equal(adapted.split(from).length,2,'expected exactly one adaptation site: '+from);
  adapted=adapted.replace(from,to);
}
// Resolve all module-relative URLs just as the original source does; no generated stale module.
replaceOne("from '../catalog.mjs'","from "+JSON.stringify(catalog.href));
adapted=adapted.replaceAll('import.meta.url',JSON.stringify(origin.href));
replaceOne("integrated=false,retryPolicy='changed-build'","integrated=false,retryPolicy='changed-build',battleTimeoutByStage={},battleSpeed=1");
replaceOne("const combatCost=speed=>.25+3/speed; // Optional personal schedule reservation for <=180 seconds; not a game-entry condition.","const combatCost=(speed,limit)=>.25+limit/60/speed; // Research session conservative reservation; no game entry condition.");
replaceOne('seed0=mix(seed,671+attempt),speed=scaledSpeed(chapter);','seed0=mix(seed,671+attempt),speed=battleSpeed;');
replaceOne('result.time>=0&&result.time<=180','result.time>=0&&Number.isFinite(input.encounter.timeout)&&input.encounter.timeout===battleTimeoutByStage[slot.stage]&&result.time<=input.encounter.timeout+1e-9');
replaceOne('if(left+eps<combatCost(slot.speed))break;','if(left+eps<combatCost(slot.speed,battleTimeoutByStage[slot.stage]))break;');
const growth = await import('data:text/javascript;base64,'+Buffer.from(adapted).toString('base64'));
export const growthAdapterSha=createHash('sha256').update(fs.readFileSync(new URL(import.meta.url))).digest('hex'); // checkout-independent adapter source hash
export function createGrowthPath({config,policy,seed=2026122701,weeksMax=780,habit='daily',retryPolicy='changed-build'}) {
  assert.equal(config.rows.length,200);
  const timeouts=Object.fromEntries(config.rows.map(x=>[x.stage,x.timeout]));
  assert.equal(Object.keys(timeouts).length,200);
  // Existing daily voluntary policy has a 30-minute session, sufficient for up to 29m of one fight reservation.
  assert.ok(Object.values(timeouts).every(v=>Number.isFinite(v)&&v>0&&v<=29*60));
  return growth.createGrowthPath({policy,seed,weeksMax,habit,integrated:true,retryPolicy,battleTimeoutByStage:timeouts,battleSpeed:1});
}
