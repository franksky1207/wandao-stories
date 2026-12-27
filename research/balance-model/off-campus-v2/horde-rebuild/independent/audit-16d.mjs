import fs from 'node:fs';import assert from 'node:assert/strict';
import {createContext as engCtx} from '../../../../../src/battle/engine/model.mjs';
import {skill as engSkill,item as engItem} from '../../../../../src/battle/engine/catalog.mjs';
import {castSkill as engCast} from '../../../../../src/battle/engine/skills.mjs';
import {createContext as resCtx} from '../../model.mjs';import {skill as resSkill,item as resItem} from '../../catalog.mjs';import {castSkill as resCast} from '../../skills.mjs';
const evidence={scope:'16D source-specific legal event timing; same fixtures in research and actual formal model. Isolated geometry, no late-stage career claims. The 16A split is one pre-established Y point; the two formal source routes are 16A and 16B, verified separately.',rows:[]};
for(const [sk,y,expected] of [['16A',.60,42],['16A',.34,0],['16B',.60,42]]){
 const pair=[];
 for(const [name,make,skill,item,cast] of [['formal',engCtx,engSkill,engItem,engCast],['research',resCtx,resSkill,resItem,resCast]]){
  const p={id:'p',team:'player',kind:'player',x:.5,y:.7,r:.032,hp:500,maxHp:1000,attack:100,skills:[skill(sk,4)],items:[item('16D')],gear:{}};
  const e={id:'king',team:'enemy',kind:'boss',sizeClass:'boss',x:.5,y,r:.06,hp:2e3,maxHp:2e3,attack:100,state:{},skills:[],items:[],gear:{}};
  assert.ok(.7-y>p.r+e.r);
  const ctx=make({actors:[p,e],params:{scale:.07,step:.0125},mode:'debug',seed:91});
  assert.ok(cast(ctx,ctx.actor('p'),skill(sk,4),'root-'+sk));ctx.runUntil(15);
  const trace=ctx.getTrace(),named=trace.filter(x=>x.type==='hook'&&['splitResolved','mainHammer'].includes(x.eventName)),hits=trace.filter(x=>x.type==='hit'&&x.itemId==='16D'),native=trace.filter(x=>x.type==='hit'&&x.skillId===sk&&x.family==='P');
  assert.equal(named.length,1);assert.equal(named[0].eventName,sk==='16A'?'splitResolved':'mainHammer');
  assert.equal(ctx.metrics.damageBySource['p|16D']??0,expected);assert.equal(hits.length,expected?1:0);assert.ok(hits.every(x=>x.targetId==='king'&&x.family==='I'&&x.terminal===true));
  if(sk==='16A'){assert.ok(named[0].t>0);assert.ok(native.filter(x=>x.segment<=1).every(x=>x.t>=named[0].t));}
  else assert.ok(native.length&&native[0].t===named[0].t);
  const row={name,sk,y,named:named.map(({t,type,eventName,segment,family})=>({t,type,eventName,segment,family})),hits:hits.map(({t,targetId,actual,family,terminal})=>({t,targetId,actual,family,terminal})),native:native.map(({t,targetId,segment,actual})=>({t,targetId,segment,actual})),actualItemDamage:ctx.metrics.damageBySource['p|16D']??0};
  evidence.rows.push(row);const {name:_,...v}=row;pair.push(v);
 }
 assert.deepEqual(pair[0],pair[1]);
}
fs.writeFileSync(new URL('./16d-result.json',import.meta.url),JSON.stringify(evidence,null,2)+'\n');
console.log(evidence.rows.map(r=>({model:r.name,skill:r.sk,targetY:r.y,hook:r.named[0],damage:r.actualItemDamage})));
