import {getShadowFixture,createShadow,shadowStart,shadowTarget,shadowStep} from '../../src/interaction/challenge/batch9-d.mjs';
import {createFixedClock} from '../../src/interaction/challenge/batch1-realtime.mjs';
export function replayShadow(id,delay=180,hz=60){const f=getShadowFixture(id),s=createShadow(f);shadowStart(s);const clock=createFixedClock(()=>{if(s.tick===delay)shadowTarget(f,s,f.exit);shadowStep(f,s);});clock.start(0);for(let n=1;n<2000&&!s.result;n++)clock.advance(n*1000/hz);return s;}
if(process.argv[1]?.endsWith('batch9-d-witness.mjs'))console.log(JSON.stringify(['08','35'].flatMap(id=>[0,132,180,216].map(delay=>({id,delay,results:[30,60,144].map(hz=>({hz,state:replayShadow(id,delay,hz)}))}))),null,2));
