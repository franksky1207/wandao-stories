import test from 'node:test';
import assert from 'node:assert/strict';
import {freshPlayerState,migrateState,validateState,SCHEMA_VERSION} from '../../src/player-state/model.mjs';
import {parseExport,checksum,EXPORT_FORMAT} from '../../src/player-state/repository.mjs';
const legacy=()=>{const s=freshPlayerState(1800000000000);s.version=2;s.collections={trackedTask:'unaccepted'};s.tasks={second:{accepted:true,completed:false,points:{p:{status:'completed'}}},finished:{accepted:true,completed:true},first:{accepted:true,completed:false}};s.resources['定相砂']=14.75;s.production.remainder['定相砂']=400000;return s;};
test('v2 migration preserves exact quarter balances, progress and legacy tracking in stable insertion order',()=>{
 const s=legacy(),m=migrateState(s);
 assert.equal(m.version,SCHEMA_VERSION);assert.equal(m.resources['定相砂'],14.75);assert.equal(m.production.remainder['定相砂'],400000);assert.deepEqual(m.tasks,s.tasks);
 assert.deepEqual(m.collections.actions,{version:1,ordered:['second','first','unaccepted'].map(id=>({kind:'task',id})),selected:{kind:'task',id:'unaccepted'}});
 assert.equal(m.collections.studyPlan,null);assert.equal(m.collections.studySummary,null);assert.deepEqual(migrateState(m),m);
 const exp={format:EXPORT_FORMAT,version:2,scope:'formal',payload:{state:s,receipts:{}}}; 
 assert.deepEqual(parseExport(JSON.stringify({...exp,checksum:checksum(exp)}),{expectedScope:'formal'}).state,m);
});
test('v3 rejects duplicate entries, dangling selection and orphaned study state',()=>{
 for(const change of [
 s=>{s.collections.actions.ordered=[{kind:'task',id:'a'},{kind:'task',id:'a'}]},
 s=>{s.collections.actions.selected={kind:'task',id:'a'}},
 s=>{s.collections.actions.ordered=[{kind:'study',id:'a'}]},
 s=>{s.collections.studyPlan={id:'a'}}
 ]){const s=freshPlayerState();change(s);assert.throws(()=>validateState(s));}
});
