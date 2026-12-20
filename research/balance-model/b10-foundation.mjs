import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import {OFFICIAL_CYCLE,PARAMS,MATERIALS,checkDocument,scheduleGaps,createState,settleOutcome} from './contest-final.mjs';

const read = f => readFileSync(new URL(f,import.meta.url),'utf8');
const plan = read('../../遊戲玩法構想.md'), study = read('../../研習數值系統研究.md');
const atlas = read('../../學院能力規模研究.md');
const files = [plan,study,atlas].map(s=>createHash('sha256').update(s).digest('hex'));
for (const s of ['每日固定主數值3、副數值各1','每日獨立10%機率大成功','40／120／360／1,080','4,800關',
 '每日最多推進5關','六日每週最多30關','每小時2.5','10／20／40／80','最多12小時','40／80／120／160',
 '100／400／800／1,600／3,200','20／30／50／80／120','材料的40%','降低對應資源消耗25%',
 '4,720,000','不適用折扣','只付一次成本','重載不重抽、不重扣、不重領']) assert.ok(plan.includes(s),s);
assert.match(atlas,/原始製作配方每項材料的 50%/);
const rows = md=>md.split('\n').filter(x=>x.startsWith('|')).map(l=>l.split('|').slice(1,-1).map(x=>x.trim()));
const needs=rows(study).filter(r=>/^\d\d[ABN]$/.test(r[0]));
const col=rows(study).filter(r=>/^\d\d$/.test(r[0])&&r.length===4);
assert.equal(col.length,40);assert.equal(new Set(col.map(r=>r[0])).size,40);
assert.equal(new Set(col.map(r=>r[2]+' '+r[3].split('、').sort().join('、'))).size,40);
assert.equal(new Set(needs.map(r=>r[0])).size,80);
const needsMap=Object.fromEntries(needs.map(x=>[x[0],x.slice(3,5).filter(z=>z!=='—')]));
const axes=[...new Set(col.flatMap(x=>[x[2],...x[3].split('、')]))];
assert.equal(axes.length,10);
assert.equal(needs.filter(r=>r[0].endsWith('N')).length,16);
assert.equal(needs.filter(r=>needsMap[r[0]].length===1).length,49);
for(const r of needs)assert.ok(needsMap[r[0]].every(a=>axes.includes(a)));
const counts=[40,120,360,1080], options=col.map(c=>Object.fromEntries(axes.map(a=>[a,a===c[2]?3:c[3].split('、').includes(a)?1:0])));
const weekProbability=Array.from({length:7},(_,i)=>[1,6,15,20,15,6,1][i]*.1**i*.9**(6-i));
assert.ok(Math.abs(weekProbability.reduce((a,b)=>a+b,0)-1)<1e-10);
// Verification of minimum deterministic weeks for individual thresholds and an exact
// adaptive expected-week dynamic program for one/two-axis routes. Both use six days
// in one school per week for comparability, not the global recommendation algorithm.
function studyOut(target,keys){
  const choices=Object.values(Object.fromEntries(options.map(x=>[keys.map(a=>x[a]).join(','),keys.map(a=>x[a])])));
  const better=choices.filter(x=>x.some(Boolean)&&!choices.some(y=>y.every((v,i)=>v>=x[i])&&y.some((v,i)=>v>x[i])));
  const aN=target+1,bN=keys.length===2?aN:1;
  const min=new Uint16Array(aN*bN), expect=new Float64Array(aN*bN);
  for(let a=0;a<aN;a++)for(let b=0;b<bN;b++) {
    if(!a&&!b)continue;
    const i=a*bN+b;
    let mp=Infinity, ep=Infinity;
    for(const [x,y=0] of better) {
      const next=d=>Math.max(0,a-x*d)*bN+Math.max(0,b-y*d);
      if(next(6)===i)continue;
      mp=Math.min(mp,1+min[next(6)]);
      ep=Math.min(ep,1+weekProbability.reduce((acc,w,j)=>acc+w*expect[next(6+j)],0));
    }
    min[i]=mp;expect[i]=ep;
  }
  return {weeksNoGreatSuccess:min.at(-1),expectedMinimumWeeks:expect.at(-1),bestWeekDirections:better};
}
// Cache unordered route-needs; 1080 matrix is at most 1.17M states per pair.
// Coordinate compression: weekly receipts come in integer multiples (gcd=1), but
// only exact full adaptive study search for lower tiers. Higher tiers retain rigorous bounds.
const paths={};
for(const keys of Object.values(needsMap)){
 const label=keys.toSorted().join('、'); if(paths[label])continue;
 const normalized=keys.toSorted();
 const maxJoint=Math.max(...options.map(x=>normalized.reduce((n,a)=>n+x[a],0)));
 paths[label]=counts.map((t,i)=>{
   const lo=Math.max(Math.ceil(t/18),Math.ceil(t*keys.length/(6*maxJoint)));
   const hi=keys.length*Math.ceil(t/18);
   return {threshold:t,storyWeeks:Math.ceil((i+1)*10/30),withoutGreatLower:lo,withoutGreatUpper:hi,
     ...(i<2?studyOut(t,normalized):{})};
 });
}
const fullStoryWeeks=4800/30;
const storyMap=rows(plan).filter(r=>r.length===2&&/^[123]?\d[–-]\d+$/.test(r[0])).flatMap(r=>r[1].split('、'));
assert.equal(storyMap.length,40);assert.equal(new Set(storyMap).size,40);
assert.deepEqual(storyMap.toSorted(),col.map(r=>r[1]).toSorted());
assert.deepEqual(new Set(Object.values(needsMap).flat()),new Set(axes));
const visit=Array.from({length:40},()=>Array(40).fill(0));
const edges=new Set();
let routes=0;
for(const step of [3,7,11])for(let start=0;start<40;start++){
 const seq=Array.from({length:40},(_,i)=>(start+i*step)%40);
 assert.equal(new Set(seq).size,40);
 for(let i=0;i<40;i++)visit[i][seq[i]]++;
 for(let i=0;i<39;i++)edges.add(seq[i]+':'+seq[i+1]);
 routes++;
}
assert.equal(routes,120);assert.equal(edges.size,120);
assert.ok(visit.every(r=>r.every(n=>n===3)));
const wholeLower=Math.ceil(10*1080/(5*6)),wholeUpper=10*Math.ceil(1080/18);
assert.equal(fullStoryWeeks,160);
// Upper witness gives 10×60 static weeks via any fresh main-source allocation and
// exact lowest bound follows total progress vector. The actual optimizer can do better.
const allMain=axes.map(a=>{const i=col.findIndex(c=>c[2]===a);assert.ok(i>=0);return i});
const allProof=Object.fromEntries(axes.map(a=>[a,allMain.reduce((v,i)=>v+options[i][a]*60*6,0)]));
assert.ok(Object.values(allProof).every(v=>v>=1080));
const rate={material:[2.5,10,20,40,80],cash:[100,400,800,1600,3200]}, weekend=x=>x%7>=5;
function ledger(sessions){
 let last=0,online=0,offline=0;
 for(const [start,end] of sessions){assert.ok(start>=last&&end>=start);offline+=Math.min(12,start-last);online+=end-start;last=end;}
 return {online,offline,effective:offline+online};
}
const schedule={常在線:d=>[[8,24]],每日三次:d=>[[8,8.5],[13,13.5],[20,20.5]],每日一次:d=>[[8,8.5]],
 週末:d=>weekend(d)?[[10,12]]:[],暫停7日:d=>d>=30&&d<37?[]:[[8,8.5]],暫停30日:d=>d>=30&&d<60?[]:[[8,8.5]]};
