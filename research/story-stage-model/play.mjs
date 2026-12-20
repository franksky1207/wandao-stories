export const PLAY_NAMES = Object.freeze(['行動選擇','場景探索','直接操作','物品使用','組合創造','排列配置','參數調整']);
export const PLAY_QUOTAS = Object.freeze({
  1: Object.freeze([3,5,7,5,4,3,3]),
  2: Object.freeze([3,4,4,4,5,6,4]),
});

function seeded(seed) {
  let state = 2166136261;
  for (const c of String(seed)) state = Math.imul(state ^ c.codePointAt(0),16777619);
  return () => {
    let t = state = (state + 0x6D2B79F5) | 0;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function score(row) {
  const counts = [0,0,0,0,0,0,0];
  const thirds = Array.from({length:3},()=>[0,0,0,0,0,0,0]);
  const last = [-30,-30,-30,-30,-30,-30,-30];
  let cost = 0;
  for (let i=0; i<row.length; i++) {
    const k = row[i];
    if (k === null) continue;
    counts[k]++;
    thirds[Math.min(2, Math.floor(i*3/40))][k]++;
    const d = i-last[k];
    if (d < 5) cost += (5-d)*4;
    if (d < 10) cost += 10-d;
    last[k] = i;
  }
  for (let k=0; k<7; k++) {
    if (!counts[k]) cost += 1000;
    cost += (counts[k]-20/7)**2;
    for (const part of thirds) cost += Math.max(0,part[k]-1)**2*2;
  }
  return cost;
}

export function assignPlay(routes,types,seed,optimize=true) {
  const random = seeded(seed);
  const int = n => Math.floor(random()*n);
  const result = types.map(row=>row.map(()=>null));
  const groups = new Map;
  if (routes.length!==120 || types.length!==120) throw new Error('需要 120 條路線');
  for (let r=0;r<routes.length;r++) {
    const {visits} = routes[r];
    if (types[r].length!==40 || visits.length!==40) throw new Error('路線訪站或關卡長度錯誤');
    for (let i=0;i<40;i++) {
      const type = types[r][i];
      if (type!==1 && type!==2) continue;
      const host = visits[i];
      if (host==null || host==='') throw new Error('互動關缺少學院');
      if (!groups.has(host)) groups.set(host,[[],[],[]]);
      groups.get(host)[type].push([r,i]);
    }
  }
  if (groups.size!==40) throw new Error('需要 40 個受訪學院');
  const blocks = [];
  for (const [host,buckets] of groups) {
    for (const type of [1,2]) {
      const slots = buckets[type];
      const bag = PLAY_QUOTAS[type].flatMap((n,k)=>Array(n).fill(k));
      if (slots.length!==bag.length) throw new Error(`配額不符：${host}/${type}，實際 ${slots.length}，需要 ${bag.length}`);
      for (let j=bag.length-1;j>0;j--) {
        const k=int(j+1);
        [bag[j],bag[k]]=[bag[k],bag[j]];
      }
      slots.forEach(([r,i],j)=>{result[r][i]=bag[j]});
      blocks.push(slots);
    }
  }
  if (!optimize) return result;
  const scores = result.map(score);
  let total = scores.reduce((a,b)=>a+b,0);
  let bestTotal = total;
  let best = result.map(row=>row.slice());
  const steps = 120_000;
  for (let n=0;n<steps;n++) {
    const slots = blocks[int(blocks.length)];
    const [r,i] = slots[int(slots.length)], [s,j] = slots[int(slots.length)];
    if (result[r][i]===result[s][j]) continue;
    [result[r][i],result[s][j]]=[result[s][j],result[r][i]];
    const a=score(result[r]), b=r===s ? 0 : score(result[s]);
    const delta = a+b-scores[r]-(r===s?0:scores[s]);
    const temperature = 4*Math.pow(0.06,n/steps);
    if (delta<0 || random()<Math.exp(-delta/temperature)) {
      scores[r]=a;
      if(r!==s) scores[s]=b;
      total+=delta;
      if (total<bestTotal-1e-8) {
        bestTotal=total;
        best=result.map(row=>row.slice());
      }
    } else {
      [result[r][i],result[s][j]]=[result[s][j],result[r][i]];
    }
  }
  return best;
}
