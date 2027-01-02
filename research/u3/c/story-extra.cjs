const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=process.env.WANDAO_ROOT||'/tmp/wandao-skill',dir=__dirname;
const mime={'.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.html':'text/html'};
const source=fs.readFileSync(path.join(root,'src/interaction/shared/session.mjs'),'utf8'),match="state.review === null && !state.paused";assert.equal(source.split(match).length,2);
const server=http.createServer((request,response)=>{const u=decodeURIComponent(new URL(request.url,'http://local').pathname);
 if(u==='/isolated-session.mjs'){response.setHeader('Content-Type','text/javascript');response.end(source.replace(match,match+' && state.ready !== false'));return}
 if(u==='/favicon.ico')return response.writeHead(204).end();
 let f=u.startsWith('/src/')||u.startsWith('/assets/')||u.startsWith('/web/')?path.resolve(root,'.'+u):path.resolve(dir,'.'+u);
 if(!(f.startsWith(root+path.sep)||f.startsWith(dir+path.sep)))return response.writeHead(403).end();
 response.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).on('error',()=>response.writeHead(404).end()).pipe(response);
});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/prototype.html';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||'/tmp/p5chrome/chrome-headless-shell-linux64/chrome-headless-shell',args:['--no-sandbox','--disable-dev-shm-usage']});
const result={label:'cross-academy scene-only; actual shared view and asset failure/retry',cases:[],errors:[],network:[]};
try{
 const ctx=await browser.newContext({viewport:{width:390,height:844}});let p=await ctx.newPage();
 p.on('pageerror',e=>result.errors.push(e.message));p.on('requestfailed',r=>result.network.push({path:new URL(r.url()).pathname,error:r.failure()?.errorText}));
 await p.goto(url);await p.waitForFunction(()=>window.initDone);
 await p.evaluate(()=>startStory(true));for(let i=0;i<3;i++){await p.locator('.story-view-next').click();await p.waitForFunction(i=>storyRead().trial.records.length===i,i+2)}
 await p.locator('.story-view-choice').last().click();await p.waitForFunction(()=>storyRead().trial.records.length===5);
 await p.locator('.story-view-next').click();await p.waitForFunction(()=>storyRead().trial.records.length===6);
 await p.locator('.story-view-next').click();await p.waitForFunction(()=>storyRead().trial.records.length===7);
 const cross=await p.evaluate(()=>storyRead());assert.equal(cross.stats.sceneId,'bg-02-01');assert.deepEqual(cross.stats.npcIds,['npc-02-01','npc-02-02']);assert.equal(cross.state.result,null);
 await p.screenshot({path:path.join(dir,'evidence/N-390-cross.jpg'),type:'jpeg',quality:81});
 await p.locator('.story-view-next').click();assert.equal((await p.evaluate(()=>storyRead())).trial.completions,1);
 result.cases.push({case:'cross-academy scene from existing fixture in the same local N',cross,final:(await p.evaluate(()=>storyRead())).trial});
 await p.evaluate(()=>stopStory());await p.route('**/assets/backgrounds/01/01-01-pano.webp',r=>r.abort('failed'));await p.evaluate(()=>startStory());let a=await p.evaluate(()=>storyRead());
 assert.equal(a.stats.mode,'original');assert.equal(a.stats.sceneId,'bg-01-01');assert(a.errors.length>0);assert.equal(a.trial.completions,0);result.cases.push({case:'failed optional panorama uses actual original fallback',stats:a.stats,errors:a.errors});await p.evaluate(()=>stopStory());await p.unroute('**/assets/backgrounds/01/01-01-pano.webp');
 await p.route('**/assets/characters/01/01-01.webp',r=>r.abort('failed'));await p.evaluate(()=>startStory());await p.locator('.story-view-next').click();await p.locator('.story-view-retry').waitFor();let fail=await p.evaluate(()=>storyRead());
 assert.equal(fail.stats.loadError!==null,true);assert.equal(fail.stats.npcIds.length,0);assert.equal(fail.trial.completions,0);assert.equal(fail.state.beat.id,'beat1');
 await p.unroute('**/assets/characters/01/01-01.webp');await p.locator('.story-view-retry').click();await p.waitForFunction(()=>storyRead().stats.npcIds.includes('npc-01-01'));const recovered=await p.evaluate(()=>storyRead());
 assert.equal(recovered.stats.loadError,null);assert.equal(recovered.trial.completions,0);await p.locator('.story-view-next').click();await p.waitForFunction(()=>storyRead().stats.npcIds.length===2);
 const after=await p.evaluate(()=>storyRead());await p.locator('.story-view-exit').click();assert.equal((await p.evaluate(()=>storyRead())).trial.completions,0);
 result.cases.push({case:'required actor failed, actual retry recovers before further advancement; exit has no completion',failed:{stats:fail.stats,state:fail.state,errors:fail.errors},recovered:{stats:recovered.stats,state:recovered.state},after:{stats:after.stats,state:after.state},exit:(await p.evaluate(()=>storyRead())).trial});
 assert.deepEqual(result.errors,[]);await ctx.close();
}catch(e){result.failure=e.stack;process.exitCode=1}finally{fs.writeFileSync(path.join(dir,'evidence/story-extra-results.json'),JSON.stringify(result,null,2));console.log({cases:result.cases.length,errors:result.errors,network:result.network,failure:result.failure});await browser.close();server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
