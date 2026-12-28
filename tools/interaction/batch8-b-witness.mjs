/** M11 explicit event replay over finite phase configurations, separate from runtime. */
import {fixtureKeys,fixture,evaluatePhase} from '../../src/interaction/challenge/batch8-b.mjs';
export const plans={
 'C31-3:02':{win:{A:3,B:1,C:2},conflict:{A:1,B:2,C:2},miss:{A:1,B:1,C:2}},
 'C31-3:34':{win:{A:3,B:2,C:4},conflict:{A:1,B:3,C:2},miss:{A:1,B:1,C:3}}
};
export function reference(f,phases){const timeline=Array.from({length:f.beats},(_,i)=>({beat:i+1,tracks:Object.fromEntries(f.tracks.map(t=>[t.id,{start:false,active:false}]))}));
 for(const t of f.tracks){const first=phases[t.id];for(let start=first-t.period;start<=f.beats;start+=t.period){if(start>=1&&start<=f.beats)timeline[start-1].tracks[t.id].start=true;for(let j=0;j<t.duration;j++){let i=start+j;if(i>=1&&i<=f.beats)timeline[i-1].tracks[t.id].active=true;}}}
 const conflicts=timeline.filter(x=>f.shared.every(k=>x.tracks[k].active)).map(x=>x.beat);
 const hits=f.windows.map(w=>{const out=[];for(let t=w.range[0];t<=w.range[1];t++){const x=timeline[t-1].tracks;let pass=w.kind==='joint'?w.ids.every(k=>x[k].start):w.kind==='solo'?x[w.ids[0]].start&&!x[w.ids[1]].start:x[w.ids[0]].start;if(pass)out.push(t);}return out;});
 return {timeline,conflicts,hits,success:!conflicts.length&&hits.every(h=>h.length>0)};
}
export function enumerate(key){const f=fixture(key),wins=[],conflicts=[],misses=[];let tested=0,match=true,allWindowsButConflict=0,conflictFreeMissing=0;
 for(let A=1;A<=f.tracks[0].period;A++)for(let B=1;B<=f.tracks[1].period;B++)for(let C=1;C<=f.tracks[2].period;C++){const p={A,B,C},e=evaluatePhase(f,p),r=reference(f,p);tested++;
  if(e.success!==r.success||JSON.stringify(e.conflicts)!==JSON.stringify(r.conflicts)||JSON.stringify(e.windows.map(w=>w.matches))!==JSON.stringify(r.hits)||e.timeline.some((t,i)=>f.tracks.some(k=>t.tracks[k.id].start!==r.timeline[i].tracks[k.id].start||t.tracks[k.id].active!==r.timeline[i].tracks[k.id].active)))match=false;
  if(e.success)wins.push({phases:p,matches:r.hits,conflicts:r.conflicts});else if(e.conflicts.length){conflicts.push(p);if(e.windows.every(w=>w.success))allWindowsButConflict++;}else{misses.push(p);conflictFreeMissing++;}
 }
 return {key,tested,match,wins,conflictConfigurations:conflicts.length,allWindowsButConflict,conflictFreeMissing};
}
if(process.argv[1]?.endsWith('batch8-b-witness.mjs'))console.log(JSON.stringify({search:fixtureKeys.map(enumerate),witnesses:fixtureKeys.map(key=>({key,...Object.fromEntries(Object.entries(plans[key]).map(([name,p])=>[name,{phases:p,...evaluatePhase(fixture(key),p)}]))}))},null,2));
