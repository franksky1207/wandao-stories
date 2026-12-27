import test from 'node:test';import assert from 'node:assert/strict';
import {profiles,getProfile,buildFixture,buildCombinedFixture,buildStressFixture} from './fixtures.mjs';
import {allSourceProfiles} from './all-profile-source.mjs';
import {design01to20} from './design-01-20.mjs';import {design21to40} from './design-21-40.mjs';
import {normalizeEvent,MOTIF_VOCABULARY} from './renderer.mjs';
import {buildFixture as repFixture,profiles as reps} from './profiles.mjs';
const official=profiles.filter(p=>p.category!=='system');
test('all 296 configured, no duplicate roster; skill 256 item 40 and 829 source segments',()=>{
 assert.equal(profiles.length,298);assert.equal(official.length,296);assert.equal(new Set(profiles.map(p=>p.id)).size,298);
 assert.equal(official.filter(p=>p.category==='skill').length,256);assert.equal(official.filter(p=>p.category==='item').length,40);
 assert.equal(official.reduce((s,p)=>s+p.segments.length,0),829);assert.equal(new Set(official.map(p=>p.school)).size,40);
 assert.equal(new Set([...design01to20,...design21to40].map(d=>d.id)).size,296);
});
test('source IDs, tier, caps, timing, event families, item guards exact; 16 responsibilities',()=>{
 const modules=new Set();for(const s of allSourceProfiles){const p=getProfile(s.id);for(const k of ['source','sourceID','numberSource','tier','guard','trigger','reference','segments','controlEffects','itemNumeric'])assert.deepEqual(p[k],s[k],s.id+' '+k);
 assert.equal(p.segmentCues.length,s.segments.length);assert.ok(MOTIF_VOCABULARY[p.motifKind],s.id);for(const cue of p.segmentCues)assert.ok(MOTIF_VOCABULARY[cue.motifKind],s.id+' '+cue.motifKind);for(let k of p.moduleIds)modules.add(k);for(let k of p.optionalModuleIds)modules.add(k);
 assert.ok(p.tierCue&&p.description&&p.fixtureNote&&p.motifKind&&p.style&&p.palette?.length);assert.ok(p.supportedVariants.includes('default'));assert.ok(p.supportedTeams.includes('player'));}
 assert.equal(modules.size,16);
});
test('Every supported branch and team normalizes through actual renderer event contract; refs legal and time sorted',()=>{
 let count=0;for(const p of profiles)for(const variant of p.supportedVariants)for(const team of p.supportedTeams){
 const f=buildFixture(p.id,{variant,team});count++;assert.ok(f.synthetic&&f.duration>0&&f.events.length&&f.fixtureNote);let previous=-1;let actors=new Set(f.scene.actors.map(a=>a.id));
 for(let raw of f.events){const e=normalizeEvent(raw);assert.ok(e.t>=previous&&e.t<=f.duration,p.id);previous=e.t;assert.ok(e.module.match(/^V(0[1-9]|1[0-6])$/));
 if(e.type==='spawn'&&e.actor)actors.add(e.actor.id);if(e.targetId)assert.ok(actors.has(e.targetId),p.id+' target '+e.targetId);
 if(e.type==='segment')assert.ok(e.geometry);if(raw.segmentIndex!=null)assert.ok(p.segments[raw.segmentIndex],p.id+' invalid segment');
 }
 }assert.ok(count>=298);
});
test('conditional cues are not extra cast, hit, heal, damage, spawn or authority geometry; every source segment represented',()=>{
 for(const p of official.filter(p=>p.previewKind!=='representative')){
 const f=buildFixture(p.id);for(let e of f.events){assert.ok(!['hit','control','move','death'].includes(e.type),p.id);if(e.type==='heal'){assert.ok(p.segments[e.segmentIndex].eventFamily==='heal'&&e.syntheticAmount&&e.previewOnly&&e.hpAfter<=1000);}else{assert.equal(e.amount,undefined);}if(['spawn','summonEnd'].includes(e.type))assert.ok(p.summonConfig&&e.previewOnly);
 if(e.cueOnly){assert.equal(e.type,'cast');assert.equal(e.previewOnly,true);assert.equal(e.geometry,undefined);assert.equal(e.segmentIndex,undefined);}
 if(e.type==='segment')assert.equal(e.previewOnly,true);
 }
 for(let s of p.segments){const e=f.events.find(e=>e.segmentIndex===s.index||e.candidateSegmentIndex===s.index);assert.ok(e,p.id+' '+s.index);assert.equal(e.t,s.delaySeconds);assert.equal(e.family??e.candidateFamily,s.eventFamily);assert.equal(e.targetCap??e.candidateTargetCap,s.targetCap);}
 }
});
test('4A high-precision events pass through without changing event semantics',()=>{
 for(const p of reps){assert.deepEqual(buildFixture(p.id).events,repFixture(p.id).events);assert.deepEqual(buildFixture(p.id).scene,repFixture(p.id).scene);}
});
test('combined and stress ID remap and bounded spectators; unsupported options are explicitly defaulted',()=>{
 const f=buildCombinedFixture(['40A-IV','40A-IV','35A-IV','35A-IV','03D','24D']);assert.equal(f.scene.actors.length,new Set(f.scene.actors.map(a=>a.id)).size);const instances=f.events.filter(e=>e.persistent&&e.instanceId).map(e=>e.instanceId);assert.equal(instances.length,new Set(instances).size);
 for(let e of f.events)normalizeEvent(e);assert.ok(buildFixture('24D',{team:'enemy',variant:'boss'}).fixtureNote.includes('不支援'));
 assert.equal(buildStressFixture({density:145}).scene.actors.length,145);
});
