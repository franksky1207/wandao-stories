import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const root=process.argv[2]??'/tmp/wandao-skill',out=process.argv[3]??path.dirname(new URL(import.meta.url).pathname);
const imp=p=>import(pathToFileURL(path.join(root,p)));
const {quizThemes}=await imp('src/interaction/quiz/batch1-quiz.mjs');
const {createQuizPrototype,QUIZ_RULES}=await imp('src/interaction/shared/prototypes.mjs');
const {validateTaskQuizBank,narrativeFromData}=await imp('src/tasks/domain.mjs');
const comb=(n,k)=>k<0||k>n?0:Array.from({length:k},(_,i)=>(n-i)/(i+1)).reduce((a,b)=>a*b,1);
const ppass=(n,p,cut)=>Array.from({length:n-cut+1},(_,i)=>comb(n,cut+i)*p**(cut+i)*(1-p)**(n-cut-i)).reduce((a,b)=>a+b,0);
const hyper=(N,K,n,cut)=>Array.from({length:n-cut+1},(_,i)=>comb(K,cut+i)*comb(N-K,n-cut-i)/comb(N,n)).reduce((a,b)=>a+b,0);
let reports=[];
for(const t of quizThemes){const N=t.bank.length, counts=[0,0,0,0];for(const q of t.bank)counts[q.correctIndex]++;
const longer=q=>q.options[q.correctIndex].length>Math.max(...q.options.filter((_,i)=>i!==q.correctIndex).map(x=>x.length));
reports.push({academy:t.academyId,count:N,optionPositionCounts:counts,constantAnswerPassProbability:counts.map(K=>hyper(N,K,10,6)),strictLongestCorrect:t.bank.filter(longer).length,lengths:t.bank.map(q=>({id:q.id,prompt:[...q.prompt].length,options:q.options.map(x=>[...x].length),diagram:q.diagram?.type??null})),diagramCount:t.bank.filter(q=>q.diagram).length});}
const b=structuredClone(quizThemes[0].bank),meta={id:'u2-isolated-audit',revision:1,academyId:'01',isolated:true,questions:b};
const trials=[];
function trial(label,edit){const v=structuredClone(meta);edit(v);let result,err;try{validateTaskQuizBank(v,'01',{isolated:true});result='accepted'}catch(e){result='rejected';err=e.message}trials.push({label,result,error:err});}
trial('原樣例 bank',()=>{});
trial('相同選項字串',v=>v.questions[0].options=['12','12','13','14']);
trial('NFKC等價數字選項（僅突變探針）',v=>v.questions[0].options=['12','１２','13','14']);
trial('分數等價選項（僅突變探針）',v=>v.questions[0].options=['1/2','2/4','3/4','1/3']);
trial('生命週期重複題ID',v=>v.questions[1].id=v.questions[0].id);
trial('同內容改選項順序、題ID另設',v=>{v.questions[1]={...structuredClone(v.questions[0]),id:v.questions[1].id,options:[...v.questions[0].options].reverse()};});
trial('同內容只改標點（既有題衍伸突變）',v=>{v.questions[1]={...structuredClone(v.questions[0]),id:v.questions[1].id,prompt:v.questions[0].prompt+'。'};});
trial('圖示不支援類型',v=>v.questions[0].diagram={type:'arbitrary'});
const base=quizThemes[0].bank[0],q=structuredClone(base);
const logic={};
for(const [name,seed] of [['same-order',.999],['other-order',0]]){const p=createQuizPrototype(b,()=>seed),s=p.initial();logic[name]={ids:s.questions.map(x=>x.id),firstOptionsUnchanged:s.questions.every(x=>JSON.stringify(x.options)===JSON.stringify(b.find(y=>y.id===x.id).options))};}
// exact upper-level hypothetical variance: not difficulty estimates.
const model=[.25,.4,.5,.6,.7,.8].map(p=>({perIndependentQuestionSuccess:p,pass:ppass(10,p,6),threeRetriesUntilPass:1-(1-ppass(10,p,6))**4}));
const result={label:'read-only existing fixtures (not formal question quality)',rules:QUIZ_RULES,reports,trialInterpretation:'acceptance proves schema structure only, not factual uniqueness or correctness',trials,logic,model};
fs.writeFileSync(path.join(out,'evidence/quiz-audit.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({reports:reports.map(({lengths,...rest})=>rest),trials,model,logic},null,2));
