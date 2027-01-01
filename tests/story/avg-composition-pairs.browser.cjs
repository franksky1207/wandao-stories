// Isolated art-only representative portraits, mounted in the actual immersive
// AVG DOM contract. Authoritative task flow is separately tested through UI.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'../..'),dir=process.env.P5_AVG_EVIDENCE||'/tmp/p5final-avg';fs.mkdirSync(dir,{recursive:true});
const mime={'.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://local');if(u.pathname==='/'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/web/development-center/story-view.css"><link rel="stylesheet" href="/src/immersive/frame.css"><link rel="stylesheet" href="/src/immersive/activity.css"><div class="immersive-frame"><div class="imm-stage"><section class="explore-activity"><section class="exploration-activity" data-activity="task-narrative" data-phase="active"><main class="exploration-activity-main"><div class="exploration-story" id="host"></div></main></section></section></div></div>');}const f=path.resolve(root,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(root+path.sep))return res.writeHead(403).end();res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).on('error',()=>res.end()).pipe(res)});
const pairs=[
 ['accessory-upright',['npc-32-02','npc-38-02']],
 ['horizontal-accessory-creature',['npc-13-02','npc-26-02']],
 ['narrow-horizontal',['npc-27-02','npc-37-01']],
 ['round-upright',['npc-36-02','npc-04-02']]
];
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox']});const p=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:'+server.address().port+'/');
 await p.evaluate(async()=>{const {createStorySceneView}=await import('/src/story/scene-view.mjs');const view=await createStorySceneView({container:document.querySelector('#host'),repoBase:location.href,formal:true,onExit:()=>{},onError:e=>console.error(e)});window.artView={show:ids=>view.show({sceneId:'bg-01-01',npcIds:ids,speakerId:ids.at(-1),text:'這是既有立繪的隔離構圖驗收。'},{storyName:'立繪構圖驗收',levelType:'N'}),dispose:()=>view.dispose()};});
 const get=()=>p.evaluate(()=>{const stage=document.querySelector('.story-view-stage').getBoundingClientRect(),dialog=document.querySelector('.story-view-dialog').getBoundingClientRect(),actors=[...document.querySelectorAll('.story-view-npc')].map(e=>{const b=e.getBoundingClientRect(),c=document.createElement('canvas');c.width=c.height=192;const ctx=c.getContext('2d');ctx.drawImage(e,0,0,192,192);const d=ctx.getImageData(0,0,192,192).data;let l=192,r=-1,t=192,v=-1;for(let y=0;y<192;y++)for(let x=0;x<192;x++)if(d[(y*192+x)*4+3]>=8){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);v=Math.max(v,y);}return {id:e.dataset.npcId,scale:Number(e.dataset.groupScale),referenceHeight:Number(e.dataset.referenceHeight),ratio:b.width/b.height,naturalRatio:e.naturalWidth/e.naturalHeight,visible:{left:b.left+l*b.width/192,right:b.left+(r+1)*b.width/192,top:b.top+t*b.height/192,bottom:b.top+(v+1)*b.height/192}};});return {stage:stage.toJSON(),dialog:dialog.toJSON(),actors};});
 const results=[];
 for(const [kind,ids] of pairs){for(const [width,height] of [[1280,900],[390,844],[844,390]]){
  await p.setViewportSize({width,height});const solo=[];
  for(const id of ids){assert(await p.evaluate(id=>artView.show([id]),id));await p.waitForTimeout(180);solo.push((await get()).actors[0]);}
  assert(await p.evaluate(ids=>artView.show(ids),ids));await p.waitForTimeout(260);const dual=await get();assert.equal(dual.actors.length,2);const [a,b]=dual.actors;assert.deepEqual(dual.actors.map(x=>x.id),ids);assert.equal(a.scale,b.scale);assert(a.scale<solo[0].scale&&b.scale<solo[1].scale);assert(a.visible.right<=b.visible.left+2,JSON.stringify({kind,width,height,a,b}));
  for(const actor of dual.actors){assert(Math.abs(actor.ratio/actor.naturalRatio-1)<.02);assert(actor.visible.top>=-2&&actor.visible.bottom<=dual.dialog.top+2);assert(actor.visible.left>=-2&&actor.visible.right<=width+2);}
  if(kind==='accessory-upright'||kind==='round-upright')assert(dual.actors.every(x=>x.referenceHeight===1));
  results.push({kind,width,height,ids,solo,dual});await p.screenshot({path:dir+'/'+kind+'-'+width+'x'+height+'.png'});
 }}
 await p.evaluate(()=>artView.dispose());assert.deepEqual(errors,[]);fs.writeFileSync(dir+'/representative-pairs.json',JSON.stringify({results,errors},null,2));console.log('PASS representative real art pairs',results.length);
}finally{await browser?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
