import {mkdirSync, writeFileSync} from 'node:fs';
import {resolve, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadSource} from './source.mjs';
import {solveTypes} from './types.mjs';
import {assignPlay, PLAY_NAMES} from './play.mjs';
import {measure} from './metrics.mjs';
import {validate} from './verify.mjs';

const modes = {
  baseline:{types:false,play:false},
  rhythm:{types:true,play:false},
  comprehensive:{types:{weights:{run:5, mergedRun:4.5, quizWindow:2.25, window:1.5, spread:0.8, cycle:2.6, owner:1.25, position:0.05}},play:true},
};
const seeds=['20261221','20261222','20261223'];
const typeLabels=['劇情','參與','挑戰','問答'];
const priorities=[
  '最長連續挑戰或問答（不區分兩者）',
  '五關窗口同一關卡類型達四關以上的次數',
  '十關窗口挑戰或問答合計達七關以上的次數',
  '五關窗口同一互動玩法達兩次以上的次數',
  '十關窗口同一互動玩法達三次以上的次數',
  '每條故事路線未覆蓋的互動玩法總數',
  '十關窗口同一關卡類型達五關以上的次數',
  '至少五關連續挑戰或問答之路線數',
  '劇情間距達八關以上的次數',
  '同院兩路線同位置同類型達十三關以上的配對數',
  '所有路線同位置同類型達十八關以上的配對數',
  '落後二至六關、類型一致的最高比率（百萬分比）',
];
const tail=(hist,min)=>Object.entries(hist).reduce((s,[k,n])=>s+(Number(k)>=min?n:0),0);
const maximum=(hist)=>Math.max(...Object.keys(hist).map(Number));
function score(s) {
  return [
    maximum(s.runs.challengeOrQuiz),
    s.windowDistributions[5].type.reduce((a,h)=>a+tail(h,4),0),
    tail(s.windowDistributions[10].challengeOrQuizCount,7),
    tail(s.windowDistributions[5].maxPlayRepeat,2),
    tail(s.windowDistributions[10].maxPlayRepeat,3),
    Object.entries(s.coverage.all).reduce((a,[k,n])=>a+(7-Number(k))*n,0),
    s.windowDistributions[10].type.reduce((a,h)=>a+tail(h,5),0),
    tail(s.runs.challengeOrQuiz,5),
    tail(s.storyPlacement.gaps,8),tail(s.pairPatterns.sameAcademy.typeMatches,13),
    tail(s.pairPatterns.all.typeMatches,18),
    Math.round(1e6*Math.max(...[2,3,4,5,6].map(k=>s.periodicity[k].typeRate))),
  ];
}
const out = resolve(process.argv[2] ?? fileURLToPath(new URL('./results/',import.meta.url)));
const chosenMode = process.argv[3], chosenSeed = process.argv[4];
if (process.argv.length>5 || (chosenMode && (!Object.hasOwn(modes,chosenMode) || !chosenSeed))) {
  throw new Error('用法：node generate.mjs [輸出資料夾 [baseline|rhythm|comprehensive 種子]]');
}
const source=await loadSource();
const comparisons=[];
let best;
for(const [mode,cfg] of Object.entries(modes)) {
  if(chosenMode&&mode!==chosenMode)continue;
  for(const seed of chosenSeed?[chosenSeed]:seeds) {
    const types=solveTypes(source.routes, seed, cfg.types);
    const plays=assignPlay(source.routes, types, seed, cfg.play);
    const doc={basis:source.basis, mode, seed, rows:source.routes.flatMap(({storyId,academy,abilityId,visits},r)=>visits.map((visit,i)=>({
      storyId,academy,abilityId,stage:i+1,visit,type:types[r][i],play:plays[r][i],opening:i===0,ending:i===39,
    })))};
    const validation=await validate(doc,source);
    const metrics=measure(doc);
    const s=score(metrics.summary), {windowDistributions,coverage,storyPlacement,runs,pairPatterns,periodicity,thirdsDistributions,sameTypeTransitions}=metrics.summary;
    const comparison={mode,seed,validation,score:s,windowDistributions,coverage,storyPlacement,runs,pairPatterns,periodicity,thirdsDistributions,sameTypeTransitions};
    comparisons.push(comparison);
    const dif = best ? s.findIndex((n,i)=>n!==best.comparison.score[i]) : -1;
    if(!best || (dif>=0 && s[dif]<best.comparison.score[dif])) best={doc,comparison,metrics};
    console.log(mode,seed,JSON.stringify(s));
  }
}
mkdirSync(out,{recursive:true});
const file=(name,data)=>writeFileSync(join(out,name),data);
const json=(name,data)=>file(name,JSON.stringify(data)+'\n');
json('recommendation.json',best.doc);
const academies = Object.fromEntries(source.basis.permutation.map(id=>[id,{
  stages:0,types:[0,0,0,0],play:[[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]],opening:0,ending:0,
}]));
for(const x of best.doc.rows){
  const a=academies[x.visit];
  a.stages++;a.types[x.type]++;a.opening+=+x.opening;a.ending+=+x.ending;
  if(x.play!==null)a.play[x.type-1][x.play]++;
}
json('by-academy.json',{typeLabels,playLabels:PLAY_NAMES,academies});
json('by-story.json',{typeLabels,playLabels:PLAY_NAMES,...best.metrics});
json('comparison.json',{
  basis:source.basis,typeLabels,playLabels:PLAY_NAMES,modes,
  selection:{mode:best.doc.mode,seed:best.doc.seed,score:best.comparison.score,priorities,rule:'由左至右逐項比較，較小優先；全同取執行順序較早。本實驗候選選樣，不主張全域最優。'},
  comparisons,
});
const csvCell=x=>{
  const s=x===null?'':String(x);
  return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;
};
const headings=['storyId','academy','abilityId','stage','visit','type','play','opening','ending'];
file('recommendation.csv','\ufeff'+[headings.join(','),...best.doc.rows.map(x=>headings.map(name=>csvCell(name==='type'?typeLabels[x.type]:name==='play'?PLAY_NAMES[x.play]??null:x[name])).join(','))].join('\n')+'\n');
console.log('selected',best.doc.mode,best.doc.seed);
const flagged = [];
const academyRows = new Map();
for (const x of best.doc.rows) {
  if (!academyRows.has(x.storyId)) academyRows.set(x.storyId,[]);
  academyRows.get(x.storyId).push(x);
}
for (const [storyId, stages] of academyRows) {
  for (const length of [5,10]) for (let i=0;i+length<=stages.length;i++) {
    const window=stages.slice(i,i+length);
    const types=[0,0,0,0], plays=[0,0,0,0,0,0,0];
    let run=0,longest=0;
    for (const x of window) {
      types[x.type]++;
      if (x.play!==null) plays[x.play]++;
      run=x.type>=2?run+1:0;
      longest=Math.max(longest,run);
    }
    const distinct=plays.filter(Boolean).length,repeat=Math.max(...plays),combined=types[2]+types[3];
    const flags=[];
    if (length===5 && types[3]>=3) flags.push('問答≥3');
    if (length===10 && combined>=7) flags.push('挑戰與問答合計≥7');
    if (length===10 && Math.max(...types)>=5) flags.push('同一關卡類型≥5');
    if (longest>=4) flags.push('連續挑戰或問答≥4');
    if (length===5 && distinct===0) flags.push('主玩法種類為0');
    if (repeat>=(length===5?2:3)) flags.push('同一主玩法≥'+(length===5?2:3));
    if (flags.length) flagged.push([storyId,window[0].stage,window.at(-1).stage,length,...types,combined,longest,distinct,repeat,flags.join('、')]);
  }
}
const reviewHeaders=['storyId','start','end','windowLength','storyCount','participationCount','challengeCount','quizCount','challengeOrQuizCount','challengeOrQuizRun','distinctPrimaryPlays','maxPrimaryPlayRepeat','flags'];
file('review-windows.csv','\ufeff'+[reviewHeaders,...flagged].map(row=>row.map(csvCell).join(',')).join('\n')+'\n');
console.log('flagged review windows',flagged.length);
