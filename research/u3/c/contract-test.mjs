import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';import assert from 'node:assert/strict';
import {validateRichBank,canonicalValue,projectQuestion,validateProgram,narrativePrototypeFromProgram,projectChronicles} from './content-contract.mjs';
import {richSpecimens,storyProgram} from './fixtures.mjs';
import {withQuestionReadiness} from './ready-session.mjs';
const root=process.env.WANDAO_ROOT||'/tmp/wandao-skill',dir=path.dirname(new URL(import.meta.url).pathname);
const imp=p=>import(pathToFileURL(path.join(root,p)));
const {quizThemes}=await imp('src/interaction/quiz/batch1-quiz.mjs');
const {STORY_FIXTURES}=await imp('src/story/fixtures.mjs');
const {normalizeStoryCatalog,validateStoryStep}=await imp('src/story/scene-view.mjs');
const {createQuizPrototype}=await imp('src/interaction/shared/prototypes.mjs');
const catalog=normalizeStoryCatalog({scenes:JSON.parse(fs.readFileSync(path.join(root,'assets/backgrounds/scene-index.json'))).scenes,characters:JSON.parse(fs.readFileSync(path.join(root,'assets/characters/npc-index.json'))).characters});
const images=new Set([...catalog.scenes.values()].map(q=>q.path));
const bank=richSpecimens(quizThemes[0].bank),program=storyProgram(STORY_FIXTURES[0].levels[0].steps),result={label:'research fixtures only; author gates, not production data',cases:[],math:[],shuffle:{},fixed:{},sampling:{},story:[],chronicles:[]};
const attempt=(name,expected,fn)=>{let pass=true,reason=null,val;try{val=fn()}catch(e){pass=false;reason=e.message}result.cases.push({name,expected,actual:pass?'accept':'reject',reason,val});assert.equal(pass,expected==='accept',name+': '+reason)};
const edit=(obj,cb)=>{const x=structuredClone(obj);cb(x);return x};
attempt('isolated rich bank','accept',()=>validateRichBank(bank,images));
const mutations=[
 ['unknown asset',x=>x[12].stem[1].asset='assets/backgrounds/01/unknown.webp'],
 ['path traversal',x=>x[12].stem[1].asset='assets/backgrounds/../unknown.webp'],
 ['image alt empty',x=>x[12].stem[1].alt=''],
 ['arbitrary html or SVG block',x=>x[0].stem.push({kind:'svg',html:'<script>bad()</script>'})],
 ['positive geometry required',x=>x[0].stem[1].h=0],
 ['chart duplicate category',x=>x[10].stem[1].bars[1].label=x[10].stem[1].bars[0].label],
 ['fraction denominator zero',x=>x[1].stem[0].d=0],
 ['fixed order missing justification',x=>delete x[1].fixedReason],
 ['duplicate option identity',x=>x[0].options[0].id=x[0].options[1].id],
 ['correctId absent',x=>x[0].correctId='missing'],
 ['duplicate equivalent fraction',x=>{x[7].options[0].blocks=[{kind:'fraction',n:1,d:2}];x[7].options[1].blocks=[{kind:'fraction',n:2,d:4}];}],
 ['numeric width equivalent',x=>{x[4].options[0].blocks=[{kind:'text',text:'６'}];x[4].options[1].blocks=[{kind:'text',text:'6'}];}],
 ['different ID shuffled duplicate',x=>x.push({...x[0],id:'duplicate',options:[...x[0].options].reverse()})],
 ['punctuation variant duplicate',x=>x.push({...x[0],id:'duplicate',stem:[{...x[0].stem[0],text:x[0].stem[0].text.replace(/？/,'?')},x[0].stem[1]]})],
 ['same image with alternate caption',x=>{x[12].options[1].blocks[0].asset=x[12].options[0].blocks[0].asset;}],
 ['formal count cannot admit isolation',x=>validateRichBank(x,images,{formal:true})]
];
for(const [name,cb]of mutations)attempt(name,'reject',()=>validateRichBank(edit(bank,cb),images));
const independent=[()=>Math.hypot(12,5),()=>3/4*100,()=>Math.hypot(6,8),()=>15+4,()=>(15-3)/2,()=>[9,21,25,29].find(x=>Array.from({length:Math.floor(Math.sqrt(x))-1},(_,i)=>i+2).every(y=>x%y)),()=>7*2,()=>2/5,()=>2**4,()=>-3+7,()=>[10,20,30].reduce((a,b)=>a+b)/3,()=>6];
for(const [i,q]of quizThemes[0].bank.entries()){
 const target=independent[i]();let matches;
 if(i===0)matches=q.options.map((o,j)=>o.includes('13公分')&&target===13?j:-1).filter(j=>j>=0);
 else if(i===7)matches=q.options.map((o,j)=>{const [a,b]=o.split('/').map(Number);return a/b===target?j:-1}).filter(j=>j>=0);
 else matches=q.options.map((o,j)=>Number(o.replace('%','').replace('−','-'))===target?j:-1).filter(j=>j>=0);
 result.math.push({id:q.id,independentValue:target,matches,authorIndex:q.correctIndex,agreement:matches.length===1&&matches[0]===q.correctIndex});assert.equal(matches.length,1);assert.equal(matches[0],q.correctIndex);
}
const perms=new Set(),positions=[0,0,0,0];
for(let a=0;a<4;a++)for(let b=0;b<3;b++)for(let c=0;c<2;c++){
 let r=[(a+.5)/4,(b+.5)/3,(c+.5)/2],q=projectQuestion(bank[0],()=>r.shift());perms.add(q.options.join(','));positions[q.correctIndex]++;assert.equal(q.options[q.correctIndex],bank[0].correctId);
}
result.shuffle={permutations:perms.size,positivePositions:positions,cases:24};assert.deepEqual(positions,[6,6,6,6]);
const fixed=bank.filter(q=>q.order==='fixed');result.fixed={count:fixed.length,positions:[0,0,0,0].map((_,i)=>fixed.filter(q=>q.options[i].id===q.correctId).length),fixtureOnly:true};for(const q of fixed)assert.deepEqual(projectQuestion(q,()=>{throw Error('fixed must not call rng')}).options,q.options.map(o=>o.id));
const abstract=Array.from({length:300},(_,i)=>({id:'abstract-'+i,prompt:'abstract '+i,options:['a','b','c','d'],correctIndex:i%4,explanation:'abstract sampling identity, NOT candidate content'}));let seed=123456789;
const rng=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/2**32};
const sampleProto=createQuizPrototype(abstract,rng),counts=new Array(300).fill(0);for(let i=0;i<10000;i++){const qs=sampleProto.initial().questions;assert.equal(qs.length,10);assert.equal(new Set(qs.map(q=>q.id)).size,10);for(const q of qs)counts[Number(q.id.split('-')[1])]++}
result.sampling={simulatedRounds:10000,distinctEach:10,universe:300,min:Math.min(...counts),max:Math.max(...counts),mean:counts.reduce((a,b)=>a+b)/300,chiSquared:counts.reduce((a,b)=>a+(b-100000/300)**2/(100000/300),0),counts};
attempt('valid finite narrative','accept',()=>validateProgram(program,catalog,validateStoryStep));
const badPrograms=[
 ['entry mismatch',x=>x.entranceSceneId='bg-02-01'],
 ['unregistered scene',x=>x.beats[4].sceneId='bg-99-99'],
 ['third visible NPC',x=>x.beats[2].npcIds.push('npc-02-01')],
 ['speaker does not exist',x=>x.beats[2].speakerId='npc-02-01'],
 ['arbitrary script or goto',x=>x.beats[1].goto='beat0'],
 ['nested branch',x=>x.beats[3].choices[0].response.choices=x.beats[3].choices],
 ['branch reward',x=>x.beats[3].choices[0].response.reward='gold'],
 ['duplicate beat',x=>x.beats[4].id=x.beats[2].id],
 ['unknown animation or music cue',x=>x.beats[4].cue='externalMusic'],
 ['missing response',x=>delete x.beats[3].choices[0].response],
];
for(const [name,cb]of badPrograms)attempt(name,'reject',()=>validateProgram(edit(program,cb),catalog,validateStoryStep));
for(const branch of [0,1]){
 const p=narrativePrototypeFromProgram(program);let s={...p.initial(),status:'active'},trace=[s.beat.id];
 while(s.index<3){s=p.reduce(s,{type:'next',beatId:s.beat.id});trace.push(s.beat.id)}
 assert.equal(p.reduce(s,{type:'next',beatId:s.beat.id}),s);
 const earlier=s;s=p.reduce(s,{type:'choice',choiceId:program.beats[3].choices[branch].id,beatId:s.beat.id});trace.push(s.beat.id);assert.equal(p.reduce(s,{type:'choice',choiceId:program.beats[3].choices[1-branch].id,beatId:earlier.beat.id}),s);
 s=p.reduce(s,{type:'next',beatId:s.beat.id});trace.push(s.beat.id);assert.equal(s.result,null);
 s=p.reduce(s,{type:'next',beatId:s.beat.id});assert.deepEqual(s.result,{success:true});result.story.push({branch,trace,outcome:s.result});
}
// Chronicle metadata is a test-only reference model; no secret body in result.
const chapters=[{id:'chapter-a',title:'隔離章目A',academyIds:['01','02'],category:'test',unlockAll:['receipt-1','receipt-2'],bodyRef:'known-a'},{id:'chapter-b',title:'未揭露測資B',academyIds:['02'],category:'test',unlockAll:['receipt-3'],bodyRef:'secret-b'}];
for(const ids of [[],['receipt-1'],['receipt-1','receipt-2'],['receipt-1','receipt-2','receipt-3']]){
 const projected=projectChronicles(chapters,new Set(ids));result.chronicles.push({receipts:ids,projection:projected});if(!ids.includes('receipt-3'))assert(!JSON.stringify(projected).includes('secret-b'));if(ids.includes('receipt-2')){assert(projected.academies['01'].includes('chapter-a'));assert(projected.academies['02'].includes('chapter-a'));assert.equal(projected.chapters.filter(x=>x.id==='chapter-a').length,1);}
}
fs.writeFileSync(path.join(dir,'evidence/contract-results.json'),JSON.stringify(result,null,2));console.log({cases:result.cases.length,math:result.math.length,shuffle:result.shuffle,sampling:{min:result.sampling.min,max:result.sampling.max,chiSquared:result.sampling.chiSquared},story:result.story.length,chronicles:result.chronicles.length});
