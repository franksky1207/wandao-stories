import {test} from 'node:test';
import assert from 'node:assert/strict';
import {formatQuotaRemaining,quotaDisplayState} from '../../src/immersive/quota.mjs';
import {taskMarkerForNpc} from '../../src/exploration/task-guidance.mjs';

test('quota UI uses exact MM:SS ceiling and has no grant authority at zero or full',()=>{
 assert.equal(formatQuotaRemaining(600000),'10:00');assert.equal(formatQuotaRemaining(599001),'10:00');assert.equal(formatQuotaRemaining(599000),'09:59');assert.equal(formatQuotaRemaining(1001),'00:02');assert.equal(formatQuotaRemaining(1),'00:01');assert.equal(formatQuotaRemaining(-5),'00:00');
 const q={points:0,remainingMs:300000};const at=quotaDisplayState(q,120000);assert.equal(at.points,0);assert.equal(at.text,'03:00');assert.equal(at.progress,.7);
 const due=quotaDisplayState(q,300001);assert.equal(due.points,0);assert.equal(due.text,'00:00');assert.equal(due.progress,1);assert.deepEqual(q,{points:0,remainingMs:300000});
 const paused=quotaDisplayState(q,120000,{paused:true});assert.equal(paused.text,'05:00');assert.equal(paused.progress,.5);
 const recovered=quotaDisplayState({points:1,remainingMs:600000},0);assert.equal(recovered.points,1);assert.equal(recovered.text,'10:00');assert.equal(recovered.progress,0);
 const full=quotaDisplayState({points:100,remainingMs:600000},1000);assert.equal(full.text,'');assert(full.full);
});
test('NPC primary marker uses tracked > report > continue > accept and never exposes hidden actions',()=>{
 const state={collections:{trackedTask:'t'}};const accept={type:'task-accept',taskId:'a'},resume={type:'task-narrative',taskId:'b'},report={type:'task-report',taskId:'c'},tracked={type:'task-quiz',taskId:'t'},hidden={...tracked,hiddenMark:true};
 assert.equal(taskMarkerForNpc({actions:[accept,resume,report,tracked]},state),'tracked');
 assert.equal(taskMarkerForNpc({actions:[accept,resume,report,hidden]},state),'report');
 assert.equal(taskMarkerForNpc({actions:[accept,resume,hidden]},state),'continue');
 assert.equal(taskMarkerForNpc({actions:[accept,hidden]},state),'available');
 assert.equal(taskMarkerForNpc({actions:[hidden]},state),null);
 assert.equal(taskMarkerForNpc({actions:[{type:'dialogue'}]},{collections:{}}),null); // ordinary dialogue is not in domain action list
 assert.equal(taskMarkerForNpc({actions:[]},state),null);
});
