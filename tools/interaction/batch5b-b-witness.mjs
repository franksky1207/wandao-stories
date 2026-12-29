/** Offline mathematical comparison and complete legal witness, never published. */
import * as g from '../../src/interaction/challenge/batch5b-b.mjs';
export const stonePower={'C45-1:05':2.8,'C45-1:20':3.05,'C45-2:05':2.7,'C45-2:20':2.65};
const run=(s,advance,active)=>{let guard=0;while(active(s)&&guard++<4000)advance();if(guard>=4000)throw Error('非法長時間見證');};
export function witnessFor(k,win=true){const f=g.fixture(k),actions=[];let s;
 if(f.a){s=g.initialStone(f);const p=win?stonePower[k]:f.choices[0];if(f.surfaces){actions.push(['surface','near']);g.chooseSurface(f,s,'near');}actions.push(['power',p],['go']);g.choosePower(f,s,p);g.launchStone(f,s);run(s,()=>g.stoneStep(f,s),s=>s.phase==='running');}
 else if(f.r){s=g.initialCurve(f);const p=win?f.choices[1]:f.choices.at(-1);actions.push(['speed',p],['go'],['wait','gate'],['steer',f.sign],['go']);g.curveCommand(f,s,'speed',p);g.curveCommand(f,s,'go');run(s,()=>g.curveStep(f,s),s=>s.phase==='straight');g.curveCommand(f,s,'steer',f.sign);g.curveCommand(f,s,'go');run(s,()=>g.curveStep(f,s),s=>s.phase==='curve');}
 else{s=g.initialDrift(f);const command=(a,b)=>{actions.push([a,b]);g.driftCommand(f,s,a,b);};command('force',win?Math.sign(-f.drift):0);command('duration',win?Math.abs(f.drift)/f.force:1.5);command('go');run(s,()=>g.driftStep(f,s),s=>s.phase==='running');if(!s.outcome){actions.push(['wait','gate']);command('force',0);command('duration',1.5);command('go');run(s,()=>g.driftStep(f,s),s=>s.phase==='running');}}
 return {key:k,expected:win?'success':'failure',actions,state:s};}
export function analyticStone(f,v,surface=f.surfaces?.[0].id){if(f.surfaces){const p=f.surfaces.find(z=>z.id===surface);let energy=v*v/2,x=0;for(const [end,a] of [[p.from,f.a],[p.to,p.a],[Infinity,f.a]]){const len=end-x;if(energy<=a*len)return [x+energy/a];energy-=a*len;x=end;}}const d=v*v/(2*f.a);if(f.start.length===1)return [d];const contact=f.start[1]-2*f.r;return d<=contact?[d,f.start[1]]:[contact,f.start[1]+d-contact];}
if(process.argv[1]?.endsWith('batch5b-b-witness.mjs'))console.log(JSON.stringify({cases:g.fixtureKeys.flatMap(k=>[witnessFor(k,true),witnessFor(k,false)])},null,2));
