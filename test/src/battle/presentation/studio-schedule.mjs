// Test-center fixture chronology only; never computes authoritative outcomes.
export const combinationLimit=8;
export const combinationModes=Object.freeze(['simultaneous','sequential','random']);
const validModes=new Set(combinationModes);
const rnd=rng=>Math.max(0,Math.min(1-Number.EPSILON,Number(rng())||0));
// Renderer.play normalises event time/duration and considers both declared fixture
// duration and the last event's end (default .8). Use the same rule, not a fixed clip length.
export function fixtureDuration(fixture){
  if(!fixture||!Array.isArray(fixture.events))throw new TypeError('Presentation fixture events required.');
  let duration=Number.isFinite(fixture.duration)?Math.max(0,fixture.duration):0;
  for(const e of fixture.events){
    const t=e.t??e.time??0,d=e.duration??e.durationSeconds??.8;
    if(!Number.isFinite(t)||t<0||!Number.isFinite(d)||d<0)throw new TypeError('Invalid presentation event timing.');
    duration=Math.max(duration,t+d);
  }
  return duration;
}

// Random interleave shuffles once, then starts subsequent effects inside the
// preceding visual envelope. Clamp starts to a short, human-readable cast gap;
// full sequence duration is always the maximum complete fixture end.
export function scheduleFixtures(fixtures,mode='simultaneous',rng=Math.random){
  if(!Array.isArray(fixtures))throw new TypeError('Presentation fixtures must be an array.');
  if(!validModes.has(mode))throw new RangeError('Unknown combination playback mode '+mode);
  if(fixtures.length>combinationLimit)throw new RangeError('Too many combined fixtures.');
  const entries=fixtures.map((fixture,index)=>({fixture,index,offset:0,duration:fixtureDuration(fixture)}));
  if(mode==='random'){
    for(let i=entries.length-1;i>0;i--){
      const j=Math.floor(rnd(rng)*(i+1));
      [entries[i],entries[j]]=[entries[j],entries[i]];
    }
  }
  let offset=0,duration=0;
  for(let i=0;i<entries.length;i++){
    const entry=entries[i];entry.offset=offset;duration=Math.max(duration,entry.offset+entry.duration);
    if(mode==='sequential')offset+=entry.duration;
    else if(mode==='random')offset+=Math.max(.16,Math.min(1.05,entry.duration*(.16+.28*rnd(rng))));
  }
  return {entries,duration};
}

