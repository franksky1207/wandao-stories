import * as a from '/tmp/wandao/src/interaction/challenge/batch4b-a.mjs';
import * as b from '/tmp/wandao/src/interaction/challenge/batch4b-b.mjs';
import fs from 'node:fs';
const rows=[];
for(const key of a.listFixtures().filter(k=>k.startsWith('C53'))){let f=a.getFixture(key),wins=0,loss=0,min=Infinity,visits=0;
function dfs(s,acts){visits++;if(a.marketGoal(f,s)){wins++;min=Math.min(min,acts.length);return}if(s.status==='complete'){loss++;return}let moved=false;for(const o of f.offers){const n=a.reduce(f,s,{type:'trade',id:o.id});if(n.log?.length>s.log?.length){moved=true;dfs(n,[...acts,o.id])}}if(!moved)loss++}
dfs(a.initialState(f),[]);rows.push({key,min,wins,loss,visits,meaning:'legal sequences terminating at success or no trade; only legal exchanges counted'});}
for(const key of b.fixtureKeys.filter(k=>k.startsWith('C56')||k.startsWith('C55'))){let f=b.fixture(key),p=b.makePrototype(key),wins=0,loss=0,min=Infinity,visits=0;const isSow=key.startsWith('C56');function dfs(s){visits++;if(s.status!=='active'){if(s.result?.success){wins++;min=Math.min(min,s.moves)}else loss++;return}
const act=isSow?f.allowed.filter(i=>s.counts[i]>0).map(i=>({type:'pit',i})):(s.lead?b.legalFollow(s.own,s.lead?.card??s.lead):s.own).map(card=>({type:'card',card}));for(const a of act){const n=p.reduce(s,a);if(n.moves>s.moves)dfs(n);}}
dfs(p.initial());rows.push({key,min,wins,loss,visits,meaning:'public finite legal action sequences; only actual successful terminal states counted'});}
fs.writeFileSync('/tmp/quality-review/A3/offline.json',JSON.stringify(rows,null,2));console.log(rows)
