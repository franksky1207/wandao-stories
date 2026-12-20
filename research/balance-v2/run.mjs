
import { readFileSync,mkdirSync,writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runAll,csvOut } from "./models.mjs";
const source=resolve(process.argv[2]??"."), out=resolve(process.argv[3]??"./out-v2");
const moduleDir=fileURLToPath(new URL(".",import.meta.url));
if(out===moduleDir.replace(/\/$/,""))throw Error("請寫入新的研究輸出目錄，不覆寫已提交的證據");
const inputs=["遊戲玩法構想.md","學院能力規模研究.md","研習數值系統研究.md"].map(n=>readFileSync(resolve(source,n),"utf8"));
const candidate=JSON.parse(readFileSync(new URL("./numeric-inputs.json",import.meta.url),"utf8"));
const results=runAll(inputs,candidate);
mkdirSync(out,{recursive:true});
for(const [name,o] of Object.entries(results))writeFileSync(resolve(out,name),JSON.stringify(o)+"\n");
writeFileSync(resolve(out,"players-summary.csv"),csvOut(results));
if(process.argv.includes("--verify")){
 for(const name of [...Object.keys(results),"players-summary.csv"]){ const staged=readFileSync(resolve(moduleDir,name),"utf8"),replayed=readFileSync(resolve(out,name),"utf8");if(staged!==replayed)throw Error("結果與提交不一致："+name+"；若來源有變，請鎖定原始提交。");}
}
console.log(`Wrote ${Object.keys(results).length} JSON + 1 CSV to ${out}`);
