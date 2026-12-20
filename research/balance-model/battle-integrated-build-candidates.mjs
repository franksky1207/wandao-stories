import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const formalBasis='981ae82f43e8009b2af19a8cbc5e98c512d4145c';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8');
const c=JSON.parse(read('./combat-candidates.json'));
const formalSkill=read('../../學院能力規模研究.md');
const formalPlan=read('../../遊戲玩法構想.md');
const formalRows=new Map(formalSkill.split('\n').filter(l=>/^\| \d{2}[AB] /.test(l)).map(l=>{
 const r=l.split('|').slice(1,-1).map(x=>x.trim());return [r[0].split(' ')[0],r];
}));
assert.equal(formalRows.size,64);
// Each explicit row is a candidate package: {percent of attack, offset seconds,
// event family, per-event target cap, native quantity eligibility}. Multipliers
// apply to the base of the named skill, never to a sequence envelope.
// A zero-attack event remains executable metadata (control/heal only).
const S=(coefficientPct,delaySeconds=0,kind='direct',targetCap=null,qualifiesForQuantity=false,extra={})=>({coefficientPct,delaySeconds,kind,targetCap,qualifiesForQuantity,...extra});
const repeats=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const H=(maxHpPct,t)=>S(0,t,'heal',0,false,{healMaxHpPct:maxHpPct});
const K=(n,p,t=.65,cap=1)=>S(p,t,'killLink',cap,false,{requires:'原根合法擊倒',maxLinks:n});
const bscale=[1,1.5,2,2.5];
const early={
 '01A':[110,(b,r)=>[S(b,0,'penetration',r===1?1:3,false,{sameProjectile:true,decay:.9}),...(r===4?[S(40,.48,'penetration',3,false,{sameProjectile:true,decay:.9,requires:'原生折返合法接受碰撞'})]:[])]],
 '01B':[86,(b,r)=>[S(b),...(r>1?[S([0,145,195,243][r-1],.32)]:[]),...(r>2?[S(r===3?65:82,.64)]:[]),...(r===4?[S(.32*(b+243),1,'referenceSegment',1,false,{source:'同根前兩段未加成係數',multiplier:.32})]:[])]],
 '02A':[108,(b,r)=>[S(.44*b,0,'orbitEntry',1,true),...repeats(4,i=>S(.14*b,.7*(i+1),'orbitContact',1,false,{requires:'固定過軌節點碰撞'})),...(r>2?[S(r===3?34:42,2.1,'orbitFlare',1,false)]:[]),...(r===4?[S(40,3.5,'orbitExit',1,false)]:[])]],
 '03A':[146,(b,r)=>[S(.4*b),S(.6*b,.4,'fixedReplay'),...(r===4?[S(52,.8,'fixedReplay')]:[])]],
 '04A':[116,(b,r)=>[S(b,0,'portal'),...(r>2?[S(r===3?38:47,.24,'portal',2)]:[]),...(r===4?[S(45,.48,'portal',2)]:[])]],
 '04B':[116,(b,r)=>[S(b),...(r>2?[S(r===3?53:66,.24,'exitPressure')]:[]),...(r===4?[S(0,.48,'control',null,false,{control:'push',distance:1.2,requires:'可強制位移的合法敵'})]:[])]],
 '05A':[130,(b,r)=>[S(r===1?b:.6*b),...repeats(r>=3?2:r-1,i=>S(.4*b/(r>=3?2:1)+(r===3?20:0),.18*(i+1),'ridgeCenter')), ...(r===4?[S(92,.54,'ridgeCollapse')]:[])]],
 '06A':[128,(b,r)=>[S((r===1?1:.65)*b,0,'drawWave'),...(r>1?[S(.35*b,.24,'returnWave')]:[]),...(r>2?[S(r===3?44:54,.48,'waveCenter')]:[]),...(r===4?[S(37,.72,'returnWave')]:[])]],
 '07A':[101,(b,r)=>[S(b,0,'chain',r===1?2:3,false,{decay:.8,neighborDistance:2.4}),...(r>2?[S(r===3?53:65,.35,'chainMark')]:[]),...(r===4?[S(52.5,.56,'returnChain',1,false,{requires:'首個仍合法靶'})]:[])]],
 '07B':[108,(b,r)=>[S(.55*b,0,'freezeImpact',5,false,{control:'freeze',durationSeconds:.65}),...repeats(3,i=>S(.15*b,.65*(i+1),'dot',5)),...(r>2?[S(r===3?46:57,.65,'shatter',5,false,{requires:'技能自身凍結到期及碎裂資格'})]:[]),...(r===4?[S(52,3,'endingShatter')]:[])]],
 '09A':[0,(_,r)=>[[H(8,0)],[H(12,0)],[H(11,0),H(5,.4)],[H(12,0),H(8,.4)]][r-1]],
 '08A':[115,(b,r)=>[S(b*(r===1?1:.7)),...(r>1?[S(.3*b,.12,'splitSide')]:[]),...(r>2?[S(r===3?46:57,.24,'refraction')]:[]),...(r===4?[S(55,.42,'endingLight')]:[])]],
 '09B':[150,(b,r)=>[S(b),...(r>2?[S(r===3?55:70,.24,'sameTarget',1,false,{requires:'原靶仍合法'})]:[]),...(r===4?[S(50,.48,'sameTarget',1,false,{requires:'原靶仍合法'})]:[])]],
 '10A':[120,(b,r)=>[...repeats(4,i=>S(.25*b,.5+i,'summon',1,false,{generationGroup:'initialSummon'})),...(r>1?[S([0,30,35,44][r-1],3.65,'summonSweep',2)]:[]),...(r>2?[S(r===3?17:23,3.8,'summonPounce',1)]:[]),...(r===4?[S(40,4,'summonExit',2)]:[])]],
 '11A':[132,(b,r)=>[S(.55*b),...repeats(3,i=>S(.15*b,.65*(i+1),'dot',1)),...(r>2?repeats(3,i=>S(.15*b,1+.65*(i+1),'dotTransfer',1,false,{requires:'本根第1秒僅一次向2u內另一合法宿主轉生',slot:'secondaryHost'})):[]),...(r===4?[S(54,2.35,'sporeBurst',3)]:[])]],
 '12A':[114,(b,r)=>[S(b*(r===1?1:.72)),...(r>1?[S(.28*b,.25,'branch')]:[]),...(r>2?[S(r===3?44:54,.5,'rootCore')]:[]),...(r===4?[S(25,.65,'branch'),S(25,.8,'branch')]:[])]],
 '13A':[146,(b,r)=>[S(b*(r===1?.4:.32),0,'outbound',1),S(b*(r===1?.6:.68),.45,r>2?'penetration':'return',r>2?3:1,false,{decay:r>2?.9:1}),...(r===4?[S(58,.7,'intersection')]:[])]],
 '14A':[96,(b,r)=>[...repeats(4,i=>S((r===1?.25:.17)*b,.75*i,'dot')), ...(r>1?[S(.32*b+(r===3?43:r===4?52:0),2.4,'waveStop')]:[]), ...(r===4?[S(65,3.1,'waveExit')]:[])]],
 '14B':[150,(b,r)=>[S(.45*b,0,'summonEntry'),...repeats(4,i=>S(.1375*b,[.55,1.7,2.85,4][i],'summon',null,false,{generationGroup:'initialSummon'})),...(r===4?[S(62,4.25,'summonExit')]:[])]],
 '15A':[109,(b,r)=>[S(b*(r===1?1:.7),.18),...(r>1?[S(.3*b,.48,'inner')]:[]),...(r===4?[S(51,.52,'heart')]:[])]],
 '15B':[118,(b,r)=>[S(.65*b,0,'palm'),S(.35*b,.24,r>1?'penetration':'finger',r>1?2:1,false,{decay:r>1?.9:1}),...(r>2?[S(r===3?51:64,.48,'seal')]:[]),...(r===4?[S(48,.72,'seal')]:[])]],
 '16A':[120,(b,r)=>[S(b*(r===1?.5:.7),0,'projectile',1,true),S(b*(r===1?.5:.3),0,'projectile',1,true),...(r>2?repeats(2,i=>S(r===3?24:30,.24,'branch',2)):[]),...(r===4?[S(27,.48,'intersection',1)]:[])]],
 '16B':[145,(b,r)=>[S(b),...(r>2?[S(r===3?47:58,.2,'flank')]:[]),...(r===4?[S(48,.45,'endingFlank')]:[])]],
 '17A':[126,(b,r)=>[S(b),...(r>2?[S(r===3?49:61,.35,'stunEcho',1,false,{fallbackIfRejectedSeconds:.8})]:[]),...(r===4?[S(51,.6,'closing')]:[])]],
 '17B':[96,(b,r)=>[...repeats(3,i=>S(b/3,[0,.22,.48][i],'projectile',1,true)),...(r>1?repeats(3,i=>S((r===4?60:48)/3,[.54,.76,1.02][i],'secondaryProjectile',r===4?2:1)):[]),...(r>2?[S(r===4?60:48,1.12,'needleCore')]:[])]],
 '18A':[128,(b,r)=>[...repeats(4,i=>S(b/4,.5+i,'summon',null,false,{generationGroup:'initialSummon'})),...(r>2?[S(r===3?40:50,0,'summonEntry')]:[]),...(r===4?[S(60,4,'summonExit')]:[])]],
 '18B':[148,(b,r)=>[S(b*(r===1?.65:.4)),S(b*(r===1?.35:.6),.18,'arc'),...(r>2?[S(r===3?52:65,.36,'vertical')]:[]),...(r===4?[S(66,.56,'ending')]:[])]],
 '19A':[132,(b,r)=>[S(.45*b),S(.55*b,.55,'blast'),...(r>2?[K(r===4?2:1,r===3?43:54,.55,3)]:[]),...(r===4?[K(2,43,.55,3)]:[])]],
 '19B':[118,(b,r)=>[S(b),...(r>2?[S(r===3?43:54,.25,'returnSound')]:[]),...(r===4?[S(51,.52,'returnSound')]:[])]],
 '20A':[136,(b,r)=>[...repeats(4,i=>S(b/4,.4+i,'summon',r>2?3:1,false,{generationGroup:'initialSummon',decay:r>2?.9:1})),...(r===4?[S(65,3.6,'summonExit')]:[])]],
};
const late={
 '21A':(r)=>[S(1,0,'bottle'),...(r>1?repeats(3,i=>S(.24,.18+i*.08,'splitDrop',1,false,{requires:'源瓶破裂，III起可追蹤',sharedRootTargetLimit:2})):[]),...(r===4?repeats(3,i=>S(.18,.48+i*.08,'splitEndpoint',3,false,{sharedRootTargetLimit:2})):[])],
 '22A':(r)=>[S(1,0,'bounce',r===1?2:4,false,{decay:.8,neighborDistance:3,allowRevisit:false}),...(r>2?repeats(3,i=>S(.26,.24+i*.15,'betweenBounce',3)):[]),...(r===4?[S(.45,.75,'lastBounce',1,false,{requires:'末跳或單敵原靶仍合法'})]:[])],
 '22B':(r)=>[S(.5),S(.5,.12),...(r>1?[S(.35,.24),S(.35,.36)]:[]),...(r>2?repeats(4,i=>S(.18,.48+i*.1,'edgeCut',null,false,{sharedRootSurfaceLimit:2})):[]),...(r===4?[S(.65,.9,'cross')]:[])],
 '23A':(r)=>[S(1),...(r>1?[S(.36,.2,'archLeg'),S(.36,.4,'archLeg')]:[]),...(r===4?[S(.60,.6,'floorCrack')]:[])],
 '24A':(r)=>[S(1,0,'portal'),...(r>1?[S(.60,.18,'portal')]:[]),...(r>2?[S(.48,.36,'intersection')]:[]),...(r===4?[S(.22,.54,'diagonalPair'),S(.22,.54,'diagonalPair')]:[])],
 '24B':(r)=>[...repeats(5,i=>S(.24,0,'projectile',1,true,{sharedRootTargetLimit:3,allowRetargetOnce:r>=3})),...(r===4?repeats(5,i=>S(.12,.42,'splitEndpoint',2,false,{sharedRootTargetLimit:2})):[])],
 '25A':(r)=>[S(1,0,'sweep',6),...(r>1?[S(.55,.24,'outerSweep',8,false,{requires:'後列，不重打近敵'})]:[]),...(r>2?[S(.28,.48,'scar',8)]:[]),...(r===4?[S(.52,.72,'returnSweep',8)]:[])],
 '25B':(r)=>[S(1,0,'projectile',1),...(r>1?[S(.55,.24,r>2?'penetration':'packetTail',r>2?4:1,false,{decay:r>2?.9:1})]:[]),...(r===4?[S(.42,.48,'packetEnd',4)]:[])],
 '26A':(r)=>[S(1),S(.45,.24,'imitation'),...(r>2?[S(.35,.48,'relay')]:[]),...(r===4?[S(.32,.72,'teachingPiece')]:[])],
 '26B':(r)=>[S(1),...(r>1?[S(.58,.3,'repeat')]:[]),...(r>2?repeats(4,i=>S(.16,.5+i*.5,'dot')):[]),...(r===4?[S(.58,2.3,'summary')]:[])],
 '27A':(r)=>[S(1),...(r>1?[S(.23,.18,'tooth'),S(.23,.36,'tooth')]:[]),...(r>2?[S(.28,.54,'projectile'),S(.28,.54,'projectile')]:[]),...(r===4?[S(.62,.72,'chisel')]:[])],
 '28A':(r)=>[S(1),...(r>1?[S(.58,.24,'penetration',r>2?6:5,false,{decay:.9,requires:'回鋒只穿原段未命中敵'})]:[]),...(r===4?[S(.50,.48,'faultLine')]:[])],
 '28B':(r)=>[S(1),...(r>1?[S(.48,.24,'fault')]:[]),...(r>2?[S(.36,.48,'splinter')]:[]),...(r===4?[S(.58,.72,'endingFault')]:[])],
 '29A':(r)=>[S(1,0,r>2?'penetration':'writtenBlade',r>2?4:1,false,{decay:r>2?.9:1}),...(r>1?[S(.60,.24,'letterEnd')]:[]),...(r===4?[S(.28,.48,'letterBlade'),S(.28,.48,'letterBlade')]:[])],
 '29B':(r)=>[S(1),...(r>1?[S(.42,.24,'voice')]:[]),...(r>2?[S(.30,.48,'punctuation')]:[]),...(r===4?[S(.58,.72,'endingBurst')]:[])],
 '30A':(r)=>[S(1),...(r>2?[S(.45,.24,'judgmentSeal')]:[]),...(r===4?[S(.60,.48,'judgmentShock')]:[])],
 '30B':(r)=>[S(1),...(r>1?[S(.52,.24,'cover')]:[]),...(r===4?[S(.28,.48,'sideSeal'),S(.28,.48,'sideSeal')]:[])],
 '31A':(r)=>[S(1),S(1.05,.24,'ledgerThreshold',3,false,{requires:'本技能每第三合法根累滿三籌',everyValidRoots:3}),...(r>2?[S(.28,.36,'ledgerRebate',3,false,{requires:'本技能每第三合法根累滿三籌',everyValidRoots:3})]:[]),...(r===4?[S(.48,.54,'ledgerExit',3,false,{requires:'本技能每第三合法根累滿三籌',everyValidRoots:3})]:[])],
 '32A':(r)=>[S(1),...(r>1?[S(.55,.24,'beatOuter')]:[]),...(r>2?[S(.30,.48,'beatEcho'),S(.30,.72,'beatEcho')]:[]),...(r===4?[S(.55,.96,'beatEnd')]:[])],
 '32B':(r)=>[S(1,0,'noteEnd',1),...(r>1?[S(.50,.24,'soundline',5)]:[]),...(r>2?[S(.26,.48,'splitNote'),S(.26,.48,'splitNote')]:[]),...(r===4?[S(.55,.72,'narrowReturn')]:[])],
 '33A':(r)=>[S(1,0,'frame'),...(r>1?repeats(4,i=>S(.16,.12*(i+1),'corner',null,false,{sharedRootTargetLimitByKind:1})):[]),...(r>2?[S(.24,.6,'edge'),S(.24,.72,'edge')]:[]),...(r===4?[S(.42,.84,'diagonal')]:[])],
 '34A':(r)=>[S(.60,0,'wordPin'),S(r===1?.75:1,.65,'wordBreak'),...(r>2?[S(.28,.72,'splitWord'),S(.28,.72,'splitWord')]:[]),...(r===4?[S(.55,.9,'closingWord')]:[])],
 '34B':(r)=>[S(1),...(r>1?[S(.55,.24,'secondRow')]:[]),...(r>2?[S(.42,.48,'reverseRow')]:[]),...(r===4?[S(.58,.72,'intersection')]:[])],
 '35A':(r)=>[S(.48,0,'summonEntry'),...repeats(4,i=>S(.22,.75*(i+1),'summon',null,false,{generationGroup:'initialSummon',requires:'玩偶未被擊倒'})),...(r>2?[S(.42,3.2,'summonExit',null,false,{requires:'僅正常離場，不讀擊倒'})]:[]),...(r===4?[S(.45,2.25,'summonLash')]:[])],
 '35B':(r)=>[S(1),...(r>1?[S(.34,.24,'edge')]:[]),...(r>2?[S(.54,.48,'center')]:[]),...(r===4?[S(.24,.72,'folded'),S(.24,.72,'folded')]:[])],
 '36A':(r)=>[[H(3,0),H(5,.45)],[H(3,0),H(9,.45)],[H(3,0),H(4,.45),H(9,1)],[H(3,0),H(4,.45),H(9,1),H(4,1.4)]][r-1],
 '36B':(r)=>[S(1),...repeats(4,i=>S(.16,.5*(i+1),'dot')),...(r>2?[S(.32,2.25,'shortFlame')]:[]),...(r===4?[S(.62,2.5,'flameEnd')]:[])],
 '37A':(r)=>[S(1,0,r>1?'penetration':'impact',r>1?5:1,false,{decay:r>1?.9:1}),...(r>2?[S(.55,.24,'tail')]:[]),...(r===4?[S(.45,.48,'sweep')]:[])],
 '37B':(r)=>[...repeats(3,i=>S(.34,0,'projectile',1,true,{sharedRootTargetLimitByKind:3})),...(r>1?repeats(3,i=>S(.24,.3,r>2?'penetration':'relayPiece',r>2?2:1,false,{decay:r>2?.9:1})):[]),...(r===4?[S(.60,.55,'mergeImpact',3)]:[])],
 '38A':(r)=>[S(.72*(r===1?1:1.12),0,'grapple'),S(.62*(r===1?1:1.12),.24,'grappleImpact'),...(r>2?[S(.32,.48,'palmSeal')]:[]),...(r===4?[S(.46,.72,'finisher')]:[])],
 '38B':(r)=>[S(1,0,'sameTarget',1),...(r>1?[S(.30,.24,'sameTarget',1)]:[]),...(r>2?[S(.28,.48,'sameTarget',1)]:[]),...(r===4?[S(.50,.72,'sameTarget',1)]:[])],
 '39A':(r)=>[S(1),...(r>1?[S(.55,.24,'return')]:[]),...(r>2?[S(.20,.48,'expand'),S(.20,.48,'expand')]:[]),...(r===4?[S(.58,.72,'merge')]:[])],
 '40A':(r)=>[...repeats(5,i=>S(.21,.6*i,'dot')),...(r>1?[S(.52,.3,'floorTile')]:[]),...(r>2?[S(.36,.9,'wall'),S(.36,.9,'wall')]:[]),...(r===4?[S(.65,2.7,'wallMerge')]:[])],
 '40B':(r)=>[S(1),...(r>1?[S(.55,.24,'repeat')]:[]),...(r>2?[S(.25,.48,'sidePalm'),S(.25,.48,'sidePalm')]:[]),...(r===4?[S(.75,.72,'finishingPalm')]:[])],
};
// Coefficients are percentages of unmodified attack unless expressly tied to
// actual damage/max HP/overkill/source base. Do not multiply terminal effects
// by global combat bonuses or feed them back into observed events.
const I={
 '01D':{resolution:'direct',attackPct:36,targetCap:1,minDistinctDamageTargets:2,maxPerBatch:1},
 '02D':{resolution:'periodicArea',intervalSeconds:10,segments:[{attackPct:85,targetCap:1},{attackPct:30,targetCap:5,radius:2.2,excludeCenter:true}]},
 '03D':{resolution:'slowZone',intervalSeconds:9,radius:2.3,durationSeconds:3,slowPct:30,leaveGraceSeconds:.5},
 '04D':{resolution:'projectile',attackPct:38,targetCap:2,maxDistance:2.5,turnDegrees:30,requiresNativeSegment:true},
 '05D':{resolution:'displacement',distance:.65,maxPerTargetPerContact:1,attackPct:0},
 '06D':{resolution:'collisionArea',attackPct:45,targetCap:5,collisionRadius:.85,minActuallyMovedTargets:2,radius:1.25},
 '07D':{resolution:'dot',attackPctPerTick:12,tickSeconds:1,ticks:3,maxSlotsPerTarget:1,refreshResetClock:false},
 '08D':{resolution:'vulnerability',increaseDamagePct:8,durationSeconds:3,maxSlotsPerTarget:1,affects:['P','S','T'],includesOpeningHit:false,includesTerminal:false},
 '09D':{resolution:'heal',triggerMaxHpPct:30,healMaxHpPct:12,requiresAlive:true,onlyNewCrossing:true},
 '10D':{resolution:'projectile',attackPct:30,targetCap:1,searchRadius:2.25,speed:7,onlyNativeBite:true},
 '11D':{resolution:'dot',attackPctPerTick:10,tickSeconds:1,ticks:4,maxSlotsPerTarget:1,refreshResetClock:false},
 '12D':{resolution:'transferringDot',attackPctPerTick:12,tickSeconds:1,ticks:4,transferRadius:2.2,maxTransfersPerSource:1,retainRemainingTicks:true},
 '13D':{resolution:'heal',healMaxHpPct:1.6,requiresAlive:true,allowedDeathCauses:['P','S','T']},
 '14D':{resolution:'dot',attackPctPerTick:11,tickSeconds:1,ticks:4,maxSlotsPerTarget:1,refreshResetClock:false},
 '15D':{resolution:'replay',intervalSeconds:10,lookbackSeconds:6,sourceBasePct:40,attackPercentCap:85,targetCap:5,copyCrit:false,copyControl:false,copyAffix:false},
 '16D':{resolution:'direct',attackPct:42,targetCap:3,maxDistance:3,requiresNativeSegment:true},
 '17D':{resolution:'charge',validNativeRoots:6,attackPct:52,targetCap:6,maxDistance:3.5,width:.9,chargesPerRoot:1},
 '18D':{resolution:'projectile',attackPct:28,targetCap:2,maxDistance:2.4,requiresPhysicalContact:true},
 '19D':{resolution:'markOnKill',markSeconds:4,maxSlotsPerTarget:1,attackPct:42,targetCap:5,radius:1.6,remarkOnTerminal:false},
 '20D':{resolution:'retargetAndSplash',maxRetargets:1,attackPct:22,targetCap:3,radius:1.1,excludePrimary:true},
 '21D':{resolution:'dotArea',attackPctPerTick:13,tickSeconds:1,ticks:3,targetCapPerTick:6,radius:1.45,onlyMainBottle:true},
 '22D':{resolution:'direct',delaySeconds:.25,attackPct:40,targetCap:4,maxDistance:2.8,width:.65,maxPerNativeFinish:1},
 '23D':{resolution:'dotArea',attackPctPerTick:13,tickSeconds:1,ticks:3,targetCapPerTick:6,sites:3,siteRadius:.75,startsImmediately:true,sharesDedupAcrossSites:true},
 '24D':{resolution:'reflection',actualIncomingFraction:.3,attackPercentCap:100,targetCap:1,reduceIncoming:false},
 '25D':{resolution:'transfer',actualOutgoingFraction:.24,attackPercentCap:55,targetCap:1,radius:2,excludeOriginalBatch:true},
 '26D':{resolution:'displacement',distance:.55,attackPct:0,displacementImmuneBoss:true},
 '27D':{resolution:'contactObject',triggerRadius:.8,durationSeconds:1.8,attackPct:55,targetCap:4,radius:1.35,maxActivations:1},
 '28D':{resolution:'pairedObject',pairSeconds:.55,pairRadius:2,paired:{attackPct:68,targetCap:6},unpaired:{attackPct:40,targetCap:3,radius:1.1},mutuallyExclusive:true},
 '29D':{resolution:'timedMark',delaySeconds:.65,attackPct:42,targetCap:5,radius:1.45,maxSlotsPerTarget:1,restartOnRepeat:false,trackLastLegalPoint:true},
 '30D':{resolution:'rejectedControl',attackPct:35,targetCap:1,maxPerRequestPerTarget:1,wallIsRejection:false,slowIsRejection:false,itemDisplacementIsRejection:false},
 '31D':{resolution:'transfer',overkillFraction:.45,attackPercentCap:90,targetCap:1,radius:2.25,maxPerDeath:1},
 '32D':{resolution:'projectile',speed:6.5,maxDistance:3.2,attackPct:52,targetCap:5,width:2.2,requiresPhysicalContact:true},
 '33D':{resolution:'directAndDisplacement',attackPct:38,targetCap:5,radius:1.5,pullDistance:.75,maxPerBatch:1},
 '34D':{resolution:'execute',ordinaryHpBelowPct:8,eliteHpBelowPct:4,strictBelow:true,excludeBoss:true,excludeLockedHp:true,grantsKillEvent:false},
 '35D':{resolution:'exitDisplacement',pullDistance:.85,attackPct:69,targetCap:1,normalExitOnly:true},
 '36D':{resolution:'wave',attackPct:44,targetCap:5,maxDistance:3,width:1.25,slowPct:25,slowSeconds:1.3,requiresLegalTargetAtRelease:true},
 '37D':{resolution:'killLine',attackPct:28,targetCap:4,maxDistance:3,width:.65,maxPerDeath:1,allowedDeathCauses:['P','S','T']},
 '38D':{resolution:'heal',actualOutgoingFraction:.025,maxHpPercentCap:1.2,requiresAlive:true,excludes:['S','T','I','overkill']},
 '39D':{resolution:'periodicPath',intervalSeconds:11,maxDistance:3.5,width:.65,segments:[{attackPct:55,targetCap:4},{attackPct:23,targetCap:1},{attackPct:23,targetCap:1}],fragmentDistinctTargets:true},
 '40D':{resolution:'displacement',distance:.5,attackPct:0,displacementImmuneBoss:true},
};
const partialExact=new Set(['03D','04D','05D','06D','08D','10D','12D','15D','16D','18D','20D','23D','26D','27D','28D','29D','32D','33D','34D','35D','36D','37D','39D','40D']);
const missingLegacy = new Set(['06D','12D','26D','27D','28D','32D']);
function toItem(item) {
 const definition=I[item.id]; assert.ok(definition,item.id);
 const noncombat=item.passive==='—' ? {kind:'none'} :
   item.id==='31D' ? {kind:'costDiscount',eligible:'合法住宅與造型，排除性別變更',fraction:.25,equipResource:false} :
   item.id==='21D' ? {kind:'washChoice',options:['原值','A','B'],keepWholeSet:true,chargeOnce:true} :
   /二選一/.test(item.passive) ? {kind:'craftChoice',equipmentClass:{'20D':'武器','23D':'防具','27D':'飾品'}[item.id],options:2,keepWholeItem:true,chargeOnce:true} :
   {kind:'costDiscount',resource:item.passive.split('-')[0],fraction:.25,equipResource:true};
 const triggers=item.lines.split('\n').find(x=>x.startsWith('**合法來源及觸發：**'))?.replace('**合法來源及觸發：**','');
 const guard=item.lines.split('\n').find(x=>x.startsWith('**個別結算、刷新與安全限制：**'))?.replace('**個別結算、刷新與安全限制：**','');
 assert.ok(triggers&&guard,item.id);
 return {...item,numeric:{candidateNote:item.numeric,...definition,
   triggerSource:item.event,legalTrigger:triggers,termination:guard,
   allowedLinks: item.id==='12D'?['明文一次殘毒轉移，不增加跳數']:item.id==='20D'?['合格原生召喚物最多一次重新鎖定']:[],
   allowGeneralCooldown:false, terminalDamageDoesNotGrantKillOrItemProc:true,
   noncombat, proxyCoverageBaseline:missingLegacy.has(item.id)?'未建模或原項缺表示':partialExact.has(item.id)?'幾何／狀態近似，不等同逐規則完整驗證':'至少有直接數值代理；實際覆蓋由新代理觸發證據判定'}};
}
const near=(a,b)=>Math.abs(a-b)<1e-7;
const round=x=>Number(x.toFixed(6));
const control={
 '04B':r=>[{segmentIndex:0,effect:'fold',distance:2},...(r===4?[{segmentKind:'control',effect:'push',distance:1.2}]:[])],
 '06A':r=>[{segmentIndex:0,effect:'pull',distance:1.6},...(r===4?[{segmentIndex:3,effect:'push',distance:1.2}]:[])],
 '07B':r=>[{segmentIndex:0,effect:'freeze',seconds:.65},...(r===4?[{segmentKind:'endingShatter',effect:'push',distance:.9}]:[])],
 '12A':()=>[{segmentIndex:0,effect:'root',seconds:1.1,affectedByDuration:true}],
 '17A':()=>[{segmentIndex:0,effect:'stun',seconds:.8}],
 '19B':()=>[{segmentIndex:0,effect:'push',distance:1.25}],
 '23A':r=>r>=3?[{segmentIndex:0,effect:'push',distance:1.6}]:[],
 '30A':r=>r>=2?[{segmentIndex:0,effect:'push',distance:1.4}]:[],
 '30B':r=>r>=3?[{segmentIndex:0,effect:'root',seconds:1,affectedByDuration:true}]:[],
 '35A':r=>r>=2?[{segmentIndex:0,effect:'taunt',seconds:1.25,requires:'能合法切換目標的敵人，魔王免疫'}]:[],
 '38A':()=>[{segmentKind:'grapple',effect:'move',distance:2}],
};
const flight={'13A':4.5,'16A':5,'17B':5.5,'20A':6};
const clarifiedQuantity = new Set(['02A','10A','16A','17B','18A','20A','22A','24B','29B','35A','37B']);
const summon={
 '10A':{initialCount:1,quantityEligible:true,biteIntervalSeconds:1,lifespanCandidateSeconds:4},
 '14B':{initialCount:1,quantityEligible:false,biteIntervalSeconds:1.15,lifespanCandidateSeconds:4.25},
 '18A':{initialCount:1,quantityEligible:true,biteIntervalSeconds:1,lifespanCandidateSeconds:4},
 '20A':{initialCount:1,quantityEligible:true,biteIntervalSeconds:1,lifespanCandidateSeconds:3.6},
 '35A':{initialCount:1,quantityEligible:true,biteIntervalSeconds:.75,lifespanCandidateSeconds:3.2,hpAsPlayerHpFraction:.15,canDie:true},
};
const spatialNear = new Set(['01A','02A','04A','04B','06A','07A','08A','10A','11A','13A','14A','14B','15A','16A','17A','18A','18B','20A','21A','22A','22B','24A','24B','25A','25B','27A','28A','29A','29B','30B','32B','33A','34A','34B','35A','35B','37A','37B','38A','39A','40A']);
function weighted(n,decay){return near(decay,1)?n:(1-decay**n)/(1-decay);}
const ownWindow={'01A':.24,'02A':.7,'03A':.4,'04A':.24,'04B':.24,'06A':.24,'07A':.18,'07B':.65,'08A':.12,'12A':.25,'13A':.45,'14A':.75,'18B':.18,'19A':.55,'22A':.2,'24B':.15};
function toSkill(s) {
 const {id}=s;
 assert.ok(Boolean(early[id])!==Boolean(late[id]),id);
 const row=formalRows.get(id);
 assert.equal(s.name,row[1],id);
 assert.deepEqual(s.stages,row.slice(4,8),id);
 const base=early[id]?.[0]??s.rank[0][0];
 const supportedAffixes = s.affix.split(/[；（]/)[0].split(/[、，]/).filter(Boolean);
 if (id==='02A')supportedAffixes.push('數');
 if (id==='17B'&&!supportedAffixes.includes('數'))supportedAffixes.push('數');
 const tiers=bscale.map((mult,i)=>{
   const tier=i+1, baseAttackPct=round(base*mult);
   const segs=(early[id]?early[id][1](baseAttackPct,tier):late[id](tier).map(x=>({...x,coefficientPct:round(x.coefficientPct*(baseAttackPct||1))}))).sort((a,b)=>a.delaySeconds-b.delaySeconds);
   const segments=segs.map((x,index)=>{
     const targetCap=x.targetCap??Math.max(s.heal?0:1,s.rank[i][2]);
     const initialAttack = index===0 && ['22A','29B'].includes(id);
     const initialSummon= Boolean(x.generationGroup)&&summon[id]?.quantityEligible===true;
     const action=x.kind==='summon'?'S':x.kind==='dot'||x.kind==='dotTransfer'?'T':x.kind==='heal'?'heal':x.kind==='control'?'control':'P';
     return {...x,index,targetCap,qualifiesForQuantity:(x.qualifiesForQuantity||initialAttack)&&clarifiedQuantity.has(id),...(initialSummon?{quantityBySummonSpawn:true}:{}),coefficientPct:round(x.coefficientPct),eventFamily:action};
   });
   const controlEffects=control[id]?.(tier)??[];
   const sums=segments.reduce((v,x)=>{
    if(x.kind==='heal'){v.healMaxHpPct+=x.healMaxHpPct;return v;}
    if(x.coefficientPct>0){
      v.singleTargetOneHitEachPct+=x.coefficientPct;
      v.maxRawSpatialPct+=x.coefficientPct*weighted(x.targetCap,x.decay??1);
    }
    return v;
   },{singleTargetOneHitEachPct:0,maxRawSpatialPct:0,healMaxHpPct:0});
   for(const k of Object.keys(sums))sums[k]=round(sums[k]);
   return {tier,baseAttackPct,segments,controlEffects,
     rawEnvelope:sums,rawEnvelopeCaveat:'全合法段／靶皆滿的算術上界；不代表可同時把條件湊齊，或引擎實際傷害；含無條件與有條件段，不用它重乘段數。'};
 });
 return {...s,numeric:{
   status:'研究候選，未封版',
   baseline:base,
   sourceCoefficient:s.numberKind,
   cooldownSeconds:s.cd, range:{reach:s.range,areaRadius:s.area,distanceUnit:'研究空間單位'},
   durationSeconds:s.duration, tickSeconds:s.tick, projectileSpeed:flight[id]??null,
   nominalSegmentIntervalSeconds:ownWindow[id]??(s.tick||.24), supportedAffixes,
   quantity:{independentPerNativeGeneration:true,source:clarifiedQuantity.has(id)?(summon[id]?.quantityEligible?'initialSummon':'baseProjectileOrOrbitObject'):null,
     scope:id==='02A'?'小星適用性仍待原型':id==='14B'?'單一大偶數量仍待原型，候選不施加':'只對既有合法原生生成，不給後續攻擊、連鎖、分裂及終端事件'},
   summon:summon[id]??null,
   legalCast:s.heal?'施放者仍存活且生命未滿；無敵人仍可治療，後續段不可治死':'冷卻完成且有合法目標；不依其他技能或敵方行為',
   targetSelection:s.aim, preservation:s.guard, presentation:s.effect,
   control:s.cc==='-'||s.cc==='none'?null:{kind:s.cc,oldCandidate:s.value},
   tiers,
   proxyAudit:{spatialBoundaries:spatialNear.has(id)?'需以碰撞／路徑／位置重算；徑向代理不能證明':'不宣稱正式實裝',formula:'各段以絕對攻擊力百分比記錄；目標衰減及合法事件獨立處理。'},
 }};
}
const checksum=s=>createHash('sha256').update(s).digest('hex');
assert.match(formalPlan,/每次合法原生攻擊生成事件獨立判定/);
assert.match(formalPlan,/12件減耗道具各降低對應資源消耗25%/);
const skills=c.skills.map(toSkill);
const items=c.items.map(toItem);
const output={basis:formalBasis, priorCandidateBasis:c.basis,status:'研究候選；不可直接寫為已鎖定公式或正式實裝',source:{
  abilitySealDigest:checksum(formalSkill),formalPlanDigest:checksum(formalPlan),historicCandidatesDigest:checksum(read('./combat-candidates.json')),
  assumptions:['沿用原冷卻、作用距離、範圍與逐項道具候選。沒有明文秒數的段落使用研究間隔，不是封版動畫／判定時間。','第 01A～20A 的舊包絡與說明有不一致，先以明文基傷與各段約束重組；基傷欄使用 1:1.5:2:2.5；新增段依舊說明。後段原基傷候選乘上明文／代理分段相對係數，不重乘舊總段數。','段級目標上界的空間座標、互斥、死亡轉移、持傷宿主、控免替代等，仍須原型。','正式統一生命、傷害區、界限、機率及邏輯順序見最新玩法規劃；本檔僅數值候選。']},skills,items,nonCombat:c.nonCombat,gear:c.gear};
