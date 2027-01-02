import assert from 'node:assert/strict';
import test from 'node:test';
import {freshPlayerState,migrateState,validateState,SCHEMA_VERSION} from '../../src/player-state/model.mjs';
import {npcPresentation,observeScene,observeDialogue,recordHelpSeen,canonicalDiscoveryIds} from '../../src/player-state/discovery.mjs';
import {parseExport,checksum,EXPORT_FORMAT} from '../../src/player-state/repository.mjs';
const old=()=>{const s=freshPlayerState(1800000000000);s.version=5;delete s.collections.discovered;delete s.settings.helpSeen;s.resources.gold=100;s.settings.exploreGender='female';return s;};
const receipt=(kind,result)=>({kind,fingerprint:'fixture',result:{timing:{kind:'advanced'},result}});
test('v5 migration preserves all other state and only trustworthy legal discoveries',()=>{
 const s=old(),r={a:receipt('world-enter-scene',{mapId:'academy-01',sceneId:'bg-01-02'}),b:receipt('world-enter-scene',{mapId:'academy-02',sceneId:'bg-01-03'}),c:receipt('world-interact-npc',{mode:'dialogue',npc:{id:'npc-01-01',mapId:'academy-01'},dialogue:'安好'}),d:receipt('world-interact-npc',{mode:'direct',npc:{id:'npc-01-02',mapId:'academy-01'},dialogue:'未顯示'})};
 const x=migrateState(s,r);assert.equal(x.version,SCHEMA_VERSION);assert.deepEqual(x.collections.discovered,{version:1,scenes:['bg-01-02'],characters:['npc-01-01']});assert.deepEqual(x.settings.helpSeen,{version:1,keys:[]});assert.equal(x.resources.gold,100);assert.equal(x.settings.exploreGender,'female');
 const {collections,settings,version,...data}=x,{collections:c0,settings:s0,version:v0,...d0}=s;assert.deepEqual(data,d0);assert.deepEqual(migrateState(x),x);
 const body={format:EXPORT_FORMAT,version:5,scope:'formal',payload:{state:s,receipts:r}};assert.deepEqual(parseExport({...body,checksum:checksum(body)},{expectedScope:'formal'}).state,x);assert.throws(()=>parseExport({...body,checksum:checksum(body)},{expectedScope:'isolated-test'}));
});
test('legitimate first events only, repeated set no-op, bounded key validation',()=>{
 const s=freshPlayerState();const scene={kind:'academy-scene',id:'bg-40-03'};
 assert.equal(canonicalDiscoveryIds('scenes').length,120);assert.equal(canonicalDiscoveryIds('characters').length,80);
 assert.equal(observeScene(s,scene),true);assert.equal(observeScene(s,scene),false);assert.equal(observeScene(s,{kind:'hall',id:'city-hall-home'}),false);
 const npc={id:'npc-40-02',mapId:'academy-40'};
 assert.equal(observeDialogue(s,npc,'activity','test'),false);assert.equal(observeDialogue(s,npc,'dialogue',''),false);
 assert.equal(observeDialogue(s,npc,'task-opening','開場'),true);assert.equal(observeDialogue(s,npc,'dialogue','開場'),false);
 assert.equal(recordHelpSeen(s,'resources'),true);assert.equal(recordHelpSeen(s,'resources'),false);assert.throws(()=>recordHelpSeen(s,'not-valid'));validateState(s);
 s.collections.discovered.characters.push('npc-40-02');assert.throws(()=>validateState(s));
});
test('single presentation decision keeps tracked direct activity from counting dialogue',()=>{
 const activity={type:'task-quiz',key:'q'},opening={type:'task-accept',key:'a'},item={type:'task-item',key:'i'},keyOf=a=>a.key;
 assert.equal(npcPresentation([activity,opening],'q',keyOf).kind,'activity');
 assert.equal(npcPresentation([activity,opening],'a',keyOf).kind,'task-opening');
 assert.equal(npcPresentation([activity,opening],'bogus',keyOf).kind,'dialogue');
 assert.equal(npcPresentation([opening]).kind,'task-opening');
 assert.equal(npcPresentation([item]).kind,'dialogue');
});