const annualLogin=Object.fromEntries(Object.entries(schedule).map(([k,f])=>{
 const l=ledger(Array.from({length:365},(_,d)=>f(d).map(x=>x.map(y=>24*d+y))).flat());return [k,{...l,
  money:rate.cash.map(x=>x*l.effective),perMaterial:rate.material.map(x=>x*l.effective)}];}));
assert.equal(ledger([[0,0],[12,12],[36,36]]).effective,24);
assert.equal(ledger([[0,0],[12,12],[36,36],[36,36]]).effective,24);
assert.equal(ledger([[0,24]]).effective,24);
let econCases=0;
const craft=[40,80,120,160],wash=[20,30,50,80,120];
for(const q of craft) for(let d=0;d<8;d++)for(let j=0;j<3;j++){
 const paid=q*(d&(1<<j)?.75:1),ref=.4*q;assert.ok(ref<paid&&paid<=q);++econCases;
}
const floorK=[2,3,4,5];
for(const k of floorK)for(let l=0;l<k;l++)for(let bit=0;bit<4;bit++){
 assert.equal(wash[l],20*(1+l*(l+1)/4));
 for(let axis=0;axis<2;axis++){assert.ok(wash[l]*(bit&(1<<axis)?.75:1)>0);++econCases;}
}
const costs={fullPrice:80*2000+40*6000+[12,10,8,5,3,2].reduce((sum,n,i)=>sum+n*20000*2**i,0),
 allStyles:120,homes:40,sexChange:40000};
