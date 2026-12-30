import test from 'node:test';
import assert from 'node:assert/strict';
import {createStoryProgress} from '../../src/story/progress.mjs';
import {STORY_FIXTURES,DEFAULT_STORY_INITIAL,STORY_PRESETS} from '../../src/story/fixtures.mjs';
import {getStorySession,setStorySession,cityStoryStatus,canEnterCityHall,queueStoryLaunch,consumeStoryLaunch,queueCityReturn,consumeCityReturn} from '../../src/story/city-bridge.mjs';
const halls=['activity','workshop','battle','contest','shop','library','arcade','residence'];
const setup=initial=>setStorySession(createStoryProgress({stories:STORY_FIXTURES,initial}));
const clean=()=>{setStorySession(null);consumeStoryLaunch();consumeCityReturn()};
test('standalone city works before linked session, request consumed once',()=>{
 clean();assert.equal(cityStoryStatus().active,false);assert.deepEqual(halls.filter(canEnterCityHall),halls);
 assert.equal(queueStoryLaunch('story'),true);assert.deepEqual(consumeStoryLaunch(),{mode:'story'});assert.equal(consumeStoryLaunch(),null);
 assert.equal(queueStoryLaunch('invalid'),false);assert.equal(canEnterCityHall('invalid'),false);
});
test('city-linked story progress survives handoff, only paused story permits six halls',()=>{
 clean();const p=setup(DEFAULT_STORY_INITIAL);assert.equal(getStorySession(),p);assert.equal(p.startWeek(),true);
 const before=p.snapshot();assert.equal(canEnterCityHall('activity'),false);assert.equal(queueStoryLaunch('review'),false);
 assert.equal(p.pause(),true);assert.deepEqual(halls.filter(canEnterCityHall),['activity','workshop','shop','library','arcade','residence']);
 assert.equal(queueCityReturn('activity'),true);assert.deepEqual(consumeCityReturn(),{hall:'activity'});assert.equal(consumeCityReturn(),null);
 assert.equal(queueStoryLaunch('story'),true);assert.deepEqual(consumeStoryLaunch(),{mode:'story'});assert.equal(p.resume(),true);assert.deepEqual(p.snapshot(),before);
});
test('archive return from completed story is isolated, Sunday guards restored',()=>{
 clean();const p=setup(DEFAULT_STORY_INITIAL);const before=p.snapshot();assert.equal(queueStoryLaunch('review'),true);assert.deepEqual(consumeStoryLaunch(),{mode:'review'});
 const attempt=p.enterReview('demo-review');assert.ok(attempt);assert.deepEqual(halls.filter(canEnterCityHall),[]);assert.ok(p.skip(attempt.token));assert.equal(p.leaveReview(),true);
 assert.deepEqual(p.snapshot(),before);assert.equal(queueCityReturn('library'),true);assert.deepEqual(consumeCityReturn(),{hall:'library'});assert.deepEqual(halls.filter(canEnterCityHall),halls);
});
test('when all sample levels complete, new story-week launch is not offered',()=>{
 clean();const p=setup(STORY_PRESETS.all);assert.equal(p.snapshot().remainingTotal,0);assert.equal(queueStoryLaunch('story'),false);assert.equal(queueStoryLaunch('review'),true);clean();
});
