/** M11 reconstruction; never imported by runtime. Usage: node tools/interaction/quality-p3-d-comparison.mjs /path/to/baseline-checkout (baseline src may be copied from the preceding commit). */
import {resolve} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {solveLamp} from './grid-witness.mjs';
import {enumerateSowGame} from './batch4b-b-witness.mjs';
import {codeStrategy,enactProbe} from './batch3-d-witness.mjs';
if(!process.argv[2])throw Error('Specify the read-only baseline checkout containing src/interaction/challenge');
const m=(dir,file)=>import(pathToFileURL(resolve(dir,'src/interaction/challenge',file+'.mjs')).href);
const B=resolve(process.argv[2]),A=fileURLToPath(new URL('../../',import.meta.url)),data=[];
for(const key of ['C14-1:22','C14-2:11']){
 const measure=async dir=>{const {getFixture}=await m(dir,'batch1-grid'),f=getFixture(key),r=solveLamp(f);return{geometry:[f.rows,f.cols],locked:f.locked,initial:f.initial,target:f.target,shortest:r.witness,solutions:r.solutions}};
 data.push({key,before:await measure(B),after:await measure(A)});
}
{
 const key='C19-1:06',measure=async dir=>{const {getFixture,trace,resolve}=await m(dir,'batch5a-c'),f=getFixture(key);let wins=0,loss=0,success=null,wrong=null,firstWin=new Set(),firstPopped=new Set();
 function rec(board,i,path,events){if(!board.some(b=>f.targets.includes(b.id))){wins++;firstWin.add(path[0]);if(!success)success={path,events};return;}if(i===f.supply.length){loss++;if(!wrong)wrong={path,events};return;}for(let a=-65;a<=65;a++){const t=trace(board,a),r=resolve(board,f.supply[i],t,i),e={angle:a,popped:r.popped.map(b=>b.id),dropped:r.dropped.map(b=>b.id),bounces:t.bounces,remaining:r.board.filter(b=>f.targets.includes(b.id)).map(b=>b.id)};if(!i&&e.popped.length)firstPopped.add(a);if(r.blocked){loss++;continue;}rec(r.board,i+1,[...path,a],[...events,e]);}}
 rec(f.board,0,[],[]);return{targets:f.targets.length,supply:f.supply,wins,loss,distinctWinningFirstAngles:firstWin.size,firstAnglesPop:firstPopped.size,success,wrong};};
 data.push({key,before:await measure(B),after:await measure(A)});
}
{
 const key='C27-1:08',measure=async dir=>{const {getMirrorFixture,traceAll}=await m(dir,'batch4a-d'),f=getMirrorFixture(key);let valid=[],shortest=Infinity,example;
 for(let z=0;z<2**f.mirrors.length;z++){const faces=Object.fromEntries(f.mirrors.map((v,i)=>[v.id,(z>>i)&1?'/':'\\']));if(traceAll(f,faces).success){const moves=f.mirrors.filter(v=>v.face!==faces[v.id]).map(v=>v.id);valid.push(moves);if(moves.length<shortest){shortest=moves.length;example=moves}}}
 return{board:[f.rows,f.cols],mirrors:f.mirrors.length,configurations:2**f.mirrors.length,valid:valid.length,shortest,example}};
 data.push({key,before:await measure(B),after:await measure(A)});
}
{
 const key='C43-2:20',measure=async dir=>{const {getFixture,initialState,reduce,advance}=await m(dir,'batch5b-a'),f=getFixture(key),start=initialState(f);let successes=[],failures=[],count=0;const act=(s,type,value)=>reduce(f,s,{type,value});
 const recur=(s,path)=>{if(s.result){count++;(s.result.success?successes:failures).push({path,landings:s.landings});return;}if(path.length>=2)return;
 for(let wait=0;wait<=100;wait+=10)for(const speed of f.speeds){let a=act(s,'start');a=advance(f,a,a.tick+wait);a=act(a,'speed',speed);a=act(a,'jump');for(let i=0;i<180&&a.status==='active'&&(a.support===null||a.tick<a.stableUntil);i++)a=advance(f,a,a.tick+1);
 recur(a,[...path,{wait,speed}]);}
 };
 recur(start,[]);return{platforms:f.platforms.length,moving:f.platforms.filter(p=>p.move).length,sampledFirstWaits:11,sampledStep50Hz:10,paths:count,wins:successes.length,losses:failures.length,example:successes[0],failure:failures[0]};};
 data.push({key,before:await measure(B),after:await measure(A)});
}
for(const key of ['C56-1:12','C56-2:01']){
 const measure=async dir=>{const {fixture}=await m(dir,'batch4b-b'),f=fixture(key),all=enumerateSowGame(f),wins=all.filter(x=>x.success);return{counts:f.counts,budget:f.budget,goal:f.goal,branches:all.length,wins:wins.length,losses:all.length-wins.length,shortest:Math.min(...wins.map(x=>x.path.length)),example:wins[0]?.path,failure:all.find(x=>!x.success)?.path}};
 data.push({key,before:await measure(B),after:await measure(A)});
}
{
 const key='C57-1:20',measure=async dir=>{const {getProbeFixture,codeEvidence}=await m(dir,'batch3-d'),f=getProbeFixture(key),groups=new Map(),sig=JSON.stringify;
 for(const t of f.codes){const k=sig(codeEvidence(f.sample,t));groups.set(k,(groups.get(k)??0)+1)}
 return{candidates:f.codes.length,limit:f.limit,publicSample:f.sample,initialPublicGroups:[...groups.values()]};};
 const {getProbeFixture}=await m(A,'batch3-d'),f=getProbeFixture(key);
 const all=f.codes.map(t=>{const q=codeStrategy(key,t);return{truth:t,queries:q,success:enactProbe(key,q,t).result.success}});
 data.push({key,before:await measure(B),after:{...await measure(A),allTruths:all}});
}
for(const key of ['C60-1:20','C60-2:22']){
 const measure=async dir=>{const {getFixture,makePrototype}=await m(dir,'batch8-c'),f=getFixture(key),p=makePrototype(key);let win=[],lose=0;
 for(const loop of f.mode==='loop'?[true,false]:[false]){
 const rec=program=>{if(program.length){let s={...p.initial(),status:'active'};if(loop)s=p.reduce(s,{type:'loop'});for(const c of program)s=p.reduce(s,{type:'add',command:c});s=p.reduce(s,{type:'start'});s=p.reduce(s,{type:'all'});if(s.result.success)win.push({loop,program,counts:s.history.map(h=>h.current.actionCount)});else lose++;}
 if(program.length<f.slots-(loop?1:0))for(const c of f.commands)rec([...program,c]);};rec([]);}
 return{slots:f.slots,cases:f.cases,commands:f.commands,winningPrograms:win,failedPrograms:lose};};
 data.push({key,before:await measure(B),after:await measure(A)});
}
{
 const key='C61-1:23',measure=async dir=>{const {getFixture,makePrototype}=await m(dir,'batch4b-c'),f=getFixture(key),p=makePrototype(key);let success=[],failure=0;
 const rec=(idx,s,path)=>{if(idx===f.nodes.length){let n=p.reduce(s,{type:'launch'});n=p.reduce(n,{type:'resolve'});if(n.result.success)success.push(path);else failure++;return;}const node=f.nodes[idx];rec(idx+1,s,path);for(const [type,t] of Object.entries(f.types)){if(!t.allowed.includes(node.id)||t.cost>s.budget)continue;let n=p.reduce(s,{type:'tool',tool:type});n=p.reduce(n,{type:'place',node:node.id});rec(idx+1,n,[...path,{node:node.id,type}]);}};rec(0,{...p.initial(),status:'active'},[]);
 return{budget:f.budget,balls:f.waves.flat().length,types:f.types,winningPlacements:success.length,failedPlacements:failure,example:success[0],alternate:success.at(-1)};};
 data.push({key,before:await measure(B),after:await measure(A)});
}
{
 const key='C62-1:30',measure=async dir=>{const {getFixture,initialState,reduce}=await m(dir,'batch4b-a'),f=getFixture(key);let wins=[],losses=[],rejected=0;
 for(let z=0;z<2**f.cards.length;z++){let s=initialState(f),cards=f.cards.filter((v,i)=>(z>>i)&1),valid=true;for(const c of cards){s=reduce(f,s,{type:'toggle',id:c.id});if(!s.last.accepted){valid=false;break}}if(!valid){rejected++;continue;}s=reduce(f,s,{type:'submit'});if(!s.last.accepted){rejected++;continue;}(s.result.success?wins:losses).push({cards:cards.map(c=>c.id),history:s.history});}
 return{cards:f.cards.length,budget:f.budget,people:f.rounds[0].people.length,conflicts:f.conflicts,wins:wins.length,loss:losses.length,rejected,example:wins[0],failed:losses[0]};};
 data.push({key,before:await measure(B),after:await measure(A)});
}
console.log(JSON.stringify({method:'Bounded finite enumeration and authoritative replay; C43 sampled valid wait ticks and speed pairs only, not exhaustive continuous reaction model; no UI state injection; preserve real user entry for browser checks separately.',data},null,2));
