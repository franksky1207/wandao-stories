import test from 'node:test';
import assert from 'node:assert/strict';
import {newStealth,transition,visibleCells,boardFor,games} from '../../src/interaction/challenge/batch1r-stealth.mjs';
const move=pos=>({type:'move',pos}),wait={type:'wait'};
const paths={
 '23':[[[2,2],[2,3],[3,3],[3,4],[4,4],[5,4],[5,3],[5,2]],[[1,3],[2,3],[3,3],[3,4],[4,4],[5,4],[5,3],[5,2]]],
 '35':[[[2,4],[3,4],[2,4],[3,4],[3,3],[4,3],[5,3],[5,4],[6,4],[6,3],[6,2],[6,1]],[[2,4],null,null,[3,4],[3,3],[4,3],[5,3],[5,4],[6,4],[6,3],[6,2],[6,1]]]
};
function replay(a,path){return path.reduce((s,p)=>transition(s,p?move(p):wait),newStealth(a));}
test('one formal representative version / two distinct themes',()=>{assert.equal(games[0].versions[0].id,'C66-1');assert.deepEqual(games[0].versions[0].themes.map(t=>t.academyId),['23','35']);});
test('two verified legal paths per academy; wait and moving guard are real state; no forced route',()=>{for(const [a,ps] of Object.entries(paths))for(const p of ps){const s=replay(a,p);assert.equal(s.result?.success,true,JSON.stringify({a,p,s}));assert.equal(s.collected.length,boardFor(a).marks.length);assert.equal(s.turn,p.length);assert.strictEqual(transition(s,wait),s);}});
test('real sight catches without contact, before any pickup',()=>{const a=replay('23',[[2,2],[3,2]]),b=replay('35',[[2,4],[3,4],null]);assert.equal(a.result.reason,'exposed');assert.equal(b.result.reason,'exposed');assert.equal(b.collected.length,0);});
test('no skip, wall, teleport, unknown action, or fractional coords advance time',()=>{let s=newStealth('23');for(const a of [move([5,2]),move([1,2]),move([1.5,2]),move([0,2]),move([1,1.5]),{type:'finish'},{type:'move',pos:null}])assert.strictEqual(transition(s,a),s);s=transition(s,move([1,1]));assert.strictEqual(transition(s,move([2,1])),s);});
test('opaque walls stop the exact rendered ray',()=>{const b=boardFor('23');assert.deepEqual(visibleCells(b,1),[[4,2]]);assert.deepEqual(visibleCells(boardFor('35'),2),[[3,2]]);});
test('same-cell collision and opposite edge exchange outrank pickup or exit; no false captures',()=>{const b=boardFor('23');let s={...newStealth('23'),phase:1,pos:[3,2]};assert.equal(transition(s,move([4,2]),b).result.reason,'collision');s={...s,pos:[4,2]};assert.equal(transition(s,move([4,1]),b).result.reason,'swap');assert.equal(transition({...s,pos:[5,2]},wait,b).status,'active');});
test('exit without required stamp remains active',()=>{const b=boardFor('23'),s={...newStealth('23'),pos:[5,3],phase:0};const n=transition(s,move(b.exit));assert.equal(n.status,'active');assert.match(n.feedback,/還有印記/);});
test('BFS over position/phase/mask confirms each valid board has a real win',()=>{for(const a of ['23','35']){const b=boardFor(a),q=[newStealth(a)],seen=new Set();let wins=0;while(q.length){const s=q.shift(),k=[...s.pos,s.phase,[...s.collected].sort()].join(',');if(seen.has(k))continue;seen.add(k);for(const [x,y]of[[1,0],[-1,0],[0,1],[0,-1],[0,0]]){const n=transition(s,x||y?move([s.pos[0]+x,s.pos[1]+y]):wait);if(n===s)continue;if(n.result?.success)wins++;else if(n.status==='active')q.push(n);}}assert.ok(wins>0,a);}});
