import test from 'node:test';
import assert from 'node:assert/strict';
import {draftWitness,replayDraft,enumerateDraft} from '../../tools/interaction/batch4b-d-witness.mjs';
import * as d from '../../src/interaction/challenge/batch4b-d.mjs';
for(const key of d.listDraftFixtures())test(key+' normal win, alternate legal win, true failure and finite public-policy search',()=>{
 const f=d.getDraftFixture(key),w=draftWitness[key],first=d.createDraftState(f);
 assert(d.validateDraftFixture(f));assert.deepEqual(d.createDraftState(f),first);assert.equal(first.pool.length,f.ban?8:6);
 const win=replayDraft(key,w.win),alt=replayDraft(key,w.alt),lose=replayDraft(key,w.lose);assert(win.state.result?.success);assert(alt.state.result?.success);assert.equal(lose.state.status,'failure');assert(!lose.state.result.success);assert(lose.summary.goals.some(g=>!g.met));assert(lose.state.result.reason.includes('還缺'));
 for(const z of [win,alt,lose]){assert.equal(z.state.picks.player.length,3);assert.equal(z.state.picks.opponent.length,3);assert.equal(z.state.pool.length,0);const all=[...z.state.picks.player,...z.state.picks.opponent,...z.state.bans.player,...z.state.bans.opponent];assert.equal(new Set(all).size,all.length);assert.equal(z.state.bans.player.length,f.ban?1:0);assert.equal(z.state.records.length,f.ban?8:6);}
 const en=enumerateDraft(key);assert(en.win>0&&en.loss>0);assert.equal(en.win+en.loss,f.ban?384:48);
});
for(const key of d.listDraftFixtures())test(key+' every public opponent choice uses fixed highest available rank; duplicate/owned/banned/invalid selection denied',()=>{
 const f=d.getDraftFixture(key),w=draftWitness[key];let s=d.createDraftState(f);
 const invalid=d.reduceDraft(f,s,{type:'choose',id:'XYZ'});assert(invalid.error);assert.deepEqual(s.pool,invalid.pool);
 for(const id of w.win){const before=s,rank=s.phase==='ban'?f.banOrder:f.draftOrder,remaining=s.pool.filter(v=>v!==id),op=rank.find(v=>remaining.includes(v));s=d.reduceDraft(f,s,{type:'choose',id});assert.equal(s.records.at(-2).role,'player');assert.equal(s.records.at(-2).id,id);assert.equal(s.records.at(-1).role,'opponent');assert.equal(s.records.at(-1).id,op);assert(!s.pool.includes(id));assert(!s.pool.includes(op));assert.equal(s.pool.length,before.pool.length-2);
  if(s.status==='active'){for(const taken of [id,op]){const bad=d.reduceDraft(f,s,{type:'choose',id:taken});assert(bad.error);assert.deepEqual(bad.pool,s.pool);assert.deepEqual(bad.records,s.records);assert.deepEqual(bad.picks,s.picks);assert.deepEqual(bad.bans,s.bans);}}
 }
});
test('C54-1:10 requires true two-function card within only three slots',()=>{
 const f=d.getDraftFixture('C54-1:10'),w=replayDraft('C54-1:10');assert.equal(f.goals.length,4);assert.equal(w.summary.covered,4);assert(w.state.picks.player.includes('A'));const bad=replayDraft('C54-1:10',draftWitness['C54-1:10'].lose);assert(!bad.summary.success);
});
test('C54-2:20 ban removes both alternative cores, player cannot claim a ban as own card',()=>{
 const f=d.getDraftFixture('C54-2:20');let s=d.reduceDraft(f,d.createDraftState(f),{type:'choose',id:'B'});assert.deepEqual(s.bans,{player:['B'],opponent:['A']});assert(d.summarizeDraft(f,s).unavailable.some(g=>g.tag==='動力'));assert.equal(s.picks.player.length,0);assert(!s.pool.includes('A')&&!s.pool.includes('B'));assert.equal(s.status,'active');
});
test('C54-2:26 ban choice can remove both dual-function cards; independent capacity/goal pressure',()=>{
 const f=d.getDraftFixture('C54-2:26');let s=d.reduceDraft(f,d.createDraftState(f),{type:'choose',id:'A'});assert.deepEqual(s.bans,{player:['A'],opponent:['G']});assert(f.goals.length===4);assert(s.pool.every(id=>f.cards.find(c=>c.id===id).tags.length===1));assert.equal(s.picks.player.length,0);assert(!replayDraft('C54-2:26',draftWitness['C54-2:26'].lose).summary.success);
});
