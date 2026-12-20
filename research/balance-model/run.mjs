import {execFileSync} from "node:child_process";
import {tmpdir} from "node:os";

import { readFileSync,mkdirSync,writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runAll,csvOut } from "./models.mjs";
const here=fileURLToPath(new URL(".",import.meta.url)).replace(/\/$/,""), moduleDir=here, root=resolve(here,"../..");
const verified={exact:0,numeric:0};
function verifyOutput(name, staged, replayed) {
 if(staged===replayed){verified.exact++;return;}
 const same=(a,b)=>a===b||(typeof a==="number"&&typeof b==="number"&&(!Number.isInteger(a)||!Number.isInteger(b))&&Math.abs(a-b)<=1e-9+1e-12*Math.max(Math.abs(a),Math.abs(b)))||(a!==null&&b!==null&&typeof a==="object"&&typeof b==="object"&&Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>Object.hasOwn(b,k)&&same(a[k],b[k])));
 if(!name.endsWith(".json")||!same(JSON.parse(staged),JSON.parse(replayed)))throw Error("重跑超出浮點容差："+name);
 verified.numeric++;
}
const pinned="a8d9ace4a62e58e83a2f7aabba92fb168a9d1dd6";
const readPinned=(n)=>execFileSync("git",["show",pinned+":"+n],{cwd:root,encoding:"utf8"});
const out=resolve(process.argv.slice(2).find(x=>x!=="--verify")??resolve(tmpdir(),"wandao-balance-model"));
if(out===here||out.startsWith(here+"/"))throw Error("請輸出到證據資料夾以外的位置");
const inputs=["遊戲玩法構想.md","學院能力規模研究.md","研習數值系統研究.md"].map(readPinned);
const candidate=JSON.parse(readFileSync(new URL("./numeric-inputs.json",import.meta.url),"utf8"));
const results=runAll(inputs,candidate);
mkdirSync(out,{recursive:true});
for(const [name,o] of Object.entries(results))writeFileSync(resolve(out,name),JSON.stringify(o)+"\n");
writeFileSync(resolve(out,"players-summary.csv"),csvOut(results));
if(process.argv.includes("--verify")){
 for(const name of [...Object.keys(results),"players-summary.csv"]){ const staged=readFileSync(resolve(moduleDir,name),"utf8"),replayed=readFileSync(resolve(out,name),"utf8");verifyOutput(name,staged,replayed);}
}
console.log(`Wrote ${Object.keys(results).length} JSON + 1 CSV to ${out}`);

if(process.argv.includes("--verify"))console.log("Verified",verified);
