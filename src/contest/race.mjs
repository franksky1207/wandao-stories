// Pure cosmetic reveal of a pre-frozen authority result. Never decides a winner,
// never reads hidden performance values, never touches authority or appearance RNG.
export const RACE_START=.25;
export const RACE_FINISH=.82;
const DIST=RACE_FINISH-RACE_START;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const modes=Object.freeze({
 'lead-win':Object.freeze({winner:0,finish:[.83,.965],amp:[.025,-.01]}),
 'comeback-win':Object.freeze({winner:0,finish:[.865,.96],amp:[-.085,.07]}),
 'close-win':Object.freeze({winner:0,finish:[.908,.962],amp:[.005,-.003],osc:[.05,-.05]}),
 'close-loss':Object.freeze({winner:1,finish:[.962,.908],amp:[-.003,.005],osc:[-.05,.05]}),
 'reversed-loss':Object.freeze({winner:1,finish:[.96,.865],amp:[.07,-.085]}),
 'sustained-loss':Object.freeze({winner:1,finish:[.965,.83],amp:[-.01,.025]})
});
export const RACE_MODES=Object.freeze(Object.keys(modes));
function hash(s){
 let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}
 return (h>>>0)/4294967296;
}
const mean=a=>Array.isArray(a)&&a.length&&a.every(Number.isFinite)?a.reduce((s,n)=>s+n,0)/a.length:null;
export function chooseRacePlan({won,cosmeticKey,playerStats,opponentStats}={}){
 if(typeof won!=='boolean')throw new TypeError('Race presentation requires an authority result');
 const player=mean(playerStats),opponent=mean(opponentStats);
 // Raw displayed four-axis values affect only broad presentation character.
 // They do not estimate the hidden winning margin or alter the result.
 const gap=player!=null&&opponent!=null?(player-opponent)/Math.max(1,player,opponent):0;
 const noticeably=gap>.055?1:gap<-.055?-1:0;
 const choices=won?
  (noticeably===1?['lead-win','lead-win','close-win','comeback-win']:noticeably===-1?['comeback-win','comeback-win','close-win','lead-win']:['lead-win','comeback-win','close-win']):
  (noticeably===-1?['sustained-loss','sustained-loss','close-loss','reversed-loss']:noticeably===1?['reversed-loss','reversed-loss','close-loss','sustained-loss']:['close-loss','reversed-loss','sustained-loss']);
 const r=hash('wandao:race-mode:v1:'+cosmeticKey),pick=choices[Math.min(choices.length-1,Math.floor(r*choices.length))];
 return racePlanForMode(pick,cosmeticKey);
}
/** Fixed presentation families are independently testable. This is not a UI outcome selector. */
export function racePlanForMode(mode,cosmeticKey=''){
 const def=modes[mode];if(!def)throw new RangeError('Unknown race presentation mode');
 // One tiny shared timing shift varies the staging without changing the order.
 const shift=(hash('wandao:race-timing:v1:'+cosmeticKey)-.5)*.012;
 return Object.freeze({mode,winner:def.winner,lanes:Object.freeze(def.finish.map((finish,i)=>Object.freeze({finish:finish+shift,amp:def.amp[i],osc:def.osc?.[i]??0})))});
}
// Normalize a very short accelerating start: v(0)=0, progress(1)=1.
// A continuous sin² lobe adds a bounded pace difference and leaves derivatives
// unchanged at start and finish. The post-crossing curve has the same derivative
// at the finish line, then eases to a complete stop at t=1.
const A=.035;
const N=1-A*(1-Math.exp(-1/A));
function laneAt(lane,t){
 const end=lane.finish;
 let p,v;
 if(t<=end){
  const u=t/end;
  const wave=Math.sin(Math.PI*u);
  const oscillation=lane.osc??0,phase=4*Math.PI*u;
  p=(u-A*(1-Math.exp(-u/A)))/N+lane.amp*wave*wave+oscillation*wave*wave*Math.sin(phase);
  v=((1-Math.exp(-u/A))/N+lane.amp*Math.PI*Math.sin(2*Math.PI*u)+oscillation*(Math.PI*Math.sin(2*Math.PI*u)*Math.sin(phase)+4*Math.PI*wave*wave*Math.cos(phase)))/end;
 }else{
  const k=(1-Math.exp(-1/A))/(N*end),dt=t-end;
  p=1+k*dt*(1-.5*dt/(1-end));
  v=k*Math.max(0,1-dt/(1-end));
 }
 return {frontX:RACE_START+DIST*p,speed:DIST*v,crossed:t>=end};
}
const previewLane=Object.freeze({finish:.94,amp:0});
export function raceFrameAt(plan,t=0){
 t=clamp(Number.isFinite(t)?t:0,0,1);
 return (plan?.lanes??[previewLane,previewLane]).map(lane=>laneAt(lane,t));
}
