// 3A research geometry adapters, academies 21–40.
// Shape widths, subregions and offsets absent in source are candidate geometry,
// not newly adopted gameplay rules. All coefficients/timings/caps come from catalog.
import {distance} from './geometry.mjs';
const uniq = xs => [...new Map(xs.filter(Boolean).map(a=>[a.id,a])).values()];
const point = a=>({x:a.x,y:a.y});
export const familyGeometryCandidates = Object.freeze({
 narrow:0.25, sideOffset:0.65, core:0.5, halfWidth:0.5,
 waveInner:0.55, ringWidth:0.35, relaySpread:0.18, boxHalf:0.70710678,
 phase1:0.42, phase2:0.72, coneHalfAngle:Math.PI/3, sublineWidth:0.4,
 returnSweepInner:0.25, primeRowOffset:0.8, frameSweep:1.3
});
const knownKinds=Object.freeze(Object.fromEntries(Object.entries({
 '21A':'bottle splitDrop splitEndpoint','22A':'bounce betweenBounce lastBounce','22B':'direct edgeCut cross',
 '23A':'direct archLeg floorCrack','24A':'portal intersection diagonalPair','24B':'projectile splitEndpoint',
 '25A':'sweep outerSweep scar returnSweep','25B':'projectile packetTail penetration packetEnd','26A':'direct imitation relay teachingPiece',
 '26B':'direct repeat dot summary','27A':'direct tooth projectile chisel','28A':'direct penetration faultLine','28B':'direct fault splinter endingFault',
 '29A':'writtenBlade penetration letterEnd letterBlade','29B':'direct voice punctuation endingBurst','30A':'direct judgmentSeal judgmentShock',
 '30B':'direct cover sideSeal','31A':'direct ledgerThreshold ledgerRebate ledgerExit','32A':'direct beatOuter beatEcho beatEnd',
 '32B':'noteEnd soundline splitNote narrowReturn','33A':'frame corner edge diagonal','34A':'wordPin wordBreak splitWord closingWord',
 '34B':'direct secondRow reverseRow intersection','35A':'summonEntry summon summonExit summonLash','35B':'direct edge center folded',
 '36A':'heal','36B':'direct dot shortFlame flameEnd','37A':'impact penetration tail sweep','37B':'projectile relayPiece penetration mergeImpact',
 '38A':'grapple grappleImpact palmSeal finisher','38B':'sameTarget','39A':'direct return expand merge','40A':'dot floorTile wall wallMerge',
 '40B':'direct repeat sidePalm finishingPalm'
}).map(([k,v])=>[k,new Set(v.split(' '))])));
export function route21to40(ctx,r,s,e,h){
 const id=r.skill.id,k=s.kind,i=s.index ?? e.segment, tier=r.tier;
 if(!knownKinds[id]?.has(k))return false;
 const G={...familyGeometryCandidates,...(ctx.params.familyGeometry??{})};
 const queried=[], note=(geom)=>{queried.push(geom);},
 geometry=()=>{const g=queried.length===1?queried[0]:{kind:'family-composite',shapes:[...queried],point:r.aim};return {...g,type:g.kind,center:g.point??r.aim};},
 C=r.aim,O=r.origin,d=r.dir,v=h.perp(d),
 R=r.area>0?r.area: (ctx.params.scale??.07),
 W=Math.max(.006, R*G.narrow),
 end=h.pt(O,d,r.reach), side=(n)=>h.pt(C,v,n*R),
 along=(n)=>h.pt(C,d,n*R),
 pt=h.pt, L=(a,b,w=W)=>{note({kind:'line',start:a,end:b,width:w});return h.line(a,b,w);},
 A=(a=C,n=R)=>{note({kind:'area',point:a,radius:n});return h.area(a,n);}, S=(a=C,n=R)=>L(pt(a,v,-n),pt(a,v,n)),
 F=(a=C,n=R)=>L(pt(a,d,-n),pt(a,d,n)),
 T=(xs)=>h.hit(uniq(xs),{geometry:geometry()}),
 ptarget=()=>h.target(),
 last=i===r.skill.segments.length-1,
 data=r.data,
 hits=(xs)=>h.hit(uniq(xs),{geometry:geometry()}),
 lineTo=(a,b)=>L(a,b),
 rotate=(x,y,theta)=>({x:x*Math.cos(theta)-y*Math.sin(theta),y:x*Math.sin(theta)+y*Math.cos(theta)}),
 branch=(n)=>rotate(d.x,d.y,n),
 ring=(a,outer,inner)=>{note({kind:'ring',point:a,outer,inner});return h.area(a,outer).filter(t=>distance(a,t)+(t.r??0)>=inner);},
 allowed=(t,map,cap)=> (map.get(t.id)??0)<cap,
 count=(xs,map)=>{for(const hit of xs??[]) if(hit.actual>0)map.set(hit.targetId,(map.get(hit.targetId)??0)+1);},
 bucket=(name)=>(data[name]??=new Map()),
 capHit=(xs,name,cap)=>{const m=bucket(name);const got=hits(xs.filter(t=>allowed(t,m,cap)));count(got,m);return got;},
 copy=e.copy??0,
 hook=(name,point=C,extra={})=>h.hook(name,{point,direction:d,...extra}),
 all=()=>h.hostiles(),
 orderNear=(center,arr)=>[...arr].sort((a,b)=>distance(center,a)-distance(center,b)||String(a.id).localeCompare(String(b.id))),
 // A square area uses disk/rectangle intersection. All dimensions normalized.
 box=(a,half=R*G.boxHalf)=>{note({kind:'square',point:a,half,dir:d});return all().filter(t=>{
  const x=t.x-a.x,y=t.y-a.y;let px=Math.abs(x*d.x+y*d.y),py=Math.abs(x*v.x+y*v.y);
  return Math.hypot(Math.max(0,px-half),Math.max(0,py-half))<=(t.r??0);
 });},
 frameSide=(n,amount=R)=>{const vec=n%2===0?d:v,sideVec=n%2===0?v:d,sign=n<2?1:-1;
 const x=pt(C,vec,sign*amount);return L(pt(x,sideVec,-amount),pt(x,sideVec,amount));},
 arc=(a=C,range=R,axis=d)=>{note({kind:'cone',origin:a,direction:axis,range,halfAngle:G.coneHalfAngle});return h.cone(a,axis,range,G.coneHalfAngle);};
 switch(id){
 case '21A': {
   if(k==='bottle'){data.bottle=true;T(A());hook('mainBottleBreak');}
   else if(k==='splitDrop'&&data.bottle){
    const j=i-1, landing=pt(C,branch((j-1)*Math.PI/2),R*0.65);
    const xs=tier>=3?orderNear(landing,A(C,R*1.5)):orderNear(landing,A(landing,R*.65));
    const found=xs.find(t=>allowed(t,bucket('bottleChildren'),2));
    data['drop'+j]=found?point(found):landing;capHit(found?[found]:[],'bottleChildren',2);
   } else if(k==='splitEndpoint'&&data.bottle&&data['drop'+(i-4)]){
    capHit(A(data['drop'+(i-4)],R*.55),'bottleChildren',2);
   } break;
 }
 case '22A': {
   if(k==='bounce'){
    const chain=[], positions=[],seen=new Set(),range=(s.neighborDistance??3)*(ctx.params.scale??.07);
    let next=h.target();
    while(next&&chain.length<s.targetCap){chain.push(next);seen.add(next.id);positions.push(point(next));next=h.near(next,range,seen);}
    note({kind:'bounce-chain',points:positions});
    // Preserve collision vertices of actual accepted contacts, not missing targets.
    const contacts=T(chain)??[];data['bounce'+copy]=contacts.map(x=>x.targetId);data['bouncePoints'+copy]=contacts.map(x=>x.point??point(ctx.actor(x.targetId)));
   } else if(k==='betweenBounce'){
    const pts=data.bouncePoints0??[];if(pts[i-1]&&pts[i])T(L(pts[i-1],pts[i]));else h.guardReason='betweenBounce-requires-actual-adjacent-contacts';
   } else if(k==='lastBounce'){
    const ids=data.bounce0??[];const t=ids.length?h.target(ids.at(-1)):null;if(t)T([t]);else h.guardReason='lastBounce-no-live-original-or-last-target';hook('returnComplete',t?point(t):C,{actualPath:ids.length>0});
   }
   if(last&&k!=='lastBounce')hook('returnComplete',data.bouncePoints0?.at(-1)??C,{actualPath:(data.bounce0?.length??0)>0});
   break;
 }
 case '22B': {
   if(k==='direct'){
    const axis=i<2?d:v, sign=i%2===0?-1:1;
    // Inward-moving surface sweeps half-frame into center.
    const from=pt(C,axis,sign*R), cross=h.perp(axis);
    T(uniq([...L(from,C,R*.5),...L(pt(from,cross,-R*.7),pt(from,cross,R*.7),W)]));
   }else if(k==='edgeCut'){const j=i-4,axis=j%2===0?d:v,sign=j<2?1:-1;capHit([...frameSide(j),...L(pt(C,axis,sign*R),C,R*.25)],'frameSurface',2);}
   else if(k==='cross')T([...S(),...F()]);
   if(last)hook('frameComplete');break;
 }
 case '23A':
   if(k==='direct'){T(A(C,R*.65));}
   else if(k==='archLeg')T(A(side(i===1?-.65:.65),R*.55));
   else if(k==='floorCrack')T(S(C,R*1.2));
   break;
 case '24A':
   if(k==='portal')T(L(pt(C,d,i===0?R:-R),C,R*.45));
   else if(k==='intersection')T(A(C,R*.45));
   else if(k==='diagonalPair'){const axis=branch(i===3?Math.PI/4:-Math.PI/4);T(L(pt(C,axis,-R),pt(C,axis,R)));}
   break;
 case '24B': {
   if(k==='projectile'){
    const candidates=orderNear(C,all().filter(t=>distance(O,t)<=r.reach+(t.r??0)));
    // Snapshot initial legal assignments once. Subsequent arrows reclaim an actual
    // lost target only when tier permits, and a target cap never authorizes a new hit.
    data.homingInitial??=candidates.map(t=>t.id);
    const targetIndex=(i+copy)%Math.max(1,data.homingInitial.length);
    const planned=h.target(data.homingInitial[targetIndex]);
    const lost=!planned||distance(O,planned)>r.reach+(planned.r??0);
    const t=!lost?planned:(s.allowRetargetOnce?candidates.find(t=>allowed(t,bucket('homingArrows'),3)):null);
    if(t){
      if(h.projectile){
       data.flightLaunched??={};if(copy===0)data.flightLaunched[i]=true;h.projectile(O,pt(O,h.unit(O,t),Math.min(r.reach,distance(O,t))),{cap:1,targetId:t.id,retarget:!!s.allowRetargetOnce,homing:true,width:W});
      }else{const out=capHit([t],'homingArrows',3);if(copy===0&&out?.some(x=>x.actual>0))data['arrowEnd'+i]=point(t);}
    }else h.guardReason='homing-initial-target-lost-without-legal-reclaim';
   }else if(k==='splitEndpoint'){
    const parent=i-5;
    // Derived gravel only after an original arrow has actually finished; it
    // never multiplies with quantity copies. A deferred dependent event retains root.
    if(h.projectile&&data.flightLaunched?.[parent]&&!data.flightDoneByCopy?.[parent+':0']&&!data.flightDone?.[parent]&&(e.wait??0)<1000){h.defer(.05);break;}
    const contact=(data.flightHits?.[parent]??[]).find(z=>(z.copy??0)===0);
    const p=contact?.point??data['arrowEnd'+parent];if(p)capHit(A(p,R),'homingGravel',2);else h.guardReason='gravel-requires-original-arrow-contact';
   }break;
 }
 case '25A':
   if(k==='sweep'){const hs=hits(A(O,tier>=2?R*G.waveInner:R));data.scan=new Set((hs??[]).map(a=>a.targetId));data.scanPoints=(hs??[]).map(a=>a.point??ctx.actor(a.targetId)).filter(Boolean).map(point);}
   else if(k==='outerSweep'){const hs=hits(ring(O,R,R*G.waveInner).filter(t=>!data.scan?.has(t.id)));data.scanPoints.push(...(hs??[]).map(a=>a.point??ctx.actor(a.targetId)).filter(Boolean).map(point));}
   else if(k==='scar')T((data.scanPoints??[]).flatMap(p=>S(p,R*.25)));
   else if(k==='returnSweep')T(ring(O,R,R*G.returnSweepInner));
   break;
 case '25B':
   if(k==='packetEnd'){
    const pending=orderNear(C,all().filter(t=>distance(O,t)<=r.reach+(t.r??0)&&!data.packetSeen?.has(t.id)));
    const chosen=pending[0]??h.target();if(chosen)T(A(chosen,R*.5).length?A(chosen,R*.5):[chosen]);
   }else{
    const ns=hits(L(O,end));data.packetSeen??=new Set();for(const a of ns??[])data.packetSeen.add(a.targetId);
   }break;
 case '26A':
   if(k==='direct')T([ptarget()]);
   else if(k==='imitation')T(L(O,C));
   else if(k==='relay')T(A(C,R*.6));
   else if(k==='teachingPiece'){const t=h.near(C,R*1.5,new Set());if(t)T([t]);}
   break;
 case '26B':
   if(k==='direct'||k==='repeat')T(F(C,R));
   else if(k==='dot')T(A(C,R));
   else if(k==='summary')T(A(C,R));
   break;
 case '27A':
   if(k==='direct'){T(A(C,R*.55));hook('join');}
   else if(k==='tooth')T(A(side(i===1?-.45:.45),R*.45));
   else if(k==='projectile')T(L(C,side(i===3?-1:1)));
   else if(k==='chisel')T(F(C,R*.65));
   break;
 case '28A':
   if(k==='direct'){const hs=hits(L(O,end,R*.65));data.forwardSeen=new Set((hs??[]).map(a=>a.targetId));}
   else if(k==='penetration'){T(L(end,O,R*.65).filter(t=>!data.forwardSeen?.has(t.id)));hook('bladeReturn',O);}
   else if(k==='faultLine')T(S(O,R));
   break;
 case '28B':
   if(k==='direct'){T(A(C,R*.75));hook('firstWave');}
   else if(k==='fault')T(L(pt(C,branch(Math.PI/4),-R),pt(C,branch(Math.PI/4),R)));
   else if(k==='splinter')T(ring(C,R,R*.55));
   else if(k==='endingFault')T(S(C,R*1.35));
   break;
 case '29A':
   if(k==='writtenBlade'||k==='penetration')T(L(O,end,R*G.sublineWidth));
   else if(k==='letterEnd')T(A(C,R*.65));
   else if(k==='letterBlade')T(L(C,side(i===2?-1:1)));
   break;
 case '29B':
   if(k==='direct')T(L(O,tier===1?end:pt(O,d,r.reach*G.phase1)));
   else if(k==='voice')T(L(pt(O,d,r.reach*G.phase1),tier===2?end:pt(O,d,r.reach*G.phase2),R));
   else if(k==='punctuation'){const list=L(pt(O,d,r.reach*G.phase2),end);if(list.length){data.punctuation=point(list[0]);T(A(data.punctuation,R));}else h.guardReason='punctuation-requires-actual-final-lane-contact';}
   else if(k==='endingBurst')T(A(data.punctuation??end,R));
   break;
 case '30A':
   if(k==='direct')T(arc(O,r.reach,d));
   else if(k==='judgmentSeal')T(ring(O,r.reach,r.reach*.75).filter(t=>arc(O,r.reach,d).some(u=>u.id===t.id)));
   else if(k==='judgmentShock')T(S(C,R));
   break;
 case '30B':
   if(k==='direct')T(box(C));
   else if(k==='cover')T(A(C,R));
   else if(k==='sideSeal'){const axis=branch(i===2?Math.PI/4:-Math.PI/4);T(L(C,pt(C,axis,R)));}
   break;
 case '31A':
   if(k==='direct')T(A(C,R*.5));
   else if(data.ledgerEligible){
    if(k==='ledgerThreshold')T(A(C,R*.65));
    else if(k==='ledgerRebate'){const t=h.near(C,R,new Set([r.primaryId]));T([t??h.target()]);}
    else if(k==='ledgerExit')T(A(C,R));}
   break;
 case '32A':
   if(k==='direct')T(A(C,R*.55));
   else if(k==='beatOuter')T(ring(C,R,R*.55));
   else if(k==='beatEcho')T(i===2?A(C,R*G.waveInner):ring(C,R,R*G.waveInner));
   else if(k==='beatEnd')T(A());
   if(last)hook('audioFinish');break;
 case '32B':
   if(k==='noteEnd')T(A(C,W).slice(0,1));
   else if(k==='soundline')T(L(O,C));
   else if(k==='splitNote')T(L(C,side(i===2?-1:1)));
   else if(k==='narrowReturn')T(L(C,O,W*.65));
   if(last)hook('audioFinish');break;
 case '33A': {
   // Place the near target on frame boundary, not in empty center.
   const center=along(1);
   const sides=[d,v,{x:-d.x,y:-d.y},{x:-v.x,y:-v.y}];
   const edge=(j,offset=R)=>{const axis=sides[j],per=h.perp(axis),q=pt(center,axis,offset);return L(pt(q,per,-R),pt(q,per,R));};
   if(k==='frame')T([0,1,2,3].flatMap(j=>edge(j)));
   else if(k==='corner'){const axes=[[1,1],[1,-1],[-1,1],[-1,-1]][i-1];capHit(A(pt(pt(center,d,axes[0]*R),v,axes[1]*R),R*.33),'frameCorners',1);}
   else if(k==='edge')capHit(edge(i===5?1:3,R*G.frameSweep),'outwardEdges',2);
   else if(k==='diagonal')T(L(pt(pt(center,d,-R),v,-R),pt(pt(center,d,R),v,R)));
   break;
 }
 case '34A':
   if(k==='wordPin')T(A(C,R*.35));
   else if(k==='wordBreak')T(A(C,R*.65));
   else if(k==='splitWord')T(L(C,side(i===2?-1:1)));
   else if(k==='closingWord')T(F(C,R));
   break;
 case '34B':
   if(k==='direct')T(S(C,R));
   else if(k==='secondRow')T(S(along(G.primeRowOffset),R));
   else if(k==='reverseRow')T(F(along(G.primeRowOffset),R*.65));
   else if(k==='intersection')T(A(along(G.primeRowOffset),R*.4));
   break;
 case '35A':
   h.summon(s,e,{center:C,entry:'line',exit:'area',decoy:true});
   break;
 case '35B':
   if(k==='direct')T(L(side(-1.2),side(1.2),R*.5));
   else if(k==='edge')T(S(along(-.65),R));
   else if(k==='center')T(S(C,R));
   else if(k==='folded')T(L(C,side(i===3?-1:1)));
   if(last)hook('normalExit');break;
 case '36A': return false; // shared healer executes authored stages and mealComplete; no other target.
 case '36B':
   if(k==='direct')T(A(C,R));
   else if(k==='dot')T(A(C,R)); // fixed oil; never follows a target.
   else if(k==='shortFlame')T(L(along(-.5),along(.75),R*.45));
   else if(k==='flameEnd')T(A(C,R));
   if(last)hook('panComplete');break;
 case '37A':
   if(k==='impact'||k==='penetration')T(L(O,end,R*.35));
   else if(k==='tail')T(L(pt(O,d,r.reach*.6),end,R*.5));
   else if(k==='sweep')T(S(end,R));
   break;
 case '37B': {
   if(k==='projectile'||k==='relayPiece'||k==='penetration'){
    const j=i%3,from=k==='projectile'?O:pt(O,v,R*.5),axis=branch((j-1)*G.relaySpread);
    capHit(L(from,pt(from,axis,r.reach)),'relayPieces',3);
   }else if(k==='mergeImpact')T(A(C,R));
   break;
 }
 case '38A':
   if(k==='grapple'){
    const t=h.target();
    if(t){const before=point(t),result=hits([t]);if(result?.some(x=>x.actual>0)){
     const moved=data.controlResults?.get(t.id);data.grapplePoint=moved?.accepted&&moved.to?moved.to:point(t);
     data.grappleTarget=t.id;data.grappleBefore=before;
    }}
   }else if(k==='grappleImpact'){
    if(data.grapplePoint)T(A(data.grapplePoint,R));else h.guardReason='grapple-prior-contact-required';
   }else if(k==='palmSeal'){
    if(data.grapplePoint)T(S(data.grapplePoint,R*.6));else h.guardReason='grapple-prior-contact-required';
   }else if(k==='finisher'){
    if(data.grapplePoint)T(A(data.grapplePoint,R));else h.guardReason='grapple-prior-contact-required';
   }break;
 case '38B':T([ptarget()]);break;
 case '39A':
   if(k==='direct')T(arc(O,r.reach,d));
   else if(k==='return')T(arc(C,R,{x:-d.x,y:-d.y}));
   else if(k==='expand')T(A(side(i===2?-.8:.8),R*.55));
   else if(k==='merge')T(A(C,R*.8));
   break;
 case '40A':
   if(k==='dot'||k==='floorTile')T(box(C));
   else if(k==='wall')T(frameSide(i===3?1:3,R*.70710678));
   else if(k==='wallMerge')T(box(C,R*.85));
   break;
 case '40B':
   if(k==='direct'||k==='repeat')T(A(C,R*.65));
   else if(k==='sidePalm')T(A(side(i===2?-.65:.65),R*.6));
   else if(k==='finishingPalm')T(A(C,R));
   break;
 default:return false;
 }
 return true;
}
