import fs from 'node:fs';import { createRequire } from 'node:module';
import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';const repo=resolve(process.argv[2]??process.cwd());const out=resolve(process.argv[3]??'/tmp/p5r-grid');fs.mkdirSync(out,{recursive:true});const {travelDestinations}=await import(pathToFileURL(resolve(repo,'src/exploration/world.mjs')).href);
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const css=fs.readFileSync(resolve(repo,'src/immersive/frame.css'),'utf8');
const names=travelDestinations().filter(d=>d.mapId!=='radial').map(d=>({id:d.mapId,label:d.label.replace(/^\d{2}\s+/,'')}));
const widths=[[1280,900],[1440,900],[390,844],[320,720],[844,390],[1024,360]];
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const results=[];
try{const p=await browser.newPage();
for(const [w,h] of widths){
 await p.setViewportSize({width:w,height:h});
 for (const min of [96,108,128]){
 const html=`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}
 .prototype-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,${min}px),1fr));gap:8px}
 .prototype-grid button{font-size:16px;min-height:48px;padding:5px 8px;white-space:nowrap}
 .prototype-city{margin-bottom:8px}
 </style><body><main class="immersive-frame" data-screen="map"><div class="imm-overlay"><section class="imm-dialog" data-panel="world"><header class="imm-dialog-head"><h2>跨院傳送</h2><button class="imm-btn">關閉</button></header><div class="imm-dialog-body"><button class="imm-btn prototype-city">返回萬道廣場</button><div class="prototype-grid">${names.map(x=>`<button class="imm-btn" ${x.id==='academy-01'?'disabled':''}>${x.label}</button>`).join('')}</div></div></section></div></main></body></html>`;
 await p.setContent(html); await p.evaluate(()=>document.fonts.ready);
 const stats=await p.evaluate(()=>{let b=document.querySelector('.imm-dialog-body'),grid=document.querySelector('.prototype-grid'),items=[...grid.children],br=b.getBoundingClientRect(),data=items.map(n=>{const r=n.getBoundingClientRect();return {label:n.textContent,top:r.top,bottom:r.bottom,width:r.width,height:r.height,scrollWidth:n.scrollWidth,clientWidth:n.clientWidth}});return{cols:grid.getBoundingClientRect().width,computedCols:getComputedStyle(grid).gridTemplateColumns.split(' ').length,rows:new Set(data.map(n=>n.top)).size,visible:data.filter(n=>n.top>=br.top&&n.bottom<=br.bottom).length,gridWidth:grid.clientWidth,bodyHeight:b.clientHeight,scrollHeight:b.scrollHeight,buttonWidth:data[0].width,buttonHeight:data[0].height,overflow:data.filter(n=>n.scrollWidth>n.clientWidth).length,labels:data.length,first:data[0].label,last:data.at(-1).label}});
 results.push({w,h,min,...stats});if(min===108&&[[1280,900],[390,844],[844,390]].some(a=>a[0]===w&&a[1]===h))await p.screenshot({path:resolve(out,`p5r-E-grid-${w}x${h}.png`)});
 }
}
await p.close()}finally{await browser.close()}
fs.writeFileSync(resolve(out,'p5r-E-grid.json'),JSON.stringify({source:'16c6984aeea7fe320b385c2dee35db21f2f62336',scope:'temporary static prototype with real labels and actual frame stylesheet; NOT official code/in-game test',results},null,2)+'\n');
console.table(results.map(({w,h,min,computedCols,rows,visible,buttonWidth,buttonHeight,overflow})=>({w,h,min,computedCols,rows,visible,buttonWidth,buttonHeight,overflow})));
