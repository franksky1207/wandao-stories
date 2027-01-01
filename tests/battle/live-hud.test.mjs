import test from 'node:test';
import assert from 'node:assert/strict';
import {battleClock,battleDecimal,battleInteger,battleSeconds,updateBattleText} from '../../src/battle/presentation/live-hud.mjs';

test('live battle numbers retain fixed precision across digit, comma and minute boundaries',()=>{
 assert.deepEqual([9,9.999,10,99,99.99,100].map(battleSeconds),['9.00','10.00','10.00','99.00','99.99','100.00']);
 assert.deepEqual([9,10,59,60,99,100].map(battleClock),['00:09','00:10','00:59','01:00','01:39','01:40']);
 assert.deepEqual([9,99.5,100,999.99,1000,720000].map(battleDecimal),['9.00','99.50','100.00','999.99','1,000.00','720,000.00']);
 assert.deepEqual([9,10,99,100,999,1000,1500].map(battleInteger),['9','10','99','100','999','1,000','1,500']);
 assert.deepEqual([undefined,null,NaN].map(battleDecimal),['—','—','—']);
});
test('live text only mutates a field when displayed content changes',()=>{
 let text='9.00',writes=0;const node={get textContent(){return text},set textContent(v){writes++;text=v}};
 updateBattleText(node,'9.00');assert.equal(writes,0);updateBattleText(node,'10.00');assert.equal(writes,1);updateBattleText(node,'10.00');assert.equal(writes,1);
});
