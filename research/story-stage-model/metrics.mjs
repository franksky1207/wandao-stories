const hist=(h,k)=>{h[k]=(h[k]??0)+1;};
const bins=n=>Array.from({length:n},()=>({}));
const rounds=[5,10];
const ranks=(a,b)=>b.count-a.count||a.storyId.localeCompare(b.storyId)||a.start-b.start;
const periodicLags=[1,2,3,4,5,6,7,8,10,12,16,20];
const kind=x=>x.play===null?`t${x.type}`:`p${x.play}`;
export function measure(doc) {
  const stories=new Map();
  for(const x of doc.rows) {
    if(!stories.has(x.storyId)) stories.set(x.storyId,[]);
    stories.get(x.storyId).push(x);
  }
  const perStory={};
  const windowDistributions=Object.fromEntries(rounds.map(n=>[n,{type:bins(4),distinctPlays:{},maxPlayRepeat:{},challengeOrQuizCount:{},challengeOrQuizRun:{}}]));
  const worstWindows=Object.fromEntries(rounds.map(n=>[n,{type:bins(4).map(()=>[]),play:[],challengeOrQuizCount:[],challengeOrQuizRun:[]}]));
  const thirdsDistributions=[bins(4),bins(4),bins(4)];
  const sameTypeTransitions={total:0,interiorTotal:0,same:0,interiorSame:0,byType:[0,0,0,0],perStoryCount:{},perStoryInteriorCount:{},maxRun:{}};
  const coverage={all:{},participation:{},challenge:{}};
  const storyPlacement={byStage:Array(40).fill(0),first:{},middle:{},end:{},firstMiddlePlot:{},lastMiddlePlot:{},gaps:{}};
  const runs={challenge:{},quiz:{},challengeOrQuiz:{}}, longest={challenge:[],quiz:[],challengeOrQuiz:[]};
  const periodicity=Object.fromEntries(periodicLags.map(n=>[n,{comparisons:0,typeMatches:0,primaryComparisons:0,primaryMatches:0,exactStoryMatches:{},interiorRateByStory:{}}]));
  const rows=[...stories.values()].map(xs=>xs.sort((a,b)=>a.stage-b.stage)).sort((a,b)=>a[0].storyId.localeCompare(b[0].storyId));
  const top=(arr,v)=>{arr.push(v);arr.sort(ranks);if(arr.length>10) arr.pop();};
  for(const xs of rows) {
    const storyId=xs[0].storyId;
    const plays=Array(7).fill(0), byType=[Array(7).fill(0),Array(7).fill(0)];
    const plot=[];
    for (const x of xs) {
      if(x.type===0) {plot.push(x.stage);storyPlacement.byStage[x.stage-1]++;}
      if(x.play!==null) {plays[x.play]++;byType[x.type-1][x.play]++;}
    }
    for(const [k,p] of [['all',plays],['participation',byType[0]],['challenge',byType[1]]]) hist(coverage[k],p.filter(Boolean).length);
    hist(storyPlacement.first,plot.filter(s=>s<=13).length);
    hist(storyPlacement.middle,plot.filter(s=>s>=14&&s<=27).length);
    hist(storyPlacement.end,plot.filter(s=>s>=28).length);
    hist(storyPlacement.firstMiddlePlot,plot[1]);hist(storyPlacement.lastMiddlePlot,plot.at(-2));
    for(let i=1;i<plot.length;i++)hist(storyPlacement.gaps,plot[i]-plot[i-1]);
    const thirds=[[1,13],[14,27],[28,40]].map(([lo,hi],j)=>{
      const counts=[0,0,0,0];
      for(const x of xs) if(x.stage>=lo&&x.stage<=hi) counts[x.type]++;
      counts.forEach((v,k)=>hist(thirdsDistributions[j][k],v));
      return counts;
    });
    let same=0,interiorSame=0,maxRun=1,run=1;
    const transitionByType=[0,0,0,0];
    for(let i=1;i<xs.length;i++) {
      if(xs[i].type!==xs[i-1].type) {run=1;continue;}
      same++;if(i>=2&&i+1<xs.length)interiorSame++;
      transitionByType[xs[i].type]++;
      maxRun=Math.max(maxRun,++run);
    }
    sameTypeTransitions.total+=xs.length-1;sameTypeTransitions.interiorTotal+=xs.length-3;
    sameTypeTransitions.same+=same;sameTypeTransitions.interiorSame+=interiorSame;
    transitionByType.forEach((n,k)=>{sameTypeTransitions.byType[k]+=n;});
    hist(sameTypeTransitions.perStoryCount,same);hist(sameTypeTransitions.perStoryInteriorCount,interiorSame);hist(sameTypeTransitions.maxRun,maxRun);
    const p={plays,byType,plot,thirds,sameTypeTransitions:{same,interiorSame,byType:transitionByType,maxRun},windows:{},runs:{},periodicity:{}};
    for(const [name,test] of Object.entries({challenge:x=>x.type===2,quiz:x=>x.type===3,challengeOrQuiz:x=>x.type>=2})) {
      let max=0,n=0,start=0;
      for(const x of xs) if(test(x)) {n++;if(n>max){max=n;start=x.stage-n+1;}} else n=0;
      p.runs[name]={length:max,start};hist(runs[name],max);
      top(longest[name],{storyId,start,end:start+max-1,count:max});
    }
    for(const n of rounds) {
      const d=p.windows[n]={typeMax:[0,0,0,0],playRepeatMax:0,uniquePlayMin:7,challengeOrQuizCountMax:0,challengeOrQuizRunMax:0};
      for(let i=0;i+n<=xs.length;i++) {
        const w=xs.slice(i,i+n),types=Array(4).fill(0),pp=Array(7).fill(0);
        for(const x of w) {types[x.type]++;if(x.play!==null)pp[x.play]++;}
        const repeat=Math.max(...pp),unique=pp.filter(Boolean).length;
        const hardCount=types[2]+types[3];
        let hardRun=0,active=0;
        for(const x of w) {active=x.type>=2?active+1:0;hardRun=Math.max(hardRun,active);}
        const base={storyId,start:w[0].stage,end:w.at(-1).stage,types,plays:pp,challengeOrQuizCount:hardCount,challengeOrQuizRun:hardRun};
        hist(windowDistributions[n].challengeOrQuizCount,hardCount);
        hist(windowDistributions[n].challengeOrQuizRun,hardRun);
        d.challengeOrQuizCountMax=Math.max(d.challengeOrQuizCountMax,hardCount);
        d.challengeOrQuizRunMax=Math.max(d.challengeOrQuizRunMax,hardRun);
        top(worstWindows[n].challengeOrQuizCount,{...base,count:hardCount});
        top(worstWindows[n].challengeOrQuizRun,{...base,count:hardRun});
        for(let t=0;t<4;t++) {
          hist(windowDistributions[n].type[t],types[t]);d.typeMax[t]=Math.max(d.typeMax[t],types[t]);top(worstWindows[n].type[t],{...base,count:types[t]});
        }
        hist(windowDistributions[n].distinctPlays,unique);hist(windowDistributions[n].maxPlayRepeat,repeat);
        d.playRepeatMax=Math.max(d.playRepeatMax,repeat);d.uniquePlayMin=Math.min(d.uniquePlayMin,unique);
        top(worstWindows[n].play,{...base,count:repeat,dominant:pp.flatMap((v,k)=>v===repeat?[k]:[])});
      }
    }
    for(const lag of periodicLags) {
      const a=periodicity[lag],mid=xs.slice(1,-1);
      let m=0,pm=0,n=0;
      for(let i=0;i+lag<mid.length;i++) {
        const x=mid[i],y=mid[i+lag];
        m+=+(x.type===y.type);
        if(x.play!==null&&y.play!==null) {n++;pm+=+(x.play===y.play);}
      }
      const c=mid.length-lag;
      a.comparisons+=c;a.typeMatches+=m;a.primaryComparisons+=n;a.primaryMatches+=pm;
      hist(a.exactStoryMatches,m);a.interiorRateByStory[storyId]=m/c;
      p.periodicity[lag]={comparisons:c,typeMatches:m,primaryComparisons:n,primaryMatches:pm};
    }
    perStory[storyId]=p;
  }
  const visitAligned=rows.map(a=>new Map(a.slice(1,-1).map(x=>[x.visit,x])));
  const pairPatterns={visitAligned:{pairs:0,sharedInteriorVisits:{},matchingTypeAtVisit:{},matchingTypePlayAtVisit:{}},all:{pairs:0,typeMatches:{},typePlayMatches:{},primaryMatches:{},worst:[]},sameAcademy:{pairs:0,typeMatches:{},typePlayMatches:{},primaryMatches:{},worst:[]}};
  for(let i=0;i<rows.length;i++) for(let j=i+1;j<rows.length;j++) {
    const a=rows[i],b=rows[j];
    let type=0,full=0,primary=0;
    for(let k=1;k<39;k++) {
      type+=+(a[k].type===b[k].type);
      full+=+(a[k].type===b[k].type&&kind(a[k])===kind(b[k]));
      primary+=+(a[k].play!==null&&a[k].play===b[k].play);
    }
    const p={storyId:a[0].storyId,otherStoryId:b[0].storyId,start:0,count:type,full,primary};
    let shared=0,visitType=0,visitFull=0;
    for(const [v,x] of visitAligned[i]) {
      const y=visitAligned[j].get(v);
      if(!y) continue;
      shared++;
      visitType+=+(x.type===y.type);
      visitFull+=+(x.type===y.type&&kind(x)===kind(y));
    }
    const va=pairPatterns.visitAligned;va.pairs++;
    hist(va.sharedInteriorVisits,shared);
    hist(va.matchingTypeAtVisit,visitType);
    hist(va.matchingTypePlayAtVisit,visitFull);
    for(const key of (a[0].academy===b[0].academy?['all','sameAcademy']:['all'])) {
      const d=pairPatterns[key];d.pairs++;hist(d.typeMatches,type);hist(d.typePlayMatches,full);hist(d.primaryMatches,primary);top(d.worst,p);
    }
  }
  for(const a of Object.values(periodicity)){
    a.typeRate=a.typeMatches/a.comparisons;
    a.primaryRate=a.primaryComparisons?a.primaryMatches/a.primaryComparisons:null;
    const candidates=Object.entries(a.interiorRateByStory).map(([storyId,rate])=>({storyId,rate})).sort((x,y)=>y.rate-x.rate||x.storyId.localeCompare(y.storyId));
    a.strongestStories=candidates.slice(0,10);delete a.interiorRateByStory;
  }
  return {summary:{storyCount:rows.length,windowDistributions,worstWindows,thirdsDistributions,sameTypeTransitions,coverage,storyPlacement,runs,longest,pairPatterns,periodicity},perStory};
}
