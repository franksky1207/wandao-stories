// Targeted family routing tests. Uses only deterministic helper harness and
// actual candidate source. Integrated core tests are separate from these.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {route21to40} from './skills-21-40.mjs';
import {distance,queryArea,queryLine,queryCone} from './geometry.mjs';
const src=JSON.parse(readFileSync(new URL('../battle-integrated-candidates.json',import.meta.url)));
const source=id=>src.skills.find(s=>s.id===id);
const mk=(id,x,y)=>({id,x,y,r:.015,alive:true,hp:1000});
const unit=(a,b)=>{const len=distance(a,b)||1;return {x:(b.x-a.x)/len,y:(b.y-a.y)/len};};
const p=(a,b,n)=>({x:a.x+b.x*n,y:a.y+b.y*n});
function fixture(id,tier,actors,opts={}){
 const src=source(id),skill={...src,tier,segments:src.numeric.tiers[tier-1].segments};const O={x:.2,y:.5},C={x:.5,y:.5};const r={id:'r',skill,origin:O,aim:C,primaryId:actors[0]?.id,dir:unit(O,C),reach:src.range*.07,area:src.area*.07,tier,data:{ledgerEligible:opts.eligible??true}};
 const records=[],named=[];let s;
 const ctx={params:{scale:.07},actor:id=>actors.find(x=>x.id===id)};
 const h={pt:p,perp:d=>({x:-d.y,y:d.x}),unit,hostiles:()=>actors.filter(a=>a.alive),
 target:(id=r.primaryId)=>actors.find(a=>a.id===id&&a.alive),
 near:(origin,range,excluded)=>actors.filter(a=>a.alive&&distance(origin,a)<=range&&!excluded.has(a.id)).sort((a,b)=>distance(a,origin)-distance(b,origin)||a.id.localeCompare(b.id))[0],
 line:(a,b,w)=>queryLine(h.hostiles(),a,b,w),area:(a,rad)=>queryArea(h.hostiles(),a,rad),cone:(a,d,rad,ang)=>queryCone(h.hostiles(),a,d,rad,ang),
 hit:ts=>ts.filter(a=>a?.alive).slice(0,s.targetCap).map((a,j)=>{const hit={targetId:a.id,actual:s.coefficientPct*(s.decay??1)**j,point:{x:a.x,y:a.y},segment:s.index,kind:s.kind};records.push(hit);if(s.kind==='grapple'&&opts.move)a.x+=.1;if(opts.kill?.(s,a))a.alive=false;return hit;}),
 hook:(name,extra)=>named.push({name,extra}),summon:()=>records.push({summon:true,segment:s.index})};
 function run(i,copy=0){s=skill.segments[i];return route21to40(ctx,r,s,{segment:i,copy},h);}
 function full(){for(let i=0;i<skill.segments.length;i++)run(i);return records;}
 return {r,records,named,run,full,actors};
}
let assertions=0;
function check(name,fn){fn();assertions++;console.log('PASS',name);}
check('22A only actual hop path, solitary target retains terminal',()=>{
 const f=fixture('22A',4,[mk('solo',.5,.5)]);
 const r=f.full();assert.deepEqual(r.map(x=>x.kind),['bounce','lastBounce']);
 assert.equal(f.named.filter(x=>x.name==='returnComplete').length,1);
});
check('22A no remote fictitious hop',()=>{
 const f=fixture('22A',4,[mk('a',.5,.5),mk('b',.62,.5),mk('c',.95,.95)]);
 const r=f.full();assert.equal(r.some(x=>x.targetId==='c'),false);
});
check('24B arrows and terminal gravel share separate finite caps',()=>{
 const f=fixture('24B',4,[mk('a',.50,.5)]);
 const r=f.full();assert.equal(r.filter(x=>x.kind==='projectile').length,3);
 assert.equal(r.filter(x=>x.kind==='splitEndpoint').length,2);
});
check('24B no lost-target reassignment below III',()=>{
 const f=fixture('24B',1,[mk('a',.5,.5),mk('b',.54,.5)],{kill:(s,a)=>a.id==='a'});
 const hits=f.full();assert.ok(hits.filter(x=>x.targetId==='b').length<=2);
});
check('31A thresholds follow legal-root counter',()=>{
 const f=fixture('31A',4,[mk('a',.5,.5)],{eligible:false});
 assert.deepEqual(f.full().map(x=>x.kind),['direct']);
});
check('36B ground oil does not follow victim',()=>{
 const a=mk('a',.5,.5), b=mk('b',.8,.8);const f=fixture('36B',4,[a,b]);
 f.run(0);a.x=.8;a.y=.8;b.x=.5;b.y=.5;f.run(1);
 assert.equal(f.records.some(x=>x.kind==='dot'&&x.targetId==='a'),false);
 assert.equal(f.records.some(x=>x.kind==='dot'&&x.targetId==='b'),true);
});
check('37A line only, no side-lane hit',()=>{
 const f=fixture('37A',2,[mk('a',.5,.5),mk('b',.7,.5),mk('outside',.55,.8)]);
 assert.deepEqual(f.full().map(x=>x.targetId),['a','b']);
});
check('38A only one grasp, impact uses actual displaced endpoint',()=>{
 const f=fixture('38A',4,[mk('a',.5,.5),mk('b',.61,.5),mk('c',.7,.5)],{move:true});
 f.run(0);f.run(1);assert.deepEqual(f.records.filter(x=>x.kind==='grapple').map(x=>x.targetId),['a']);
 assert.equal(f.r.data.grapplePoint.x,.6);assert.ok(f.records.some(x=>x.kind==='grappleImpact'&&x.targetId==='c'));
});
check('40A square field rejects outside despite enclosing circle',()=>{
 const f=fixture('40A',4,[mk('a',.5,.5),mk('b',.5,.648)]);
 f.run(0);assert.deepEqual(f.records.map(x=>x.targetId),['a']);
});
check('21A physical bottle break even when empty',()=>{
 const f=fixture('21A',4,[mk('a',.88,.95)]);
 f.run(0);assert.equal(f.records.length,0);assert.equal(f.named[0].name,'mainBottleBreak');
});
check('all 21–40 candidate tiers / segments have explicit adapter routing (heal delegates shared implementation)',()=>{
 let tiers=0,segments=0,heals=0;
 for(const skill of src.skills.filter(s=>+s.id.slice(0,2)>=21)){
  for(const t of skill.numeric.tiers){
   const f=fixture(skill.id,t.tier,[mk('a',.5,.5),mk('b',.56,.5),mk('c',.45,.55),mk('d',.49,.62),mk('e',.35,.51)]);
   tiers++;for(const s of t.segments){segments++;const result=f.run(s.index);if(skill.id==='36A'){assert.equal(result,false);heals++;}else assert.equal(result,true,skill.id+' '+s.kind);}
  }
 }
 console.log({tiers,segments,heals});
});
console.log({assertions});
