import test from 'node:test';
import assert from 'node:assert/strict';
import {STORY_STEPS,storyStepIndexForScene,advanceStory} from '../../src/panorama/story-preview.mjs';
test('3 scenes, zero/single/dual NPC, explicit choices; only testing fixture',()=>{
 assert.equal(new Set(STORY_STEPS.map(s=>s.scene)).size,3);
 assert.deepEqual([...new Set(STORY_STEPS.map(s=>s.visible.length))],[0,1,2]);
 let index=0;index=advanceStory(index);assert.equal(index,1);index=advanceStory(index);assert.equal(index,2);
 assert.equal(advanceStory(index),index);assert.equal(advanceStory(index,'not-legal'),index);
 index=advanceStory(index,STORY_STEPS[index].choices[1]);assert.equal(index,3);
 assert.equal(storyStepIndexForScene('bg-01-03'),4);
 assert.equal(advanceStory(STORY_STEPS.length-1),STORY_STEPS.length-1);
});
