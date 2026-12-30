import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {normalizeStoryCatalog,validateStoryStep} from '../../src/story/scene-view.mjs';

const [scenes,npcs]=await Promise.all([
  readFile(new URL('../../assets/backgrounds/scene-index.json',import.meta.url),'utf8').then(JSON.parse),
  readFile(new URL('../../assets/characters/npc-index.json',import.meta.url),'utf8').then(JSON.parse)
]);
const catalog=normalizeStoryCatalog({scenes:scenes.scenes,characters:npcs.characters});
const base={sceneId:'bg-01-01',text:'這是隔離段落，不是正式故事。'};
test('uses full formal indexed scene and actor catalogs without manual list',()=>{
  assert.equal(catalog.scenes.size,120);assert.equal(catalog.characters.size,80);assert.equal(catalog.academyNames.size,40);
  for(const scene of catalog.scenes.values()){
    assert.ok(scene.panorama);assert.deepEqual(scene.panorama.yawRange,[-90,90]);assert.deepEqual(scene.panorama.pitchRange,[0,60]);
  }
});
test('accepts narrator, one/two actors, and cross-academy actor references',()=>{
  assert.equal(validateStoryStep(base,catalog).npcs.length,0);
  const one=validateStoryStep({...base,npcIds:['npc-01-01'],speakerId:'npc-01-01'},catalog);
  assert.equal(one.speaker.name,'洛芙（Loff）');
  const two=validateStoryStep({...base,npcIds:['npc-01-01','npc-02-02'],speakerId:'npc-02-02',choices:[{id:'a',label:'繼續'}]},catalog);
  assert.equal(two.npcs.length,2);assert.equal(two.speaker.id,'npc-02-02');assert.equal(two.choices[0].id,'a');
});
test('rejects missing or duplicated actors and hidden speakers',()=>{
  for(const invalid of [
    {...base,npcIds:['npc-01-01','npc-01-02','npc-02-01']},
    {...base,npcIds:['npc-01-01','npc-01-01']},
    {...base,npcIds:['npc-99-99']},
    {...base,npcIds:['npc-01-01'],speakerId:'npc-01-02'}
  ])assert.throws(()=>validateStoryStep(invalid,catalog));
});
test('rejects unindexed scenes, invalid text and nonunique choices',()=>{
  for(const invalid of [
    {...base,sceneId:'bg-41-01'},
    {...base,text:''},
    {...base,choices:[{id:'a',label:'一'},{id:'a',label:'二'}]},
    {...base,choices:[{id:'a',label:''}]}
  ])assert.throws(()=>validateStoryStep(invalid,catalog));
});
test('rejects path traversal, external image URLs and noncanonical panorama angle',()=>{
  const first=scenes.scenes[0],actor=npcs.characters[0];
  for(const invalid of [
    {scenes:[{...first,path:'assets/backgrounds/../private.webp'}],characters:[actor]},
    {scenes:[first],characters:[{...actor,path:'https://example.com/actor.webp'}]},
    {scenes:[{...first,panorama:{...first.panorama,pitchRange:[0,45]}}],characters:[actor]}
  ])assert.throws(()=>normalizeStoryCatalog(invalid));
});
