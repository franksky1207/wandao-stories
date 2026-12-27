// Cosmetic contact response and bounded world shake. No authority writes.
// Explicit periodic semantics from the formal skill/item engine.
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const periodicKinds=new Set(['dot','dotTransfer','tick','burn','poison','periodic','damageOverTime']);
const periodicItems=new Set(['07D','11D','12D','14D','21D','23D']); // item engine dot()/dotArea() committed hits
export function impactClass(e,target){
 if(e.type!=='hit'||!(e.amount>0)||e.cueOnly)return null;
 if(periodicKinds.has(e.kind)||periodicItems.has(e.itemId??e.effectId)&&e.kind==='item')return 'dot';
 const hp=e.maxHp??target?.maxHp;
 if((e.major===true)||(Number.isFinite(hp)&&hp>0&&e.amount/hp>=(target?.kind==='player'?.08:.25)))return 'heavy';
 return e.critical===true?'critical':'direct';
}
export const IMPACT_POSES=Object.freeze({
 dot:Object.freeze({duration:.135,strength:1,brightness:.12,x:.008,y:.009,rotation:.009}),
 direct:Object.freeze({duration:.17,strength:2,brightness:.38,x:.065,y:.075,rotation:.045}),
 critical:Object.freeze({duration:.18,strength:3,brightness:.55,x:.09,y:.10,rotation:.06}),
 heavy:Object.freeze({duration:.18,strength:4,brightness:.62,x:.10,y:.11,rotation:.065})
});
export function observeImpact(actor,e,t,p,from){
 const kind=impactClass(e,actor);if(!kind)return false;
 const old=actor._impact, spec=IMPACT_POSES[kind];
 // Never extend or restart an active envelope. A stronger contact may upgrade
 // its amplitude and direction, but retains its original start and expiry.
 if(old&&t>=old.at&&t<old.until){
  if(spec.strength>IMPACT_POSES[old.kind].strength){
   old.kind=kind;if(from&&p&&Math.abs(p.x-from.x)>1e-6)old.direction=Math.sign(p.x-from.x);
  }
  return false;
 }
 const direction=from&&p&&Math.abs(p.x-from.x)>1e-6?Math.sign(p.x-from.x):-1;
 actor._impact={kind,at:t,until:t+spec.duration,direction};actor._lastHit=t;return true;
}
export const SHAKE_LEVELS=Object.freeze({
 1:Object.freeze({fraction:.0025,capCss:2,duration:.10}),
 2:Object.freeze({fraction:.004,capCss:3,duration:.145}),
 3:Object.freeze({fraction:.0055,capCss:4,duration:.19})
});
const WINDOW=.1, GAP=.35, DUTY=.25, LIMIT=2, ROOT_CAP=64;
export class BattleShake {
 constructor(strength='light'){this.strength=strength;this.clear();}
 clear(){this.windowAt=-Infinity;this.roots=new Map();this.dead=new Set();this.recentRoots=new Map();this.pending=null;this.active=null;this.history=[];this.count=0;this.seconds=0;this.peakRoots=0;this.bossDeathSeen=false;}
 resetTransient(){this.windowAt=-Infinity;this.roots.clear();this.dead.clear();this.pending=null;this.active=null;}
 setStrength(v){if(!['off','light','strong'].includes(v))throw new RangeError('unknown shake strength');this.strength=v;if(v==='off')this.resetTransient();}
 _window(t){if(t<this.windowAt||t-this.windowAt>WINDOW){this.windowAt=t;this.roots.clear();this.dead.clear();}}
 _offer(level,t,special=false,root=null,death=false){
  if(!this.pending||t-this.pending.t>WINDOW||level>this.pending.level||death||level===this.pending.level&&special&&!this.pending.special)this.pending={level,t,special,root,death};
 }
 observe(e,source,target,t){
  if(this.strength==='off'||e.cueOnly||!Number.isFinite(t))return;
  if(e.type==='bossEnter'){this._offer(2,t,true);return;}
  if(e.type==='death'){
   if(target?.kind==='boss'||e.targetKind==='boss'){if(!this.bossDeathSeen){this.bossDeathSeen=true;this._offer(3,t,true,null,true);}return;}
   if((target?.kind??e.targetKind)!=='enemy'||(target?.team??e.targetTeam)!=='enemy'||!e.targetId)return;
   this._window(t);if(this.dead.size<8)this.dead.add(e.targetId);
   if(this.dead.size>=4)this._offer(this.dead.size>=8?2:1,t);
   return;
  }
  if(e.type!=='hit'||!(e.amount>0)||impactClass(e,target)==='dot')return;
  if((target?.kind??e.targetKind)==='player'){
   const max=e.maxHp??target?.maxHp;
   if(max>0&&e.amount/max>=.08)this._offer(e.amount/max>=.15&&source?.kind==='boss'?3:2,t,source?.kind==='boss');
   return;
  }
  if(!e.rootId||!e.targetId)return;
  this._window(t);
  // Group one logical cast root, not unrelated hits; each unique target once.
  const key=e.rootId;
  const recent=this.recentRoots.get(key);
  if(recent!=null&&t-recent<1&&this.active?.root!==key)return;
  let row=this.roots.get(key);
  if(!row){if(this.roots.size>=ROOT_CAP)return;this.roots.set(key,row=new Set());this.peakRoots=Math.max(this.peakRoots,this.roots.size);}
  if(row.size<10)row.add(e.targetId);
  if(row.size>=5)this._offer(row.size>=10?2:1,t,false,key);
 }
 advance(t){
  if(this.strength==='off'){this.resetTransient();return;}
  if(this.active&&t>=this.active.start+this.active.duration)this.active=null;
  const p=this.pending;this.pending=null;
  if(!p||t-p.t>WINDOW||t<p.t)return;
  if(this.active){
   if(p.level>this.active.level&&(p.special||p.root&&p.root===this.active.root||this.active.start+WINDOW>=t))this.active.level=p.level;
   return;
  }
  this.history=this.history.filter(x=>x.start+x.duration>t-1);
  const last=this.history.at(-1);
  const used=this.history.reduce((s,x)=>s+x.duration,0);
  const starts=this.history.filter(x=>x.start>t-1).length;
  const duration=SHAKE_LEVELS[p.level].duration;
  // Boss major events can upgrade an in-flight shake without extending it.
  // Otherwise the conservative sliding-window budget includes all overlapping
  // past durations, and never starts a new ordinary shake too early.
  // Only a true one-off Boss death may exceed the ordinary rolling budget;
  // it still upgrades rather than stacks an existing pulse.
  if(!p.death&&(last&&t-last.start<GAP||starts>=LIMIT||used+duration>DUTY))return;
  const started={start:t,duration,level:p.level,root:p.root};this.history.push(started);this.active=started;this.count++;this.seconds+=duration;
  if(p.root){if(this.recentRoots.size>=ROOT_CAP)this.recentRoots.delete(this.recentRoots.keys().next().value);this.recentRoots.set(p.root,t);}
 }
 offset(t,size,dpr=1){
  this.advance(t);const a=this.active;if(!a||this.strength==='off')return {x:0,y:0};
  const phase=clamp((t-a.start)/a.duration,0,1);
  const spec=SHAKE_LEVELS[a.level],amp=Math.min(spec.capCss*dpr,size*spec.fraction*(this.strength==='strong'?1.25:1))*(1-phase)**2;
  return {x:Math.sin(phase*a.duration*2*Math.PI*14)*amp,y:Math.cos(phase*a.duration*2*Math.PI*13)*amp*.7};
 }
 getStats(){return {strength:this.strength,count:this.count,seconds:this.seconds,peakRoots:this.peakRoots,activeLevel:this.active?.level??0};}
}
