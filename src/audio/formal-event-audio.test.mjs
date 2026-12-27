import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {FORMAL_AUDIO_MAP,GLOBAL_AUDIO_MAP} from './formal-audio-map.generated.mjs';
import {mapFormalAudioEvent,movementCues,createFormalAudioResolver} from './formal-event-audio.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../../'+p,import.meta.url)));
const index=read('assets/sound-effects/sound-index.json'),sounds=new Map(index.sounds.map(s=>[s.id,s]));
assert.equal(sounds.size,123);assert.equal(Object.keys(FORMAL_AUDIO_MAP).length,296);
assert.equal(Object.values(FORMAL_AUDIO_MAP).reduce((n,r)=>n+r.segments.length,0),829);
const req=new Set();
const mapIds=new Set();
for(const [id,row] of Object.entries(FORMAL_AUDIO_MAP)){
 for(const [rid,role,ids] of [...row.cast,...row.segments.flatMap(x=>x[3]),...row.sequence.flatMap(x=>x[1])]){
  req.add(rid);for(const s of ids){assert.ok(sounds.has(s),id+' '+s);mapIds.add(s)}
 }
}
for(const [rid,ids] of Object.entries(GLOBAL_AUDIO_MAP)){req.add(rid);for(const s of ids){assert.ok(sounds.has(s));mapIds.add(s)}}
assert.equal(req.size,369);
for(const s of sounds.values()){
 const b=fs.readFileSync(new URL('../../'+s.path,import.meta.url));assert.equal(b.length,s.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),s.sha256)
}
const cues=(effectId,type,extra={})=>mapFormalAudioEvent({effectId,type,...extra}).map(x=>x.id);
assert.ok(cues('01A-I','cast').includes('P-S14-a'));
assert.deepEqual(cues('01A-I','segment',{segmentIndex:0}),['P-S01-b']);
assert.deepEqual(cues('01A-I','hit',{segmentIndex:0,amount:1}),['P-S02-b']);
assert.deepEqual(cues('01A-I','hit',{segmentIndex:0,amount:0}),[]);
assert.deepEqual(cues('01A-I','hit',{segmentIndex:0,amount:1,accepted:false}),[]);
assert.deepEqual(cues('07B-IV','control',{accepted:false,reason:'immune'}),['G06']);
assert.deepEqual(cues('07B-IV','control',{accepted:false,reason:'not-applicable'}),[]);
assert.ok(cues('12A-I','control',{accepted:true,segmentIndex:0}).includes('AV-ROOT-RISE'));
assert.deepEqual(cues('09A-IV','segment',{segmentIndex:0}),[]);
assert.deepEqual(cues('09A-IV','heal',{segmentIndex:1,amount:0}),[]);
assert.ok(cues('09A-IV','heal',{segmentIndex:1,amount:2}).includes('S17-b'));
assert.ok(cues('18A-IV','spawn',{actor:{kind:'summon'}}).includes('AV-ROCK-DROP'));
assert.ok(cues('35A-I','spawn',{actor:{kind:'decoy'}}).includes('AV-PAPER-OPEN'));
assert.deepEqual(cues('14B-IV','summonEnd',{normalEnd:true}),['AV-PLUSH-HAMMER']);
assert.ok(!cues('14B-IV','summonEnd',{normalEnd:false}).includes('AV-PLUSH-HAMMER'));
assert.ok(cues('10A-IV','segment',{segmentIndex:6}).includes('AV-BEAST-EXIT'));
assert.ok(!cues('10A-IV','segment',{segmentIndex:6}).includes('AV-BEAST-BITE'));
assert.ok(cues('10A-IV','hit',{segmentIndex:6,amount:1}).includes('AV-BEAST-BITE')); 
assert.deepEqual(cues('18A-IV','spawn',{actor:{kind:'enemy'}}),[]);
assert.deepEqual(cues('11A-III','segment',{kind:'dotTransfer',segmentIndex:3}).includes('AV-SPORE-TRANSFER'),true);
assert.deepEqual(cues('11D','hit',{amount:2}),['S09-b']);
assert.deepEqual(cues('11D','hit',{amount:0}),[]);
assert.deepEqual(cues(undefined,'death',{targetKind:'boss',targetTeam:'enemy'}),['AV-BOSS-DEATH']);
assert.deepEqual(cues(undefined,'death',{targetKind:'summon',targetTeam:'enemy'}),[]);
assert.deepEqual(cues(undefined,'cast',{family:'B'}),['AV-CLOTH-WHIP']);
assert.deepEqual(movementCues({kind:'enemy',sizeClass:'small',t:1,from:{x:0,y:0},to:{x:.001,y:0}}).map(c=>c.id),['AV-STEP-LIGHT']);
assert.deepEqual(movementCues({kind:'enemy',t:1,from:{x:0,y:0},to:{x:.2,y:0}}),[]);
let checked=0,nonempty=0;
for(const [id,row] of Object.entries(FORMAL_AUDIO_MAP)){
 const representative=[{type:'cast'},...row.segments.flatMap(([i,kind,family])=>[{type:'segment',kind,segmentIndex:i,family},{type:'hit',amount:2,kind,segmentIndex:i,family},{type:'heal',amount:2,kind,segmentIndex:i,family},{type:'control',accepted:true,kind,segmentIndex:i,family}]),...(id.endsWith('D')?[{type:'segment'},{type:'hit',amount:2},{type:'heal',amount:2},{type:'control',accepted:true}]:[])];
 for(const e of representative){checked++;const a=mapFormalAudioEvent({...e,effectId:id});if(a.length)nonempty++;for(const s of a)assert.ok(sounds.has(s.id),id+' '+s.id)}
}
console.log(JSON.stringify({effects:296,sourceSegments:829,requirements:369,sounds:123,sourceRefs:mapIds.size,structuralEventCases:checked,nonempty}));

const resolver=createFormalAudioResolver({limit:64});let checkedCache=0;
for(const [effectId,row] of Object.entries(FORMAL_AUDIO_MAP)){
 const es=[{type:'cast'},...row.segments.flatMap(([i,kind])=>[{type:'segment',kind,segmentIndex:i},{type:'hit',kind,segmentIndex:i,amount:3,targetKind:'enemy'},{type:'hit',kind,segmentIndex:i,amount:9,targetKind:'player',targetId:'player',hpAfter:10,maxHp:100,critical:true},{type:'heal',kind,segmentIndex:i,amount:2},{type:'control',kind,segmentIndex:i,accepted:true},{type:'control',kind,segmentIndex:i,accepted:false,reason:'immune'}])];
 for(const e of es){const x={...e,effectId};for(let i=0;i<2;i++){assert.deepEqual(resolver.resolve(x),mapFormalAudioEvent(x));checkedCache++;}}
}
assert.ok(resolver.getStats().size<=64);assert.ok(resolver.getStats().hits>0);resolver.clear();assert.equal(resolver.getStats().size,0);
console.log('PASS bounded memoized route vs direct mapper',checkedCache);
