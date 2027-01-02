import test from 'node:test';
import assert from 'node:assert/strict';
import {EQUIPMENT_BASES,FORMAL_AFFIXES,craftQuote,washQuote,salvageQuote,beginCraft,beginWash,chooseEquipment,equipEquipment,lockEquipment,salvageEquipment,markEquipmentViewed,validateEquipmentState,readEquippedGear,affixQuality,equipmentQuality,compareEquipment,describeEquipment,createEquipmentActions} from '../../src/progression/equipment.mjs';
import {freshPlayerState,SCHEMA_VERSION,migrateState,RESOURCE_KEYS,copy} from '../../src/player-state/model.mjs';
import {affixBaseline,normalizeGear,skillRequirements} from '../../src/battle/engine/catalog.mjs';
import {canAct,movePlayer} from '../../src/player-state/activities.mjs';
const clock=1800000000000;
function setup(items=[]){const s=freshPlayerState(clock);Object.assign(s.location,{sceneId:'city-hall-workshop',x:1076,y:286});for(const a of Object.keys(s.abilities))s.abilities[a]=1080;for(const k of Object.keys(skillRequirements))s.skills[k]=4;for(const k of RESOURCE_KEYS)s.resources[k]=1000000;s.items=items;for(const k of items)s.fragments[k]=4;return s;}
function seeded(seed=19){let n=seed>>>0;return ()=>{n=(n*1664525+1013904223)>>>0;return n/2**32;}}
function roll(seed=19){let n=0;return {rng:seeded(seed),makeId:()=>`item-${seed}-${n++}`};}
test('28 bases, 19 affixes and all legal main/sub line counts, skill types and unchanged engine envelopes',()=>{
 const s=setup(),r=roll();assert.equal(EQUIPMENT_BASES.length,28);assert.equal(FORMAL_AFFIXES.length,19);
 assert.deepEqual(Object.fromEntries(['weapon','armor','accessory'].map(k=>[k,EQUIPMENT_BASES.filter(x=>x.kind===k).length])),{weapon:12,armor:4,accessory:12});
 for(const base of EQUIPMENT_BASES){
  const q=craftQuote(s,base.baseId),before=copy(s.resources);
  assert(q.allowed);const out=beginCraft(s,base.baseId,r);assert.equal(out.status,'created');
  const item=s.gear.inventory[out.equipmentId];assert.equal(item.main,base.main);assert.equal(item.lines.length,base.tier+1);assert.equal(new Set(item.lines.slice(1).map(x=>x.id)).size,base.tier);
  for(const l of item.lines){const b=affixBaseline(l.id,item.tier,l.main);assert(l.value>=b*.75&&l.value<=b*1.25);assert.equal(typeof affixQuality(l,item.tier).label,'string');}
  for(const [k,v] of Object.entries(q.cost))assert.equal(before[k]-s.resources[k],v);
  normalizeGear([item]);validateEquipmentState(s);
  assert.equal(describeEquipment(item).quality,item.lines.reduce((acc,l)=>acc+l.value/affixBaseline(l.id,item.tier,l.main),0)/item.lines.length);
 }
 assert.equal(Object.keys(s.gear.inventory).length,28);
 for(const id of ['armor-hp-4','weapon-dmg-4','accessory-area-2']){
  const x=Object.values(s.gear.inventory).find(x=>x.baseId===id);equipEquipment(s,x.kind,x.id);
 }
 assert.equal(readEquippedGear(s).length,3);assert.equal(normalizeGear(readEquippedGear(s)).slots.length,3);
});
test('only learned tiers/workshop, exact quarter discounts and refunds from pre-discount original cost',()=>{
 const s=setup(['05D','02D','03D']);delete s.skills['20N'];assert(!craftQuote(s,'weapon-dmg-1').allowed);assert.throws(()=>beginCraft(s,'weapon-dmg-1'));
 s.skills['20N']=2;assert(!craftQuote(s,'weapon-dmg-3').allowed);s.location.sceneId=null;assert(!craftQuote(s,'weapon-dmg-2').allowed);s.location.sceneId='city-hall-workshop';s.location.x=768;assert(!craftQuote(s,'weapon-dmg-2').allowed);s.location.x=1076;
 const before=copy(s.resources),q=craftQuote(s,'weapon-dmg-2');assert.deepEqual(q.cost,{岩芯鋼:600,韌藤絲:800,隕晶砂:600});
 const a=beginCraft(s,'weapon-dmg-2',roll(23)),g=s.gear.inventory[a.equipmentId];assert.equal(s.resources['岩芯鋼'],before['岩芯鋼']-600);
 const w=washQuote(s,g.id,[]);assert.deepEqual(w.cost,{定相砂:3.75,映靈露:5});
 const prewash=copy(s.resources);beginWash(s,g.id,[],roll(25));assert.deepEqual(s.gear.pending.candidates[0],g);
 chooseEquipment(s,s.gear.pending.id,0);assert.equal(s.resources['定相砂'],prewash['定相砂']-3.75);
 assert.deepEqual(salvageQuote(s,[g.id]).refund,{岩芯鋼:320,韌藤絲:320,隕晶砂:320});
 const oldWash=s.resources['定相砂'];salvageEquipment(s,[g.id]);assert.equal(s.resources['定相砂'],oldWash);assert(!s.gear.inventory[g.id]);assert(s.resources['岩芯鋼']<before['岩芯鋼']);
});
test('double craft one debit, candidate choice indivisible; activity, equip, lock, wash and salvage are blocked',()=>{
 for(const [kind,key,id] of [['weapon','20D','weapon-crit-1'],['armor','23D','armor-hp-2'],['accessory','27D','accessory-cd-3']]){
  const s=setup([key]),before=copy(s.resources);beginCraft(s,id,roll(31));const p=s.gear.pending;
  assert.equal(p.candidates.length,2);assert.notDeepEqual(p.candidates[0].lines.map(x=>x.value),p.candidates[1].lines.map(x=>x.value));assert.equal(Object.keys(s.gear.inventory).length,0);assert(!canAct(s));assert.throws(()=>movePlayer(s,s.location));assert.throws(()=>beginCraft(s,id));assert.throws(()=>equipEquipment(s,kind,null));assert.throws(()=>lockEquipment(s,p.candidates[0].id,true));assert.throws(()=>salvageEquipment(s,[p.candidates[0].id]));assert.throws(()=>chooseEquipment(s,p.id,2));
  for(const [k,v] of Object.entries(p.cost))assert.equal(before[k]-s.resources[k],v);
  const selected=p.candidates[1];chooseEquipment(s,p.id,1);assert.deepEqual(s.gear.inventory[selected.id],selected);assert(!s.gear.inventory[p.candidates[0].id]);assert.equal(Object.keys(s.gear.inventory).length,1);assert.throws(()=>chooseEquipment(s,p.id,1));validateEquipmentState(s);
 }
});
test('wash original/A/B whole item; all four legal lock counts, full-lock refusal, IDs and collection lock preserved',()=>{
 const s=setup(['21D']),r=roll(34);const {equipmentId}=beginCraft(s,'armor-hp-4',r);
 lockEquipment(s,equipmentId,true);equipEquipment(s,'armor',equipmentId);
 for(let count=0;count<5;count++){
  const original=copy(s.gear.inventory[equipmentId]),locked=original.lines.slice(0,count).map(x=>x.lineId),q=washQuote(s,equipmentId,locked);
  assert.deepEqual(q.cost,{定相砂:[5,20,40,80,160][count],映靈露:[5,20,40,80,160][count]});assert.equal(q.candidateCount,3);
  beginWash(s,equipmentId,locked,r);const p=s.gear.pending;assert.deepEqual(s.gear.inventory[equipmentId],original);assert.deepEqual(p.candidates[0],original);
  for(const candidate of p.candidates.slice(1)){assert.equal(candidate.id,original.id);assert.equal(candidate.revision,original.revision+1);assert.deepEqual(candidate.lines.slice(0,count),original.lines.slice(0,count));assert.deepEqual(candidate.lines.map(x=>[x.lineId,x.id,x.main]),original.lines.map(x=>[x.lineId,x.id,x.main]));}
  chooseEquipment(s,p.id,2);assert.deepEqual(s.gear.inventory[equipmentId],p.candidates[2]);assert.equal(s.gear.equipped.armor,equipmentId);validateEquipmentState(s);
 }
 const g=s.gear.inventory[equipmentId];assert(!washQuote(s,equipmentId,g.lines.map(x=>x.lineId)).allowed);assert(!washQuote(s,equipmentId,['invalid']).allowed);assert(!washQuote(s,'__proto__',[]).allowed);assert.throws(()=>lockEquipment(s,'__proto__',true));assert(!Object.hasOwn(Object.prototype,'locked'));assert(!washQuote(s,equipmentId,[g.lines[0].lineId,g.lines[0].lineId]).allowed);
 assert.throws(()=>salvageEquipment(s,[equipmentId]));equipEquipment(s,'armor',null);assert.throws(()=>salvageEquipment(s,[equipmentId]));lockEquipment(s,equipmentId,false);salvageEquipment(s,[equipmentId]);
});
test('batch salvage atomic eligibility, no duplicate IDs or locked/worn removal; forged save candidates rejected',()=>{
 const s=setup(),r=roll(42),a=beginCraft(s,'weapon-dmg-1',r).equipmentId,b=beginCraft(s,'weapon-crit-2',r).equipmentId,c=beginCraft(s,'armor-hp-3',r).equipmentId;
 assert.throws(()=>salvageEquipment(s,[a,a]));equipEquipment(s,'armor',c);assert.throws(()=>salvageEquipment(s,[a,c]));assert.equal(Object.keys(s.gear.inventory).length,3);
 assert.deepEqual(salvageEquipment(s,[a,b]).refund,{岩芯鋼:480,韌藤絲:480,隕晶砂:480});assert.deepEqual(Object.keys(s.gear.inventory),[c]);validateEquipmentState(s);
 for(const change of [x=>x.gear.inventory[c].lines[1].id='dmg',x=>x.gear.inventory[c].lines[1].value=999,x=>x.gear.inventory[c].baseId='weapon-dmg-3',x=>x.gear.inventory[c].lines[1].lineId=x.gear.inventory[c].lines[0].lineId,x=>x.gear.equipped.weapon=c]){const x=copy(s);change(x);assert.throws(()=>validateEquipmentState(x));}
 const w=setup(['20D']);beginCraft(w,'weapon-dmg-1',r);
 for(const change of [x=>x.gear.pending.cost['岩芯鋼']=0,x=>x.gear.pending.candidates[1].id=x.gear.pending.candidates[0].id,x=>x.gear.pending.candidates[1].lines[0].lineId=x.gear.pending.candidates[0].lines[0].lineId]){const x=copy(w);change(x);assert.throws(()=>validateEquipmentState(x));}
});
test('quality unchanged truncated normal distribution and exact baseline',()=>{
 const rng=seeded(432),s=setup();const bins=Array(6).fill(0),labels=['普通','優良','稀有','史詩','傳說','極品'];let sum=0;
 for(let i=0;i<12000;i++){const item=beginCraft(s,'weapon-dmg-1',{rng,makeId:(()=>{let n=0;return ()=>i+'-'+n++;})()});const g=s.gear.inventory[item.equipmentId],q=affixQuality(g.lines[0],g.tier);sum+=q.ratio;bins[labels.indexOf(q.label)]++;salvageEquipment(s,[g.id]);if(s.resources['岩芯鋼']<400)for(const key of ['岩芯鋼','韌藤絲','隕晶砂'])s.resources[key]=1000000;}
 assert(Math.abs(sum/12000-1)<.002);for(let i=0;i<6;i++)assert(Math.abs(bins[i]/12000-[.25,.25,.25,.15,.09,.01][i])<.015);
 const b=affixBaseline('dmg',1,true);assert.equal(affixQuality({id:'dmg',main:true,value:b*.75},1).label,'普通');assert.equal(affixQuality({id:'dmg',main:true,value:b*1.25},1).label,'極品');
 console.log('C2 distribution 12000 main lines:',JSON.stringify({bins,meanRatio:sum/12000}));
});
test('v3 migration retains v3 collections/resources/gear identity, no pending candidate; current clone stable',()=>{
 const s=setup(),base=beginCraft(s,'weapon-dmg-1',roll(77));equipEquipment(s,'weapon',base.equipmentId);const old=copy(s);old.version=3;delete old.gear.pending;delete old.gear.inventory[base.equipmentId].newUnread;old.resources['定相砂']=3.75;
 const migrated=migrateState(old);assert.equal(migrated.version,SCHEMA_VERSION);assert.equal(migrated.gear.pending,null);assert.deepEqual(migrated.gear.inventory,{[base.equipmentId]:{...s.gear.inventory[base.equipmentId],newUnread:false}});assert.deepEqual(migrated.gear.equipped,s.gear.equipped);assert.deepEqual(migrated.collections,s.collections);assert.equal(migrated.resources['定相砂'],3.75);assert.deepEqual(migrateState(migrated),migrated);
});
test('rapid equivalent invocation shares same in-flight service command for one purchase',async()=>{
 let calls=0,release;const service={command(){calls++;return new Promise(r=>release=r);}};
 const a=createEquipmentActions(service),b=createEquipmentActions(service),p=a.craft('weapon-dmg-1'),q=b.craft('weapon-dmg-1');
 assert.equal(p,q);await assert.rejects(()=>a.craft('weapon-crit-1'));release({result:'one'});assert.deepEqual(await p,{result:'one'});assert.equal(calls,1);
});