costs.discounted=costs.fullPrice*.75;
assert.equal(costs.fullPrice,4720000);
const annex={ study:{axes,schools:col.length,active:64,nonCombat:16,one:49,two:31,paths,
 weekProbability,probabilityOfAny:1-weekProbability[0],all:{fullStoryWeeks,studyWeeksNoGreatSuccess:[wholeLower,wholeUpper],
 conservativeSeparateActivities:[fullStoryWeeks+wholeLower,fullStoryWeeks+wholeUpper],allProof,routes,uniqueDirectedEdges:edges.size}},
 economy:{craft,wash,rate,econCases,minimumNetPerMaterial:14,minWashCost:[15,15],annualLogin,costs,
 noArbitrageReason:'嚴格正逐料成本；製作只落袋一件；未選件與洗煉候選無法分解；洗煉料永不返還；收藏不可賣；金錢和材料不能兌換。'},
 caveats:['研究程式不等於實際存檔、時間異常或多人跨裝置交易驗收。',
 '技能路徑僅列同院六日研習的個別目標、不含其他技能共享進度；所得週數是遊戲週。',
 '造型、住宅試算採研究價；不含變更性別，亦不假設所有時間匯率固定。',
 '副規格學院能力第8節仍有已取代的50%無條件捨去；本次以總規劃40%精確返還為唯一算式。'] };
