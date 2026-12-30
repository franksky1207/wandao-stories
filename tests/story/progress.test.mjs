import assert from 'node:assert/strict';
import test from 'node:test';
import {createStoryProgress} from '../../src/story/progress.mjs';

const fixture=(id,academyId,route)=>({id,title:`測試${id}`,academyId,intro:'隔離資料',levels:route.map((a,i)=>({id:`${id}-${i+1}`,academyId:a,type:['N','Q','C'][i%3],metadata:{fixture:true}}))});
const route40=Array.from({length:40},(_,i)=>String(i+1).padStart(2,'0'));
const A=fixture('a','01',route40), B=fixture('b','02',['02','01','03']), C=fixture('c','01',['01','03']);
const state=(initial={})=>createStoryProgress({stories:[A,B,C],initial});
const complete=(s,id)=>{const a=s.enter(id); assert.ok(a); const r=s.succeed(a.token); assert.ok(r?.ok); return r;};

 test('Sunday confirmation is the sole way to open a week; no preview progresses time',()=>{
   const s=state(); assert.equal(s.snapshot().week,0); assert.equal(s.snapshot().day,7);
   assert.equal(s.enter('a'),null); assert.ok(s.snapshot().canStartStoryWeek);
   assert.ok(s.startWeek()); assert.equal(s.startWeek(),false);
   assert.equal(s.snapshot().week,1); assert.equal(s.snapshot().day,1); assert.equal(s.snapshot().dayRemaining,5);
 });
 test('single legal next level and independently ordered story choices; entry counts as started even when no level completed',()=>{
   const s=state();s.startWeek();
   assert.deepEqual(s.choices().newStories.map(x=>x.story.id),['a','c','b']);
   const a=s.enter('a');assert.equal(a.index,0);assert.equal(a.story.length,40);assert.equal('levels' in a.story,false);
   assert.equal(s.enter('b'),null);
   assert.ok(s.abandon(a.token));assert.equal(s.snapshot().completed.a,0);
   assert.deepEqual(s.choices().continue.map(x=>x.story.id),['a']);
   assert.deepEqual(s.choices().local.map(x=>x.story.id),['a','c']);
   const retry=s.enter('a');assert.equal(retry.level.id,a.level.id);assert.notEqual(retry.token,a.token);
   assert.ok(s.succeed(retry.token)); assert.equal(s.nextLevel('a').level.id,'a-2');
   assert.deepEqual(s.choices().local.map(x=>x.story.id),['c']);
 });
 test('local academy is the next level location, not the owning story academy; after success exclude same story; no legal local returns empty',()=>{
   const s=state({phase:'story',completed:{a:1,b:1},weekSuccesses:0});
   assert.deepEqual(s.choices({academyId:'01'}).local.map(x=>x.story.id),['b','c']);
   complete(s,'b');assert.equal(s.snapshot().last.academyId,'01');
   assert.deepEqual(s.choices().local.map(x=>x.story.id),['c']);
   assert.deepEqual(s.choices({academyId:'99'}).local,[]);
   complete(s,'c');complete(s,'c');assert.equal(s.nextLevel('c'),null);assert.equal(s.enter('c'),null);
 });
 test('failure, retry, abandonment and stale callback cannot charge progress; active challenge reset issues new attempt',()=>{
   const s=state();s.startWeek(); const a=s.enter('a');
   assert.equal(s.fail('wrong'),false);assert.equal(s.fail(a.token),true);assert.equal(s.fail(a.token),false);
   assert.equal(s.succeed(a.token),null);assert.equal(s.skip(a.token),null);
   const b=s.retry(a.token);assert.ok(b);assert.equal(b.level.id,a.level.id);assert.notEqual(b.token,a.token);
   const c=s.retry(b.token);assert.equal(s.succeed(b.token),null);assert.equal(s.abandon(b.token),null);assert.ok(c);
   assert.equal(s.snapshot().finished,0);assert.equal(s.snapshot().weekSuccesses,0);
   assert.ok(s.abandon(c.token));assert.equal(s.succeed(c.token),null);assert.equal(s.retry(c.token),null);
   assert.equal(s.snapshot().weekSuccesses,0);
   const d=s.enter('a');assert.ok(s.succeed(d.token));assert.equal(s.succeed(d.token),null);
   assert.equal(s.snapshot().completed.a,1);assert.equal(s.snapshot().weekSuccesses,1);
 });
 test('exact fifth success advances a day; exact thirtieth ends the week without starting a new one',()=>{
   const s=state({phase:'story',week:4,completed:{a:24},weekSuccesses:4});
   const daily=complete(s,'a');assert.equal(daily.endedDay,true);assert.equal(daily.endedWeek,false);assert.equal(s.snapshot().day,2);assert.equal(s.snapshot().daySuccesses,0);
   const t=state({phase:'story',week:9,completed:{a:29,b:2},weekSuccesses:29});
   const weekly=complete(t,'a');assert.equal(weekly.endedWeek,true);assert.equal(t.snapshot().day,7);assert.equal(t.snapshot().week,9);assert.equal(t.snapshot().weekSuccesses,30);
   assert.equal(t.enter('a'),null);assert.ok(t.startWeek());assert.equal(t.snapshot().week,10);assert.equal(t.snapshot().day,1);assert.equal(t.snapshot().weekSuccesses,0);
 });
 test('all-school last level auto Sunday even below quota; no story week afterwards',()=>{
   const s=state({phase:'story',week:4,completed:{a:40,b:3,c:1},weekSuccesses:3});
   const r=complete(s,'c');assert.ok(r.endedWeek&&r.endedStory);assert.equal(s.snapshot().remainingTotal,0);assert.equal(s.snapshot().weekSuccesses,4);
   assert.equal(s.snapshot().day,7);assert.equal(s.snapshot().canStartStoryWeek,false);assert.equal(s.startWeek(),false);assert.equal(s.enter('a'),null);
 });
 test('paused story preserves original date, weekly quota and local context, gates exactly six halls; no new week or review',()=>{
   const s=state({phase:'story',week:4,completed:{a:40,b:1},weekSuccesses:2});
   const a=s.enter('b');assert.equal(s.pause(),false);s.abandon(a.token);
   const before=s.snapshot();assert.ok(s.pause());assert.equal(s.pause(),false);
   for(const id of ['activity','workshop','shop','library','arcade','residence'])assert.equal(s.canEnterHall(id),true,id);
   for(const id of ['battle','contest','unknown'])assert.equal(s.canEnterHall(id),false,id);
   assert.equal(s.startWeek(),false);assert.equal(s.enterReview('a'),null);assert.equal(s.enter('b'),null);
   assert.ok(s.resume());assert.equal(s.resume(),false);assert.deepEqual(s.snapshot(),before);
   assert.equal(s.enter('b').level.id,a.level.id);
 });
 test('review requires complete 40 and Sunday; starts from 1, skip failure/quiz/challenge/narrative; leave discards replay-only state',()=>{
   const s=state({phase:'sunday',week:3,completed:{a:40,b:3}});
   const before=s.snapshot(); assert.equal(s.choices().review.length,1);assert.equal(s.enterReview('b'),null);
   const a=s.enterReview('a');assert.equal(a.index,0); assert.equal(a.mode,'review');
   assert.equal(s.startWeek(),false);assert.equal(s.enter('c'),null);assert.equal(s.abandon(a.token),null);
   assert.ok(s.fail(a.token));assert.equal(s.succeed(a.token),null);
   const p=s.skip(a.token);assert.ok(p.skipped);assert.equal(p.next.index,1);assert.equal(p.next.level.type,'Q');assert.equal(s.skip(a.token),null);
   const q=s.succeed(p.next.token);assert.equal(q.next.level.type,'C');
   assert.ok(s.skip(q.next.token));assert.ok(s.leaveReview());assert.deepEqual(s.snapshot(),before);
   assert.equal(s.enterReview('a').index,0);assert.ok(s.leaveReview());assert.deepEqual(s.snapshot(),before);
 });
 test('review completion auto returns to formal Sunday with no state differences, no stale callback',()=>{
   const s=state({phase:'sunday',completed:{a:40}}),before=s.snapshot();let a=s.enterReview('a');
   for(let i=0;i<40;i++){
     assert.equal(a.index,i);const r=i%2?s.succeed(a.token):s.skip(a.token);assert.equal(r.endedReview,i===39);assert.equal(s.succeed(a.token),null);a=r.next;
   }
   assert.equal(a,null);assert.deepEqual(s.snapshot(),before);assert.equal(s.leaveReview(),false);assert.equal(s.canEnterHall('contest'),true);
 });
 test('defensive clones protect state and input; invalid fixture data rejected',()=>{
   const source=fixture('x','01',['01','02']);const s=createStoryProgress({stories:[source]});source.levels[0].metadata.fixture=false;s.startWeek();
   const a=s.enter('x');a.level.metadata.fixture=false; a.token='tampered';assert.ok(s.snapshot().active.level.metadata.fixture);
   const snapshot=s.snapshot();snapshot.completed.x=99;assert.equal(s.snapshot().completed.x,0);
   assert.throws(()=>createStoryProgress({stories:[source,source]}));
   assert.throws(()=>createStoryProgress({stories:[source],initial:{completed:{x:3}}}));
   assert.throws(()=>createStoryProgress({stories:[source],initial:{phase:'story',weekSuccesses:1}}));
   assert.throws(()=>createStoryProgress({stories:[source],initial:{completed:{missing:0}}}));
 });
