/** Offline witness; never in published player modules. */
import {SURVIVAL_FIXTURES,createLaneState,laneChoose,laneStep} from '../../src/interaction/challenge/batch1-realtime.mjs';
import {fixtureKeys,fixture,initialRhythm,rhythmPress,rhythmStep} from '../../src/interaction/challenge/batch5a-b.mjs';
export const lanes={
 'C08-3:05':[1,0,1,2,0,1,2,0],
 'C08-3:28':[1,0,1,1,2,1,0,1]
};
export function laneWitness(key){const f=SURVIVAL_FIXTURES[key],s=createLaneState(f);for(const i of lanes[key]){if(!laneChoose(s,i))throw Error('非法見證');for(let j=0;j<f.period;j++)laneStep(s);}return {key,actions:lanes[key],outcome:s.outcome,tick:s.tick,events:s.resolved};}
export function rhythmWitness(key,omit=[],wrong=[]){const f=fixture(key),s=initialRhythm(f);for(const b of f.beats){while(s.tick<b.center)rhythmStep(f,s);if(b.key&&!omit.includes(b.index)){const k=wrong.includes(b.index)?f.keys.find(k=>k!==b.key):b.key;rhythmPress(f,s,k);}}while(!s.outcome)rhythmStep(f,s);return {key,...s};}
if(process.argv[1]?.endsWith('batch5a-b-witness.mjs'))console.log(JSON.stringify({lanes:Object.keys(lanes).map(laneWitness),rhythm:fixtureKeys.map(k=>rhythmWitness(k))},null,2));
