import {getLoadFixture,loadPose,createLoad,selectCounter,startLoad,loadStep} from '../../src/interaction/challenge/batch6-d.mjs';
export const loadKeys=['05','20'];
export function replayLoad(id,c){const f=getLoadFixture(id),s=createLoad(f);selectCounter(f,s,c);startLoad(f,s);while(!s.result)loadStep(f,s);const endpointChecks=f.route.map(x=>loadPose(f,c,x));return {s,analytic: {endpointChecks,continuous: endpointChecks.every(p=>p.stable),reason:'COM affine in x; both endpoints within convex support implies every point on that segment is legal.'}};}
if(process.argv[1]?.endsWith('batch6-d-witness.mjs'))console.log(JSON.stringify(loadKeys.flatMap(id=>getLoadFixture(id).positions.map(c=>({id,c,...replayLoad(id,c)}))),null,2));
