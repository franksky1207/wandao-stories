const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const repo=process.env.WANDAO_ROOT||process.cwd(),out=process.env.ACCESSORY_EVIDENCE||'/tmp/accessory-review/final';fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg'};
const srv=http.createServer((q,r)=>{try{const p=path.resolve(repo,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));if(!p.startsWith(repo+'/'))throw Error();r.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).on('error',()=>{r.writeHead(404);r.end()}).pipe(r)}catch{r.writeHead(404);r.end()}});
let browser;(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port;
 browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/tmp/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});let page=await browser.newPage();
 await page.goto(base+'/web/development-center/index.html');
 const result=await page.evaluate(async()=>{
  const {ContestScene}=await import('/src/contest/scene.mjs'),{normalizeContestIndex,isAccessoryCompatible,accessoryColorOptions,makeAppearance}=await import('/src/contest/presentation.mjs'),{OFFICIAL_CONTESTS}=await import('/src/contest/authority.mjs');
  const index=normalizeContestIndex(await (await fetch('/assets/contest/index.json')).json()); const src=document.createElement('canvas'), scene=new ContestScene({canvas:src,index,assetURL:x=>new URL(x,'http://'+location.host+'/').href});
  const heads=index.assets.filter(a=>a.kind==='head'&&a.variant!=='player'),bodies=index.assets.filter(a=>a.kind==='body'),acc=index.assets.filter(a=>a.kind==='accessory');
  const preload=index.assets.filter(a=>['head','body','back-hair','accessory','mask'].includes(a.kind));
  scene.wanted=new Set(preload.map(a=>a.path));await Promise.all(preload.map(a=>scene.load(a.path)));
  const result=[],matrix=[],counts={},approvedLegal=[];
  const backOf=h=>index.byId.get(h.backHairId??h.backHair)??null;
  for(const a of acc){
   const rows=[],dedup=new Set();
   const add=(h,b,c,reason,opts={})=>{
    if(!isAccessoryCompatible(a,h,[b],c))return;
    const sig=[h.id,b.id,c,opts.color,opts.headColor,opts.skinGain,opts.flip].join('|');
    if(dedup.has(sig))return;dedup.add(sig);rows.push({head:h.id,body:b.id,contest:c,reason,...opts});
   };
   for(const rule of a.fit.rules){
    const c=rule.contestIds[0],bs=rule.bodyIds.map(id=>index.byId.get(id));
    for(const h of heads){
     const choices=bs.filter(b=>b.gender===h.gender&&isAccessoryCompatible(a,h,[b],c));
     if(!choices.length)continue;
     const representative=choices.find(b=>b.contest===c&&b.pose==='neutral')??choices[0];
     add(h,representative,c,'head-context');
     for(const b of choices)approvedLegal.push({accessory:a.id,head:h.id,body:b.id,contest:c});
     // Every distinct body fit across blonde/dark/high volume/long-hair pilot
     // where geometry matters at shoulder or neck. For head fits, first same-sex
     // reviewed head can demonstrate every pose without requiring full Cartesian duplication.
     if(a.fit.space==='body'){
      if(h.id.endsWith('01')||h.id.endsWith('03')||h.id.endsWith('05')||h.id.endsWith('06'))
       for(const b of choices)add(h,b,c,'body-pose', {flip:h.id.endsWith('06')||h.id.endsWith('05')});
     } else {
      if(h===heads.find(h2=>h2.gender===h.gender&&a.fit.placements[h2.id]))
       for(const b of choices)add(h,b,c,'body-pose',{flip:b.pose==='action'});
     }
     // Actual recolor matrix: each applicable palette value combined with one
     // other value if available; original separately represented above.
     for(const b of choices){
      const {cloth,hair,skin}=accessoryColorOptions(a,h,backOf(h),[b]);
      if(!cloth.length&&!hair.length&&!skin.length)continue;
      // Every applicable cloth color on each body pose, on one eligible
      // head supporting tint if available, or on the first eligible head.
      const colorHead=heads.find(h2=>h2.gender===b.gender&&isAccessoryCompatible(a,h2,[b],c)&&h2.approvedColors?.length)??heads.find(h2=>h2.gender===b.gender&&isAccessoryCompatible(a,h2,[b],c));
      if(h===colorHead)for(const color of cloth)add(h,b,c,'cloth-color',{color,headColor:hair[0]??null});
      if(b===representative){for(const headColor of hair)add(h,b,c,'hair-color',{color:cloth[0]??null,headColor});for(const skinGain of skin)add(h,b,c,'skin-color',{color:cloth[0]??null,skinGain})}
     }
    }
   }
   // For every fit, show representative original and two palette crossings.
   const original=rows.filter(r=>!r.color&&!r.headColor&&!r.skinGain), tinted=rows.filter(r=>r.color||r.headColor||r.skinGain);
   counts[a.id]={base:original.length,tinted:tinted.length,rules:a.fit.rules.length};
   for(const [kind,cases] of [['fit',original],['color',tinted]])for(let st=0;st<cases.length;st+=30){
    const block=cases.slice(st,st+30),cols=6,w=182,h=207,sh=document.createElement('canvas');sh.width=cols*w;sh.height=Math.ceil(block.length/cols)*h;const ctx=sh.getContext('2d');
    ctx.fillStyle='#eadfd4';ctx.fillRect(0,0,sh.width,sh.height);
    for(let i=0;i<block.length;i++){
     const r=block[i],hd=index.byId.get(r.head),b=index.byId.get(r.body),xx=(i%cols)*w,yy=Math.floor(i/cols)*h;
     const c=scene.ctx;c.setTransform(900,0,0,900,0,0);c.clearRect(0,0,1,1);
     c.fillStyle='#c9bbaa';c.fillRect(0,0,1,1);c.fillStyle='#34465d';c.fillRect(0,0,.5,1);
     const actor={head:hd,back:backOf(hd),poses:{neutral:b,action:b,finish:b},accessory:a,contestId:r.contest,color:r.color??null,headColor:r.headColor??null,skinGain:r.skinGain??1};
     const g=scene.actor(actor,.5,.91,.89,'neutral',{shadow:true,flip:!!r.flip});
     if(!g)throw Error('No actor geometry '+r.body);
     ctx.drawImage(src,xx,yy,w,w);
     ctx.fillStyle='#253140';ctx.fillRect(xx,yy+w,w,h-w);ctx.fillStyle='#fff';ctx.font='10px sans-serif';
     ctx.fillText(r.head+' '+r.contest,xx+3,yy+w+10);ctx.fillText(r.body,xx+3,yy+w+20);
     matrix.push({accessory:a.id,kind,page:st/30,cell:i,...r});
    }
    result.push({name:a.id+'-'+kind+'-'+String(st/30).padStart(2,'0'),data:sh.toDataURL('image/jpeg',.90)});
   }
   // Deliberate full-head closeup across all approved heads; ring clipping and
   // ear single-side crop are directly visible at higher magnification.
   if(a.fit.space==='head'){
    const tests=Object.keys(a.fit.placements).map(id=>original.find(r=>r.head===id));let ss=document.createElement('canvas');ss.width=tests.length*175;ss.height=205;let c2=ss.getContext('2d');c2.fillStyle='#e9e2d6';c2.fillRect(0,0,ss.width,ss.height);
    for(let i=0;i<tests.length;i++){const r=tests[i],h=index.byId.get(r.head),b=index.byId.get(r.body),c=scene.ctx;c.setTransform(900,0,0,900,0,0);c.clearRect(0,0,1,1);c.fillStyle='#e9e2d6';c.fillRect(0,0,1,1);
      const actor={head:h,back:backOf(h),poses:{neutral:b,action:b,finish:b},accessory:a,contestId:r.contest,skinGain:1};const g=scene.actor(actor,.5,.90,.86,'neutral',{shadow:false});const size=g.headWidth*1.38,dy=g.neckY-g.headDraw*1.12; c2.drawImage(src,(g.neckX-size*.60)*900,dy*900,size*900,(g.headDraw*1.46)*900,i*175,0,175,188);c2.fillStyle='#172334';c2.fillText(h.id,i*175+4,201);
    }result.push({name:a.id+'-detail',data:ss.toDataURL('image/jpeg',.95)});
   }
  }
  // Actual randomization reach across all 13 event contexts; no authoritative RNG.
  const random=[];for(const event of OFFICIAL_CONTESTS){const used=new Set(),hs=new Set(),ps=new Set();let equipped=0;for(let seed=1;seed<=4000;seed++){const a=makeAppearance({index,event,seed:((seed*2654435761)>>>0)});if(a.accessory){if(!isAccessoryCompatible(a.accessory,a.head,Object.values(a.poses),event.artId))throw Error('illegal seeded fit');used.add(a.accessory.id);hs.add(a.head.id);Object.values(a.poses).forEach(p=>ps.add(p.id));equipped++}}random.push({contest:event.artId,eligible:[...used],heads:hs.size,poses:ps.size,equipped,draws:4000})}
  return {result,matrix,counts,approvedLegal,random,failures:[...scene.errors]};
 });
 for(const r of result.result)fs.writeFileSync(path.join(out,r.name+'.jpg'),Buffer.from(r.data.split(',')[1],'base64'));
 delete result.result;fs.writeFileSync(path.join(out,'matrix.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({counts:result.counts,cases:result.matrix.length,legal:result.approvedLegal.length,random:result.random,failures:result.failures},null,2));
})().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{await browser?.close();srv.close()});
