import test from 'node:test';
import assert from 'node:assert/strict';
import {createTestInitialState} from '../../src/immersive/test-session.mjs';
import {beginCraft,beginWash,chooseEquipment,equipEquipment,FORMAL_AFFIXES,equipmentQuality} from '../../src/progression/equipment.mjs';
import {effectiveGear,affixBaseline} from '../../src/battle/engine/catalog.mjs';
import {buildEquipmentComparison,itemAffixGroups} from '../../src/progression/equipment-comparison.mjs';
const actual=()=>createTestInitialState('workshop',{workshopLoadout:'advanced',ability:1080,materials:25600},1800000000000);
const sum=(item,id)=>item?.lines.filter(l=>l.id===id).reduce((t,l)=>t+l.value,0)??0;
let seed=255017;const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const close=(a,b)=>assert(Math.abs(a-b)<1e-10,`${a} != ${b}`);
function choose(s,base,index=0){beginCraft(s,base,{rng});const p=s.gear.pending;const id=p.candidates[index].id;chooseEquipment(s,p.id,index);return s.gear.inventory[id];}
test('actual 3-way crafting: full union, duplicate lines, lost/new, quality and no fabricated baseline',()=>{
 const s=actual(),base=choose(s,'weapon-dmg-4');equipEquipment(s,'weapon',base.id);
 beginCraft(s,'weapon-crit-3',{rng});const alts=s.gear.pending.candidates;
 const config={baseline:s.gear.inventory[base.id],alternatives:alts.map((item,i)=>({label:'新裝備 '+(i+1),item}))};
 const model=buildEquipmentComparison(s,config),ids=new Set([base,...alts].flatMap(i=>i.lines.map(l=>l.id)));
 assert.equal(model.columns.length,3);assert.equal(model.columns[0].baseline,true);
 assert.deepEqual(new Set(model.rows.map(r=>r.id)),ids);
 assert(model.rows.some(r=>r.values.some(v=>v.group?.lines.length===2)));
 assert(model.rows.some(r=>r.values.some(v=>v.delta?.kind==='lost')));
 assert(model.rows.some(r=>r.values.some(v=>v.delta?.kind==='new')));
 for(const row of model.rows){
  for(let i=0;i<3;i++){const item=[base,...alts][i],v=row.values[i];
   close(v.group?.total??0,sum(item,row.id));assert.deepEqual(v.group?.lines??[],item.lines.filter(l=>l.id===row.id));
   if(i)close(v.delta.value,sum(item,row.id)-sum(base,row.id));
   assert.equal(v.delta?.kind==='lost',i>0&&sum(base,row.id)>0&&sum(item,row.id)===0);
   assert.equal(v.delta?.kind==='new',i>0&&sum(base,row.id)===0&&sum(item,row.id)>0);
  }
 }
 for(const [i,col] of model.columns.entries())close(col.item.quality,equipmentQuality([base,...alts][i]));
 const without=buildEquipmentComparison(s,{alternatives:config.alternatives});assert.equal(without.columns.length,2);
 const single=buildEquipmentComparison(s,{alternatives:[config.alternatives[0]]});assert.equal(single.columns.length,1);
 const grouped=itemAffixGroups(base);for(const [id,g] of grouped)close(g.total,sum(base,id));
});
test('actual wash comparisons and effective values use existing cap authority including base critical stats',()=>{
 const s=actual();const weapon=choose(s,'weapon-crit-4');equipEquipment(s,'weapon',weapon.id);
 const armor=choose(s,'armor-hp-4');equipEquipment(s,'armor',armor.id);
 const accessory=choose(s,'accessory-cd-4');equipEquipment(s,'accessory',accessory.id);
 beginWash(s,weapon.id,[weapon.lines[0].lineId],{rng});const p=s.gear.pending;
 const baseline=p.candidates[0],alternatives=p.candidates.slice(1).map((item,i)=>({label:'洗煉結果 '+(i+1),item}));
 const model=buildEquipmentComparison(s,{baseline,baselineLabel:'原裝備',alternatives});
 assert(model.capRows.some(r=>r.id==='crit'));
 for(const [i,col] of model.columns.entries()){
  const raw={};for(const g of [p.candidates[i],armor,accessory])for(const l of g.lines)raw[l.id]=(raw[l.id]??0)+l.value;
  const authority=effectiveGear(raw);
  for(const row of model.capRows){close(row.values[i].total,authority.totals[row.id]);close(row.values[i].effective,authority.effective[row.id]);assert.equal(row.cap,FORMAL_AFFIXES.find(a=>a.id===row.id).cap);}
  close(col.item.quality,col.item.lines.reduce((n,l)=>n+l.value/affixBaseline(l.id,col.item.tier,l.main),0)/col.item.lines.length);
 }
 // Mathematical cap tests at authority boundary; not a valid equipped player.
 const clipped=effectiveGear({crit:1,critd:2,dodge:1,cd:1});for(const id of ['crit','critd','dodge','cd'])assert.equal(clipped.effective[id],FORMAL_AFFIXES.find(a=>a.id===id).cap);
});
