import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {games,verifySourceStatus} from '../../src/interaction/registry.mjs';
import {resolveLevel} from '../../src/story/level-adapter.mjs';
import {getQuizTheme} from '../../src/interaction/quiz/batch1-quiz.mjs';

const roster=JSON.parse(readFileSync(new URL('../../src/interaction/catalogue.json',import.meta.url),'utf8'));
test('10B resolves all 70 challenge cores, 158 versions and 310 exact representative pairs',()=>{
 const coverage=verifySourceStatus(roster), actual=[];
 for(const g of games)for(const v of g.versions)for(const t of v.themes){
  const resolved=resolveLevel({kind:'challenge',versionId:v.id,academyId:t.academyId,gameplayId:g.id});
  assert.equal(resolved.game,g);assert.equal(resolved.version,v);assert.equal(resolved.theme,t);
  assert.equal(typeof resolved.guide.goal,'string');actual.push(v.id+':'+t.academyId);
 }
 assert.equal(coverage.coreCount,70);assert.equal(coverage.implementedVersions,158);
 assert.equal(coverage.versionAcademyPairs,310);assert.deepEqual(actual.sort(),coverage.versionPairs);
});
test('adapter fails closed on missing or mismatched IDs, has no narrative success shortcut',()=>{
 const g=games[0],v=g.versions[0],t=v.themes[0];
 assert.throws(()=>resolveLevel({kind:'challenge',versionId:v.id,academyId:t.academyId,gameplayId:'C99'}));
 assert.throws(()=>resolveLevel({kind:'challenge',versionId:'C99-1',academyId:'01'}));
 assert.throws(()=>resolveLevel({kind:'challenge',versionId:v.id,academyId:'00'}));
 assert.throws(()=>resolveLevel({kind:'narrative',academyId:'01'}));
 assert.throws(()=>resolveLevel({kind:'quiz',academyId:'03'}));
 assert.throws(()=>resolveLevel({kind:'quiz',academyId:'01',bank:[]}));
});
test('existing quiz fixtures and future bank use exact ten-different-question authority, not substitute',()=>{
 for(const id of ['01','02']){
  const resolved=resolveLevel({type:'Q',academyId:id,random:()=>0});
  assert.equal(resolved.fixture,true);
  let state={...resolved.prototype.initial(),status:'active'};
  assert.equal(state.remainingMs,10000);assert.equal(state.total,10);
  assert.equal(new Set(state.questions.map(q=>q.id)).size,10);
  assert(state.questions.every(q=>getQuizTheme(id).bank.some(b=>b.id===q.id)));
  for(let i=0;i<10;i++){
   const correct=i<6;
   state=resolved.prototype.reduce(state,{type:'answer',index:(state.question.correctIndex+(correct?0:1))%4});
   assert.equal(state.status,'active');assert.equal(state.review.correct,correct);
   state=resolved.prototype.reduce(state,{type:'next'});
  }
  assert.deepEqual(state.result,{success:true,correct:6,total:10});
 }
 const external=resolveLevel({kind:'quiz',academyId:'03',bank:getQuizTheme('01').bank});
 assert.equal(external.fixture,false);
});
