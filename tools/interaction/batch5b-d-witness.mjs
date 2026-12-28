import {getGuardFixture,createGuard,guardStart,guardStep,guardAim,guardSwitch} from '../../src/interaction/challenge/batch5b-d.mjs';
export const guardKeys=['C49-1:20','C49-1:07','C49-2:06','C49-2:11'];
export function replay(key,delay=12){const f=getGuardFixture(key),s=createGuard(f);guardStart(s);while(!s.result){if(s.next&&s.tick===f.events[s.next-1][0]+delay){const [_,c,a]=f.events[s.next];guardSwitch(f,s,c);guardAim(s,a);}guardStep(f,s);}return s;}
if(process.argv[1]?.endsWith('batch5b-d-witness.mjs'))console.log(JSON.stringify(guardKeys.map(key=>({key,normal:replay(key),alternative:replay(key,35)})),null,2));