test('confirmed whole-batch salvage refuses any stale item revision, including washed quality and wear/lock round trip',()=>{
 const s=setup(['21D']),r=roll(124),a=beginCraft(s,'weapon-dmg-1',r).equipmentId,b=beginCraft(s,'armor-hp-1',r).equipmentId;
 let q=salvageQuote(s,[a,b]);beginWash(s,a,[],r);
 chooseEquipment(s,s.gear.pending.id,1);
 let prior=copy(s);assert.throws(()=>salvageEquipment(s,[a,b],{expectedRevisions:q.expectedRevisions}),/裝備已變更/);assert.deepEqual(s,prior);
 q=salvageQuote(s,[a,b]);equipEquipment(s,'weapon',a);equipEquipment(s,'weapon',null);prior=copy(s);assert.throws(()=>salvageEquipment(s,[a,b],{expectedRevisions:q.expectedRevisions}),/裝備已變更/);assert.deepEqual(s,prior);
 q=salvageQuote(s,[a,b]);lockEquipment(s,b,true);lockEquipment(s,b,false);prior=copy(s);assert.throws(()=>salvageEquipment(s,[a,b],{expectedRevisions:q.expectedRevisions}),/裝備已變更/);assert.deepEqual(s,prior);
 q=salvageQuote(s,[a,b]);assert.deepEqual(salvageEquipment(s,[a,b],{expectedRevisions:q.expectedRevisions}).refund,q.refund);assert.deepEqual(s.gear.inventory,{});
});
test('formal salvage service rejects missing confirmed revisions before dispatch; confirmed stale batch leaves all intact',async()=>{
 const s=setup(['21D']),r=roll(125),a=beginCraft(s,'weapon-dmg-1',r).equipmentId,b=beginCraft(s,'armor-hp-1',r).equipmentId;
 let calls=0;const service={command:async(_kind,input,mutator)=>{calls++;assert.equal(typeof input.expectedRevisions[a],'number');return mutator(s);}},actions=createEquipmentActions(service);
 await assert.rejects(()=>actions.salvage([a,b]));assert.equal(calls,0);
 const q=salvageQuote(s,[a,b]);beginWash(s,a,[],r);chooseEquipment(s,s.gear.pending.id,2);const prior=copy(s);
 await assert.rejects(()=>actions.salvage([a,b],{expectedRevisions:q.expectedRevisions}),/裝備已變更/);assert.deepEqual(s,prior);
 const fresh=salvageQuote(s,[a,b]);await actions.salvage([a,b],{expectedRevisions:fresh.expectedRevisions});assert.equal(Object.keys(s.gear.inventory).length,0);
});