assert.equal(skills.length,64);
assert.equal(items.length,40);
assert.equal(output.nonCombat.length,16);
assert.equal(new Set(skills.map(s=>s.id)).size,64);
assert.equal(new Set(items.map(s=>s.id)).size,40);
assert.equal(items.filter(x=>x.numeric.noncombat.kind==='costDiscount'&&x.numeric.noncombat.equipResource).length,11);
assert.equal(items.filter(x=>x.numeric.noncombat.kind==='costDiscount'&&!x.numeric.noncombat.equipResource).length,1);
assert.equal(items.filter(x=>x.numeric.noncombat.kind==='craftChoice').length,3);
assert.equal(items.filter(x=>x.numeric.noncombat.kind==='washChoice').length,1);
for (const s of skills){
 const cell=s.numeric; assert.equal(cell.tiers.length,4);
 assert.ok(cell.cooldownSeconds>0&&cell.range.reach>=0&&cell.range.areaRadius>=0);
 for(const tier of cell.tiers) {
  const j=tier.tier-1;
  assert.ok(near(tier.baseAttackPct,cell.baseline*bscale[j]));
  assert.ok(tier.segments.length>0,s.id);
  for(const [i,x] of tier.segments.entries()){
   assert.equal(i,x.index,s.id);
   assert.ok(Number.isFinite(x.coefficientPct)&&x.coefficientPct>=0);
   assert.ok(Number.isFinite(x.delaySeconds)&&x.delaySeconds>=0);
   assert.ok(Number.isInteger(x.targetCap)&&x.targetCap>=0);
   assert.ok(i===0||x.delaySeconds>=tier.segments[i-1].delaySeconds);
   assert.ok(x.coefficientPct===0||x.targetCap>0);
   assert.ok(!x.qualifiesForQuantity||!['heal','control','dot','dotTransfer','killLink','splitDrop','splitEndpoint','secondaryProjectile','relayPiece'].includes(x.kind));
  }
  assert.ok(s.heal?tier.rawEnvelope.singleTargetOneHitEachPct===0&&tier.rawEnvelope.healMaxHpPct>0:tier.rawEnvelope.singleTargetOneHitEachPct>0&&tier.rawEnvelope.healMaxHpPct===0,s.id);
  for(const z of tier.controlEffects)assert.ok(z.effect&&(z.distance>0||z.seconds>0),s.id);
  if(j>0){
   const prev=cell.tiers[j-1].rawEnvelope;
   assert.ok(tier.rawEnvelope.singleTargetOneHitEachPct>=prev.singleTargetOneHitEachPct,s.id);
   assert.ok(tier.rawEnvelope.healMaxHpPct>=prev.healMaxHpPct,s.id);
  }
 }
}
const cellById=new Map(skills.map(s=>[s.id,s.numeric]));
assert.deepEqual(cellById.get('01B').tiers[3].segments.map(x=>x.coefficientPct),[215,243,82,146.56]);
assert.deepEqual(cellById.get('09A').tiers.map(x=>x.rawEnvelope.healMaxHpPct),[8,12,16,20]);
assert.deepEqual(cellById.get('36A').tiers.map(x=>x.rawEnvelope.healMaxHpPct),[8,12,16,20]);
assert.equal(cellById.get('04B').tiers[3].segments.at(-1).coefficientPct,0);
for (const id of ['01A','01B','02A','03A','04A','04B','05A','06A','07A','07B','14A','17B']) {
 const orig=c.skills.find(s=>s.id===id);
 assert.deepEqual(cellById.get(id).tiers.map(t=>t.rawEnvelope.singleTargetOneHitEachPct),orig.rank.map(r=>r[0]),id+' explicit arithmetic matches original candidate package');
}
assert.equal(cellById.get('24B').tiers[3].segments.filter(x=>x.qualifiesForQuantity).length,5);
for (const a of items){
 const [anchor,rest]=formalSkill.split('### '+a.id+' ');
 assert.ok(anchor&&rest?.startsWith(a.school+'｜'+a.name+'\n'),a.id);
 const formalItem=rest.split('\n### ')[0];
 const text=a.numeric.legalTrigger;
 assert.ok(formalItem.includes(text),a.id);
 assert.ok(formalItem.includes(a.numeric.termination),a.id);
 assert.equal(a.numeric.allowGeneralCooldown,false);
 for(const id of a.bonds==='—'?[]:a.bonds.split('、'))assert.ok(formalRows.has(id),[a.id,a.bonds]);
}
const json=JSON.stringify(output,null,2)+'\n';
const target=process.argv[2]??new URL('./battle-integrated-candidates.json',import.meta.url);
if(process.argv.includes('--verify')){
 const path=process.argv[2]==='--verify'?new URL('./battle-integrated-candidates.json',import.meta.url):target;
 assert.equal(readFileSync(path,'utf8'),json,'候選資料與封版來源或生成器不一致');
}else writeFileSync(target,json);
console.log(JSON.stringify({skills:skills.length,tiers:skills.reduce((n,s)=>n+s.numeric.tiers.length,0),segments:skills.reduce((n,s)=>n+s.numeric.tiers.reduce((m,r)=>m+r.segments.length,0),0),items:items.length,passives:items.filter(x=>x.numeric.noncombat.kind!=='none').length,sha256:checksum(json)},null,2));
