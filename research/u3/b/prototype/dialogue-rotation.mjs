import assert from 'node:assert/strict';
// Candidate session-only presentation state. No save writes, rewards or random/gameplay RNG.
// Choose after verified general conversation event; commit only once per visible conversation.
// Author data: stable line ids with text, max count not predetermined. Task dialogue remains separate.
function rotation(rng=Math.random){
 const groups=new Map();
 function state(p,lines){const key=lines.map(l=>l.id).join('|');let x=groups.get(p);if(!x||x.key!==key){x={key,bag:[],last:null,generation:0,pending:null};groups.set(p,x)}return x}
 function begin(p,lines,conversationId){
  if(!lines.length)return null;
  const x=state(p,lines);if(x.pending)return x.pending.conversationId===conversationId?x.pending:null;
  if(!x.bag.length){x.bag=lines.map(l=>l.id);for(let i=x.bag.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[x.bag[i],x.bag[j]]=[x.bag[j],x.bag[i]]}
   if(x.bag.length>1&&x.bag[0]===x.last){let j=1+Math.floor(rng()*(x.bag.length-1));[x.bag[0],x.bag[j]]=[x.bag[j],x.bag[0]]}}
  return x.pending=Object.freeze({p,conversationId,lineId:x.bag[0],generation:++x.generation});
 }
 function finish(t,visible){if(!t)return false;let x=groups.get(t.p);if(x?.pending!==t)return false;x.pending=null;if(visible){x.last=x.bag.shift();assert.equal(x.last,t.lineId)}return true}
 return {begin,finish};
}
const rand=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const results=[];for(let n of [0,1,2,3,8,24]){let sample=[],total=0;for(let seed=1;seed<=64;seed++){
 const lines=Array.from({length:n},(_,i)=>({id:'line-'+i,text:'非正式測資'+i})),r=rotation(rand(seed)),observed=[];
 if(n===0){assert.equal(r.begin('general',lines,'zero'),null);continue}
 for(let i=0;i<n*7;i++){let t=r.begin('general',lines,'dialogue-'+i);assert.equal(r.begin('general',lines,'dialogue-'+i),t);assert.equal(r.begin('general',lines,'overlap'),null);
 assert(r.finish(t,false));assert(!r.finish(t,true));t=r.begin('general',lines,'dialogue-'+i+'-visible');assert(r.finish(t,true));assert(!r.finish(t,true));observed.push(t.lineId);total++}
 for(let i=0;i<observed.length;i+=n)assert.equal(new Set(observed.slice(i,i+n)).size,n);
 if(n>1)for(let i=1;i<observed.length;i++)assert.notEqual(observed[i-1],observed[i]);
 if(seed===1)sample=observed.slice(0,Math.min(48,observed.length));
 const a=r.begin('otherNPC',lines,'other'),b=r.begin('general',lines,'own');assert(a&&b);assert(r.finish(a,true));assert(r.finish(b,true));
}results.push({lines:n,seedCount:64,committedConversations:total,sample})}
console.log(JSON.stringify({scope:'session presentation, no persisted claims',results},null,2));
