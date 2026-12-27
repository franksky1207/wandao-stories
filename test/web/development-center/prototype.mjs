// Development-only prototype mapping. This is not the formal manifest or game state.
const requests=new Map();
export function loadVisualPrototype(repoBase){
  const url=new URL('assets/battle/effects/index.json',repoBase).href;
  if(!requests.has(url))requests.set(url,fetch(url).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();}).then(m=>{
    if(!Array.isArray(m.assets)||!Array.isArray(m.mappings)||!Array.isArray(m.coverage))throw Error('原型素材索引格式不符');
    return m;
  }).catch(error=>({assets:[],mappings:[],coverage:[],error:error.message})));
  return requests.get(url);
}
export function prototypeCoverage(manifest){
  return new Map((manifest?.coverage||[]).map(x=>[x.effectId,x]));
}
export function coverageLabel(row){
  if(!row)return '尚未重建，沿用舊版';
  if(row.complete)return '原型對應素材完整（待驗收）';
  const n=row.readyAssets?.length||0;
  if(n)return '部分原型素材（缺項沿用舊版）';
  return '尚未重建，沿用舊版';
}
export function mappedCount(manifest){
  return [...prototypeCoverage(manifest).values()].filter(r=>/^\d{2}/.test(r.effectId)&&(r.complete||r.readyAssets?.length)).length;
}
