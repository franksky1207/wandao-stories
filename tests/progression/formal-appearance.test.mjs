import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeLocation} from '../../src/player-state/model.mjs';
import {createProgressionInitialState,refreshProductionRates} from '../../src/progression/economy.mjs';
import {buildAppearanceCatalogue} from '../../src/main-city/appearance.mjs';
import {appearanceItemSpec,appearanceIds,validateAppearanceState,quoteAppearance,purchaseAppearance,useAppearance,quoteGenderChange,changeAppearanceGender,resolveOwnedResidenceScene,appearancePortraitPath} from '../../src/main-city/appearance-authority.mjs';
import {getWorldMap,assertWorldLocation} from '../../src/exploration/world.mjs';
import {buildOwnedBattleSnapshot} from '../../src/progression/owned-battle.mjs';
import {EQUIPMENT_BASES,beginCraft,equipEquipment} from '../../src/progression/equipment.mjs';
import {skillRequirements} from '../../src/battle/engine/catalog.mjs';
const root=new URL('../../',import.meta.url);
const json=p=>JSON.parse(readFileSync(new URL(p,root),'utf8'));
const ri=json('assets/residences/residence-index.json'),oi=json('assets/outfits/outfit-index.json');
function enterHall(s,door){const d=getWorldMap('radial').doors.find(x=>x.id===door);s.location=makeLocation('radial',d.x,d.y,'down','city-hall-'+door);assertWorldLocation(s.location);}
const state=()=>{const s=createProgressionInitialState(1700000000000);enterHall(s,'shop');s.resources.gold=1_000_000;return s;};
function learn(s,id,rank){s.skills[id]=rank;for(const a of skillRequirements[id])s.abilities[a]=Math.max(s.abilities[a],[0,40,120,360,1080][rank]);refreshProductionRates(s);}
test('catalogue exact 41 houses and 120 paired themes with all approved prices/paths, no second ownership universe',()=>{
 const c=buildAppearanceCatalogue(ri,oi),ids=appearanceIds();
 assert.deepEqual(c.residence.map(v=>v.id),ids.residences);
 const male=c.outfit.filter(x=>x.gender==='male'),female=c.outfit.filter(x=>x.gender==='female');
 assert.deepEqual(male.map(x=>x.id),ids.outfits);assert.deepEqual(female.map(x=>x.id),ids.outfits);
 assert.deepEqual(Array.from({length:7},(_,i)=>c.residence.filter(x=>x.tier===i).length),[1,12,10,8,5,3,2]);
 assert.equal(c.residence.reduce((s,x)=>s+x.price,0),4320000);assert.equal(male.reduce((s,x)=>s+x.price,0),400000);
 const s=state();
 for(const x of c.residence){const q=appearanceItemSpec('residence',x.id);assert.equal(q.price,x.price);s.appearance.residences.push(...(x.free?[]:[x.id]));s.appearance.residenceId=x.id;const scene=resolveOwnedResidenceScene({doorId:'residence',id:'city-hall-residence'},s);assert.equal(scene.id,'city-hall-residence');assert.equal(scene.scenePath,x.path);assert.equal(scene.panoramaPath,x.panorama?.path);}
 s.appearance.outfits=ids.outfits.slice();for(const x of c.outfit){s.settings.exploreGender=x.gender;s.appearance.outfitId=x.id;assert.equal(appearancePortraitPath(s),x.path);}
});
test('shop purchase and private use: permanent ownership, no auto-change, no discount for gender, advanced prerequisites, free use',()=>{
 const s=state(),initial=s.resources.gold;
 assert.throws(()=>purchaseAppearance(s,'outfit','outfit-01-03'),/先購入/);
 purchaseAppearance(s,'outfit','outfit-01-02');purchaseAppearance(s,'outfit','outfit-01-01');purchaseAppearance(s,'outfit','outfit-01-03');
 assert.equal(s.resources.gold,initial-10000);assert.equal(s.appearance.outfitId,'initial');assert.throws(()=>purchaseAppearance(s,'outfit','outfit-01-03'),/已持有/);
 assert.throws(()=>useAppearance(s,'outfit','outfit-01-03'),/私人住宅/);
 learn(s,'31A',3);learn(s,'31N',3);s.fragments['31D']=4;s.items.push('31D');
 assert.equal(quoteAppearance(s,'residence','residence-13').cost,30000);purchaseAppearance(s,'residence','residence-13');
 const b=s.resources.gold;assert.equal(quoteGenderChange(s,'female').cost,40000);changeAppearanceGender(s,'female');assert.equal(s.resources.gold,b-40000);
 assert.deepEqual(s.appearance.outfits,['initial','outfit-01-02','outfit-01-01','outfit-01-03']);
 assert.equal(s.appearance.residenceId,'residence-00');enterHall(s,'residence');const gold=s.resources.gold;
 assert.throws(()=>changeAppearanceGender(s,'male'),/外觀商店/);assert.throws(()=>purchaseAppearance(s,'outfit','outfit-40-02'),/外觀商店/);
 useAppearance(s,'outfit','outfit-01-03');useAppearance(s,'residence','residence-13');assert.equal(s.resources.gold,gold);assert.equal(appearancePortraitPath(s),'assets/outfits/01/03/female-front.webp');
 useAppearance(s,'outfit','initial');useAppearance(s,'residence','residence-00');assert.equal(s.resources.gold,gold);
 assert.throws(()=>useAppearance(s,'outfit','outfit-02-01'),/尚未持有/);
 validateAppearanceState(s);
});
test('authority rejects forged references, improper location/activity and insufficient balances without mutation',()=>{
 const s=state();const before=structuredClone(s.appearance);
 s.resources.gold=1999;assert.throws(()=>purchaseAppearance(s,'outfit','outfit-01-01'),/不足/);assert.equal(s.resources.gold,1999);assert.deepEqual(s.appearance,before);
 s.resources.gold=50000;s.location.sceneId=null;assert.throws(()=>purchaseAppearance(s,'outfit','outfit-01-01'),/外觀商店/);
 enterHall(s,'shop');s.location.x=768;s.location.y=490;assert.throws(()=>purchaseAppearance(s,'outfit','outfit-01-01'),/外觀商店/);enterHall(s,'shop');s.activity={};assert.throws(()=>purchaseAppearance(s,'outfit','outfit-01-01'),/目前活動/);s.activity=null;
 for(const mutate of [a=>a.appearance.residences.push('residence-41'),a=>a.appearance.residences=[],a=>a.appearance.outfitId='outfit-02-01',a=>a.appearance.outfits.push('outfit-02-03'),a=>a.appearance.outfits.push('initial'),a=>a.settings.exploreGender='unknown']){
  const forged=structuredClone(s);mutate(forged);assert.throws(()=>validateAppearanceState(forged));
 }
});
test('formal owned battle snapshot rejects unowned/forged gear, uses fixed direct spec and does not grant damage eligibility to healers',()=>{
 const s=state();learn(s,'09A',1);learn(s,'36A',1);assert.equal(buildOwnedBattleSnapshot(s).entryEligible,false);
 learn(s,'01A',1);learn(s,'20N',1);enterHall(s,'workshop');
 s.resources['岩芯鋼']=s.resources['韌藤絲']=s.resources['隕晶砂']=4000;
 const base=EQUIPMENT_BASES.find(x=>x.kind==='weapon'&&x.tier===1);
 const craft=beginCraft(s,base.baseId);equipEquipment(s,'weapon',craft.equipmentId);
 s.settings.spec='召喚';const snap=buildOwnedBattleSnapshot(s);
 assert.equal(snap.entryEligible,true);assert.equal('specResolutionRequired' in snap,false);assert.equal(snap.ownership.spec,'直擊');
 assert.deepEqual(snap.ownership.skills,{'09A':1,'36A':1,'01A':1});assert.deepEqual(snap.ownership.nonCombatRanks,{'20N':1});assert.equal(snap.ownership.equipment.length,1);
 assert.equal(snap.ownership.equipment[0].kind,'weapon');
 const forged=structuredClone(s);forged.gear.inventory[craft.equipmentId].lines[0].value=1e12;assert.throws(()=>buildOwnedBattleSnapshot(forged));
 const fake=structuredClone(s);fake.gear.equipped.weapon='unowned';assert.throws(()=>buildOwnedBattleSnapshot(fake));
 const pending=structuredClone(s);pending.gear.pending={};assert.throws(()=>buildOwnedBattleSnapshot(pending));
 const bad=structuredClone(s);bad.skills['01A']=4;assert.throws(()=>buildOwnedBattleSnapshot(bad));
});
