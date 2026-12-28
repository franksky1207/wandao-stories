const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const repo=process.env.WANDAO_ROOT||'/tmp/wandao',out=process.env.ACCESSORY_COLOR_EVIDENCE||'/tmp/accessory-color-review/out';fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg'};
const server=(cors)=>http.createServer((q,r)=>{try{const u=new URL(q.url,'http://localhost');if(cors)r.setHeader('Access-Control-Allow-Origin','*');if(u.pathname==='/'){r.setHeader('Content-Type','text/html');r.end('<!doctype html><title>Accessory palette proof</title>');return}
 const p=path.resolve(repo,'.'+decodeURIComponent(u.pathname));if(!p.startsWith(repo+'/'))throw Error();const b=u.pathname==='/assets/contest/index.json'&&process.env.ACCESSORY_INDEX_OVERRIDE?fs.readFileSync(process.env.ACCESSORY_INDEX_OVERRIDE):fs.readFileSync(p);r.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');r.end(b)}catch{r.writeHead(404);r.end()}});
let browser;const s=server(false),remote=server(true);
(async()=>{
 await Promise.all([s,remote].map(x=>new Promise(r=>x.listen(0,'127.0.0.1',r))));
 const base='http://127.0.0.1:'+s.address().port,assets='http://127.0.0.1:'+remote.address().port;
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage();await page.goto(base);
 const result=await page.evaluate(async({assets,strict})=>{
  const {ContestScene}=await import('/src/contest/scene.mjs'),{normalizeContestIndex,isAccessoryCompatible,accessoryColorOptions}=await import('/src/contest/presentation.mjs');
  const index=normalizeContestIndex(await(await fetch('/assets/contest/index.json')).json());const heads=index.assets.filter(a=>a.kind==='head'&&a.variant!=='player'),accessories=index.assets.filter(a=>a.kind==='accessory');
  const backOf=h=>index.byId.get(h.backHairId??h.backHair)??null;
  const types=['cloth','hair','skin'];const clean=x=>[...new Set(x)].sort((a,b)=>typeof a==='number'?a-b:a.localeCompare(b));
  const sourceCount={cloth:index.assets.filter(a=>a.kind==='body'&&a.maskPath).length,hair:index.assets.filter(a=>['head','back-hair'].includes(a.kind)&&a.maskPath).length,skin:index.assets.filter(a=>a.skinMaskPath).length};
  if(sourceCount.cloth<70||sourceCount.hair<12||sourceCount.skin<70)throw Error('Mask patches not yet integrated '+JSON.stringify(sourceCount));
  const matrix=[],images=[],patch={},counts={};const src=document.createElement('canvas'),sc=new ContestScene({canvas:src,index,assetURL:x=>new URL(x,assets+'/').href});
  for(const accessory of accessories){
   const before=accessory.fit.colorPolicy;
   const contexts=[],options={cloth:[],hair:[],skin:[]},onePose=[];
   for(const rule of accessory.fit.rules){
    for(const c of rule.contestIds){
     const groups=new Map();
     for(const id of rule.bodyIds){const b=index.byId.get(id),k=id.slice(0,id.lastIndexOf('-'));const g=groups.get(k)??[];g.push(b);groups.set(k,g)}
     for(const [family,poses] of groups)for(const h of heads){
      if(!isAccessoryCompatible(accessory,h,poses,c))continue;
      const back=backOf(h),palette=accessoryColorOptions(null,h,back,poses);
      const row={c,family,h,back,poses,palette};
      contexts.push(row);
      for(const type of types)options[type].push(...palette[type]);
      // The manual module preview may address one unique pose separately. It
      // still uses the same real masks; a rare token allowed only for that pose
      // need not be blocked by the accessory's unrelated color policy.
      for(const b of poses){
       const single=accessoryColorOptions(null,h,back,[b]);
       onePose.push({c,family,h,back,poses:[b],palette:single});
       for(const type of types)options[type].push(...single[type]);
      }
     }
    }
   }
   const next=Object.fromEntries(types.map(k=>[k,clean(options[k])]));
   if(strict&&types.some(k=>JSON.stringify(before[k])!==JSON.stringify(next[k])))throw Error(accessory.id+" final policy mismatch "+JSON.stringify({before,next}));accessory.fit.colorPolicy=next;patch[accessory.id]=next;
   let exact=true;
   for(const x of [...contexts,...onePose]){
    const got=accessoryColorOptions(accessory,x.h,x.back,x.poses);
    if(types.some(k=>JSON.stringify(got[k])!==JSON.stringify(x.palette[k])))exact=false;
   }
   if(!exact)throw Error(accessory.id+' unexpectedly blocks a token that its own fit supports');
   const cases=[],seen=new Set();
   const natural=(k,values,n=0)=>values.length?values[n%values.length]:(k==='skin'?1:null);
   const preferred=contexts.filter(x=>types.every(k=>x.palette[k].length));
   const fitFor=(row,type,value,n)=>{
    const palette=row.palette,selected={cloth:natural('cloth',palette.cloth,n),hair:natural('hair',palette.hair,n),skin:natural('skin',palette.skin,n)};
    if(type)selected[type]=value;
    const neutral=row.poses.find(b=>b.pose==='neutral')??row.poses[0],action=row.poses.find(b=>b.pose==='action')??neutral,b=n%2===0?neutral:action;
    const key=[row.c,row.h.id,b.id,selected.cloth,selected.hair,selected.skin].join('|');if(seen.has(key))return;seen.add(key);
    cases.push({row,b,selected,reason:type?type+' token':'triple'});
   }
   // Prioritize an attractive unambiguous triple example both sexes, plus
   // exact token coverage with real source masks and varied poses/families.
   for(const g of ['F','M']){
    const candidates=preferred.filter(r=>r.h.gender===g);
    if(candidates.length){
     for(let n=0;n<3;n++)fitFor(candidates[(Math.floor(candidates.length/3)*n)%candidates.length],null,null,n);
    }
   }
   for(const type of types)for(let i=0;i<next[type].length;i++){
    const value=next[type][i],good=contexts.filter(r=>r.palette[type].includes(value));
    const all=good.filter(r=>types.every(k=>r.palette[k].length));
    const pool=all.length?all:good.length?good:onePose.filter(r=>r.palette[type].includes(value));
    if(!pool.length)throw Error('orphan '+accessory.id+' '+type+' '+value);
    fitFor(pool[(i*7)%pool.length],type,value,i);
   }
   // Original reference for the first actual triple in the same context.
   if(cases.length){
    const x=cases[0];cases.unshift({row:x.row,b:x.b,selected:{cloth:null,hair:null,skin:1},reason:'original'});
   }
   counts[accessory.id]={before,after:next,contexts:contexts.length,exactPaletteIntersection:exact,cases:cases.length,allThree:cases.filter(x=>x.selected.cloth&&x.selected.hair&&x.selected.skin!==1).length};
   let start=0;const pageSize=36,w=190,h=230,cols=6;
   while(start<cases.length){
    const sheet=document.createElement('canvas');const chunk=cases.slice(start,start+pageSize);sheet.width=w*cols;sheet.height=h*Math.ceil(chunk.length/cols);const ctx=sheet.getContext('2d');ctx.fillStyle='#e4e4e1';ctx.fillRect(0,0,sheet.width,sheet.height);
    for(let i=0;i<chunk.length;i++){
     const {row,b,selected,reason}=chunk[i],poses={neutral:b,action:b,finish:b};
     const actor={sex:b.gender,head:row.h,back:row.back,poses,accessory,contestId:row.c,color:selected.cloth,headColor:selected.hair,skinGain:selected.skin};
     // Full separate origin for raw assets; the renderer must not fallback to
     // uncolored art on CORS failure.
     await sc.prepareActorPreview(actor,b.pose);
     const status=sc.status;if(status.failures.length||status.colorErrors.length)throw Error(accessory.id+' '+row.h.id+' '+b.id+' '+JSON.stringify(status));
     const operations=status.colorResults.flatMap(item=>item.operations.map(op=>({asset:item.id,...op})));
     const selectedKinds={cloth:!!selected.cloth,hair:!!selected.hair,skin:selected.skin!==1};
     for(const kind of types)if(selectedKinds[kind]&&!operations.some(op=>op.kind===kind&&op.changedPixels>0&&!op.changedOutside&&!op.alphaChanged))throw Error(accessory.id+' '+kind+' no changed pixels '+JSON.stringify({selected,operations}));
     // Actual in-scene Canvas readback, rather than treating a parameter update
     // or cached object as a visual change.
     const rgba=src.getContext('2d').getImageData(0,0,900,900).data;let hash=2166136261;
     for(let j=0;j<rgba.length;j++)hash=Math.imul(hash^rgba[j],16777619);
     const x=i%cols*w,y=Math.floor(i/cols)*h;
     ctx.drawImage(src,x,y,w,w);ctx.fillStyle='#253140';ctx.fillRect(x,y+w,w,h-w);ctx.fillStyle='#fff';ctx.font='9px sans-serif';
     ctx.fillText(row.h.id+' • '+row.c+' • '+reason,x+4,y+w+9);ctx.fillText(b.id,x+4,y+w+20);ctx.fillText([selected.cloth??'original',selected.hair??'original',selected.skin].join(' / '),x+4,y+w+32);
     matrix.push({accessory:accessory.id,head:row.h.id,body:b.id,contest:row.c,selected,reason,hash:(hash>>>0).toString(16),operations,page:Math.floor(start/pageSize),cell:i});
    }
    images.push({name:accessory.id+'-'+String(Math.floor(start/pageSize)).padStart(2,'0'),data:sheet.toDataURL('image/jpeg',.9)});
    start+=pageSize;
   }
  }
  sc.dispose();
  return {sourceCount,patch,counts,matrix,images};
 },{assets,strict:!process.env.ACCESSORY_INDEX_OVERRIDE});
 for(const image of result.images)fs.writeFileSync(path.join(out,image.name+'.jpg'),Buffer.from(image.data.split(',')[1],'base64'));
 delete result.images;fs.writeFileSync(path.join(out,'result.json'),JSON.stringify(result,null,2));fs.writeFileSync(path.join(out,'policy.json'),JSON.stringify(result.patch,null,2));
 console.log(JSON.stringify({sourceCount:result.sourceCount,cases:result.matrix.length,allThree:Object.values(result.counts).reduce((s,c)=>s+c.allThree,0),accessories:Object.fromEntries(Object.entries(result.counts).map(([k,v])=>[k,{cases:v.cases,contexts:v.contexts,after:Object.fromEntries(Object.entries(v.after).map(([k,a])=>[k,a.length])),allThree:v.allThree}]))},null,2));
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();s.close();remote.close()});