checkDocument(plan);
assert.deepEqual([PARAMS.q0,PARAMS.natural,PARAMS.chase,PARAMS.wave,PARAMS.cashPerGrade,PARAMS.materialPerGrade],[12,8,.6,.05,3200,80]);
for(const s of ['1.026Q + 2.7','1.074Q + 6.3','1.094Q + 6.5','1.166Q + 12.5','1.18Q + 13.2','1.30Q + 22.8',
'各50%決勝','Q_next = Q + 8 + 0.6D','只結算最終名次','不逐輪累計','共52欄','共13欄','不論名次高低']) assert.ok(plan.includes(s),s);
const materialRows=rows(plan.split('### 非戰鬥能力與材料分工')[1].split('### 40學院能力配置')[0]);
for(const [group,materials] of Object.entries(MATERIALS)) assert.deepEqual(materialRows.filter(r=>r[0]===group).map(r=>r[1]),materials);
const [summaryFile,outcomeFile,out]=process.argv.slice(2);
assert.ok(summaryFile&&outcomeFile&&out,'usage: node b10-foundation.mjs current-contest-results current-contest-outcomes b10-foundation-results.json');
const summary=JSON.parse(readFileSync(summaryFile)), observed=JSON.parse(readFileSync(outcomeFile));
const raw=JSON.parse(gunzipSync(Buffer.from(observed.evidence,'base64')));
// Independently audit one-round payouts across all four material groups and
// all six outcomes, including a duplicate transaction, using real contest state.
let crossLedgerCases=0;
for(const event of OFFICIAL_CYCLE)for(let place=0;place<=5;place++){
 const state=createState(), week=event.index+1;
 const result={place,P:25,opponentRaw:19};
 const receipt=settleOutcome({state,week,event,result});
 const g=Math.max(0,place-1);
 assert.ok(receipt.applied);
 assert.equal(state.cash,g*3200);
 for(const [k,v] of Object.entries(state.materials)) assert.equal(v,MATERIALS[event.material].includes(k)?g*80:0);
 assert.equal(state.trophies[event.id].counts.reduce((a,b)=>a+b,0),+!!g);
 const snapshot=JSON.stringify(state);
 assert.equal(settleOutcome({state,week,event,result}).applied,false);
 assert.equal(JSON.stringify(state),snapshot);
 crossLedgerCases++;
}
const perPolicy={};let fullCareers=0,fullWeeks=0;
for(const [policy,careers] of Object.entries(raw)){
 const monthly=[],firstTrophy=[],firstCrown=[], after1300=[];
 const all=[0,0,0,0,0,0];
 const yearly={};for(const y of [1,2,3,5,10])yearly[y]={f:[0,0,0,0,0,0],cash:0,mat:Object.fromEntries(Object.values(MATERIALS).flat().map(k=>[k,0])),anyCrown:0};
 const values=Object.values(careers);
 assert.equal(values.length,64);
 for(const seq of values){
   assert.match(seq,/^[0-5]{10000}$/);fullWeeks+=seq.length;++fullCareers;
   const first=seq.search(/[2-5]/),champion=seq.indexOf('5');
   firstTrophy.push(first<0?null:first+1); firstCrown.push(champion<0?null:champion+1);
   const resume=seq.indexOf('5',1300);after1300.push(resume<0?null:resume-1299);
   for(let i=0;i<seq.length;i++)all[Number(seq[i])]++;
   monthly.push(seq.slice(0,4).replace(/[01]/g,'').length);
   for(const [y,o] of Object.entries(yearly)){
    let one=false;
    for(let i=(+y-1)*52;i<+y*52;i++){
      const place=Number(seq[i]),g=Math.max(place-1,0);++o.f[place];
      one||=place===5;
      o.cash+=g*3200;
      for(const k of MATERIALS[OFFICIAL_CYCLE[i%13].material])o.mat[k]+=g*80;
    }
    if(one)o.anyCrown++;
   }
 }
 for(const [y,o] of Object.entries(yearly)){
    const compare=summary.compact[policy].annual.find(x=>x.year===+y);
    assert.ok(Math.abs(compare.cash-o.cash/64)<1e-7,policy+' cash '+y);
    assert.ok(Math.abs(compare.chanceCrown-o.anyCrown/64)<1e-7);
    for(const [k,v] of Object.entries(o.mat))assert.ok(Math.abs(compare.material[k]-v/64)<1e-7,policy+' material '+k);
 }
 const byYear=Object.fromEntries(Object.entries(yearly).map(([year,o])=>[year,{chanceCrown:o.anyCrown/64,meanCrown:o.f[5]/64,
  meanCash:o.cash/64,ivMoneyHours:o.cash/64/3200,
  meanMaterials:Object.fromEntries(Object.entries(o.mat).map(([k,v])=>[k,v/64])),
  ivMaterialsHours:Object.fromEntries(Object.entries(o.mat).map(([k,v])=>[k,v/64/80])),
  meanRanks:o.f.map(x=>x/64)}]));
 const quant=a=>[.1,.25,.5,.75,.9].map(p=>a.toSorted((x,y)=>(x??Infinity)-(y??Infinity))[Math.ceil(a.length*p)-1]);
 perPolicy[policy]={byYear,firstTrophy:quant(firstTrophy),firstCrown:quant(firstCrown),crownWaitAfter1300:quant(after1300),month1TrophyRate:monthly.filter(x=>x>0).length/64,all};
}
assert.equal(fullCareers,896);assert.equal(fullWeeks,8_960_000);
annex.contest={fullCareers,fullWeeks,crossLedgerCases,policyCount:Object.keys(raw).length,scheduleGaps:scheduleGaps(),perPolicy};
annex.files=files;
writeFileSync(out,JSON.stringify(annex)+'\n');
console.log(JSON.stringify({fullCareers,fullWeeks,econCases,axes:axes.length,paths:Object.keys(paths).length,combinedHouseClothes:costs.fullPrice}));
