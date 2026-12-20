// Independent research reference for batches 4/5/9: read-only formal design, no game imports.
// node research/balance-model/affix-formal-audit.mjs [pinned plan] > output.json
import assert from "node:assert/strict";
import fs from "node:fs";
import {pathToFileURL} from "node:url";
export const idByName = Object.freeze({
 "全域傷害":"dmg","類型傷害":"typ","暴擊率":"crit","暴擊傷害":"critd","一般敵人傷害":"mob",
 "魔王傷害":"boss","基礎生命（主詞綴，不再乘2）":"hp","額外生命":"hpp","每秒生命恢復":"regen",
 "閃避率":"dodge","每次擊殺恢復":"onkill","冷卻縮減":"cd","額外攻擊數量":"qty","範圍":"area",
 "持續時間":"dur","投射速度":"speed","有效距離":"reach","持續傷害頻率":"dotrate","召喚攻擊速度":"summonrate"
});
const dataRoot = new URL("../../遊戲玩法構想.md",import.meta.url);
const base = Object.freeze({hp:1150,atk:108,crit:.05,critd:1.5,dodge:0,cd:0});
const slotByName = {武器:"weapon",防具:"armor",飾品:"accessory"};
export const multipliers = [1,1.5,2,2.5];
const mains = {weapon:["dmg","crit","critd"],armor:["hp"],accessory:["cd","qty","area"]};
const objectives = {
  dmg:"每個合法傷害事件的全域倍率",typ:"只對相同傷害類型",mob:"只對一般敵人",boss:"只對魔王",
  crit:"每個可暴擊命中",critd:"暴擊傷害倍率",hp:"最大生命加算基底",hpp:"最大生命比例區",
  regen:"有缺血才形成有效恢復，以上限生命為分母",dodge:"可閃避的敵方命中",onkill:"唯一合格擊倒後恢復",
  cd:"原生技能可重新施放的間隔",qty:"可用的基礎投射物／召喚事件，整數加小數獨立機率",
  area:"只擴張合法作用幾何，不加命中額度",dur:"只延長有適用標籤的既有效果",
  speed:"可飛行投射物的到達時機",reach:"有效索敵／攻擊距離，不等同範圍",
  dotrate:"既有持傷的跳頻",summonrate:"既有召喚物的攻擊頻率"
};
const sl = x=>x.trim().split("|").slice(1,-1).map(v=>v.trim());
const percent = s=>Number(s.replace("%",""))/100;
export function parseAffixes(md) {
 const text = md.split("#### 裝備詞綴基準與戰鬥上限")[1]?.split("**製作決定")[0];
 assert.ok(text);
 const rows=text.split("\n").filter(x=>x.startsWith("|")).map(sl);
 const all=rows.filter(r=>r[0] in slotByName).map(([slot,label,n])=>({
   id:idByName[label],slot:slotByName[slot],label,b:n.endsWith("%")?percent(n):Number(n),mainOnly:label.startsWith("基礎生命")}));
 const allowed={暴擊率:"crit","暴擊傷害（含初始150%）":"critd",閃避率:"dodge",冷卻縮減:"cd"};
 const caps=Object.fromEntries(rows.filter(([s])=>s in allowed).map(([s,n])=>[allowed[s],percent(n)]));
 assert.equal(all.length,19);assert.equal(new Set(all.map(x=>x.id)).size,19);
 assert.ok(all.every(x=>x.id && x.b>0));
 assert.deepEqual(caps,{crit:.75,critd:2.5,dodge:.35,cd:.55});
 assert.match(md,/區間為\[0.75b, 1.25b\]，標準差為 b\/12/);
 assert.match(md,/階.*倍率統一為1：1.5：2：2.5/);
 assert.match(md,/每次合法原生攻擊生成事件獨立判定小數機率/);
 return {all,caps};
}
function combinations(a,k,start=0) {
 if(k===0)return [[]];const z=[];
 for(let i=start;i<=a.length-k;i++)for(const c of combinations(a,k-1,i+1))z.push([a[i],...c]);
 return z;
}
export function slotRows(all,slot,tier,quality) {
 const defs=all.filter(x=>x.slot===slot);
 return mains[slot].flatMap(main=>combinations(defs.filter(x=>!x.mainOnly).map(x=>x.id),tier)
  .map(sec=>({main,sec,sum:Object.fromEntries(defs.map(d=>[d.id,
    d.b*multipliers[tier-1]*quality*((d.id===main?(d.mainOnly?1:2):0)+Number(sec.includes(d.id))) ]))})));
}
const dmg = (g,target,matching)=>base.atk*(1+g.dmg)*(1+(matching?g.typ:0))*(1+g[target]);
const capValue=(p,id,caps)=>Math.min((base[id]??0)+(p[id]??0),caps[id]);
function rng(s) {return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296;};}
function quality(r) {
 while(true) {
  const z=Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
  if(Math.abs(z)<=3)return 1+z/12;
 }
}
const fracExtra=(q,u)=>Math.floor(q)+Number(u<q-Math.floor(q));
function trial(s,n) {
 const r=rng(s);const results={qty:{0:0,1:0,2:0},crit:0,buckets:Array(6).fill(0),mean:0,variance:0,min:Infinity,max:-Infinity};
 const zCuts=[-.6723673,0,.6723673,1.2754,2.2778].map(x=>1+x/12);
 let sum=0,s2=0;
 for(let i=0;i<n;i++) {
   const q=quality(r);sum+=q;s2+=(q-1)**2;
   results.min=Math.min(q,results.min);results.max=Math.max(q,results.max);
   const k=zCuts.findIndex(x=>q<x);results.buckets[k<0?5:k]++;
   const a=fracExtra(1.725,r());results.qty[a]++;
   if(r()<base.crit)results.crit++;
 }
 results.mean=sum/n;results.variance=s2/n;
 return {seed:s,n,...results};
}
export function audit(md) {
 const {all,caps}=parseAffixes(md);const results={};
 for(const tier of [1,2,3,4]) {
   results[tier]={};
   for(const q of [.75,1,1.10,1.18,1.25]) {
     const by={};const best={};
     for(const slot of Object.keys(mains)) {
       const values=slotRows(all,slot,tier,q);
       by[slot]={count:values.length,perAffix:{}};
       for(const f of all.filter(x=>x.slot===slot)){
         const largest=values.reduce((a,b)=>a.sum[f.id]>=b.sum[f.id]?a:b);
         by[slot].perAffix[f.id]={raw:largest.sum[f.id],main:largest.main,secondary:largest.sec,
            effective:f.id in caps?capValue(largest.sum,f.id,caps):null};
       }
       if(slot==="weapon") {
        const expectation=(p,target,matching)=>dmg(p,target,matching)*(1+capValue(p,"crit",caps)*(capValue(p,"critd",caps)-1));
        for(const target of ["mob","boss"]) {
         const max=values.reduce((a,b)=>expectation(a.sum,target,true)>=expectation(b.sum,target,true)?a:b);
         best[target]={expectedPerUnit:expectation(max.sum,target,true),affixes:max};
        }
       }
       if(slot==="armor") {
         const max=values.reduce((a,b)=>a.sum.hp*(1+a.sum.hpp)+base.hp*a.sum.hpp>=b.sum.hp*(1+b.sum.hpp)+base.hp*b.sum.hpp?a:b);
         best.hp=(base.hp+max.sum.hp)*(1+max.sum.hpp);
       }
     }
     results[tier][q]={by,best};
   }
 }
 const IV=results[4][1.25].by;
 const m=id=>Object.values(IV).find(x=>Object.hasOwn(x.perAffix,id)).perAffix[id];
 assert.equal(m("hp").raw,625);
 assert.ok(Math.abs(m("crit").effective-.284375)<1e-12);
 assert.ok(Math.abs(m("critd").effective-2.15625)<1e-12);
 assert.ok(Math.abs(m("dodge").effective-.078125)<1e-12);
 assert.ok(Math.abs(m("cd").effective-.515625)<1e-12);
 assert.ok(Math.abs(m("qty").raw-2.15625)<1e-12);
 assert.equal(results[4][1.25].best.hp,2107.8125);
 for(const [id,c] of Object.entries(caps)) {
   const reach=c-m(id).effective;
   assert.ok(reach>0);
   assert.equal(capValue({[id]:10},id,caps),c);
 }
 assert.equal(fracExtra(1.725,0),2);assert.equal(fracExtra(1.725,1.725-1),1);
 assert.equal(fracExtra(0,.01),0);assert.equal(fracExtra(1,.01),1);
 const noise=[6013,9047,19088743,226792].map(s=>trial(s,40000));
 for(const t of noise) {
   assert.ok(t.min>=.75&&t.max<=1.25&&Math.abs(t.mean-1)<.002);
   assert.ok(Math.abs(t.qty[2]/t.n-.725)<.011);assert.ok(Math.abs(t.crit/t.n-.05)<.006);
 }
 return {source:"981ae82f43e8009b2af19a8cbc5e98c512d4145c 遊戲玩法構想.md",base,caps,affixes:all.map(a=>({...a,applies:objectives[a.id]})),
   independentlyEnumerated:results,construction:"同一欄內副詞綴不重複，同類主副可並存；各詞綴分別最大不代表同件能同時達到；quality 是倍率，不是百分位。",
   sampling:"截斷三倍標準差亂數；暴擊／數量解析與抽樣，不冒充戰鬥引擎的觸發驗證。",noise};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const md=fs.readFileSync(process.argv[2]??dataRoot,"utf8");
 console.log(JSON.stringify(audit(md),null,0));
}
