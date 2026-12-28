import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createSession} from '../../src/interaction/shared/session.mjs';
import {quizThemes,makeThemeQuiz} from '../../src/interaction/quiz/batch1-quiz.mjs';
import {createQuizPrototype} from '../../src/interaction/shared/prototypes.mjs';
for(const theme of quizThemes) {
 test(theme.academyId+' bank valid, distinct 10, 5 fail/6 success, first-answer lock',()=>{
  assert.equal(theme.bank.length,12);assert.ok(theme.bank.some(q=>q.diagram));assert.ok(theme.bank.some(q=>q.prompt.length>32));
  for(const target of [5,6]){
   let time=0;const host=createSession({prototype:makeThemeQuiz(theme.academyId,()=>.5),now:()=>time,setIntervalFn:()=>0,clearIntervalFn:()=>{}});
   host.start();const ids=new Set();
   for(let i=0;i<10;i++){const s=host.getState();ids.add(s.question.id);assert.equal(s.remainingMs,10000);assert.equal(host.dispatch({type:'answer',index:i<target?s.question.correctIndex:(s.question.correctIndex+1)%4,expectedIndex:i,sessionId:s.sessionId}),true);
    assert.equal(host.dispatch({type:'answer',index:s.question.correctIndex,expectedIndex:i}),false);
    time+=50000;assert.equal(host.getState().review.correct,i<target);
    if(i<9)assert.equal(host.getState().status,'active');host.dispatch({type:'next',expectedIndex:i});
   }
   assert.equal(ids.size,10);assert.equal(host.getState().result.correct,target);assert.equal(host.getState().result.success,target===6);host.reset();assert.equal(host.getState().answers.length,0);host.leave();
  }
 });
 test(theme.academyId+' exact deadline and stale answer guard',()=>{
  let time=0;const host=createSession({prototype:makeThemeQuiz(theme.academyId,()=>.2),now:()=>time,setIntervalFn:()=>0,clearIntervalFn:()=>{}});host.start();const s=host.getState();time=10000;assert.equal(host.dispatch({type:'answer',index:s.question.correctIndex,expectedIndex:0}),false);assert.equal(host.getState().review.timeout,true);host.dispatch({type:'next',expectedIndex:0});assert.equal(host.dispatch({type:'answer',index:0,expectedIndex:0}),false);host.leave();
 });
}
test('duplicate IDs and invalid options rejected',()=>{assert.throws(()=>createQuizPrototype(Array(10).fill(quizThemes[0].bank[0])));assert.throws(()=>createQuizPrototype(quizThemes[0].bank.map((q,i)=>i? q:{...q,correctIndex:9})));});

test('正式共用問答拒絕空白、外觀重複選項及無效資料；題庫不由局內改寫',()=>{
 const bank=structuredClone(quizThemes[0].bank);
 for(const patch of [{id:'   '},{prompt:' '},{options:['甲',' 甲 ','乙','丙']},{options:['甲','乙','丙','  ']},{explanation:' '}])
  assert.throws(()=>createQuizPrototype(bank.map((q,i)=>i?q:{...q,...patch})));
 assert.throws(()=>createQuizPrototype([null,...bank.slice(1)]));
 const sparse=structuredClone(bank);delete sparse[0];assert.throws(()=>createQuizPrototype(sparse));
 const sparseOption=structuredClone(bank);delete sparseOption[0].options[2];assert.throws(()=>createQuizPrototype(sparseOption));
 const proto=createQuizPrototype(bank,()=>.51);
 bank[0].prompt='外部不當更改';bank[0].options[0]='外部改寫';
 const first=proto.initial();first.questions[0].prompt='局內改寫';
 assert.notEqual(proto.initial().questions[0].prompt,'局內改寫');
 assert.notEqual(proto.initial().questions.find(q=>q.id===bank[0].id)?.prompt,'外部不當更改');
});