test('overall quality is an equal mean of each actual main/sub baseline; two exact descending sort orders',()=>{
 const s=setup(),r=roll(111),a=beginCraft(s,'weapon-dmg-1',r).equipmentId,b=beginCraft(s,'weapon-crit-1',r).equipmentId,c=beginCraft(s,'armor-hp-4',r).equipmentId,d=beginCraft(s,'accessory-qty-1',r).equipmentId;
 const [ga,gb,gc,gd]=[a,b,c,d].map(id=>s.gear.inventory[id]);
 const setRatios=(g,ratios)=>g.lines.forEach((l,i)=>l.value=affixBaseline(l.id,g.tier,l.main)*ratios[i]);
 setRatios(ga,[1.25,.75]);setRatios(gb,[.75,1.25]);setRatios(gc,[.8,1,1,.9,.95]);setRatios(gd,[1.00009,1]);
 assert.equal(equipmentQuality(ga),1);assert.equal(describeEquipment(gb).quality,1);
 assert(Math.abs(equipmentQuality(gc)-.93)<1e-12);assert(Math.abs(equipmentQuality(gd)-1.000045)<1e-12);
 assert(affixQuality(ga.lines[0],ga.tier).percentile>affixQuality(gb.lines[0],gb.tier).percentile);
 // Quality ties cannot depend on main-line percentile. Tier first chooses
 // the higher grade even when another piece has superior average rolls.
 assert.equal([ga,gc,gd].sort((a,b)=>compareEquipment(a,b,'tier-quality'))[0].id,c);
 assert.equal([ga,gc,gd].sort((a,b)=>compareEquipment(a,b,'quality-tier'))[0].id,d);
 assert(compareEquipment(ga,gd,'quality-tier')>0);
 assert.equal(Math.sign(compareEquipment(ga,gb)),Math.sign(a.localeCompare(b)));
});
test('new gear is unread until its own explicit view; candidates, wash and salvage retain the same rule without combat or value changes',()=>{
 const s=setup(['20D','21D']),r=roll(112),a=beginCraft(s,'armor-hp-1',r).equipmentId;
 assert(s.gear.inventory[a].newUnread);
 beginCraft(s,'weapon-dmg-1',r);let p=s.gear.pending;
 assert(p.candidates.every(g=>g.newUnread));assert.equal(Object.keys(s.gear.inventory).length,1);
 assert.throws(()=>markEquipmentViewed(s,a));
 const b=p.candidates[1].id;chooseEquipment(s,p.id,1);assert(s.gear.inventory[b].newUnread);assert(!s.gear.inventory[p.candidates[0].id]);
 equipEquipment(s,'armor',a);const before=copy(s),beforeBuild=readEquippedGear(s);
 const v=markEquipmentViewed(s,a);assert(v.changed);assert(!s.gear.inventory[a].newUnread);assert(s.gear.inventory[b].newUnread);
 before.gear.inventory[a].newUnread=false;assert.deepEqual(s,before);assert.deepEqual(readEquippedGear(s),beforeBuild);
 assert(!markEquipmentViewed(s,a).changed);assert.deepEqual(s,before);
 const read=s.gear.inventory[a].newUnread;beginWash(s,a,[],r);p=s.gear.pending;assert(p.candidates.every(g=>g.newUnread===read));chooseEquipment(s,p.id,2);assert(!s.gear.inventory[a].newUnread);
 beginWash(s,b,[],r);p=s.gear.pending;assert(p.candidates.every(g=>g.newUnread));chooseEquipment(s,p.id,0);assert(s.gear.inventory[b].newUnread);
 salvageEquipment(s,[b]);assert(!s.gear.inventory[b]);assert.throws(()=>markEquipmentViewed(s,b));validateEquipmentState(s);
});
test('version4 migration: prior inventory is read, interrupted craft first is new, and old wash candidate preserves read state',()=>{
 const s=setup(['20D','21D']),r=roll(115),a=beginCraft(s,'armor-hp-1',r).equipmentId;equipEquipment(s,'armor',a);
 beginCraft(s,'weapon-dmg-1',r);const first=s.gear.pending.candidates[0].id;
 const legacy=x=>{const old=copy(x);old.version=4;for(const g of Object.values(old.gear.inventory))delete g.newUnread;for(const g of old.gear.pending?.candidates??[])delete g.newUnread;return old};
 const old=legacy(s),m=migrateState(old);assert.equal(m.version,SCHEMA_VERSION);assert.equal(SCHEMA_VERSION,6);validateEquipmentState(m);
 assert(!m.gear.inventory[a].newUnread);assert(m.gear.pending.candidates.every(g=>g.newUnread));assert.equal(m.gear.pending.candidates[0].id,first);
 const stripped=copy(m);stripped.version=4;for(const g of Object.values(stripped.gear.inventory))delete g.newUnread;for(const g of stripped.gear.pending.candidates)delete g.newUnread;
 assert.deepEqual(stripped,old);
 chooseEquipment(m,m.gear.pending.id,0);assert(m.gear.inventory[first].newUnread);
 beginWash(m,first,[],r);const w=migrateState(legacy(m));assert(!w.gear.inventory[first].newUnread);assert(w.gear.pending.candidates.every(g=>!g.newUnread));validateEquipmentState(w);
 assert.deepEqual(migrateState(w),w);
});
test('strict new indicator validation and view operation contract',async()=>{
 const s=setup(),r=roll(116),a=beginCraft(s,'armor-hp-1',r).equipmentId;
 const bad=copy(s);bad.gear.inventory[a].newUnread='true';assert.throws(()=>validateEquipmentState(bad));
 const service={command:async(kind,input,mutator,opts)=>{assert.equal(kind,'equipment-view');assert.deepEqual(input,{equipmentId:a});assert.deepEqual(opts,{operationId:'read-a'});return mutator(s);}};
 const actions=createEquipmentActions(service),v=await actions.markViewed(a,{operationId:'read-a'});assert(v.changed);assert(!s.gear.inventory[a].newUnread);
});
