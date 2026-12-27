import {IMPACT_POSES} from './impact-feedback.mjs';
// Cosmetic pose transforms only. Authority x/y and contact points never change.
// The shadow, contact anchor, hit area and HP bars are intentionally not transformed.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const wave=(x)=>Math.sin(Math.PI*clamp(x));
const age=(clock,at)=>Number.isFinite(at)?Math.max(0,clock-at):Infinity;
function phaseFor(id){let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))>>>0;return(h%1024)/1024*Math.PI*2;}
export function syncVisualMotion(actor,x,y,t,{moveType='snapshot'}={}){
 if(!actor||!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(t))return;
 const dx=x-actor.x,dy=y-actor.y;
 if(Number.isFinite(dx)&&Number.isFinite(dy)&&Math.hypot(dx,dy)>1e-6){
  actor._motionAt=t;actor._motionDX=dx;actor._motionDY=dy;
  if(moveType==='control')actor._displacedAt=t;
 }
 actor.x=x;actor.y=y; // exact snapshot, never tween collision/ground coordinates
}
export function actorMotionPose(a,clock,realClock=clock){
 const phase=phaseFor(a.id),idle=Math.sin(realClock*3.4+phase),swing=Math.sin(clock*22+phase);
 const casting=age(clock,a._castAt),hit=age(clock,a._lastHit),moved=age(clock,a._motionAt),displaced=age(clock,a._displacedAt),dead=age(clock,a._deadAt);
 const rooted=a.kind!=='player'&&Math.max(a.state?.rootUntil??0,a.state?.stunUntil??0,a.state?.freezeUntil??0)>clock;
 const immobilized=Math.max(a.state?.stunUntil??0,a.state?.freezeUntil??0)>clock;
 const moving=a.kind!=='player'&&!rooted&&moved<.11&&displaced>.18, floating=a.floating||a.locomotion==='float';
 let sx=1+idle*.009,sy=1-idle*.012,rotation=0,lift=0,brightness=1;
 if(moving){if(floating){rotation=Math.sign(a._motionDX??0)*.018;sy-=.008;}else{sx+=swing*.018;sy-=Math.abs(swing)*.023;rotation=Math.sign(a._motionDX??0)*.022*Math.cos(clock*14+phase);lift=.022*Math.abs(swing);}}
 if(floating){lift+=.012*Math.sin(realClock*3+phase)+.014;}
 // Cast phase is an immediately committed authority root, not a pre-emptive windup.
 if(casting<.28&&!immobilized){const windup=casting<.075?wave(casting/.15):0;const strike=casting>=.075?wave((casting-.075)/.205):0;sx+=.06*windup-.025*strike;sy-=.09*windup;sy+=.055*strike;rotation+=a.kind==='player'?.037*strike:Math.sign(a._motionDX||1)*.05*strike;brightness+=.13*strike;}
 const impact=a._impact,spec=IMPACT_POSES[impact?.kind];
 if(spec&&clock>=impact.at&&clock<impact.until){
  const elapsed=clock-impact.at,total=impact.until-impact.at;
  const attack=Math.min(.03,total*.22),recoil=elapsed<attack?elapsed/attack:Math.max(0,1-(elapsed-attack)/(total-attack))**2;
  sx+=spec.x*recoil;sy-=spec.y*recoil;rotation+=impact.direction*spec.rotation*recoil;brightness+=spec.brightness*Math.max(0,1-elapsed/total);
 }else if(!impact&&hit<.18){let recoil=wave(hit/.18);sx+=.06*recoil;sy-=.075*recoil;rotation-=.045*recoil;brightness+=.38*(1-hit/.18);}
 if(displaced<.2){rotation+=Math.sign(a._motionDX??0)*.085*wave(displaced/.2);}
 if(immobilized){rotation*=.25;lift*=.2;brightness*=.86;}
 if(Number.isFinite(dead)){const a0=clamp(dead/(a.kind==='boss'?.65:.37));sx*=1+.1*a0;sy*=1-.22*a0;lift=0;rotation+=.08*a0;brightness*=1-.4*a0;}
 return {sx,sy,rotation,lift,brightness,moving,rooted,immobilized};
}
