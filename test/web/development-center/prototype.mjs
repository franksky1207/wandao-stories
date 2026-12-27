// Formal presentation index. Keep the historical module path for workbench
// imports; the root's prototype fields are historical, never current coverage.
import {FORMAL_VISUAL} from '../../src/battle/presentation/formal-mappings.generated.mjs';
const requests=new Map();
export function loadVisualPrototype(repoBase){
  const url=new URL('assets/battle/effects/index.json',repoBase).href;
  if(!requests.has(url))requests.set(url,fetch(url).then(r=>{if(!r.ok)throw Error('正式特效索引載入失敗：HTTP '+r.status);return r.json();}).then(m=>{
    if(!Array.isArray(m.assets)||!Array.isArray(m.stage3?.coverage)||!FORMAL_VISUAL?.rows)throw Error('正式特效素材索引格式不符');
    return m;
  }).catch(error=>{requests.delete(url);throw error;}));
  return requests.get(url);
}
export function prototypeCoverage(manifest){
  const available=new Set((manifest?.assets||[]).map(a=>a.id));
  return new Map((manifest?.stage3?.coverage||[]).map(x=>{
    const rows=FORMAL_VISUAL.rows[x.effectId]||{};
    const ids=[...new Set(Object.values(rows).flat())];
    return [x.effectId,{...x,complete:Boolean(x.completeMaterialCoverage&&ids.length&&ids.every(id=>available.has(id))),readyAssets:x.readyAssets||[],formalEvents:rows}];
  }));
}
export function coverageLabel(row){
  if(!row)return '未找到正式效果配置';
  if(row.complete)return '正式素材及事件配置已備';
  const n=row.readyAssets?.length||0;
  return n?'部分對應（需檢查接線）':'未找到正式對應素材';
}
export function mappedCount(manifest){
  return [...prototypeCoverage(manifest).values()].filter(r=>/^\d{2}/.test(r.effectId)&&r.complete).length;
}
