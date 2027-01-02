// Optional, local deliverable ONLY: embeds enough existing icons for representative
// stages and the first icon of each other list row. This output is not tracked or published.
import fs from 'node:fs';
import vm from 'node:vm';
const dir=new URL('./',import.meta.url),root=new URL('../../',dir),read=p=>fs.readFileSync(new URL(p,dir),'utf8');
const ctx=vm.createContext({window:{}});vm.runInContext(read('preview-data.js'),ctx);
const {cards}=ctx.window.CAPABILITY_PREVIEW,icons={};
for(const c of cards)for(const p of c.sample?c.icons:c.icons.slice(0,1))icons[p]='data:image/webp;base64,'+fs.readFileSync(new URL(p,root)).toString('base64');
const inline=s=>s.replace(/<\/script/gi,'<\\/script');
const out=read('index.html').replace('<link rel="stylesheet" href="preview.css">','<style>'+read('preview.css')+'</style>').replace('<script src="preview-data.js"></script>','<script>'+inline(read('preview-data.js'))+'window.ICON_DATA='+JSON.stringify(icons)+';</script>').replace('<script src="preview.js"></script>','<script>'+inline(read('preview.js'))+'</script>');
const dest=process.argv[2]??'/tmp/cd2-capability-preview.html';
fs.writeFileSync(dest,out);console.log('offline preview:',dest,Buffer.byteLength(out),'bytes,',Object.keys(icons).length,'embedded original icons (non-sample uses tier I fallback)');
