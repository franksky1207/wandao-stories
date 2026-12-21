// Run from any directory: node research/academies/verify-world-02-03.mjs
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {dirname,relative,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const cwd=fileURLToPath(new URL('../../',import.meta.url));
const base='addfb5b77befa4410c94980c2b632bda3666fdae';
const git=(...args)=>execFileSync('git',args,{cwd,encoding:'utf8'});
const read=p=>readFileSync(resolve(cwd,p),'utf8');
const json=p=>JSON.parse(read(p));
const changed=new Set([...git('diff','--name-only','--no-renames','-z',base).split('\0'),...git('ls-files','--others','--exclude-standard','-z').split('\0')].filter(Boolean));
const official=['遊戲玩法構想.md','學院能力規模研究.md','研習數值系統研究.md','全系統數值平衡研究.md','world/academies/academy-index.json','docs/14-資料結構與編碼規範.md'];
for(const p of changed) assert(!official.includes(p) && !/^(src|web|assets|scripts|tests|stories|chronicles)\/|^research\/(?!academies\/)|^world\/academies\/[^/]+\/profile\.json$|^world\/(characters|history|organizations|phenomena|relationships|truths)\/.*\.json$/.test(p),'protected change: '+p);
const roster=json('world/academies/academy-index.json').academies;
const location='world/locations/location-index.json';
const scenes=json(location).items;
const cap=json('research/academies/02-03-capacity.json');
const rec=json('research/story-stage-model/results/recommendation.json').rows;
const kinds=['行動選擇','場景探索','直接操作','物品使用','組合創造','排列配置','參數調整'];
const quota=[[3,5,7,5,4,3,3],[3,4,4,4,5,6,4]];
const count=(xs,p)=>xs.filter(p).length;
const filled=x=>typeof x==='string'&&x.trim().length>0;
const distinct=(xs,n,label)=>assert.equal(new Set(xs).size,n,label);
assert.equal(roster.length,40); distinct(roster.map(a=>a.number),40);
assert.equal(scenes.length,120); distinct(scenes.map(s=>s.id),120);
assert.equal(cap.academies.length,40); distinct(cap.academies.map(r=>r.id),40); assert(cap.basis);
assert.equal(rec.length,4800); distinct(rec.map(r=>r.storyId),120); distinct(rec.map(r=>r.storyId+':'+r.stage),4800);
for(const {number:id,directory} of roster){
 const rows=rec.filter(r=>r.visit===id);
 assert.equal(count(rows,r=>r.opening),3,id+' opening');
 assert.equal(count(rows,r=>r.ending),3,id+" ending");
 assert.equal(count(rows,r=>r.type===0&&!r.opening&&!r.ending),24,id+" interior plot");
 assert.equal(count(rows,r=>!r.opening),117,id+' visits');
 assert.deepEqual([0,1,2,3].map(t=>count(rows,r=>r.type===t)),[30,30,30,30],id+' type quotas');
 for(let i=0;i<2;i++) assert.deepEqual(kinds.map((_,p)=>count(rows,r=>r.type===i+1&&r.play===p)),quota[i],id+' play quotas');
 const triplet=scenes.filter(s=>s.academy===id);
 assert.equal(triplet.length,3,id+' scenes');
 assert.equal(count(triplet,s=>s.study===true),1,id+' study');
 distinct(triplet.map(s=>s.name),3,id+' scene names');
 const dir='world/academies/'+directory+'/';
 for(const name of ['世界觀','校園與場景','歷史','研究領域','文化與生活','對外關係','美術設定','長期創作指引','題材構想庫']){
  const path=dir+name+'.md', content=read(path);
  assert.notEqual(content,git('show',base+':'+path),path+' unchanged');
  assert(!content.includes('框架；研究參考不是正式設定'),path+' old placeholder');
 }
 const md=read(dir+'校園與場景.md');
 for(const k of [1,2,3]){
  const sid='AC'+id+'-S'+k, a=sid.toLowerCase(), s=triplet.find(x=>x.id===sid);
  assert(s&&filled(s.name)&&typeof s.study==='boolean',sid);
  assert.equal(s.source,'../academies/'+directory+'/校園與場景.md#'+a,sid+' source');
  const marker='<a id="'+a+'"></a>';
  assert.equal(md.split(marker).length,2,sid+' anchor');
  const section=md.split(marker)[1].split(/(?=<a id=)|(?=\n## )/).filter(x=>x.trim()).at(0);
  assert(section?.trimStart().startsWith('## '+s.name+'\n'),sid+' heading');
  for(const f of ['環境','用途','視覺','設施／物件','互動延展','事件與玩法']) assert(new RegExp(f+'(?:\\*\\*)?：(?:\\*\\*)?\\s*[^\\s*]', 'u').test(section),sid+' missing '+f);
 }
 const r=cap.academies.find(x=>x.id===id);
 assert(r,id+' capacity row'); assert.deepEqual(r.plays.map(p=>p.kind),kinds,id+' kinds');
 for(const p of r.plays){
  assert(p.scenes.length&&p.scenes.every(n=>[1,2,3].includes(n)),id+' '+p.kind+' scene references');
  distinct(p.scenes,p.scenes.length,id+' '+p.kind+' scene references duplicated');
  for(const field of ['participation','challenge','clue','judge']) assert(filled(p[field]),id+' '+p.kind+' '+field);
  assert(Array.isArray(p.variations)&&p.variations.length&&p.variations.every(filled),id+' '+p.kind+' variations');
 }
 const c=r.capacity;
 for(const k of ['plot','quiz']){
  assert(Array.isArray(c[k])&&c[k].length>=6&&c[k].every(filled),id+' '+k);
  distinct(c[k],c[k].length,id+' duplicate '+k);
 }
 assert.equal(c.explore.length,9,id+' exploration');
 assert.deepEqual(['P','C'].map(m=>count(c.explore,e=>e.mode===m)),[5,4],id+' exploration quotas');
 assert(c.explore.every(e=>[1,2,3].includes(e.scene)&&filled(e.direction)),id+' exploration fields');
 distinct(c.explore.map(e=>e.direction),9,id+' identical exploration direction');
 distinct(c.explore.map(e=>e.scene),3,id+" exploration must reach all three scenes");
 assert(filled(c.reuse)&&filled(c.risk),id+' reuse/risk');
}
const links=s=>[...s.matchAll(/\]\(\s*<?([^\s)>]+)>?(?:\s+"[^"]*")?\s*\)/gu)].map(m=>m[1]);
const anchorize=s=>s.trim().toLowerCase().replace(/[^\p{Letter}\p{Number}\p{Mark}\s_-]/gu,'').replace(/\s/g,'-');
let checked=0;
for(const p of changed){
 if(!p.endsWith('.md')||!existsSync(resolve(cwd,p))) continue;
 const old=git('ls-tree','--name-only','-z',base,'--',p) ? new Set(links(git('show',base+':'+p))) : new Set();
 for(const url of new Set(links(read(p)))){
  if(old.has(url)||/^(?:[a-z][a-z0-9+.-]*:|\/\/)/iu.test(url)) continue;
  const [link,frag]=decodeURI(url).split('#'), dest=link?resolve(cwd,dirname(p),link):resolve(cwd,p);
  assert(!relative(cwd,dest).startsWith('..')&&existsSync(dest),p+' broken link '+url);
  if(frag && statSync(dest).isFile() && dest.endsWith('.md')){
   const target=readFileSync(dest,'utf8'), anchors=new Set([...target.matchAll(/(?:id|name)=["']([^"']+)["']/gu)].map(m=>m[1])), duplicates=new Map();
   for(const h of target.matchAll(/^#{1,6} +(.+)$/gmu)){
    const key=anchorize(h[1]), n=duplicates.get(key)||0;
    anchors.add(n?key+'-'+n:key); duplicates.set(key,n+1);
   }
   assert(anchors.has(frag),p+' broken anchor '+url);
  }
  checked++;
 }
}
console.log('40 academies, 120 scenes, 40 study backgrounds, 280 mechanics, 40 capacity rows, 4800 pinned allocations; '+checked+' added relative links verified.');
