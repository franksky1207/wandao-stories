// Inner slots are edges of a route–academy bipartite multigraph.
// Extract one type at a time by integral flow; the remainder stays biregular
// and its constant fractional split is a feasible witness for the next flow.
const ROUTE_QUOTA = [8,10,10,10];
function random(seed) {
  let a=Number(seed)>>>0;
  return () => {
    a=(a+0x6D2B79F5)>>>0;
    let t=Math.imul(a^(a>>>15),a|1);
    t^=t+Math.imul(t^(t>>>7),t|61);
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}
function shuffle(a,rng) {
  for(let i=a.length-1;i>0;i--){ const j=Math.floor(rng()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; }
  return a;
}
function extraction(edges, routeCount, academyCount, rq, aq, rng) {
  const source=routeCount+academyCount,sink=source+1, g=Array.from({length:sink+1},()=>[]);
  function add(u,v,c) {
    const e={v,c,back:g[v].length};
    g[u].push(e); g[v].push({v:u,c:0,back:g[u].length-1});
    return e;
  }
  for(const i of shuffle(Array.from({length:routeCount},(_,i)=>i),rng))add(source,i,rq);
  for(const i of shuffle(Array.from({length:academyCount},(_,i)=>i),rng))add(routeCount+i,sink,aq[i]);
  const refs=shuffle([...edges],rng).map(e=>[e,add(e.r,routeCount+e.a,1)]);
  let flow=0;
  for(;;) {
    const level=new Int16Array(g.length).fill(-1), q=[source]; level[source]=0;
    for(let i=0;i<q.length;i++)for(const e of g[q[i]]) if(e.c&&level[e.v]<0){level[e.v]=level[q[i]]+1;q.push(e.v);}
    if(level[sink]<0)break;
    const cursor=new Int16Array(g.length);
    function dfs(u,c) {
      if(u===sink)return c;
      for(;cursor[u]<g[u].length;cursor[u]++){
        const e=g[u][cursor[u]];
        if(!e.c||level[e.v]!==level[u]+1)continue;
        const sent=dfs(e.v,Math.min(c,e.c));
        if(sent){e.c-=sent;g[e.v][e.back].c+=sent;return sent;}
      }
      return 0;
    }
    for(let sent;(sent=dfs(source,routeCount*rq));)flow+=sent;
  }
  if(flow!==routeCount*rq) throw new Error(`type quota flow infeasible: ${flow}/${routeCount*rq}`);
  return refs.filter(([,e])=>e.c===0).map(([e])=>e);
}
export function solveTypes(routes,seed,optimize=true) {
  if(routes.length!==120) throw new Error('expected 120 routes');
  const rng=random(seed), academies=[...new Set(routes.map(x=>x.academy))].sort();
  if(academies.length!==40)throw new Error('expected 40 route-owner academies');
  const key=new Map(academies.map((a,i)=>[a,i]));
  const slots=routes.map(({visits})=>{
    if(visits.length===40)return visits.slice(1,-1);
    if(visits.length===38)return visits.slice();
    throw new Error(`expected 38 interior or 40 full visits, got ${visits.length}`);
  });
  const degrees=Array(40).fill(0);
  let remaining=slots.flatMap((row,r)=>row.map((id,i)=>{
    const a=key.get(id); if(a===undefined)throw new Error(`unknown visiting academy: ${id}`);
    degrees[a]++; return {r,p:i+1,a};
  }));
  const endpointCounts=Array(40).fill(0);
  for(const {academy,visits} of routes) {
    for(const id of visits.length===40?[visits[0],visits[39]]:[academy,academy]){
      const a=key.get(id); if(a===undefined)throw new Error(`unknown endpoint academy: ${id}`);
      endpointCounts[a]++;
    }
  }
  if(degrees.some((x,i)=>x+endpointCounts[i]!==120||x<90))
    throw new Error(`each academy needs 120 total visits and at most 30 fixed story endpoints`);
  const aq=t=>endpointCounts.map(n=>t===0?30-n:30);
  const rows=routes.map(()=>Array(40).fill(0));
  // Uniform endpoint degree gives a fractional feasibility proof. With uneven
  // endpoints, verify each extracted flow; reserve the nonuniform story residual.
  const order=endpointCounts.every(n=>n===6)?shuffle([0,1,2,3],rng):[...shuffle([1,2,3],rng),0];
  for(const t of order.slice(0,-1)){
    const chosen=new Set(extraction(remaining,120,40,ROUTE_QUOTA[t],aq(t),rng));
    for(const e of chosen)rows[e.r][e.p]=t;
    remaining=remaining.filter(e=>!chosen.has(e));
  }
  for(const e of remaining)rows[e.r][e.p]=order[3];
  if(optimize) improve(rows,slots,key,routes,rng,typeof optimize==='object'?optimize:{});
  return rows;
}

function improve(rows,slots,key,routes,rng,opt) {
  const steps=opt.steps??340000;
  const w={run:4,mergedRun:2.5,quizWindow:1.5,window:1.25,spread:.55,cycle:1.75,owner:.35,position:.03,...opt.weights};
  const byOwner=new Map();
  for(let i=0;i<routes.length;i++){
    const owner=routes[i].academy;
    if(!byOwner.has(owner))byOwner.set(owner,[]);
    byOwner.get(owner).push(i);
  }
  const peers=routes.map((r,i)=>byOwner.get(r.academy).filter(x=>x!==i));
  const location=slots.map(row=>{
    const positions=Array.from({length:40},()=>[]);
    row.forEach((id,i)=>positions[key.get(id)].push(i+1));
    return positions;
  });
  const position=Array.from({length:40},(_,p)=>[0,0,0,0].map((_,t)=>rows.reduce((s,row)=>s+(row[p]===t),0)));
  function cost(row) {
    let run=1,merged=0,quiz5=0,quiz10=0,s=0;
    const last=[0,0,0,0];
    const counts=[1,0,0,0];
    for(let i=1;i<40;i++) {
      const t=row[i];
      merged=t>=2?merged+1:0;
      if(merged>=4)s+=w.mergedRun*(merged-3);
      quiz5+=Number(t===3)-Number(i>=5&&row[i-5]===3);
      quiz10+=Number(t===3)-Number(i>=10&&row[i-10]===3);
      if(i>=4&&quiz5>=3)s+=w.quizWindow*(quiz5-2)**2;
      if(i>=9&&quiz10>=5)s+=w.quizWindow*(quiz10-4)**2;
      run=row[i-1]===t?run+1:1;
      if(run>=3)s+=w.run*(run-2);
      if(i<39||t===0){
        const gap=i-last[t],excess=gap-(t===0?8:9);
        if(excess>0)s+=w.spread*excess*excess;
        last[t]=i;
      }
      counts[t]++;
      if(i>=7)counts[row[i-7]]--;
      if(i>=6)for(const n of counts){
        const extra=Math.max(0,n-3);
        s+=w.window*(extra*extra+(n===0?1:0));
      }
    }
    for(let t=1;t<4;t++){
      const extra=39-last[t]-9;if(extra>0)s+=w.spread*extra*extra;
    }
    for(let lag=2;lag<=6;lag++) {
      let repeats=0;
      for(let i=1+lag;i<39;i++){
        repeats=row[i]===row[i-lag]?repeats+1:0;
        if(repeats>=lag+1)s+=w.cycle*(repeats-lag);
      }
    }
    return s;
  }
  const costs=rows.map(cost);
  function ownerCost(r,s) {
    let total=0;
    for(const i of [r,s])for(const j of peers[i]) {
      if(i===s&&j===r)continue;
      let matches=0;
      for(let p=1;p<39;p++)matches+=rows[i][p]===rows[j][p];
      const surplus=Math.max(0,matches-11);
      total+=w.owner*surplus*surplus;
    }
    return total;
  }
  for(let it=0;it<steps;it++){
    const r=Math.floor(rng()*120),s=Math.floor(rng()*120);
    if(r===s)continue;
    const p=1+Math.floor(rng()*38),q=1+Math.floor(rng()*38);
    const a=key.get(slots[r][p-1]),b=key.get(slots[r][q-1]);
    const R=rows[r],S=rows[s], x=R[p],y=R[q];
    if(a===b||x===y)continue;
    const first=location[s][a],second=location[s][b];
    if(!first.length||!second.length)continue;
    const u=first[Math.floor(rng()*first.length)], v=second[Math.floor(rng()*second.length)];
    if(S[u]!==y||S[v]!==x)continue;
    const ownerBefore=ownerCost(r,s);
    let positional=0;
    function adjust(p,from,to){
      const row=position[p];
      // Delta of sum of squares; target is immaterial across types, since
      // the move leaves each type's total across all positions unchanged.
      positional+=2*(row[to]-row[from]+1);
      row[from]--;row[to]++;
    }
    R[p]=y; R[q]=x; S[u]=x; S[v]=y;
    adjust(p,x,y);adjust(q,y,x);adjust(u,y,x);adjust(v,x,y);
    const cr=cost(R),cs=cost(S);
    const delta=cr+cs-costs[r]-costs[s]+ownerCost(r,s)-ownerBefore+w.position*positional;
    const temp=2.6*Math.pow(.10,it/steps);
    if(delta<=0||rng()<Math.exp(-delta/temp)){costs[r]=cr;costs[s]=cs;}
    else{
      R[p]=x;R[q]=y;S[u]=y;S[v]=x;
      adjust(p,y,x);adjust(q,x,y);adjust(u,x,y);adjust(v,y,x);
    }
  }
}
