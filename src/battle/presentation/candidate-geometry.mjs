// Presentation reference shapes from existing 3A research geometry adapters, not a second battle engine.
// Isolated center/aim sample. No target query, contact, displacement, timing dependency, damage or legal outcome here.
// References: research/balance-model/off-campus-v2/skills.mjs route01to20 and skills-21-40.mjs route21to40.
const scale=.07,pt=(x,y)=>({x,y}),shift=(p,d,n)=>pt(p.x+d.x*n,p.y+d.y*n);
const line=(start,end,width=0)=>({kind:'line',start,end,width});
const area=(center,radius)=>({kind:'area',center,radius});
const point=(p)=>({kind:'point',point:p});
const cone=(center,direction,range,halfAngle)=>({kind:'cone',center,direction,range,halfAngle});
const square=(c,r,filled=false)=>({kind:'path',points:[pt(c.x-r,c.y-r),pt(c.x+r,c.y-r),pt(c.x+r,c.y+r),pt(c.x-r,c.y+r),pt(c.x-r,c.y-r)],width:0,filled,closed:true});
const ring=(center,r,width=0)=>({kind:'path',points:Array.from({length:33},(_,i)=>pt(center.x+r*Math.cos(i*Math.PI/16),center.y+r*Math.sin(i*Math.PI/16))),width,closed:true});
const rot=(d,angle)=>pt(d.x*Math.cos(angle)-d.y*Math.sin(angle),d.x*Math.sin(angle)+d.y*Math.cos(angle));
export function referenceShape(p,s,O,C){
 const d=pt(0,-1),v=pt(1,0),R=(p.reference?.range?.reach??0)*scale,A=(p.reference?.range?.areaRadius??0)*scale;
 const W=.0126,a=A||scale,w=Math.max(.006,a*.25),end=shift(O,d,R),i=s.index,k=s.kind,tier=['I','II','III','IV'].indexOf(p.tier)+1;
 const side=n=>shift(C,v,n*a),along=n=>shift(C,d,n*a),L=(x,y,z=w)=>line(x,y,z),X=(c=C,r=a)=>L(shift(c,v,-r),shift(c,v,r)),Y=(c=C,r=a)=>L(shift(c,d,-r),shift(c,d,r));
 const ar=(factor=1,c=C)=>area(c,a*factor);
 const segmentAt=(p,d,r)=>shift(p,d,r);
 const squareFrame=half=>square(C,half,false);
 switch(p.skillId){
 case '01B':return point(C);
 case '02A':if(k==='orbitEntry')return L(O,C,W);if(k==='orbitContact'){let or=Math.min(R*.56,2*scale),ph=s.delaySeconds*2*Math.PI/(p.reference.durationSeconds||3.5),q=(t)=>pt(O.x+Math.cos(t)*or,O.y+Math.sin(t)*or);return L(q(ph-.4),q(ph),W);}if(k==='orbitFlare'){let or=Math.min(R*.56,2*scale),ph=s.delaySeconds*2*Math.PI/(p.reference.durationSeconds||3.5),dir=pt(Math.cos(ph),Math.sin(ph)),q=shift(O,dir,or);return L(q,shift(q,dir,Math.max(0,R-or)),W);}break;
 case '03A':if(k==='direct'||k==='fixedReplay'){let axis=i===0?d:i===1?pt(0,1):v;return L(shift(C,axis,-A),shift(C,axis,A),Math.max(W,A*.45));}break;
 case '04A':if(k==='portal'&&R>0){let off=i===0?1:i===1?-1:0,from=shift(C,v,off*R*.23),dx=C.x-from.x,dy=C.y-from.y,dist=Math.hypot(dx,dy);if(dist>0){let travel=Math.min(Math.max(0,R-Math.hypot(from.x-O.x,from.y-O.y)),dist+W);return L(from,shift(from,pt(dx/dist,dy/dist),travel),W);}}break;
 case '04B':if(k==='direct')return area(C,A);break;
 case '05A':if(k==='direct')return L(O,end,A*.45);if(k==='ridgeCenter')return area(shift(C,v,i>1?A*.45:0),A);if(k==='ridgeCollapse')return area(shift(C,d,Math.max(0,R-Math.hypot(C.x-O.x,C.y-O.y))*.35),A);break;
 case '06A':if(k==='drawWave')return area(C,A);if(k==='returnWave')return L(shift(C,d,-A),shift(C,d,A),A*.55);if(k==='waveCenter')return area(C,A*.65);break;
 case '07A':if(k==='chain')return L(O,C,0);if(k==='chainMark'||k==='returnChain')return point(C);break; // single legal-target branch only
 case '07B':if(['freezeImpact','dot','endingShatter'].includes(k))return area(C,A);if(k==='shatter')return point(C);break;
 case '08A':if(k==='direct')return L(O,end,W);if(k==='splitSide'){let q=shift(C,v,A||R*.18);return L(q,shift(q,rot(d,-Math.PI/4),Math.max(W,R*.3)),W);}if(k==='refraction')return L(shift(C,v,R*.2),shift(C,v,-R*.2),W);if(k==='endingLight')return L(shift(C,d,-R*.25),shift(C,d,R*.2),W);break;
 case '09B':return point(C);
 case '11A':if(['direct','dot'].includes(k))return point(C);break; // transfer and burst require actual host.
 case '12A':if(k==='direct')return area(C,A);if(k==='branch')return L(shift(C,v,-A),shift(C,v,A),A*.22);if(k==='rootCore')return area(C,A*.55);break;
 case '13A':if(k==='outbound')return L(O,end,W);break; // no fabricated return/intersection until path ends
 case '14A':if(k==='dot'){let n=Math.min(1,s.delaySeconds/Math.max(.001,p.reference.durationSeconds||3));return area(pt(O.x+(C.x-O.x)*n,O.y+(C.y-O.y)*n),A);}if(k==='waveStop')return area(C,A);if(k==='waveExit')return L(C,shift(C,d,-A),A*.55);break;
 case '15A':if(k==='direct'){const radius=Math.min(A,.030+A*.35*.5),points=Array.from({length:7},(_,j)=>pt(C.x+radius*Math.cos(j*Math.PI/3),C.y+radius*Math.sin(j*Math.PI/3)));return {kind:'path',points,width:A*.35,closed:true};}if(k==='inner')return area(C,A*(i>1?.6:.75));if(k==='heart')return L(shift(C,v,-A),shift(C,v,A),A*.3);break;
 case '15B':if(k==='palm')return cone(O,d,Math.min(R,Math.hypot(C.x-O.x,C.y-O.y)+W),Math.PI/4);if(k==='finger'||k==='penetration')return L(O,end,W);if(k==='seal')return L(shift(C,d,A*.5),shift(C,d,-A*.5),A*.4);break;
 case '16A':if(k==='projectile'||k==='intersection'){const len=Math.min(R*.34,Math.hypot(C.x-O.x,C.y-O.y)*.5),p0=shift(O,d,len);return L(p0,shift(p0,k==='projectile'?rot(d,(i%2?1:-1)*Math.PI/12):d,R-len),W);}break;
 case '16B':if(k==='direct')return area(C,A||W);if(k==='flank')return L(shift(C,v,-A),C,A*.2);if(k==='endingFlank')return L(C,shift(C,v,A),A*.2);break;
 case '17A':return point(C);
 case '17B':if(k==='projectile'||k==='secondaryProjectile')return L(O,shift(O,rot(d,(i%3-1)*Math.PI/14),R),W);if(k==='needleCore')return L(O,end,W);break;
 case '18B':if(k==='direct')return L(O,C,A*.35);if(k==='arc')return cone(C,d,A,Math.PI/2);if(k==='vertical')return L(shift(C,d,-A),shift(C,d,A),A*.25);if(k==='ending')return L(C,shift(C,d,A),A*.35);break;
 case '19A':if(k==='direct')return point(C);if(k==='blast')return area(C,A);break;
 case '19B':if(k==='direct')return area(O,Math.max(R,A));if(k==='returnSound')return area(O,Math.max(A,R*.5));break;
 case '21A':if(k==='bottle')return area(C,a);break;
 case '22A':if(k==='bounce')return L(O,C,0);if(k==='lastBounce')return point(C);break; // no invented additional ricochet contact
 case '22B':if(k==='direct'){let axis=i<2?d:v, sign=i%2===0?-1:1;return L(shift(C,axis,sign*a),C,a*.5);}break; // composite edge surfaces remain cues
 case '23A':if(k==='direct')return ar(.65);if(k==='archLeg')return ar(.55,side(i===1?-.65:.65));if(k==='floorCrack')return X(C,a*1.2);break;
 case '24A':if(k==='portal')return L(shift(C,d,i===0?a:-a),C,a*.45);if(k==='intersection')return ar(.45);if(k==='diagonalPair'){let axis=rot(d,i===3?Math.PI/4:-Math.PI/4);return L(shift(C,axis,-a),shift(C,axis,a));}break;
 case '24B':if(k==='projectile')return L(O,C,w);break;
 case '25A':if(k==='sweep')return ar(tier>=2?.55:1,O);if(k==='outerSweep'||k==='returnSweep')return ring(O,a);break; // outer boundary only, no filled ring
 case '25B':if(k!=='packetEnd')return L(O,end);break;
 case '26A':if(k==='direct')return point(C);if(k==='imitation')return L(O,C);if(k==='relay')return ar(.6);break;
 case '26B':if(k==='direct'||k==='repeat')return Y(C,a);if(k==='dot'||k==='summary')return ar(1);break;
 case '27A':if(k==='direct')return ar(.55);if(k==='tooth')return ar(.45,side(i===1?-.45:.45));if(k==='projectile')return L(C,side(i===3?-1:1));if(k==='chisel')return Y(C,a*.65);break;
 case '28A':if(k==='direct')return L(O,end,a*.65);if(k==='penetration')return L(end,O,a*.65);if(k==='faultLine')return X(O,a);break;
 case '28B':if(k==='direct')return ar(.75);if(k==='fault'){let q=rot(d,Math.PI/4);return L(shift(C,q,-a),shift(C,q,a));}if(k==='splinter')return ring(C,a);if(k==='endingFault')return X(C,a*1.35);break;
 case '29A':if(k==='writtenBlade'||k==='penetration')return L(O,end,a*.4);if(k==='letterEnd')return ar(.65);if(k==='letterBlade')return L(C,side(i===2?-1:1));break;
 case '29B':if(k==='direct')return L(O,tier===1?end:shift(O,d,R*.42));if(k==='voice')return L(shift(O,d,R*.42),tier===2?end:shift(O,d,R*.72),a);break;
 case '30A':if(k==='direct')return cone(O,d,R,Math.PI/3);if(k==='judgmentShock')return X(C,a);break;
 case '30B':if(k==='direct')return square(C,a*.70710678,true);if(k==='cover')return ar(1);if(k==='sideSeal'){let q=rot(d,i===2?Math.PI/4:-Math.PI/4);return L(C,shift(C,q,a));}break;
 case '31A':if(k==='direct')return ar(.5);if(k==='ledgerThreshold')return ar(.65);if(k==='ledgerRebate')return point(C);if(k==='ledgerExit')return ar(1);break;
 case '32A':if(k==='direct')return ar(.55);if(k==='beatOuter')return ring(C,a);if(k==='beatEcho')return i===2?ar(.55):ring(C,a);if(k==='beatEnd')return ar(1);break;
 case '32B':if(k==='noteEnd')return area(C,w);if(k==='soundline')return L(O,C);if(k==='splitNote')return L(C,side(i===2?-1:1));if(k==='narrowReturn')return L(C,O,w*.65);break;
 case '33A':{const c=along(1);if(k==='frame')return square(c,a,false);if(k==='corner'){let [x,y]=[[1,1],[1,-1],[-1,1],[-1,-1]][i-1];return area(shift(shift(c,d,x*a),v,y*a),a*.33);}if(k==='edge'){const q=shift(c,v,(i===5?1:-1)*a*1.3);return Y(q,a);}if(k==='diagonal')return L(shift(shift(c,d,-a),v,-a),shift(shift(c,d,a),v,a));break;}
 case '34A':if(k==='wordPin')return ar(.35);if(k==='wordBreak')return ar(.65);if(k==='splitWord')return L(C,side(i===2?-1:1));if(k==='closingWord')return Y(C,a);break;
 case '34B':if(k==='direct')return X(C,a);if(k==='secondRow')return X(along(.8),a);if(k==='reverseRow')return Y(along(.8),a*.65);if(k==='intersection')return ar(.4,along(.8));break;
 case '35B':if(k==='direct')return L(side(-1.2),side(1.2),a*.5);if(k==='edge')return X(along(-.65),a);if(k==='center')return X(C,a);if(k==='folded')return L(C,side(i===3?-1:1));break;
 case '36B':if(['direct','dot','flameEnd'].includes(k))return ar(1);if(k==='shortFlame')return L(along(-.5),along(.75),a*.45);break;
 case '37A':if(k==='impact'||k==='penetration')return L(O,end,a*.35);if(k==='tail')return L(shift(O,d,R*.6),end,a*.5);if(k==='sweep')return X(end,a);break;
 case '37B':if(['projectile','relayPiece','penetration'].includes(k)){let from=k==='projectile'?O:shift(O,v,a*.5);return L(from,shift(from,rot(d,(i%3-1)*.18),R));}if(k==='mergeImpact')return ar(1);break;
 case '38A':if(k==='grapple')return point(C);break; // subsequent location demands actual legal move/contact
 case '38B':return point(C);
 case '39A':if(k==='direct')return cone(O,d,R,Math.PI/3);if(k==='return')return cone(C,pt(0,1),a,Math.PI/3);if(k==='expand')return ar(.55,side(i===2?-.8:.8));if(k==='merge')return ar(.8);break;
 case '40A':if(k==='dot'||k==='floorTile')return square(C,a*.70710678,true);if(k==='wall'){const q=shift(C,v,(i===3?1:-1)*a*.70710678);return Y(q,a*.70710678);}if(k==='wallMerge')return square(C,a*.85,true);break;
 case '40B':if(k==='direct'||k==='repeat')return ar(.65);if(k==='sidePalm')return ar(.6,side(i===2?-.65:.65));if(k==='finishingPalm')return ar(1);break;
 }
 return null;
}
