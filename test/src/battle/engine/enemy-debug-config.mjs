// Shared debug-only enemy ability guard. No formal override, no stats/geometry changes.
// Both test-center input and the same authority core use this exact catalog-derived validation.
import {enemy,skill,item} from './catalog.mjs';
const check=(v,m)=>{if(!v)throw new Error(m);};
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const ownKeys=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.getPrototypeOf(o)===Object.prototype&&Object.keys(o).every(k=>keys.includes(k));
export function validateDebugEnemyAbilities(base,override){
 const e=enemy(typeof base==='string'?base:base?.id);
 check(ownKeys(override,['enemyId','skills','items'])&&override.enemyId===e.id&&(own(override,'skills')||own(override,'items')),'invalid enemy override entry');
 const ss=own(override,'skills')?override.skills:e.skills.map(s=>s.effectId),ii=own(override,'items')?override.items:e.items.map(i=>i.id);
 check(Array.isArray(ss)&&Object.keys(ss).length===ss.length&&ss.every(x=>typeof x==='string'&&/^\d{2}[AB]-(I|II|III|IV)$/.test(x)),'enemy override skills must be formal tier IDs');
 check(Array.isArray(ii)&&Object.keys(ii).length===ii.length&&ii.every(x=>typeof x==='string'&&/^\d{2}D$/.test(x)),'enemy override items must be formal IDs');
 const skills=ss.map(id=>skill(id)),items=ii.map(id=>item(id)),families=new Set(skills.map(s=>s.id));
 check(skills.length>=(e.kind==='boss'?2:1)&&skills.length<=(e.kind==='boss'?4:2)&&families.size===skills.length,'enemy skill slots or duplicate family invalid');
 check(items.length<=(e.kind==='boss'?2:1)&&new Set(items.map(i=>i.id)).size===items.length,'enemy item slots or duplicate item invalid');
 for(const i of items){const links=(i.bonds??'').match(/\d{2}[AB]/g)??[];check(!links.length||links.some(id=>families.has(id)),'enemy item '+i.id+' requires linked skill family '+links.join('/'));}
 return {skills:ss.slice(),items:ii.slice()};
}
export function compileDebugEnemyAbilities(base,override){const v=validateDebugEnemyAbilities(base,override);return {skills:v.skills.map(id=>skill(id)),items:v.items.map(id=>item(id))};}
